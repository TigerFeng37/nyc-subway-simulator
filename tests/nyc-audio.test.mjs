import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {RailAudio, acousticFrame, soundVehicle} from '../src/audio.ts'
import {mixer, ride} from '../scripts/audio/render.mjs'
import {routes} from '../src/nyc-services.ts'
import {unionJourney, unionTracks} from '../src/union.ts'
import {citySpans} from '../src/nyc-land.ts'
import {getTrainSpec} from '../src/train/fleet.ts'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'

const hz=24000
const file=name=>readFileSync(new URL('../public/audio/'+name,import.meta.url))
const index=JSON.parse(file('pa.json'))
const speech={index,pcm:Uint8Array.from(file('pa.wav')).buffer}
const rms=x=>Math.sqrt(x.reduce((sum,n)=>sum+n*n,0)/x.length)
function trip(code,dir=1){
  const plan=unionJourney(code,dir,true,true)
  return new Simulation(new Course(plan.line,dir,unionTracks(plan.line)),plan,'ride')
}
function render(engine,frame,seconds){
  const n=Math.floor(engine.rate*seconds)
  const l=new Float32Array(n),r=new Float32Array(n)
  for(let i=0;i<n;i+=128){
    if(i%1024===0){
      const t=i/engine.rate
      engine.receive({...frame,at:frame.at+t,position:frame.position+t*frame.speed})
    }
    engine.render(l,r,i,Math.min(128,n-i))
  }
  assert.ok(l.every(x=>Math.abs(x)<=.931)&&r.every(x=>Math.abs(x)<=.931))
  return l
}
function tone(x,f){
  let a=0,b=0
  for(let i=0;i<x.length;i++){
    const phase=i*2*Math.PI*f/hz
    a+=x[i]*Math.sin(phase)
    b+=x[i]*Math.cos(phase)
  }
  return Math.hypot(a,b)*2/x.length
}

test('both directions of every service have playable speech, including terminals',()=>{
  const pa=mixer('NYCL',hz).pa
  const required=new Set(['here','last','next','close'])
  for(const route of routes)for(const dir of [-1,1]){
    const {line}=unionJourney(route,dir,false,true)
    required.add(line.code)
    for(const stop of line.stops)required.add(stop.code)
  }
  for(const key of required){
    assert.ok(index.regions[key],key)
    const [start,n]=index.regions[key]
    assert.ok(n>index.rate*.2&&start+n<=pa.samples.length,key)
    assert.ok(pa.samples.subarray(start,start+n).some(s=>s!==255&&s!==127),key)
  }
  assert.equal(new DataView(speech.pcm).getUint16(20,true),7)
})

test('the standard bank uses the full 50th Street door warning without a tempo change',()=>{
  const source=index.recordings.close
  assert.deepEqual(source,{freesound:187315,start:2.76,end:5.177})
  assert.equal(index.regions.close[1],Math.round((source.end-source.start)*index.rate))
  const mix=mixer('NYCL',hz)
  const frame=acousticFrame(trip('L'),'passenger',false,1,1)
  mix.receive(frame)
  mix.event({name:'close',at:0,side:1})
  const chime=mix.voices.find(v=>v.region===mix.regions.chime)
  const duration=index.regions.close[1]/index.rate
  assert.ok(chime.begin>duration&&chime.begin+chime.frames/(mix.rate*mix.ratio)<3.6)
  render(mix,{...frame,phase:'closing'},2.2)
  assert.deepEqual(mix.pa.queue,['close'])
  assert.equal(mix.pa.cursor,Math.round(2.2*index.rate))
  render(mix,{...frame,phase:'closing',at:2.2},.23)
  assert.deepEqual(mix.pa.queue,[])
})

