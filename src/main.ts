import './style.css'
import './union-menu.css'
import {bundledApp} from './ios.ts'
import {hasCityHallLoop,type Journey,type Dir,type Line,type Point} from './lines.ts'
import {RailMap} from './map.ts'
import {callsAt,changeLine,cityHallTrip,departure,featuredStations,initialTrip,nycNetwork,variants} from './trip-planner.ts'
import {icon,$,all,badge,prefs,savePrefs,toast,showError,volumeIcon,type Preferences} from './ui.ts'
import {settings,help,credits} from './dialogs.ts'
import {shell,renderChrome} from './shell.ts'
import {browseCard,search,services,stationGallery,stopsDialog,trainDetails,transfer,tripCard} from './union-menu.ts'
import {stationName,lineName,modelName} from './i18n.ts'
import {stationBoard} from './wayfinding.ts'
import {selectStock} from './rolling-stock.ts'
import type {Mode} from './simulation.ts'
import type {Game} from './game.ts'

const app=$('#app')
const eastern=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
function init(){
  if(bundledApp||matchMedia('(display-mode: standalone)').matches)app.classList.add('standalone')
  // Retire the language override without disturbing shared trip links.
  const url=new URL(location.href)
  if(url.searchParams.has('lang')){
    url.searchParams.delete('lang')
    history.replaceState(history.state,'',url)
  }
  const net=nycNetwork()
  const featured=featuredStations(net)
  let journey=initialTrip(net,location.search)
  let active:Game|undefined,request=0,showingPlayer=false
  app.innerHTML=shell
  renderChrome()
  const dlg=$<HTMLDialogElement>('#modal')
  dlg.onclose=()=>{
    if(dlg.open)return
    if(dlg.dataset.kind==='train'&&document.activeElement===document.body)$('#card .model').focus({preventScroll:true})
    const content=$('#dialog-content')
    content.onkeydown=null
    content.replaceChildren()
  }
  const hub=$('#hub')
  const map=new RailMap($('#geography'),net,journey)
  const clock=()=>$('#ny-clock').textContent=eastern.format(Date.now())
  function toggleLayers(open:boolean){
    $('#layers').hidden=!open
    $('[data-do=layers]').setAttribute('aria-expanded',String(open))
  }
  function close(){
    if(dlg.open)dlg.close()
    toggleLayers(false)
  }
  function tools(){
    all('.sound').forEach(el=>{
      el.innerHTML=volumeIcon(prefs.muted||!prefs.volume)
      el.setAttribute('aria-pressed',String(!prefs.muted&&!!prefs.volume))
      el.title=prefs.muted?'Unmute (M)':'Mute (M)'
      el.setAttribute('aria-label',el.title)
    })
    all('.full').forEach(el=>el.innerHTML=icon(document.fullscreenElement?'Minimize':'Fullscreen',19))
    $('#continue').hidden=!active?.onMap
  }
  function renderCard(){
    hub.classList.toggle('browsing',!journey)
    $('#card').innerHTML=journey?tripCard(net,journey):browseCard(net,featured)
    for(const card of all('#card [data-featured]')){
      const preview=()=>map.previewStation(featured[Number(card.dataset.featured)].trip)
      card.onpointerenter=e=>{if(e.pointerType!=='touch')preview()}
      card.onfocus=preview
      card.onpointerleave=card.onblur=()=>map.previewStation()
    }
    $('[data-do=locate]').hidden=!journey&&!showingPlayer
    const marker=$('#selected-marker button')
    if(showingPlayer){
      marker.innerHTML=active?.onFoot?icon('PersonStanding',20)+'You':icon('TrainFront',20)+'Your train'
      marker.dataset.do='continue'
      marker.title='Resume trip'
    }else if(journey){
      const {line,start}=journey,stop=line.stops[start]
      marker.innerHTML=badge(line)+stationBoard(stop)
      marker.dataset.do='origin'
      marker.title=stationName(stop)
    }else{
      marker.replaceChildren()
      marker.removeAttribute('data-do')
      marker.title=''
    }
    marker.setAttribute('aria-label',marker.title)
    map.invalidate()
  }
  function select(plan?:Journey){
    close()
    if(!journey||!plan)$('#planner').scrollTop=0
    journey=plan
    showingPlayer=false
    hub.classList.remove('collapsed')
    renderCard()
    map.showPlayer()
    map.setJourney(plan)
  }
  function choose(line:Line,start:number){
    select(departure(line,start,journey?.dir??1))
  }
  map.onStation=({line,index})=>{
    close()
    const calls=callsAt(net,line.stops[index])
    if(calls.length>1&&!map.solo)transfer(calls,journey?.line)
    else choose(line,index)
  }
  map.onBlank=()=>toggleLayers(false)
  function layers(){
    const choices=[
      ['solo','Selected line only',map.solo],
      ['city','Street map',map.cityVisible],
      ['labels','Map labels',map.labels]
    ] as const
    $('#layers').innerHTML=`<h3>Map layers</h3>`+choices.filter(([k])=>k!=='solo'||journey).map(([k,name,state])=>
      `<button class="check" data-toggle="${k}" role="switch" aria-checked="${state}"><span>${name}</span><i></i></button>`).join('')
  }
  function sound(){
    prefs.muted=!prefs.muted
    if(!prefs.muted&&!prefs.volume)prefs.volume=.5
    savePrefs();tools();active?.applySettings()
    const slider=$<HTMLInputElement>('[data-range=volume]')
    if(slider){slider.value=String(Math.round(prefs.volume*100));$('#vol-val').textContent=slider.value+'%'}
  }
  async function full(){
    if(app.classList.contains('standalone'))return
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{toast('Full screen is unavailable in this browser.')}
  }
  function preference(k:keyof Preferences,v:string){
    Object.assign(prefs,{[k]:v==='true'?true:v==='false'?false:v})
    all('[data-pref="'+k+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.val===v)))
    savePrefs();tools();active?.applySettings()
  }
  function back(){
    request++;$('#loading').hidden=true;hub.inert=false
    active?.dispose();active=undefined
    $('#game').hidden=true;hub.hidden=false
    select(journey);clock();tools()
  }
  function chart(line:Line,d:number,loop?:Point[]){
    $('#game').hidden=true;hub.hidden=false
    if(loop&&!journey?.cityHall)select(cityHallTrip(net[line.code]))
    showingPlayer=true
    hub.classList.remove('collapsed')
    renderCard()
    map.showPlayer(net[line.code],d,loop)
    clock();tools()
  }
  function continueGame(){
    if(!active?.onMap)return
    close()
    $('#game').hidden=false;hub.hidden=true
    active.fromMap()
  }
  async function play(mode:Mode,next:Journey){
    // Keep the map selection on the matching georeferenced service.
    if(next!==journey||showingPlayer){
      next=next.cityHall?cityHallTrip(net[next.line.code]):departure(net[next.line.code],next.start,next.dir)
      select(next)
    }
    // A new selection on the map must never change the in-progress train,
    // its camera bounds, or the course's already calculated stopping marks.
    const plan={...next,line:{...next.line}}
    const token=++request
    $('#loading').hidden=false
    $('#loading-sign').innerHTML=badge(plan.line)+stationBoard(plan.line.stops[plan.start])
    $('#loading').style.setProperty('--route',plan.line.color)
    hub.inert=true
    $('#preparing').textContent=lineName(plan.line.code)+' · '+modelName(plan.line)
    $('#loading-message').textContent='Preparing train'
    $('[data-do=cancel-load]').focus()
    const audio=active?.audioContext??(!window.AudioContext?undefined:new AudioContext({latencyHint:'interactive'}))
    void audio?.resume().catch(()=>{})
    active?.dispose(true);active=undefined
    try{
      const {Game}=await import('./game.ts')
      if(token!==request){void audio?.close();return}
      const game=new Game({[plan.line.code]:plan.line},plan,mode,audio,{
        back,chart,transferred:p=>{
          const line=net[p.line.code]
          selectStock(net,line,p.line.train.series)
          // Update the itinerary now. Render the card and its train
          // photograph only when the map comes back into view.
          journey=departure(line,p.start,p.dir)
          showingPlayer=false
          map.setJourney(journey)
        },restart:(m,p)=>{
          selectStock(net,net[p.line.code],p.line.train.series)
          void play(m,p)
        },
        settings:()=>{settings();tools()},help,
        message:text=>{if(token===request)$('#loading-message').textContent=text},
        full,sound,vehicles:()=>({vehicles:[],now:0})
      })
      active=game
      hub.hidden=true;$('#game').hidden=false
      await game.open()
      if(token!==request)return
      $('#loading').hidden=true;hub.inert=false;tools()
      game.begin()
    }catch(e){
      if(token!==request)return
      if(!active)void audio?.close()
      back();showError(e)
    }
  }
  function execute(k:string){
    switch(k){
      case 'dismiss':close();break
      case 'continue':continueGame();break
      case 'collapse':hub.classList.add('collapsed');$('[data-do=expand]').focus({preventScroll:true});break
      case 'expand':hub.classList.remove('collapsed');$('[data-do=collapse]').focus({preventScroll:true});break
      case 'overview':select();$('[data-do=featured]').focus({preventScroll:true});break
      case 'featured':stationGallery(featured);break
      case 'origin':{
        if(!journey)break
        const calls=callsAt(net,journey.line.stops[journey.start])
        if(calls.length>1)transfer(calls,journey.line)
        else{
          hub.classList.remove('collapsed')
          const origin=$<HTMLSelectElement>('#union-station')
          origin.focus()
          try{origin.showPicker?.()}catch{/* Native picker requires user activation. */}
        }
        break
      }
      case 'lines':
      case 'services':services(net,journey?.line);break
      case 'stock':
      case 'train':if(journey)trainDetails(journey);break
      case 'search':search(net,journey);break
      case 'stops':if(journey)stopsDialog(net,journey);break
      case 'city-hall':
        select(cityHallTrip(journey&&hasCityHallLoop(journey.line)?journey.line:net.NYC6))
        $('[data-do="ride"]').focus({preventScroll:true})
        break
      case 'layers':layers();toggleLayers(!!$('#layers').hidden);break
      case 'locate':map.locate();break
      case 'fit':map.fit();break
      case 'in':map.zoom(1.5);break
      case 'out':map.zoom(1/1.5);break
      case 'settings':settings();tools();break
      case 'help':help();break
      case 'credits':credits();break
      case 'sound':sound();break
      case 'full':void full();break
      case 'ride':case 'drive':if(journey)void play(k,journey);break
      case 'cancel-load':back();break
    }
  }
  app.addEventListener('click',ev=>{
    const el=ev.target as HTMLElement
    if(el===dlg){const b=dlg.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)close();return}
    if(!el.closest('#map-flags'))toggleLayers(false)
    const button=el.closest<HTMLButtonElement>('button')
    if(!button||button.disabled)return
    const a=button.dataset
    if(a.featured){
      select(featured[Number(a.featured)].trip)
      $('[data-do=ride]').focus({preventScroll:true})
    }
    else if(a.stock&&journey){
      if(a.stock===journey.line.train.series||!selectStock(net,journey.line,a.stock))return
      $('#card').innerHTML=tripCard(net,journey)
      trainDetails(journey)
    }
    else if(a.do)execute(a.do)
    else if(a.line){
      const line=net[a.line]
      if(variants(line)&&(button.closest('.line-directory')||(line===journey?.line&&button.closest('#railbar')))){
        services(net,journey?.line,line)
        return
      }
      select(changeLine(journey,line))
      const selected=$('#railbar [aria-pressed=true]')
      ;(selected.offsetWidth?selected:$('.pick-line [data-do=services]')).focus({preventScroll:true})
    }else if(a.transfer&&journey){
      transfer(callsAt(net,journey.line.stops[Number(a.transfer)]),journey.line)
    }else if(a.stop){
      const [code,index]=a.stop.split(',')
      choose(net[code],Number(index))
      $('#union-station').focus({preventScroll:true})
    }else if(a.dir&&journey){
      select(departure(journey.line,journey.start,Number(a.dir) as Dir))
      $('.directions [aria-pressed=true]').focus({preventScroll:true})
    }else if(a.pref&&a.val)preference(a.pref as keyof Preferences,a.val)
    else if(a.toggle){
      if(a.toggle==='solo')map.solo=!map.solo
      if(a.toggle==='labels')map.labels=!map.labels
      if(a.toggle==='city')map.cityVisible=!map.cityVisible
      button.setAttribute('aria-checked',String(button.getAttribute('aria-checked')!=='true'))
      map.invalidate()
    }
  })
  app.addEventListener('change',ev=>{
    const el=ev.target as HTMLSelectElement
    if(el.id!=='union-station'||!journey)return
    choose(journey.line,el.selectedIndex)
    $('#union-station').focus({preventScroll:true})
  })
  app.addEventListener('input',ev=>{
    const el=ev.target as HTMLInputElement
    if(el.dataset.range==='volume'){
      prefs.volume=Number(el.value)*.01;prefs.muted=prefs.volume===0
      $('#vol-val').textContent=el.value+'%';tools();savePrefs();active?.applySettings()
    }
  })
  window.addEventListener('keydown',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.altKey||dlg.open)return
    if(!$('#loading').hidden){if(ev.key==='Escape')back();return}
    if(!hub.hidden&&ev.key==='/'){ev.preventDefault();search(net,journey);return}
    if((ev.target as HTMLElement).matches('input,select'))return
    if(ev.code==='KeyM')sound()
    else if(ev.code==='KeyF')void full()
    else if(active?.onMap&&(ev.key==='Escape'||ev.code==='KeyG'))continueGame()
    else if(active&&!active.onMap)active.key(ev)
    else if(ev.key==='Escape')close()
    else if(ev.key==='+')map.zoom(1.55)
    else if(ev.key==='-')map.zoom(1/1.55)
  })
  document.addEventListener('fullscreenchange',tools)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.autoPause();else clock()})
  function clockTick(){
    if(!hub.hidden&&!document.hidden)clock()
    setTimeout(clockTick,60000-Date.now()%60000+20)
  }
  clockTick()
  renderCard();tools()
}
try{init()}catch(e){
  console.error(e)
  app.textContent='Unable to load the simulator. Reload the page to try again.'
}
