// The same course, walking controller, day clock and city as the simulator.
// No external service, rendered panorama or alternate landmark placement.
import {DefaultLoadingManager} from 'three'
import {Course} from '../../src/course.ts'
import {unionJourney,unionTracks} from '../../src/union.ts'
import {RailWorld} from '../../src/scene/world.ts'
import {lookouts} from '../../src/scene/nyc-lookouts.ts'
import {solarPosition} from '../../src/scene/solar.ts'
import {outdoorRailRise} from '../../src/nyc-atlas.ts'
import {streetHeight} from '../../src/nyc-land.ts'
import {inspection} from '../union-study/trip.js'
import {prefs} from '../../src/preferences.ts'

const stations=[
  {id:'R03',route:'W',dir:1,name:'Astoria Blvd',area:'Queens',platform:'West platform',color:'#fccc0a',detail:'RFK Bridge & Midtown'},
  {id:'718',route:'7',dir:-1,name:'Queensboro Plaza',area:'Queens',platform:'Upper level',color:'#e585ed',detail:'Silvercup Studios & Queensboro Bridge'},
  {id:'F22',route:'F',dir:1,name:'Smith–9 Sts',area:'Brooklyn',platform:'North end',color:'#ff8b44',detail:'Lower Manhattan & Culver Viaduct'},
  {id:'D43',route:'Q',dir:-1,name:'Coney Island–Stillwell Av',area:'Brooklyn',platform:'Terminal',color:'#fccc0a',detail:'Wonder Wheel & train shed'},
  {id:'702',route:'7',dir:1,name:'Mets–Willets Point',area:'Queens',platform:'Roosevelt Av',color:'#e585ed',detail:'Citi Field, Unisphere & US Open'},
  {id:'D42',route:'Q',dir:-1,name:'West 8 St–NY Aquarium',area:'Brooklyn',platform:'Brighton Line',color:'#fccc0a',detail:'Cyclone, Parachute Jump & Atlantic'},
  {id:'414',route:'4',dir:1,name:'161 St–Yankee Stadium',area:'Bronx',platform:'River Av',color:'#3acc7b',detail:'Yankee Stadium & Gate 6'},
  {id:'116',route:'1',dir:1,name:'125 St',area:'Manhattan',platform:'Broadway',color:'#ff504d',detail:'Riverside Church & Manhattanville'},
  {id:'H08',route:'A',dir:-1,name:'Beach 44 St',area:'Queens',platform:'Arverne',color:'#69a9ff',detail:'Arverne East Nature Preserve'},
  {id:'H09',route:'A',dir:-1,name:'Beach 36 St',area:'Queens',platform:'Edgemere',color:'#69a9ff',detail:'Rockaway Beach & Atlantic Ocean'},
  {id:'716',route:'7',dir:1,name:'33 St–Rawson St',area:'Queens',platform:'Sunnyside',color:'#e585ed',detail:'Long Island City & Midtown'},
  {id:'714',route:'7',dir:1,name:'46 St–Bliss St',area:'Queens',platform:'Sunnyside',color:'#e585ed',detail:'Queens Boulevard viaduct'},
  {id:'H04',route:'A',dir:-1,name:'Broad Channel',area:'Queens',platform:'Noel Road',color:'#69a9ff',detail:'Jamaica Bay & Cross Bay Bridge'},
  {id:'M16',route:'J',dir:-1,name:'Marcy Av',area:'Brooklyn',platform:'Broadway',color:'#e4ab73',detail:'Williamsburg Bridge & bank dome'}
]
const $=id=>document.getElementById(id)
const bar=$('clock'),panel=$('overlay'),help=$('about')
const chooser=$('chooser')
const nav=stations.map((site,i)=>{
  const b=document.createElement('button')
  b.dataset.site=i
  b.setAttribute('aria-pressed','false')
  const route=document.createElement('span'),name=document.createElement('span')
  const detail=document.createElement('small'),key=document.createElement('kbd')
  route.className='line'
  route.textContent=route.dataset.route=site.route
  name.textContent=site.name
  detail.textContent=site.detail
  name.append(detail)
  if(i<10)key.textContent=(i+1)%10
  b.append(route,name,key)
  $('list').append(b)
  return b
})
const keys=new Set(),assets=new Map()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let world,sim,arrival,views=[],active=-1,index=0,busy=true,dirty=true,paused=reduced
let previous=0,time=+bar.value,minute=-1,heading=-1
let hintTimer,tapTimer,lastTap=0