test('SMEE cars have a single two-note closing chime, no opening chime and no PA even if sent a bank',()=>{
  for(const key of ['R46','H','Mb','Z','R68A']){
    const train=getTrainSpec(key)
    assert.match(train.series,/^R(46|62A?|68A?)$/)
    const line={train,code:'NYC6'}
    assert.equal(soundVehicle(line).motor,'cam')
    for(const rate of [1,2,4]){
      const mix=mixer(line,hz)
      mix.receive({type:'pa',bank:speech})
      const frame={type:'frame',phase:'open',dwell:8.5,rate,next:'636',destination:'640',at:0,position:0}
      mix.receive(frame)
      const sounds=[]
      mix.play=(...args)=>sounds.push(args)
      for(const name of ['unlock','opened','depart','approach'])mix.event({name,at:0,side:1})
      assert.ok(!sounds.some(([name])=>/chime/i.test(name)))
      mix.event({name:'close',at:1,side:1})
      const chimes=sounds.filter(([name])=>/chime/i.test(name))
      const key=rate===4?'oldChimeFast':'oldChime'
      assert.deepEqual(chimes.map(c=>c[0]),[key])
      const {start,frames,samples}=mix.regions[key]
      const x=Float32Array.from(samples.subarray(start*2,(start+frames)*2).filter((_,i)=>i%2===0),v=>v/32768)
      assert.ok(tone(x.subarray(hz*.1,hz*.32),665)>.06)
      const second=rate===4?.4:.95
      assert.ok(tone(x.subarray(hz*second,hz*(second+.25)),532)>.06)
      assert.equal(mix.pa,undefined)
    }
  }
})

test('PA follows actual calls, direction, held doors and automatic close, including a late bank',()=>{
  for(const [route,dir,next] of [['4',1,'640'],['4',-1,'631'],['L',1,'L05'],['L',-1,'L02']]){
    const sim=trip(route,dir)
    sim.dwell=32
    const mix=mixer(sim.course.line,hz)
    const state=()=>acousticFrame(sim,'passenger',false,.74,1)
    mix.receive(state())
    assert.deepEqual(mix.pa.queue,['NYC'+route,sim.final.stop.code,'next',next])
    const lead=mix.pa.warningLead
    sim.dwell=lead
    sim.platformHold=true
    mix.receive(state())
    assert.equal(mix.pa.warned,false)
    sim.platformHold=false
    mix.receive(state())
    assert.deepEqual(mix.pa.queue,['close'])
    // The door command lands during the tail of the original warning.
    // It must not restart the sample or cut off "please".
    render(mix,state(),lead)
    const cursor=mix.pa.cursor
    assert.ok(cursor>index.rate*2.25)
    mix.event({name:'close',at:lead,side:1})
    assert.equal(mix.pa.cursor,cursor)
    const chime=mix.voices.find(v=>v.region===mix.regions.chime)
    assert.ok(chime.begin>index.regions.close[1]/index.rate&&chime.begin<lead+.4)
    render(mix,{...state(),phase:'closing',at:lead},.16)
    assert.deepEqual(mix.pa.queue,[])
    mix.receive({...state(),phase:'driving'})
    mix.event({name:'approach',side:1,at:20})
    assert.deepEqual(mix.pa.queue,['here',next])
    mix.receive({...state(),phase:'driving',approaching:true})
    mix.receive({type:'pa',bank:speech})
    assert.deepEqual(mix.pa.queue,[])
  }
})

test('manual close takes priority, pause holds speech, terminal and speed rules match the trip',()=>{
  const sim=trip('7')
  sim.mode='drive'
  const mix=mixer(sim.course.line,44100)
  const frame=acousticFrame(sim,'cab',false,1,1)
  mix.receive(frame)
  mix.event({name:'close',at:0,side:1})
  assert.deepEqual(mix.pa.queue,['close'])
  render(mix,{...frame,phase:'closing'},.2)
  const at=mix.pa.cursor
  assert.ok(at>0)
  const muted=render(mix,{...frame,phase:'closing',paused:true},.25)
  assert.equal(mix.pa.cursor,at)
  assert.equal(rms(muted.subarray(8000)),0)
  mix.receive({...frame,phase:'driving'})
  mix.event({name:'approach',at:42,side:1})
  assert.deepEqual(mix.pa.queue,['here',sim.final.stop.code,'last'])
  mix.receive({...frame,phase:'driving',announcements:false})
  assert.deepEqual(mix.pa.queue,[])
  for(const rate of [2,4]){
    mix.receive({...frame,rate})
    mix.event({name:'close',at:56,side:1})
    assert.deepEqual(mix.pa.queue,[])
  }
})

