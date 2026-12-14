import {DefaultLoadingManager,Vector3} from 'three'
import {Course} from '../../src/course.ts'
import {RailWorld} from '../../src/scene/world.ts'
import {standingZ} from '../../src/scene/aisle.ts'
import {Simulation} from '../../src/simulation.ts'
import {clamp} from '../../src/lines.ts'
import {nycNetwork} from '../../src/trip-planner.ts'
import {unionTracks} from '../../src/union.ts'
import {prefs} from '../../src/preferences.ts'
import {bulletSvg} from '../../src/nyc-brand.ts'

const el=id=>document.getElementById(id)
async function assets(){
  const files=new Map()
  for(const block of document.querySelectorAll('script[data-file]')){
    const raw=block.textContent.trim()
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
    block.remove()
    const blob=new Blob([bytes],{type:block.dataset.mime})
    const asset=block.hasAttribute('data-gzip')?
      await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':blob.type}}).blob():blob
    files.set(block.dataset.file,URL.createObjectURL(asset))
  }
  return files
}

async function start(){
  document.title='R211T walkthrough · NYC Subway Sim'
  el('bullet').innerHTML=bulletSvg('G')
  prefs.quality='auto'
  prefs.light='day'
  prefs.shake=false
  const net=nycNetwork(),line=net.NYCG
  const first=line.stops.length-8
  const course=new Course(line,1,unionTracks(line))
  const sim=new Simulation(course,{line,start:first,dir:1},'ride')
  const world=new RailWorld(el('stage'),sim,net,'passenger')
  const files=await assets(),original=window.fetch
  DefaultLoadingManager.setURLModifier(url=>files.get(url)??url)
  window.fetch=(url,...rest)=>original(files.get(url)??url,...rest)
  try{await world.open(text=>{el('status').textContent=text})}
  finally{window.fetch=original}
  addEventListener('pagehide',e=>{
    if(!e.persisted){
      world.dispose()
      for(const url of files.values())URL.revokeObjectURL(url)
    }
  })

  const train=world.train,count=train.cars.length,eye=new Vector3()
  const cars=Array.from({length:count},(_,index)=>{
    const button=document.createElement('button')
    button.textContent=String(index+1)
    button.setAttribute('aria-label','Go to car '+(index+1))
    button.onclick=()=>visit(index)
    el('cars').appendChild(button)
    return button
  })
  const controls=new Map(),directionsHeld=new Set()
  const pad=Array.from(document.querySelectorAll('[data-step]'))
  const scenes=Array.from(document.querySelectorAll('[data-stop]'))
  let previousCar=-1,frame=0,last=0
  function move(down,dt){
    const forward=Number(down.has('s'))-Number(down.has('w'))
    const across=Number(down.has('d'))-Number(down.has('a'))
    world.walk(forward*1.57*dt,across*dt)
  }
  function updatePosition(){
    const n=world.car
    if(n!==previousCar){
      previousCar=n
      el('car').textContent='Car '+(n+1)+' of '+count
      el('number').textContent=String(Number(line.train.number)+n)
      cars.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    }
    // Project the actual rendered eye back onto the occupied car, so the
    // marker also follows the camera blend through the curved connections.
    const z=train.cars[n].worldToLocal(eye.copy(world.camera.position)).z
    el('marker').style.left=(n+clamp(.5+z/train.length,0,1))*100/count+'%'
  }
  function show(ts){
    frame=0
    if(controls.size){
      const dt=Math.min(.12,Math.max(0,(ts-last)/1000))
      move(directionsHeld,dt)
      for(const input of controls.values())input.duration+=dt
      draw()
    }
    last=ts
    world.render(ts)
    updatePosition()
  }
  function draw(){if(!frame)frame=requestAnimationFrame(show)}
  function held(){
    directionsHeld.clear()
    for(const input of controls.values())directionsHeld.add(input.key)
    for(const button of pad)button.classList.toggle('held',directionsHeld.has(button.dataset.step))
    draw()
  }
  function press(id,key){
    if(controls.has(id))return
    if(!controls.size)last=performance.now()
    controls.set(id,{key,duration:0})
    held()
  }
  function lift(id,tap=true){
    const input=controls.get(id)
    if(!input)return
    controls.delete(id)
    held()
    // A tap can finish before the first rendered frame. Give it a short
    // step without adding speed to a held button or a long key press.
    if(tap&&input.duration<.16&&!directionsHeld.has(input.key)){
      move(new Set([input.key]),.16-input.duration)
    }
  }
  function release(){
    controls.clear()
    held()
  }
  function visit(n){
    release()
    world.passengerChoice(n,false)
    // Face the next open passage, three metres back from the joint.
    // The first car has the operator's desk at that end, so stay at its
    // rearmost doorway and look along the saloon instead.
    if(n>0)world.walk(-train.length/2+3-standingZ(train,n,sim.current.side,false),.035)
    draw()
  }
  function place(offset){
    const stop=course.stations[first+offset]
    sim.position=stop.d
    sim.current=stop
    sim.target=course.stations[stop.index+1]
    scenes.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stop===offset)))
    draw()
  }
  for(const b of scenes)b.onclick=()=>place(+b.dataset.stop)
  const reset=()=>{
    place(0)
    world.switchTo('passenger')
    visit(Math.floor(count/2))
  }
  el('reset').onclick=reset
  world.onDrag=draw
  addEventListener('resize',()=>{world.resize();draw()})
  addEventListener('blur',release)
  const directions={KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const key=directions[e.code]
    if(key){e.preventDefault();press(e.code,key)}
    else if(!e.repeat&&e.code==='KeyR')reset()
    else if(!e.repeat&&/^[1-5]$/.test(e.key))visit(Number(e.key)-1)
  })
  addEventListener('keyup',e=>lift(e.code))
  for(const b of pad){
    b.onpointerdown=e=>{
      if(e.button!==0)return
      b.setPointerCapture(e.pointerId)
      press(e.pointerId,b.dataset.step)
    }
    b.onpointerup=e=>lift(e.pointerId)
    b.onpointercancel=b.onlostpointercapture=e=>lift(e.pointerId,false)
    b.onclick=e=>{
      if(e.detail===0){
        move(new Set([b.dataset.step]),.16)
        draw()
      }
    }
  }
  reset()
  el('controls').hidden=false
  el('loading').hidden=true
}
start().catch(error=>{
  console.error(error)
  el('status').textContent='Open this file in a browser with WebGL 2. '+error.message
})
