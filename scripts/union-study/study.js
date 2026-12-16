import {networkPicker,startingPoint} from './network.js'
import {routeLabel} from '../../src/nyc-atlas.ts'
import {DefaultLoadingManager} from 'three'
import {Course} from '../../src/course.ts'
import {unionJourney,unionTracks} from '../../src/union.ts'
import {selectStock,stockOptions} from '../../src/rolling-stock.ts'
import {setStockPreparation} from '../../src/train/stock.ts'
import {RailWorld} from '../../src/scene/world.ts'
import {RailAudio} from '../../src/audio.ts'
import {routes,unionEntry,transferStation} from '../../src/nyc-selection.ts'
import {WalkControls} from '../../src/nyc-walk.ts'
import {inspection,holdAtArrival} from './trip.js'
import {prefs} from '../../src/preferences.ts'
import {bulletSvg} from '../../src/nyc-brand.ts'

const el=id=>document.getElementById(id)
const views=[...document.querySelectorAll('[data-view]')]
const keys=new Set(),files=new Map()
const prepared=new Map()
const preferredStock=new Map()
let picker,dir=1,route='6',selected='635',pad,world,sim,frozen=false,busy=true,dirty=true,previous=0
let context,sound,audible=false,lastAudio=0

function bytesOf(block){
  const raw=block.textContent.trim()
  return Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
}

// A file:// page has no asset server. Resolve each bank only when needed.
// The worklet has an independent module scope with no HTML import map.
function soundUrl(path){
  if(files.has(path))return files.get(path)
  const block=document.querySelector('script[data-path="'+path+'"]')
  // Chromium gives local files an opaque origin. The worklet can import
  // data modules from this page, but cannot load a blob:null module.
  let url
  if(path==='/audio/rail.js'){
    const code=new TextDecoder().decode(bytesOf(block))
      .replace(/'\.\/(pa|traction)\.js'/g, (_,name)=>JSON.stringify(soundUrl('/audio/'+name+'.js')))
    url='data:text/javascript;charset=utf-8,'+encodeURIComponent(code)
  }else if(path.endsWith('.js')){
    url='data:text/javascript;base64,'+block.textContent.trim()
  }else{
    url=URL.createObjectURL(new Blob([bytesOf(block)],{type:block.dataset.mime}))
  }
  files.set(path,url)
  block.remove()
  return url
}

function startSound(){
  const engine=sound=new RailAudio(context,sim.course.line,soundUrl)
  lastAudio=-Infinity
  engine.init().then(()=>{
    if(sound===engine&&!engine.ready)unavailable()
  })
}

function unavailable(){
  sound?.dispose()
  sound=undefined
  audible=false
  el('sound').textContent='Sound unavailable'
  el('sound').disabled=true
  el('sound').setAttribute('aria-pressed','false')
}

function toggleSound(){
  if(busy)return
  audible=!audible
  if(audible){
    try{
      context??=new AudioContext()
      context.resume().catch(unavailable)
      startSound()
    }catch{unavailable();return}
  }else{
    sound?.dispose()
    sound=undefined
    context?.suspend().catch(()=>{})
  }
  el('sound').textContent=audible?'Sound on':'Sound off'
  el('sound').setAttribute('aria-pressed',String(audible))
}

// Keep unopened models compressed until their first visit. Only the supplied
// resources get blob URLs, so image decoding works directly from a local file.
async function unpack(...series){
  const pending=[]
  for(const block of document.querySelectorAll('script[data-path]')){
    const {path,mime}=block.dataset
    if(path.startsWith('/audio/'))continue
    if(path.startsWith('/models/trains/')&&!series.some(id=>path.includes('/'+id+'-')||path.endsWith('/'+id+'.bin')))continue
    pending.push((async()=>{
      let file=new Blob([bytesOf(block)],{type:mime})
      if(block.hasAttribute('data-gzip')){
        const stream=file.stream().pipeThrough(new DecompressionStream('gzip'))
        file=await new Response(stream,{headers:{'Content-Type':mime}}).blob()
      }
      files.set(path,URL.createObjectURL(file))
      if(path==='/data/nyc12.bin')el('streets').href=files.get(path)
      block.remove()
    })())
  }
  await Promise.all(pending)
}

function prepareModel(series){
  if(!prepared.has(series))prepared.set(series,unpack(series).catch(error=>{
    prepared.delete(series)
    throw error
  }))
  return prepared.get(series)
}

function view(mode){
  world.switchTo(mode)
  if(world.riding)world.passengerChoice(Math.floor((sim.course.line.train.count-1)/2),false)
  for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===mode))
  dirty=true
}