// Each URL is retained across station changes. Discard base64 text as
// soon as its bytes have been decoded to keep the file viewer lightweight.
async function unpack(){
  DefaultLoadingManager.setURLModifier(url=>assets.get(url)??url)
  for(const node of document.querySelectorAll('script[data-path]')){
    const {path,mime}=node.dataset,text=node.textContent.trim()
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0))
    let file=new Blob([bytes],{type:mime})
    if(node.hasAttribute('data-gzip')){
      const raw=file.stream().pipeThrough(new DecompressionStream('gzip'))
      file=await new Response(raw,{headers:{'Content-Type':mime}}).blob()
    }
    assets.set(path,URL.createObjectURL(file))
    node.remove()
  }
}

const localDay=Date.UTC(2026,5,21,4)
let second=-1,sun
const sky={sample(){
  const s=Math.floor(time*60)
  if(s!==second){sun=solarPosition(localDay+1000*s);second=s}
  return sun
}}
function dial(){
  const m=Math.floor(time)
  if(m===minute)return
  minute=m
  const h=Math.floor(m/60),label=(h%12||12)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM')
  bar.value=m
  bar.setAttribute('aria-valuetext',label)
  bar.style.setProperty('--now',100*(m-bar.min)/(bar.max-bar.min)+'%')
  $('time').textContent=label
  const night=sky.sample().elevation<0
  $('sun').style.display=night?'none':'block'
  $('moon').style.display=night?'block':'none'
}

function compass(){
  const deg=((Math.round(-world.camera.rotation.y*180/Math.PI)%360)+360)%360
  if(deg===heading)return
  heading=deg
  const n=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(deg/22.5)%16]
  $('azimuth').textContent=String(deg).padStart(3,'0')+'° '+n
  $('north').style.transform='rotate('+-deg+'deg)'
}
function reset(i=index){
  if(!views.length)return
  index=(i+views.length)%views.length
  const site=stations[active],preset=views[index],course=sim.course
  const stock=[...world.train.cars,...world.contacts]
  let shot,height=outdoorRailRise(site.id),platform=site.platform
  if(preset.window){
    const st=arrival.current,car=Math.floor(world.train.cars.length/2)
    // This isolated study holds a real car on the curve. The live
    // simulator uses the same lens but continues to move along the line.
    sim.current=course.stations[st.index-1];sim.target=st
    sim.phase='driving';sim.doors=0
    sim.position=st.d-234-(course.carCentres(st.d)[car]-st.d)
    for(const obj of stock)if(!obj.parent)world.scene.add(obj)
    world.switchTo('window')
    world.passengerChoice(car,false)
    shot=world.showWindowLookout()
    height=-streetHeight(course,shot.d)
    platform='7 train window'
  }else{
    Object.assign(sim,arrival)
    for(const obj of stock)if(obj.parent)obj.removeFromParent()
    if(world.mode!=='platform')world.switchTo('platform')
    shot=world.showLookout(preset.shot,true)
  }
  $('height').textContent=site.id==='F22'?'87.5 ft to rail base':
    '≈ '+(height/.3048).toFixed(1)+' ft to railhead'
  $('landmark').textContent=shot.name
  $('area').textContent=[site.area,platform].join('  ·  ')
  $('steps').textContent=(index+1)+' / '+views.length
  $('prev').title=views[(index+views.length-1)%views.length].name
  $('next').title=views[(index+1)%views.length].name
  document.body.dataset.view=index
  dirty=true
}
function hint(){
  clearTimeout(hintTimer)
  $('hint').classList.remove('gone')
  hintTimer=setTimeout(()=>$('hint').classList.add('gone'),6800)
}
function hide(){
  panel.hidden=!panel.hidden
  $('restore').hidden=!panel.hidden
  if(panel.hidden)$('stage').focus({preventScroll:true})
}
function freeze(){
  $('play').setAttribute('aria-label',paused?'Play motion':'Pause motion')
  $('symbol').setAttribute('d',paused?'M7 5v14l11-7Z':'M8 5v14m8-14v14')
  previous=0
}
function zoom(step){
  if(busy)return
  world.zoom(step)
  dirty=true
}
function captureGestures(canvas){
  let x=0,y=0,valid=false
  canvas.addEventListener('pointerdown',e=>{
    valid=e.isPrimary&&e.button===0
    if(!valid)clearTimeout(tapTimer)
    x=e.clientX;y=e.clientY
  })
  canvas.addEventListener('pointermove',e=>{
    if(Math.hypot(e.clientX-x,e.clientY-y)>5)valid=false
  })
  canvas.addEventListener('pointercancel',()=>{valid=false})
  canvas.addEventListener('pointerup',e=>{
    if(!e.isPrimary||!valid||busy)return
    valid=false
    const now=performance.now()
    if(now-lastTap<315){
      clearTimeout(tapTimer);reset();lastTap=0
    }else{
      lastTap=now;tapTimer=setTimeout(hide,320)
    }
  })
  // RailWorld's default double click returns to the boarding edge.
  // In this study restore the current landmark, keeping the same eye height.
  canvas.addEventListener('dblclick',()=>{clearTimeout(tapTimer);if(!busy)reset()})
}

