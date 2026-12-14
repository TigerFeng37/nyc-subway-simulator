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
      if(!selectStock({[line.code]:line},line,series))throw Error(series)
      const sim=new Simulation(new Course(line,1,unionTracks(line)),plan,'ride')
      const ctx=new AudioContext({sampleRate:48000})
      if(compatibility)Object.defineProperty(ctx,'audioWorklet',{value:null})
      await ctx.suspend()
      const audio=new RailAudio(ctx,line)
      audio.update(sim,'passenger',false,.74,1)
      await audio.init()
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
      audio.dispose()
      await ctx.close()
      return {backend:node.constructor.name,failed,ready:audio.ready,peakRms:Math.max(...levels),
        active:levels.filter(level=>level>.012).length}
    },{series,compatibility})
    console.log(series,result)
    assert.equal(result.backend,compatibility?'ScriptProcessorNode':'AudioWorkletNode')
    assert.ok(!result.failed&&!result.ready&&result.active>=6&&result.peakRms>.03)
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