function update(){
  const approaching=sim.phase==='driving'
  const labels={open:'Doors open',closed:'Doors closed',opening:'Doors opening',closing:'Doors closing',stopped:'Stopped'}
  const status=approaching?Math.round(sim.remaining)+' m to '+sim.target.stop.name+' · '+Math.round(sim.speed*2.237)+' mph':labels[sim.phase]||'Arriving'
  const canRide=sim.current.index<sim.final.index
  el('ride').disabled=frozen||sim.mode==='ride'||!['open','closed'].includes(sim.phase)
  el('ride').textContent=canRide?'Ride':'Return'
  el('ride').title=canRide?'Ride to '+sim.target.stop.name:'Reverse direction and ride back'
  pad.update(world.mode==='platform'&&sim.stopped,world.transfer,false,world.choice,world.hasLookout,undefined,world.lift)
  const text=(frozen?'Time paused · ':'')+status
  if(el('state').textContent!==text)el('state').textContent=text
  const doors=el('doors')
  const label=sim.phase==='open'?'Close doors':sim.phase==='closed'?'Open doors':'Doors'
  if(doors.textContent!==label)doors.textContent=label
  doors.disabled=frozen||!['open','closed'].includes(sim.phase)
  el('stock').disabled=!sim.stopped
}

function selectStation(station){
  selected=station.nyc.id
  const name=station.stop.name
  el('station').value=selected
  el('reverse').disabled=selected==='H01'
  picker.refresh()
  el('stage').setAttribute('aria-label','3D view of '+name)
  document.title=name+' · NYC Subway Sim'
}

async function load(approach=false,mode=approach?'cab':'platform'){
  busy=true
  sound?.dispose()
  sound=undefined
  keys.clear()
  if(selected==='H01')dir=-1
  const plan=unionJourney(route,dir,true,true),{line}=plan
  const choices=stockOptions(line)
  const series=preferredStock.get(route)
  if(series)selectStock({[line.code]:line},line,series)
  if(!line.stops.some(s=>s.code===selected))selected=line.stops[line.home].code
  const target=line.stops.find(s=>s.code===selected)
  el('loading').hidden=false
  el('destination').textContent=target.name
  el('status').textContent='Preparing the '+line.train.series
  await new Promise(resolve=>requestAnimationFrame(resolve))
  if(world){
    world.dispose()
    const stage=el('stage')
    stage.replaceWith(stage.cloneNode(false))
  }
  const course=new Course(line,dir,unionTracks(line))
  await prepareModel(line.train.series)
  sim=inspection(course,route,selected,approach)
  holdAtArrival(sim,selectStation)
  const notify=sim.events
  sim.events=name=>{sound?.event(name,sim);notify(name)}
  if(audible)startSound()
  world=new RailWorld(el('stage'),sim,{[line.code]:line},mode,{vehicles:[],now:0})
  await world.open(text=>el('status').textContent=text)
  world.onDrag=()=>dirty=true
  const stock=el('stock')
  stock.replaceChildren(...choices.map(t=>new Option(t.series,t.series)))
  stock.value=line.train.series
  stock.parentElement.hidden=choices.length<2
  el('line').textContent=choices.length<2?line.en+' · '+line.train.series:line.en
  el('station').replaceChildren(...course.stations.map(s=>new Option(s.stop.name,s.nyc.id)))
  selectStation(approach?sim.target:sim.current)
  el('bullet').innerHTML=bulletSvg(routeLabel(route))
  const direction='To '+course.stations.at(-1).stop.name
  el('reverse').textContent=direction
  el('reverse').setAttribute('aria-label',direction+'. Reverse direction')
  el('reverse').title=selected==='H01'?'Manhattan-bound service only':'Switch direction to '+course.stations[0].stop.name
  view(mode)
  update()
  busy=false
  previous=performance.now()
  el('loading').hidden=true
}

function approach(){
  if(busy)return
  if(frozen)pause()
  if(sim.course.stations[0].nyc.id===selected)dir=-dir
  // Recreate the opposing and parallel trains on each approach too.
  load(true).catch(reportErrorMessage)
}
async function ride(){
  if(busy)return
  if(sim.current.index===sim.final.index){
    dir=-dir
    await load()
  }
  if(sim.mode==='drive')sim.switchMode()
  if(world.mode==='platform')view('window')
  dirty=true
}