async function open(n,first=false){
  if(!first&&(busy||!stations[n]))return
  if(active===n){reset(0);return}
  const site=stations[n]
  keys.clear();busy=true;clearTimeout(tapTimer)
  document.body.dataset.ready='false'
  document.documentElement.style.setProperty('--accent',site.color)
  $('destination').textContent=site.name
  $('station').textContent=site.name
  $('counter').textContent='Station '+(n+1)+' of '+stations.length
  $('route').textContent=$('route').dataset.route=site.route
  $('loading').hidden=false
  $('status').textContent='Preparing the platform'
  nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
  if(world){
    world.dispose()
    const old=$('stage')
    old.replaceWith(old.cloneNode(false))
  }
  const {line}=unionJourney(site.route,site.dir,false,true)
  const course=new Course(line,site.dir,unionTracks(line))
  sim=inspection(course,site.route,site.id)
  world=new RailWorld($('stage'),sim,{[line.code]:line},'platform',undefined,sky)
  await world.open(msg=>$('status').textContent=msg)
  const {current,target,phase,doors,position}=sim
  arrival={current,target,phase,doors,position}
  sim.elapsed=75
  active=n
  views=lookouts(course,sim.current,true).map((view,shot)=>({...view,shot}))
  if(site.id==='702')views.splice(1,0,{name:'Unisphere',window:true})
  if(!views.length)throw Error('No platform views at '+site.id)
  captureGestures($('stage'))
  world.onDrag=()=>{dirty=true;$('hint').classList.add('gone')}
  reset(0)
  world.render()
  compass();dial();freeze()
  $('loading').hidden=true
  document.title=site.name+' · Above the tracks'
  document.body.dataset.site=site.id
  document.body.dataset.ready='true'
  if(first)hint()
  busy=false;dirty=false
}
function tick(now){
  const dt=previous?Math.min(.12,(now-previous)*.001):0
  previous=now
  if(!busy&&!document.hidden&&!help.open&&!chooser.open){
    if(!paused){
      sim.elapsed+=dt
      time=Math.min(+bar.max,time+dt/60)
      dial()
    }
    const step=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const forward=step('KeyW','KeyS'),across=step('KeyD','KeyA')
    if(forward||across){
      const stride=(keys.has('ShiftLeft')||keys.has('ShiftRight')?3.6:1.85)*dt/Math.hypot(forward,across)
      world.walk(forward*stride,across*stride,dt);dirty=true
    }
    if(!paused||dirty){
      world.render(now);compass();dirty=false
    }
  }
  requestAnimationFrame(tick)
}
function bind(){
  if(matchMedia('(pointer:coarse)').matches)$('hint').textContent='Drag to look · Pinch to zoom · Tap to hide'
  const change=i=>{
    if(chooser.open)chooser.close()
    open((i+stations.length)%stations.length).catch(reportErrorMessage)
  }
  $('select').onclick=()=>{
    if(busy)return
    keys.clear();clearTimeout(tapTimer)
    chooser.showModal()
    nav[active].focus()
    nav[active].scrollIntoView({block:'center'})
  }
  $('dismiss').onclick=()=>chooser.close()
  chooser.onclick=e=>{
    if(e.target!==chooser)return
    const q=chooser.getBoundingClientRect()
    if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)chooser.close()
  }
  chooser.onclose=()=>{previous=0;dirty=true}
  for(const button of nav)button.onclick=()=>change(Number(button.dataset.site))
  $('back').onclick=()=>change(active-1)
  $('forward').onclick=()=>change(active+1)
  $('play').onclick=()=>{paused=!paused;freeze()}
  $('light').onclick=()=>{
    time=[345,660,1040,1182,1244,1350].find(v=>v>time+1)??345
    dial();dirty=true
  }
  bar.oninput=()=>{time=+bar.value;dial();dirty=true}
  bar.onchange=()=>bar.blur()
  $('closer').onclick=()=>zoom(-5)
  $('wider').onclick=()=>zoom(5)
  $('next').onclick=()=>reset(index+1)
  $('prev').onclick=()=>reset(index-1)
  $('center').onclick=()=>reset()
  $('hide').onclick=$('restore').onclick=hide
  $('help').onclick=()=>{keys.clear();help.showModal()}
  $('close').onclick=()=>help.close()
  help.onclose=()=>{previous=0;dirty=true}
  const fullscreen=$('fullscreen')
  // Preserve native Space activation for buttons reached by Tab. A
  // pointer click should leave the game shortcuts on the scene.
  panel.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button&&e.detail&&button===document.activeElement)button.blur()
  })
  if(!document.fullscreenEnabled)fullscreen.hidden=true
  fullscreen.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
  addEventListener('blur',()=>{keys.clear();previous=0})
  addEventListener('resize',()=>{world?.resize();dirty=true})
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('keydown',e=>{
    if(busy||help.open||e.metaKey||e.ctrlKey||e.altKey)return
    if(!e.repeat&&/^Digit[0-9]$/.test(e.code)){
      nav[(Number(e.code.slice(-1))+9)%10]?.click()
      return
    }
    if(chooser.open)return
    if(e.target===bar&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.code))return
    if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return
    if(/^(Key[WASD]|ShiftLeft|ShiftRight)$/.test(e.code)){keys.add(e.code);return}
    const target={KeyL:'select',KeyH:'hide',KeyF:'fullscreen',KeyR:'center',KeyT:'light',KeyO:'next',Space:'play',
      ArrowLeft:'prev',ArrowRight:'next',Minus:'wider',Equal:'closer',Slash:'help'}[e.code]
    if(e.code==='Escape'&&panel.hidden)hide()
    if(target){e.preventDefault();if(!e.repeat||['wider','closer'].includes(target))$(target).click()}
  })
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    world?.dispose()
    for(const url of assets.values())URL.revokeObjectURL(url)
  })
}
async function start(){
  prefs.quality='high';prefs.shake=false;prefs.light='day'
  if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL 2 is unavailable.')
  await unpack()
  bind()
  await open(0,true)
  requestAnimationFrame(tick)
}
start().catch(reportErrorMessage)
