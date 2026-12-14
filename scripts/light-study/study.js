import {DefaultLoadingManager} from 'three'
import {Course} from '../../src/course.ts'
import {RailWorld} from '../../src/scene/world.ts'
import {solarPosition} from '../../src/scene/solar.ts'
import {Simulation} from '../../src/simulation.ts'
import {nycNetwork} from '../../src/trip-planner.ts'
import {unionTracks} from '../../src/union.ts'
import {prefs} from '../../src/preferences.ts'
import {bulletSvg} from '../../src/nyc-brand.ts'
const el=id=>document.getElementById(id)
async function start(){
  // Unpack only the local resources supplied by the study builder. Three
  // handles models and images. Compressed map tiles use fetch directly.
  const files=new Map(),original=window.fetch.bind(window)
  for(const block of document.querySelectorAll('script[data-file]')){
    const raw=block.textContent.trim()
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
    files.set(block.dataset.file,URL.createObjectURL(new Blob([bytes],{type:block.dataset.mime})))
    block.remove()
  }
  DefaultLoadingManager.setURLModifier(url=>files.get(url)??url)
  window.fetch=(url,...rest)=>original(files.get(url)??url,...rest)
  document.title='Light study · NYC Subway Sim'
  prefs.quality='auto'
  prefs.light='real'
  prefs.shake=false
  const net=nycNetwork(),line=net.NYC7
  const course=new Course(line,1,unionTracks(line))
  const sim=new Simulation(course,{line,start:1,dir:1},'ride')
  // Fixed midsummer day in EDT for reproducible lighting and slider scrubbing.
  const date=Date.UTC(2026,5,21,4)
  const at=el('time')
  let now=Number(at.value),current=0,solar=solarPosition(date+now*60000)
  const world=new RailWorld(el('stage'),sim,net,'exterior',undefined,{sample:()=>solar})
  const shots=[
    [19100,'exterior'],[18486,'window'],[course.stations[15].d,'exterior'],
    [18604,'cab'],[course.stations[15].d,'passenger'],[16390,'front'],
    [course.stations[4].d,'window'],[19259,'window']
  ]
  function shot(index){
    current=index
    const [d,mode]=shots[index]
    // The mosaic sits slightly behind the normal boarding mark.
    sim.position=index===6?d-.985:d
    sim.current=course.stations.findLast(s=>s.d<=d)
    sim.target=course.stations[sim.current.index+1]
    sim.doors=index===2||index===4?1:0
    sim.phase=sim.doors?'open':index===6?'stopped':'driving'
    sim.speed=sim.stopped?0:14;sim.notch=sim.stopped?-4:0
    world.switchTo(mode)
    if(mode==='passenger')world.passengerChoice(1,false)
    if(index===0)world.look(-303,-90)
    if(mode==='window'){
      world.passengerChoice(1,false)
      world.walk(.43,-.24)
      world.look(17,-9)
    }
    if(index===3)world.look(0,-52)
    for(const button of document.querySelectorAll('[data-id]'))button.setAttribute('aria-pressed',String(+button.dataset.id===index))
  }
  shot(0)
  await world.open(text=>{el('status').textContent=text})
  shot(0)
  window.fetch=original
  el('loading').hidden=true
  el('mark').innerHTML=bulletSvg('7')
  let frame=0,playing=false,previous=0
  function show(ts){
    frame=0
    if(playing){
      const dt=Math.min(.1,(ts-previous)/1000)
      now=(now+dt*24)%1440;at.value=String(Math.floor(now));sim.elapsed+=dt
    }
    previous=ts
    solar=solarPosition(date+now*60000)
    el('at').textContent=[Math.floor(now/60),Math.floor(now%60)].map(v=>String(v).padStart(2,'0')).join(':')
    el('alt').textContent=solar.elevation.toFixed(1)+'°'
    world.render(ts)
    if(playing)draw()
  }
  function draw(){if(!frame)frame=requestAnimationFrame(show)}
  world.onDrag=draw
  window.onresize=()=>{world.resize();draw()}
  at.oninput=()=>{now=Number(at.value);draw()}
  el('play').onclick=()=>{playing=!playing;previous=performance.now();el('play').textContent=playing?'Pause':'Play day';draw()}
  el('reset').onclick=()=>{shot(current);draw()}
  for(const b of document.querySelectorAll('[data-id]'))b.onclick=()=>{shot(+b.dataset.id);draw()}
  for(const b of document.querySelectorAll('[data-at]'))b.onclick=()=>{at.value=String(now=+b.dataset.at);draw()}
  addEventListener('pagehide',e=>{if(!e.persisted){world.dispose();for(const url of files.values())URL.revokeObjectURL(url)}})
  draw()
}
start().catch(e=>{console.error(e);el('loading').hidden=false;el('status').textContent='The scene needs WebGL 2. '+e.message})
