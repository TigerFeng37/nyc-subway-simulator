// With npm run dev running, exercise both browser audio backends without
// playing through the user's speakers. Only local game modules are loaded.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'

const base='http://127.0.0.1:'+Number(process.env.PORT||5287)
const browser=await chromium.launch({
  ...process.env.CHROME?{executablePath:process.env.CHROME}:
    existsSync(chromium.executablePath())?{}:{channel:'chrome'},
  args:['--mute-audio','--autoplay-policy=no-user-gesture-required'],
})
try {
  for(const [series,compatibility] of [['R62A',false],['R142',false],['R142',true]]){
    const page=await browser.newPage()
    // Keep Vite live edits from navigating away during sample collection.
    await page.routeWebSocket('**/*',()=>{})
    const requests=[],errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('deprecated'))errors.push(m.text())})
    page.on('request',r=>requests.push(new URL(r.url()).pathname))
    page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
    await page.goto(base+'/audio/nyc.json')
    const result=await page.evaluate(async ({series,compatibility})=>{
      const [{RailAudio},{unionJourney,unionTracks},{selectStock},{Course},{Simulation}]=await Promise.all([
        import('/src/audio.ts'),import('/src/union.ts'),import('/src/rolling-stock.ts'),
        import('/src/course.ts'),import('/src/simulation.ts'),
      ])
      const plan=unionJourney('6',1,true,true)
      const {line}=plan
      const initial={...line}
      if(!selectStock({[line.code]:line},line,series))throw Error(series)
      const sim=new Simulation(new Course(line,1,unionTracks(line)),plan,'ride')
      const ctx=new AudioContext({sampleRate:48000})
      if(compatibility)Object.defineProperty(ctx,'audioWorklet',{value:null})
      await ctx.suspend()
      const audio=new RailAudio(ctx,initial)
      audio.update(sim,'passenger',false,.74,1)
      const pending=audio.init()
      if(series!==initial.train.series)audio.changeLine(line)
      await pending
      if(!audio.ready)throw Error('Browser mixer did not initialize')
      const node=audio.connected
      let failed=false
      node.addEventListener('processorerror',()=>{failed=true})
      node.disconnect()
      const analyser=ctx.createAnalyser()
      analyser.fftSize=2048
      const sink=ctx.createGain()
      sink.gain.value=0
      node.connect(analyser).connect(sink).connect(ctx.destination)
      sim.mode='drive'
      sim.events=name=>audio.event(name,sim)
      // Allow a pending voice transfer to complete before manually closing.
      await new Promise(resolve=>setTimeout(resolve,200))
      sim.useDoor()
      await ctx.resume()
      const samples=new Float32Array(analyser.fftSize)
      const levels=[]
      const start=performance.now()
      while(ctx.currentTime<.92){
        if(performance.now()-start>10000)throw Error('AudioContext did not advance')
        sim.step(Math.max(0,ctx.currentTime-sim.elapsed))
        audio.update(sim,'passenger',false,.74,1)
        await new Promise(resolve=>setTimeout(resolve,35))
        analyser.getFloatTimeDomainData(samples)
        levels.push(Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length))
      }
      // Compare the same car coasting, pulling away and coasting on the
      // loop. Use the real worklet output after the room and volume mix.
      sim.step(4)
      sim.setNotch(1)
      sim.speed=series==='R62A'?3.62:2.5
      analyser.smoothingTimeConstant=0
      const spectrum=new Float32Array(analyser.frequencyBinCount)
      const peak=(hz,width)=>{
        const bins=analyser.fftSize/ctx.sampleRate
        return Math.max(...spectrum.subarray(Math.floor((hz-width)*bins),Math.ceil((hz+width)*bins)+1))
      }
      const measure=async (position,notch)=>{
        const t0=ctx.currentTime
        sim.setNotch(notch)
        const motors=[],wheels=[]
        while(ctx.currentTime-t0<1.1){
          if(performance.now()-start>20000)throw Error('AudioContext stalled')
          sim.elapsed=ctx.currentTime+5
          sim.position=position+(ctx.currentTime-t0)*sim.speed
          audio.update(sim,'cab',false,.8,1,0,Infinity,{announcements:false})
          await new Promise(resolve=>setTimeout(resolve,32))
          if(ctx.currentTime-t0<.4)continue
          analyser.getFloatFrequencyData(spectrum)
          motors.push(peak(series==='R62A'?324:1330,30))
          // The two most prominent wheel modes swell at different times.
          wheels.push(Math.max(peak(2010,50),peak(2934,65)))
        }
        // Reject isolated joint impulses and the controller's initial click.
        const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]
        return {motor:median(motors),wheel:median(wheels)}
      }
      const loop=sim.course.cityHall
      // Stay clear of platform ambience in all three measurements.
      const straight=loop.station.d-300
      const coast=await measure(straight,0)
      const power=await measure(straight,5)
      // Put the lead car over a sustained squeal partway round the loop.
      const lead=sim.course.halfTrain-sim.course.lengthOfCar*.5
      const bend=await measure(loop.start+.6*(loop.finish-loop.start)-lead,0)
      audio.dispose()
      await ctx.close()
      return {backend:node.constructor.name,failed,ready:audio.ready,peakRms:Math.max(...levels),
        motorDb:power.motor-coast.motor,curveDb:bend.wheel-coast.wheel,
        active:levels.filter(level=>level>.012).length}
    },{series,compatibility})
    console.log(series,result)
    assert.equal(result.backend,compatibility?'ScriptProcessorNode':'AudioWorkletNode')
    assert.ok(!result.failed&&!result.ready&&result.active>=6&&result.peakRms>.03)
    assert.ok(result.motorDb>4&&result.curveDb>5)
    // Chromium reports main-thread imports to the page. The worklet's
    // own module fetches can be invisible to page.on('request').
    if(compatibility)assert.ok(requests.includes('/audio/traction.js'))
    assert.ok(requests.includes('/audio/nyc.wav'))
    const pa=process.env.VITE_RECORDED_PA==='1'?'/artifacts/audio/recorded/pa':'/audio/pa'
    assert.deepEqual(requests.filter(p=>/\/pa\.(wav|json)$/.test(p)).sort(),
      series==='R62A'?[]:[pa+'.json',pa+'.wav'])
    assert.deepEqual(errors,[])
    await page.close()
  }
} finally {
  await browser.close()
}
