import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mixer} from '../scripts/audio/render.mjs'
import {acousticEvent,acousticFrame,soundVehicle} from '../src/audio.ts'
import {getTrainSpec} from '../src/train/fleet.ts'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {cityHallTrip} from '../src/trip-planner.ts'
import {unionJourney,unionTracks} from '../src/union.ts'

const hz=24000
const line=key=>({code:'NYCL',train:getTrainSpec(key)})
const rms=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length)

// Render the same sections of track with different throttle or rail conditions.
function render(engine,seconds,settings){
  const n=Math.round(seconds*engine.rate),left=new Float32Array(n),right=new Float32Array(n)
  for(let i=0;i<n;i+=128){
    if(i%512===0){
      const at=i/engine.rate
      const options=typeof settings==='function'?settings(at):settings
      const {speed=5}=options
      engine.receive({type:'frame',at,position:speed*at,speed,rate:1,volume:.8,paused:false,station:0,
        tunnel:1,curve:0,phase:'driving',doors:0,side:1,camera:'passenger',power:0,brake:0,announcements:false,
        drive:false,notch:0,clearance:200,half:80,earOffset:0,passing:Infinity,...options})
    }
    engine.render(left,right,i,Math.min(n-i,128))
  }
  assert.ok(left.every(x=>Math.abs(x)<.931)&&right.every(x=>Math.abs(x)<.931))
  return {left,right}
}

// Average over 40 ms Hann windows to include the slight spread in pitch
// between motors. A single Fourier bin misses the moving wheel resonances.
function band(x,f,rate=hz){
  const samples=Math.round(rate/25)
  let sum=0,count=0
  for(let start=0;start+samples<=x.length;start+=samples){
    let a=0,b=0
    for(let i=0;i<samples;i++){
      const phase=i*2*Math.PI*f/rate
      const sample=x[start+i]*(1-Math.cos(2*Math.PI*i/samples))
      a+=sample*Math.sin(phase)
      b+=sample*Math.cos(phase)
    }
    sum+=a*a+b*b
    count++
  }
  return Math.sqrt(sum/count)*2/samples
}

test('every series has its loaded motor bands and loses them when coasting',()=>{
  for(const [key,speed,f] of [
    ['R46',2.5,306],['R46',3.37,412],['H',2.35,307],['Mb',3.62,324],['Mb',6.25,560],
    ['Z',3.96,344],['R68A',3.96,344],
    ['Y',1,760],['E',2.5,1330],['R160A',5,1290],['F',3,800],['R160B',4,400],
    ['N',3,1000],['I',7.35,667],['T',9,538],['R179',3,1270],['R179',3,1395],
    ['R179',7,1228],['R179',10,1036],
    ['C',2,840],['G',4.85,1095],['S',6.4,1010],
  ]){
    const sample=power=>render(mixer(line(key),hz),.98,{speed,power}).left.subarray(.375*hz)
    const on=band(sample(1),f),off=band(sample(0),f)
    assert.ok(on>.007&&on>1.5*off,key+' at '+f+' Hz, powered '+on+' coasting '+off)
  }
})

test('braking follows a different sequence and hands off to friction near rest',()=>{
  const level=(key,speed,f,brake)=>band(render(mixer(line(key),hz),1,
    {speed,power:1-brake,brake}).left.subarray(.4*hz),f)
  // The R211 switching groups move with rotor speed and slip under torque.
  assert.ok(level('A',4.85,906,1)>3*level('A',4.85,906,0))
  // The R143 switches back to the 1 kHz plateau later during braking.
  assert.ok(level('I',6.55,1000,0)>3*level('I',6.55,1000,1))
  assert.ok(level('T',2.1,828,1)>3*level('T',2.1,1000,1))
  assert.ok(level('I',4,1000,1)>4*level('I',.9,1000,1))
  // MITRAC returns to the split launch band before it reaches 6.1 m/s.
  assert.ok(level('R179',6.1,1080,0)>3*level('R179',6.1,1080,1))
  assert.ok(level('R179',6.1,1410,1)>2*level('R179',6.1,1410,0))
})

test('related inverters share the fundamental with different launch overtones',()=>{
  const level=(key,speed,f)=>band(render(mixer(line(key),hz),1,
    {speed,power:1}).left.subarray(.36*hz),f)
  assert.ok(level('I',.75,878)>3*level('N',.75,878))
  assert.ok(level('T',1.7,2000)>2*level('I',1.7,2000))
  for(const key of ['I','T','N'])assert.ok(level(key,1.7,1000)>.01)
  assert.ok(level('C',2.2,840)>1.45*level('C',.5,840))
  for(const [speed,f] of [[4,2580],[6,2860],[7.5,2475]]){
    const on=level('E',speed,f)
    assert.ok(on>.006&&on>2*level('F',speed,f),'ONIX at '+f+' Hz')
  }
})

test('a new vehicle switches propulsion in the existing mixer, including both R160 inverters',()=>{
  const engine=mixer(line('Y'),44100)
  engine.receive({type:'vehicle',vehicle:soundVehicle(line('Mb'))})
  for(const [number,motor,f] of [[8842,'onix',1330],[8843,'siemens',800],[9102,'siemens',800],[9103,'onix',1330]]){
    const next=line('R160B')
    next.train.number=String(number)
    engine.receive({type:'vehicle',vehicle:soundVehicle(next)})
    assert.equal(engine.motor,motor)
    if(number===8842)engine.receive({type:'event',name:'depart',side:1,at:0})
    const x=render(engine,1,{speed:3,power:1}).left.subarray(44100*.4)
    assert.ok(band(x,f,44100)>2*band(x,f===800?1330:800,44100),String(number))
  }
})