test('same route changes voice with stock, while disabling speech preserves effects',()=>{
  const demo=(series,announcements)=>ride({code:'NYC6',station:'635',series,announcements,seconds:9,hz}).l
  for(const series of ['R62A','R142']){
    const on=demo(series,true),off=demo(series,false)
    const diff=on.map((v,i)=>v-off[i])
    if(series==='R62A')assert.equal(rms(diff),0)
    else {
      assert.ok(rms(diff.subarray(.5*hz,2*hz))>.025)
      assert.ok(rms(diff.subarray(3.1*hz,4.7*hz))>.025)
    }
    assert.ok(rms(off.subarray(hz*5.4,hz*5.9))>.025)
    assert.ok(rms(off.subarray(hz*8.32,hz*8.63))>.025)
  }
})

test('propulsion follows series and car numbers, with distinct powered and coasting spectra',()=>{
  const state=acousticFrame(trip('L'),'passenger',false,.74,1)
  const frame={...state,speed:5,doors:0,station:0,clearance:400,phase:'driving',announcements:false}
  for(const [key,motor,carrier] of [
    ['Y','onix',1290],['E','onix',1290],['R160A','onix',1290],['F','siemens',400],
    ['R160B','siemens',400],['I','adtranz',1000],['T','adtranz',1000],['N','adtranz',1000],
    ['R179','mitrac'],['G','optonix'],['C','optonix'],['S','optonix'],
  ]){
    const line={code:'NYCL',train:getTrainSpec(key)}
    assert.equal(soundVehicle(line).motor,motor)
    const mix=mixer(line,hz)
    assert.equal(mix.linear,false)
    assert.ok(mix.pa)
    const on=render(mix,{...frame,power:1},1.4).subarray(hz*.4)
    assert.ok(rms(on)>.01)
    if(carrier){
      const off=render(mixer(line,hz),{...frame,power:0},1.4).subarray(hz*.4)
      const braking=render(mixer(line,hz),{...frame,power:0,brake:1},1.4).subarray(hz*.4)
      assert.ok(tone(on,carrier)>3*tone(off,carrier),key)
      assert.ok(tone(braking,carrier)>2*tone(off,carrier),key)
    }
  }
})

test('the listener follows physical platforms, bridge spans, walking and distance from the train',()=>{
  const sim=trip('N')
  const span=citySpans(sim.course).find(s=>s.kind==='manhattan')
  const frame=ear=>acousticFrame(sim,'platform',false,1,1,0,Infinity,{ear})
  const mid=frame((span.from+span.to)/2)
  assert.equal(mid.bridge,1)
  assert.equal(mid.tunnel,0)
  const station=frame(sim.current.d)
  assert.equal(station.station,1)
  assert.equal(station.bridge,0)
  const mix=mixer(sim.course.line,hz)
  const steps=[]
  const play=mix.play.bind(mix)
  mix.play=(key,...args)=>{if(key.startsWith('step'))steps.push(key);play(key,...args)}
  mix.receive(station)
  for(let i=1;i<=12;i++)mix.receive({...station,at:i*.2,walked:i*.25})
  assert.equal(steps.length,4)
  assert.equal(new Set(steps).size,4)
  mix.receive({...station,camera:'passenger',walked:200})
  assert.equal(steps.length,4)
  const far=render(mix,{...station,separation:120},.9)
  assert.ok(mix.proximity<.1)
  assert.ok(rms(far.subarray(hz*.6))>.005)
  render(mix,mid,1)
  assert.ok(mix.bridge>.995&&mix.loop.street.left>0)
})