function pause(){
  frozen=!frozen
  el('freeze').textContent=frozen?'Resume':'Freeze'
  dirty=true
}
function hide(){
  el('hud').hidden=!el('hud').hidden
  el('toggle').hidden=!el('hud').hidden
}
function frame(now){
  const dt=Math.min(.125,Math.max(0,(now-previous)/1000))
  previous=now
  const dialog=el('credits').open||el('network').open
  if(!busy&&!dialog){
    if(!frozen)sim.step(dt)
    const walking=world.mode==='platform'&&sim.stopped
    const mobile=walking&&(pad.forward||pad.across)
    const movingBelt=walking&&!frozen
    if(keys.size||mobile||movingBelt){
      const held=(a,b)=>Number(keys.has(a)||keys.has(b))
      const forward=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+(walking?pad.forward:0)
      const across=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(walking?pad.across:0)
      const stride=(held('ShiftLeft','ShiftRight')?4.2:mobile?3.3:1.65)*dt/Math.max(1,Math.hypot(forward,across))
      world.walk(forward*stride,across*stride,frozen?0:dt)
    }
    if(dirty||!frozen||keys.size||mobile){
      dirty=false
      update()
      world.render(now)
    }
  }
  if(sound&&!busy&&now-lastAudio>=40){
    lastAudio=now
    sound.update(sim,world.mode,frozen||dialog,prefs.volume,1,world.listenerCar,
      world.traffic?.distance,{...world.listenerPosition,announcements:prefs.announcements})
  }
  requestAnimationFrame(frame)
}
async function start(){
  prefs.quality='auto'
  prefs.shake=true
  DefaultLoadingManager.setURLModifier(url=>files.get(url)??url)
  setStockPreparation(prepareModel)
  const query=new URLSearchParams(location.search),entry=unionEntry(query.get('station'))
  const initial=views.find(b=>b.dataset.view===query.get('view'))?.dataset.view
  const light=[...el('light').options].find(o=>o.value===query.get('light'))
  el('light').value=prefs.light=light?.value??'day'
  const recorded=document.documentElement.dataset.pa==='recorded'
  route=entry?.route??(recorded?'L':'6')
  selected=entry?.id??(recorded?'L03':'635')
  const requested=(query.get('line')??query.get('route'))?.toUpperCase().replace(/^NYC/,'')
  if(routes.includes(requested)){
    route=requested
    selected=startingPoint(route,selected)
  }
  if(query.has('stock'))preferredStock.set(route,query.get('stock').toUpperCase())
  if(query.get('dir')==='-1')dir=-1
  pad=new WalkControls(el('walk'),(id,change)=>{
    const link=change?.link??world.transfer
    if(busy||!link)return
    route=id
    selected=transferStation(link,route)
    dir=change?.dir??world.transferDirection
    load().catch(reportErrorMessage)
  })
  pad.onLookout=()=>{if(!busy){world.showLookout();dirty=true}}
  el('stock').onchange=e=>{
    if(busy||!sim.stopped)return
    preferredStock.set(route,e.currentTarget.value)
    e.currentTarget.blur()
    load(false,world.mode).catch(reportErrorMessage)
  }
  el('station').onchange=e=>{
    if(busy)return
    selected=e.currentTarget.value
    e.currentTarget.blur()
    load().catch(reportErrorMessage)
  }
  picker=networkPicker(()=>({route,id:selected}),(code,id)=>{
    if(busy)return
    route=code
    selected=id
    load().catch(reportErrorMessage)
  })
  el('browse').onclick=()=>{keys.clear();picker.open()}
  el('light').onchange=e=>{
    prefs.light=e.currentTarget.value
    e.currentTarget.blur()
    dirty=true
  }
  el('reverse').onclick=()=>{if(!busy){dir=-dir;load().catch(reportErrorMessage)}}
  for(const b of views)b.onclick=()=>view(b.dataset.view)
  el('approach').onclick=approach
  el('ride').onclick=()=>ride().catch(reportErrorMessage)
  el('doors').onclick=()=>sim.useDoor()
  el('freeze').onclick=pause
  el('sound').onclick=toggleSound
  el('hide').onclick=el('toggle').onclick=hide
  el('info').onclick=()=>{keys.clear();el('credits').showModal()}
  el('close').onclick=()=>el('credits').close()
  addEventListener('keydown',e=>{
    if(busy||e.altKey||e.ctrlKey||e.metaKey||el('credits').open||el('network').open||e.target instanceof HTMLSelectElement)return
    if(/^(Key[WASD]|ShiftLeft|ShiftRight|Arrow(Up|Right|Down|Left))$/.test(e.code)){
      keys.add(e.code)
      if(!e.shiftKey)e.preventDefault()
      return
    }
    if(e.code==='Space')e.preventDefault()
    if(e.repeat)return
    if(/^Digit[1-6]$/.test(e.code))views[Number(e.code.slice(-1))-1].click()
    if(e.code==='Space')el('doors').click()
    if(e.code==='KeyP')pause()
    if(e.code==='KeyM')el('sound').click()
    if(e.code==='KeyO'&&!e.repeat){
      if(world.showWindowLookout()){
        for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view==='window'))
      }else world.showLookout()
      dirty=true
    }
    if(e.code==='KeyE')pad.action()
    if(e.code==='KeyX')pad.options()
    if(e.code==='KeyH')hide()
    if(e.code==='KeyL')el('browse').click()
    if(e.code==='KeyF'&&document.fullscreenEnabled){
      if(document.fullscreenElement)document.exitFullscreen()
      else document.documentElement.requestFullscreen()
    }
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',()=>keys.clear())
  addEventListener('resize',()=>{if(!busy){world.resize();dirty=true}})
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    sound?.dispose()
    context?.close().catch(()=>{})
    world?.dispose()
    for(const url of files.values())URL.revokeObjectURL(url)
  })
  await load(false,initial)
  requestAnimationFrame(frame)
}
start().catch(reportErrorMessage)