test('squeal follows both trucks, the selected car and a fixed ear on the City Hall loop',()=>{
  const plan=cityHallTrip(unionJourney('6',1,true,true).line)
  const course=new Course(plan.line,1,unionTracks(plan.line))
  const sim=new Simulation(course,plan,'ride')
  const frame=(car,ear)=>acousticFrame(sim,ear===undefined?'passenger':'platform',false,1,1,car,Infinity,{ear})
  sim.position=course.cityHall.edge
  assert.ok(frame(0).wheelCurve>.011&&frame(9).wheelCurve<.003)
  sim.position=course.cityHall.finish+105
  assert.ok(frame(0).wheelCurve<.004&&frame(9).wheelCurve>.011)
  assert.ok(frame(0,sim.position-course.halfTrain).wheelCurve>.011)
  // A short reverse curve under a single coach should retain both contacts.
  const centre=frame(0).position
  course.curvature=d=>Math.abs(d-centre)<course.lengthOfCar/2?Math.sign(d-centre)*.014:0
  const crossover=frame(0)
  assert.ok(Math.abs(crossover.curve)<1e-8&&crossover.wheelCurve>.009)
})

test('slow curves ring without brakes, reverse pan, stay subdued and fade on exit',()=>{
  const curve=(bend,speed=2.6)=>render(mixer(line('Mb'),hz),1.6,t=>({
    speed,curve:typeof bend==='function'?bend(t):bend,
  }))
  const tone=x=>band(x.subarray(.4*hz),2010)
  const straight=curve(0),broad=curve(.002),left=curve(.014),right=curve(-.014)
  assert.ok(tone(left.left)>5*tone(straight.left))
  assert.ok(tone(broad.left)<1.3*tone(straight.left))
  assert.ok(tone(left.left)>1.25*tone(left.right)&&tone(right.right)>1.25*tone(right.left))
  assert.ok(rms(left.left)<1.3*rms(straight.left))
  assert.ok(tone(curve(.014,1.4).left)>.002)
  assert.deepEqual(curve(.014,0).left,curve(0,0).left)
  const exit=curve(t=>t<.7?.014:0).left
  assert.ok(band(exit.subarray(.7*hz,.82*hz),2010)>2*tone(straight.left))
  assert.ok(band(exit.subarray(1.34*hz),2010)<.002)
})

test('each manual cab detent has a short low impact with varied seating, even before departure',()=>{
  const plan=unionJourney('6',1,true,true)
  const sim=new Simulation(new Course(plan.line,1,unionTracks(plan.line)),plan,'drive')
  sim.useDoor()
  sim.step(4)
  const engine=mixer(plan.line,hz),clicks=[]
  engine.play=(key,level,pitch)=>clicks.push({key,level,pitch})
  const send=(camera='cab',paused=false)=>engine.receive(acousticFrame(sim,camera,paused,.8,1))
  send()
  for(const n of [-1,-2,-3,-4,-3,-2,-1,0,-1,0]){
    sim.setNotch(n)
    send()
    send()
  }
  assert.equal(clicks.length,10)
  assert.ok(new Set(clicks.map(c=>c.key)).size>=4)
  assert.ok(clicks.every((c,i)=>c.key!==clicks[i-1]?.key))
  assert.ok(clicks[7].level>clicks[6].level&&clicks[9].pitch<1.02)
  for(const {key} of clicks){
    const {samples,frames}=engine.regions[key]
    assert.ok(frames<.1*hz)
    const x=Float32Array.from({length:frames},(_,i)=>samples[i*2]/32768)
    assert.ok(rms(x.subarray(0,hz*.04))>10*rms(x.subarray(hz*.055)))
    assert.ok(band(x,160)>band(x,1000))
  }
  sim.setNotch(-1);send('window')
  sim.setNotch(-2);send('cab',true)
  sim.setNotch(-3);send()
  sim.switchMode();send()
  assert.equal(clicks.length,10)
  sim.step(2);send()
  // Automatic departure still operates the underfloor contactor.
  assert.deepEqual(clicks.slice(10).map(c=>c.key),['switch'])
})

test('manual buttons click once and holding the handle against the emergency stop does not retrigger it',()=>{
  const plan=unionJourney('6',1,true,true)
  const sim=new Simulation(new Course(plan.line,1,unionTracks(plan.line)),plan,'drive')
  const mix=mixer(plan.line,hz),clicks=[],events=[]
  const frame=(camera='cab')=>mix.receive(acousticFrame(sim,camera,false,1,1))
  sim.events=name=>{
    events.push(name)
    mix.receive(acousticEvent(name,sim))
  }
  mix.play=(key,level,pitch)=>{if(key.startsWith('detent'))clicks.push({key,level,pitch})}
  frame()
  sim.useDoor()
  sim.step(3.58)
  frame()
  // The driver moves the handle in the gap between interlock and frame.
  sim.step(.04)
  for(const notch of [-8,-9,-10,-10,-9]){
    sim.setNotch(notch)
    frame()
  }
  sim.useDoor()
  frame()
  assert.deepEqual(events,['close','lock','brake','unlock'])
  assert.equal(clicks.length,4)
  assert.ok(clicks[0].pitch>clicks[3].pitch&&clicks[3].pitch>clicks[1].pitch)
  assert.ok(clicks[0].level<clicks[1].level&&clicks[1].level<clicks[2].level)
  assert.ok(clicks.every((c,i)=>c.key!==clicks[i-1]?.key))
  frame('passenger')
  mix.receive(acousticEvent('close',sim))
  sim.switchMode()
  frame()
  mix.receive(acousticEvent('unlock',sim))
  assert.equal(clicks.length,4)
})