function mockAudioBrowser(t){
  const calls=[],posts=[]
  const fetch=globalThis.fetch,worklet=globalThis.AudioWorkletNode
  t.after(()=>{
    globalThis.fetch=fetch
    if(worklet)globalThis.AudioWorkletNode=worklet
    else delete globalThis.AudioWorkletNode
  })
  globalThis.fetch=async path=>{
    calls.push(path)
    return new Response(file(path.slice(7)))
  }
  globalThis.AudioWorkletNode=class{
    port={postMessage:msg=>posts.push(msg),close(){}}
    connect(){}
    disconnect(){}
  }
  const context={audioWorklet:{async addModule(){}}}
  return {calls,posts,context}
}

test('the browser never fetches speech for SMEE, even when the setting is on',async t=>{
  const {context,posts,calls}=mockAudioBrowser(t)
  const audio=new RailAudio(context,trip('6').course.line)
  await audio.init()
  assert.ok(audio.ready)
  audio.dispose()
  assert.deepEqual(posts.map(m=>m.type),['bank','dispose'])
  assert.deepEqual(calls.sort(),['/audio/field.wav','/audio/nyc.json','/audio/nyc.wav','/audio/regions.json'])
})

test('a transfer switches propulsion and PA without downloading or decoding a second bank',async t=>{
  const {context,posts,calls}=mockAudioBrowser(t)
  const local=trip('6').course.line,express=trip('4').course.line,other=trip('5').course.line
  const audio=new RailAudio(context,local)
  await audio.init()
  audio.prepareTrain(express.train)
  audio.changeLine(express)
  await new Promise(resolve=>setImmediate(resolve))
  audio.changeLine(local)
  audio.changeLine(other)
  assert.equal(calls.filter(path=>path.endsWith('pa.wav')).length,1)
  assert.equal(calls.length,new Set(calls).size)
  assert.equal(posts.filter(m=>m.type==='bank').length,1)
  assert.equal(posts.filter(m=>m.type==='pa').length,1)
  const mix=mixer(local,hz)
  const bank=mix.regions
  let samples
  for(const msg of posts.slice(1)){
    mix.receive(msg)
    if(msg.type==='vehicle'){
      assert.equal(mix.motor,msg.vehicle.motor)
      assert.equal(mix.route,msg.vehicle.route)
      if(msg.vehicle.motor==='cam')assert.equal(mix.pa,undefined)
    }
    if(mix.pa){
      samples??=mix.pa.samples
      assert.equal(mix.pa.samples,samples)
    }
  }
  assert.equal(mix.regions,bank)
  assert.equal(mix.pa.route,other.code)
  assert.ok(rms(render(mix,acousticFrame(trip('5'),'passenger',false,1,1),.2))>0)
  audio.dispose()
})

test('a close pressed while the worklet starts uses the already downloaded original call',async t=>{
  const {context,posts}=mockAudioBrowser(t)
  const sim=trip('L')
  sim.mode='drive'
  const audio=new RailAudio(context,sim.course.line)
  const loading=audio.init()
  sim.events=name=>audio.event(name,sim)
  sim.useDoor()
  sim.step(.3)
  audio.update(sim,'passenger',false,1,1)
  await loading
  assert.deepEqual(posts.map(m=>m.name??m.type),['bank','pa','frame','close'])
  assert.deepEqual(posts[1].bank.index.recordings.close,index.recordings.close)
  const mix=mixer(sim.course.line,hz)
  mix.pa=undefined
  for(const message of posts)mix.receive(message)
  assert.deepEqual(mix.pa.queue,['close'])
  const chime=mix.voices.find(v=>v.region===mix.regions.chime)
  assert.ok(chime.begin>sim.elapsed+index.regions.close[1]/index.rate)
  audio.dispose()
})
