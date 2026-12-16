import type {CameraType} from './game.ts'
import {icon,action,badge,escape,basis,$,all,prefs,identityNotice,type Icon} from './ui.ts'
import {arrow} from './wayfinding.ts'
import {lineName,modelName,stationName} from './i18n.ts'
import {type Simulation,type Phase,notchLabel} from './simulation.ts'
import {clamp,mph,type Stop} from './lines.ts'
import {routeLabel} from './nyc-atlas.ts'
import {bulletSvg} from './nyc-brand.ts'
import {trainDestination,type Departure} from './nyc-platform-choice.ts'
import type {Doorway} from './scene/boarding.ts'

export const views:[CameraType,string,Icon][]=[
  ['cab','Cab','Gauge'],['passenger','Interior','Armchair'],['window','Window','Eye'],
  ['exterior','Exterior','TrainFront'],['front','Front','Route'],['platform','Platform','PersonStanding']
]
const miles=(m:number)=>m/1609.344
const distance=(m:number)=>m>=1609.344?miles(m).toFixed(1)+' mi':Math.round(m/.3048)+' ft'
const eastern=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',timeStyle:'medium'})
function verticalProfile(sim:Simulation){
  const c=sim.course,loop=sim.cityHall
  // Keep the grade change below the express tracks visible even when
  // the passenger has already travelled from the Bronx.
  const begin=loop?.station.d??sim.calls[0].d
  const total=Math.max(.01,sim.final.d-begin)
  const data=Array.from({length:181},(_,i)=>c.frame(begin+total*i/180).y)
  const lo=Math.min(...data)-2,hi=Math.max(...data)+2
  const x=(d:number)=>4+312*clamp((d-begin)/total,0,1)
  const y=(m:number)=>46-41*(m-lo)/(hi-lo)
  const trace=data.map((z,i)=>(i?'L':'M')+(4+i/180*312).toFixed(2)+' '+y(z).toFixed(2)).join('')
  const position=sim.onFoot?sim.sceneryPosition:sim.position
  const grade=c.grade(position)*1000
  const current=c.frame(position).y
  const start=loop?'Brooklyn Bridge · Downtown':stationName(sim.calls[0].stop)
  const end=loop?'Brooklyn Bridge · Uptown':stationName(sim.final.stop)
  const pass=loop?'<path d="M'+x(loop.start)+' '+y(c.frame(loop.start).y)+'H'+x(loop.finish)+
    '" stroke="var(--amber)" stroke-width="3.5"><title>Old City Hall · 240 ft · No stop</title></path>':''
  const dots=sim.calls.filter(p=>p.d>=begin).map(p=>'<circle cx="'+x(p.d)+'" cy="'+y(c.frame(p.d).y)+'" r="2.3" fill="#fff"/>').join('')
  return '<div class="profile"><div><b>Elevation profile</b><span>Est. grade '+(grade>0?'+':'')+grade.toFixed(1)+'‰</span></div>'+
    '<svg viewBox="0 0 320 53" role="img" aria-label="Station elevations and estimated grade. The vertical scale is exaggerated.">'+
    '<path d="'+trace+'L316 53H4Z" fill="var(--route)" opacity=".13"/>'+
    '<path d="'+trace+'" stroke="var(--route)" stroke-width="1.8" stroke-linejoin="round" fill="none"/>'+pass+dots+
    '<circle cx="'+x(position)+'" cy="'+y(current)+'" r="4.25" fill="var(--ink)" stroke="var(--route)" stroke-width="2.5"/></svg>'+
    '<div><small>'+escape(start)+'</small><small>Approximate · vertical scale exaggerated</small><small>'+escape(end)+'</small></div></div>'
}
const act=(id:string,title:string,ic:Icon,cls='')=>`<button class="ib ${cls}" data-act="${id}" title="${title}" aria-label="${title}">${icon(ic,19)}</button>`
const labels:Record<Phase,string>={
  open:'Doors open',closing:'Doors closing',closed:'Ready to depart',
  driving:'In motion',stopped:'Stopped',opening:'Doors opening',
  missed:'Overshot stop',end:'Last stop'
}
const gauge=`<svg class="speed-scale" viewBox="0 0 164 110" aria-hidden="true">
  <path id="gauge-bg" d="M 17,102 A 69,69 0 1 1 147,102" pathLength="100"/>
  <path id="gauge-fill" d="M 17,102 A 69,69 0 1 1 147,102" pathLength="100"/>
  ${Array.from({length:31},(_,i)=>{
    const a=(-200.17+220.34*i/30)*Math.PI/180,x=Math.cos(a),y=Math.sin(a),r=60-(i%5===0?6:2)
    return `<path d="M ${82+x*r} ${79+y*r} L${82+x*60} ${79+y*60}" stroke="${i%5===0?'#c0c9d1':'#758394'}" stroke-width="1.5"/>`
  }).join('')}
  </svg>`
function gaugeHTML(){
  return `<div class="speedo">
      <div class="dial">${gauge}<div><strong id="speed-value">0</strong><small>mph</small></div></div>
      <div class="drive-metrics">
        <div class="speed-limit" title="Speed limit (mph)"><small>Limit</small><span id="limit">–</span></div>
        <div class="notch"><b id="notch">N</b><span id="brake-kind">Coast</span></div>
      </div>
      <div id="guidance"><span>Target <b id="ideal"></b> mph</span><span id="braking" title="Braking distance"></span></div>
    </div>`
}
export class Hud {
  root:HTMLElement
  private sim:Simulation
  private clock=0
  private prev=''
  private text=new Map<string,HTMLElement>()
  private rail!:HTMLElement
  private arc!:SVGElement
  private second=-1
  private progress=-1
  private speed=-1
  private stamp=0
  private door?:Doorway
  private platformStop?:Stop
  private departure?:Departure
  private nextArrival=Infinity
  private passengerState=''
  hidden=false
  constructor(game:HTMLElement,sim:Simulation,start:number){
    this.root=game;this.sim=sim;this.clock=start
    const line=sim.course.line
    game.classList.add('nyc')
    game.style.setProperty('--route',line.color)
    game.innerHTML=`
      <canvas id="view"></canvas>
      <div id="heads-up"></div>
      <button data-act="hide" id="hud-return" hidden>${icon('Eye',18)}</button>
      <div id="pause-layer" role="dialog" aria-modal="true" aria-labelledby="pause-title" hidden></div>
      <div id="route-layer" role="dialog" aria-modal="true" aria-labelledby="route-title" hidden></div>`
    this.render()
  }
  // Only the HUD controls are rebuilt. Keep the canvas, the delegated game
  // listeners and the player's current view in place while the map is open.
  render(){
    const game=this.root
    const scoreVisible=$('#leg-score',game)?.hidden===false
    this.text.clear()
    this.second=this.progress=this.speed=-1
    // Closed menus are rendered on demand. Discard labels from the last visit.
    for(const layer of all('#pause-layer[hidden],#route-layer[hidden]',game))layer.replaceChildren()
    $('#view',game).setAttribute('aria-label','3D subway simulator')
    $('#hud-return',game).setAttribute('aria-label','Show HUD')
    $('#heads-up',game).innerHTML=`
        <div class="game-top">
          <button class="trip" data-act="line" aria-haspopup="dialog" title="Stops and current position (L)">
            <div class="trip-title"></div>
            <div class="next-stop"><span id="when">Next</span><b id="next-name"></b><em id="meters"></em></div>
            <div id="journey-progress"><i></i></div>
          </button>
          <div class="right-tools">
            <div class="game-buttons">
              <time id="watch" title="New York time"></time>
              <button id="time-rate" class="ib" data-act="speed" title="Simulation speed (T)">1×</button>
              ${act('pause','Pause (P)','Pause')}${action('sound','Volume2','Toggle sound (M)',18,'sound')}
              ${act('hide','Toggle HUD (H)','EyeOff')}
              ${act('chart','Show my position on the network map (G)','MapIcon')}
            </div>
            <div id="state-pill"><i></i><span id="phase"></span></div>
            <div id="in-car" hidden>
              ${act('prev-car','Previous car','ChevronLeft')}
              <span id="car-id"></span>
              ${act('next-car','Next car','ChevronRight')}
              <button data-act="seat" id="sit">Sit</button>
            </div>
          </div>
        </div>
        <div class="drive-bottom">
          ${gaugeHTML()}
          <div class="views-and-action">
            <div id="hint" hidden></div>
            <div class="views" role="group" aria-label="Camera view">${views.map(([key,name,ic],i)=>
              `<button type="button" data-view="${key}" aria-label="${(name+' view')}" title="${(name+' ('+(i+1)+')')}">${icon(ic,17)}<span>${name}</span></button>`
            ).join('')}</div>
          </div>
          <div class="console">
            <button id="mode-swap" data-act="swap" title="Switch between riding and driving (C)"></button>
            <div id="driver">
              <button class="key-action" data-act="door" id="door"></button>
              <div class="keys-drive">
                <button data-act="brake" title="Reduce power or increase braking (↓ / S)" aria-label="Brake">${icon('ChevronsDown',19)}<span>Brake</span></button>
                <button data-act="neutral" title="Coast (N)" aria-label="Coast">N</button>
                <button data-act="power" title="Reduce braking or increase power (↑ / W)" aria-label="Power">${icon('ChevronsUp',19)}<span>Power</span></button>
              </div>
              <div class="grid-n"><button data-act="emergency" title="Emergency brake (B)">Emergency</button><button data-act="assist" id="assist">Brake assist</button></div>
            </div>
            <button id="ride-info" data-act="line" title="Stops and current position (L)"></button>
            <button id="alight" data-act="alight" aria-keyshortcuts="E" hidden></button>
            <button id="follow" data-act="follow" title="Toggle live position updates" hidden></button>
          </div>
        </div>
        <div id="leg-score" role="status" hidden></div>`
    this.rail=$('#journey-progress i',game)
    this.arc=game.querySelector<SVGElement>('#gauge-fill')!
    this.mode()
    if(scoreVisible)this.showScore()
  }
  private identity(door?:Departure){
    const sim=this.sim,line=sim.course.line
    const dest=door?escape(trainDestination(door)):sim.cityHall?'Brooklyn Bridge · Uptown':escape(stationName(sim.final.stop))
    const route=door?bulletSvg(routeLabel(door.route)):badge(line)
    $('.trip-title',this.root).innerHTML=`${route}<span class="trip-name">${sim.cityHall?'Old City Hall loop':escape(lineName(door?'NYC'+door.route:line.code))}</span>
      <span class="trip-dest">${('to '+dest)}</span>${icon('ChevronDown',16)}`
  }
  private put(id:string,value:string){
    let el=this.text.get(id);if(!el){el=$('#'+id,this.root);this.text.set(id,el)}
    if(el.textContent!==value)el.textContent=value
  }
  changeService(sim:Simulation){
    this.sim=sim
    this.root.style.setProperty('--route',sim.course.line.color)
    this.progress=this.speed=-1
    this.mode()
    $('#leg-score').hidden=true
  }
  mode(){
    const sim=this.sim,ride=sim.mode==='ride'
    this.root.dataset.mode=sim.mode
    $('#mode-swap').innerHTML=`${icon(ride?'Armchair':'Gauge',17)}<span>${ride?'Riding':'Driving'}</span><b>${ride?'Drive':'Ride'}</b>${icon('ArrowRight',14)}`
    $('#driver').hidden=ride
    $('#ride-info').hidden=!ride
    $('#follow').hidden=!ride||!!sim.cityHall||sim.plan.train?.basis!=='live'
    this.prev=this.passengerState=''
    this.passenger()
  }
  passenger(door?:Doorway,requested=false,stop?:Stop,departure?:Departure,arrival=Infinity){
    const sim=this.sim
    this.door=door
    this.platformStop=stop
    this.departure=departure
    this.nextArrival=arrival
    const state=[sim.onFoot,departure?.route,departure?.dir,departure?.id,!!door,!!door?.guide,sim.canAlight,requested].join('/')
    if(this.passengerState===state)return
    this.passengerState=state
    this.identity(departure)
    this.root.classList.toggle('on-foot',sim.onFoot)
    const swap=$<HTMLButtonElement>('#mode-swap')
    swap.hidden=sim.onFoot&&(!door||!!door.guide)
    if(sim.mode==='ride')swap.querySelector('span')!.textContent=sim.onFoot?'On foot':'Riding'
    const button=$<HTMLButtonElement>('#alight')
    button.hidden=sim.mode!=='ride'||sim.onFoot||!!sim.cityHall
    if(button.hidden)return
    const label=sim.canAlight?'Get off here':requested?'Cancel next exit':'Get off next stop'
    button.title=label+' (E)'
    button.classList.toggle('ready',sim.canAlight)
    button.innerHTML=icon(requested?'X':'PersonStanding',17)+label+'<kbd>E</kbd>'
  }
  view(key:CameraType,car=0,sitting=false){
    all('[data-view]',this.root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)))
    $('#in-car').hidden=key!=='passenger'&&key!=='window'
    this.put('car-id',('Car '+(car+1)))
    this.put('sit',sitting?'Stand':'Sit')
    $<HTMLButtonElement>('[data-act=prev-car]').disabled=car<=0
    $<HTMLButtonElement>('[data-act=next-car]').disabled=car>=this.sim.course.line.train.count-1
  }
  toggle(){
    this.hidden=!this.hidden
    $('#heads-up').hidden=this.hidden
    $('#hud-return').hidden=!this.hidden
  }
  arrival(){
    if(this.sim.mode==='ride')return
    this.stamp=this.sim.elapsed
    this.showScore()
  }
  private showScore(){
    const r=this.sim.results.at(-1)
    if(!r)return
    const box=$('#leg-score')
    const label=escape(('Stopped at '+stationName(this.sim.current.stop)))
    box.innerHTML=`<b>${label}</b><span>${r.corrected?'Adjusted':(r.error>=0?'+':'')+r.error.toFixed(2)+' m'}</span><strong>${r.score} ${(r.score===1?'pt':'pts')}</strong>`
    box.hidden=false
  }
  update(rate:number,eye?:number,plaques=false){
    const sim=this.sim
    if(this.hidden)return
    const d=sim.remaining,v=sim.velocity,limit=sim.lineSpeed
    const stopped=sim.stopped||sim.onFoot
    const auto=sim.mode==='ride'
    const nearTerminus=sim.current.index===sim.final.index
    const current=sim.current.stop
    const target=nearTerminus?current:sim.target.stop
    const shown=stopped?current:target
    const when=nearTerminus?'Last stop':stopped?'At':d<160?'Arriving':'Next'
    const loop=sim.cityHall
    // An observer in the mezzanine can see the empty platform well
    // before the train gets there. Report progress at the nearest car.
    const half=sim.course.halfTrain
    const car=clamp(eye??sim.position,sim.position-half,sim.position+half)
    const alongside=loop&&!stopped&&car>=loop.start&&car<=loop.finish
    const ahead=loop&&auto&&!stopped&&car>=loop.start-68&&car<loop.start
    this.put('when',sim.onFoot?'At':alongside?'Passing':ahead?'Ahead':when)
    this.put('next-name',alongside||ahead?'Old City Hall':loop?'Brooklyn Bridge':stationName(sim.onFoot&&this.platformStop?this.platformStop:shown))
    const door=this.door
    this.put('meters',sim.onFoot?(door?.guide?'Open door '+door.guide+' '+distance(door.distance):door?'Car '+(door.car+1):'Walk to an open door'):
      ahead?(plaques?'Plaques on left':'Look right'):alongside?(auto?'No stop':distance(Math.abs(d))+' to stop'):
      loop&&stopped?(nearTerminus?'Uptown':'Downtown'):nearTerminus?'Arrived':stopped?'Next · '+stationName(target):distance(Math.abs(d)))
    // The rail is only a few hundred pixels wide. Sub-pixel progress and
    // unchanged readouts don't need to invalidate styles every frame.
    const progress=sim.onFoot?0:nearTerminus?1000:Math.round(sim.progress*1000)
    if(progress!==this.progress){
      this.progress=progress
      this.rail.style.transform='scaleX('+progress/1000+')'
    }
    this.put('speed-value',String(mph(v)))
    this.put('limit',String(mph(limit)))
    this.put('notch',sim.notch===-9?'EB':notchLabel(sim.notch))
    this.put('brake-kind',sim.notch===0?'Coast':sim.notch>0?'Power':'Brake')
    const speed=Math.round(Math.min(1,v/Math.max(80,limit))*1000)
    if(this.speed!==speed){
      this.speed=speed
      this.arc.style.strokeDasharray=speed/10+' 100'
    }
    this.root.classList.toggle('overspeed',sim.overLimit&&sim.phase==='driving')
    const ctrl=sim.notch<0?'brake':sim.notch>0?'power':'coast'
    if(this.root.dataset.ctrl!==ctrl)this.root.dataset.ctrl=ctrl
    this.put('ideal',String(mph(sim.reference)))
    this.put('braking','Braking '+distance(sim.brakingDistance))
    this.put('time-rate',rate+'×')
    const second=Math.floor(this.clock/1000+sim.elapsed)
    if(second!==this.second){this.second=second;this.put('watch',eastern.format(second*1000))}
    const state=$('#state-pill')
    const label=sim.phase==='driving'?
      (sim.autoBraking?'Auto braking':auto?'Automatic':'Manual'):labels[sim.phase]
    const side=sim.phase==='open'||sim.phase==='opening'?(sim.current.side>0?' · right':' · left'):''
    this.put('phase',sim.onFoot?door?'Doors open · '+Math.ceil(door.dwell)+'s':'On platform':label+side)
    state.classList.toggle('alarm',sim.phase==='missed'||sim.overLimit&&sim.phase==='driving')
    const ideal=Math.round(sim.reference)
    const brake=sim.phase==='driving'&&v>ideal+2&&!sim.driverAssist
    const cue=sim.phase==='missed'?'Adjust your stopping position':
      auto?'':sim.phase==='open'?'Close the doors to depart':
      sim.phase==='closing'?'Doors closing':sim.phase==='closed'?'Apply power to depart':
      sim.phase==='stopped'?'Open the doors':
      sim.phase==='driving'&&sim.speed<.035&&d<20?(Math.abs(d).toFixed(1)+(d<0?' m past the stop marker':' m to the stop marker')):
      brake?('Brake to '+mph(sim.reference)+' mph'):''
    const kbd=sim.phase==='open'||sim.phase==='stopped'?'Space':sim.phase==='closed'?'↑':brake?'↓':''
    const hint=$('#hint')
    if(hint.hidden===!!cue)hint.hidden=!cue
    if(cue&&hint.dataset.cue!==cue){
      hint.innerHTML=escape(cue)+(kbd?'<kbd>'+kbd+'</kbd>':'')
      hint.dataset.cue=cue
    }
    if(auto){
      const wait=Math.ceil(Math.max(0,sim.dwell)+4.5)
      const arrival=Math.ceil(this.nextArrival)
      const here=this.departure
      const info=sim.onFoot?(!here||!Number.isFinite(arrival)?
        'View stops':arrival>0?'Next '+routeLabel(here.route)+' in '+Math.floor(arrival/60)+':'+String(arrival%60).padStart(2,'0'):'Arriving'):
        sim.phase==='open'&&!sim.following?('Departs in '+wait+' s'):loop?'Loop details':'View stops'
      if(sim.plan.train?.basis==='live'){
        const follow=$('#follow')
        follow.setAttribute('aria-pressed',String(sim.followEnabled))
        follow.classList.toggle('following',sim.following)
        follow.textContent=sim.following?('● Live position · '+sim.referenceAge+' s ago'):
          sim.followEnabled?'Awaiting live position':'Live position off'
      }
      const el=$('#ride-info')
      if(el.dataset.cue!==info){
        el.dataset.cue=info
        el.innerHTML=icon('Route',15)+info+icon('ChevronRight',14)
      }
    }else{
      const correction=sim.phase==='missed'||(sim.phase==='driving'&&sim.speed<.025&&Math.abs(d)<20)
      const available=sim.phase==='closed'||sim.phase==='driving'
      const key=sim.phase+correction+sim.driverAssist+available
      if(key!==this.prev){
        this.prev=key
        const button=$<HTMLButtonElement>('#door')
        button.disabled=!correction&&!['open','closed','stopped'].includes(sim.phase)
        const label=correction?'Adjust stop':sim.phase==='open'?'Close doors':sim.phase==='driving'?'Doors locked':
          sim.phase==='closing'?'Closing doors':sim.phase==='opening'?'Opening doors':'Open doors'
        button.title=button.disabled?label:label+' (Space)'
        button.innerHTML=icon(correction?'RotateCcw':sim.phase==='open'?'DoorClosed':'DoorOpen',16)+label
        all<HTMLButtonElement>('.keys-drive button,[data-act=emergency]').forEach(b=>b.disabled=!available)
        $('#assist').setAttribute('aria-pressed',String(sim.driverAssist))
      }
    }
    if(sim.elapsed-this.stamp>5&&!$('#leg-score').hidden)$('#leg-score').hidden=true
  }
  route(sim=this.sim){
    const l=sim.course.line,train=sim.plan.train
    const dest=sim.cityHall?'Brooklyn Bridge · Uptown':stationName(sim.final.stop)
    const source=train?('Started on train '+train.number+' ('+basis(train)+')'):'Free play'
    const container=$('#route-layer')
    container.hidden=false
    container.innerHTML=`<article class="route-board">
      <header>${badge(l)}<b id="route-title">${sim.cityHall?'Old City Hall loop':escape(lineName(l.code)+' to '+dest)}</b>${act('route-close','Close','X')}</header>
      <p>${escape(modelName(l))} · ${l.train.count} cars · ${sim.cityHall?'Platform → Views for the glass dome':escape(source)}</p>
      ${verticalProfile(sim)}
      <div class="call-list">${sim.calls.map(s=>{
        const state=s.index<sim.current.index?'past':s.index===sim.current.index?'now':s.index===sim.target.index?'next':''
        const depth=s.platformDepth
        const meters=depth==null?'':Math.abs(depth).toFixed(1)+' m'
        const height=depth==null?'':(depth===0?'Ground level':meters+(depth>0?' deep':' above ground'))
        const back=sim.cityHall&&s===sim.final
        const via=back?'<div class="call pass"><span></span><b>Old City Hall</b><em>240 ft · No stop</em></div>':''
        const name=back?dest:s===sim.cityHall?.station?'Brooklyn Bridge · Downtown':stationName(s.stop)
        return via+`<div class="call ${state}"><span><i></i></span><b>${escape(name)}</b>
          <em>${state==='now'?sim.onFoot?'You are here':sim.stopped?'Stopped':'Departed':state==='next'?'Next stop':height||distance(Math.abs(s.d-sim.calls[0].d))}</em></div>`
      }).join('')}</div>
      <div class="route-footer"><span>${distance(sim.distanceTravelled)} traveled</span><button data-act="route-close">Back to trip ${arrow('right',16)}</button></div>
      <div class="identity-notice menu-identity">${identityNotice()}</div>
    </article>`
    $('button',container).focus({preventScroll:true})
    $('.call.now')?.scrollIntoView({block:'nearest'})
  }
  pause(end=false){
    const s=this.sim,line=s.course.line
    const layer=$('#pause-layer')
    const dest=stationName(s.final.stop)
    const summary=s.cityHall?'Old City Hall loop · Brooklyn Bridge to the uptown track':
      `${lineName(line.code)} · ${stationName(s.plan.line.stops[s.plan.start])} → ${dest}`
    layer.hidden=false
    const manual=s.results.filter(r=>!r.automatic)
    const average=manual.length?Math.round(manual.reduce((n,r)=>n+r.score,0)/manual.length):0
    layer.innerHTML=`<article class="menu-board">
       <div class="pause-title">${badge(line)}<div><h2 id="pause-title">${end?s.cityHall?'Back at Brooklyn Bridge':escape('Arrived at '+dest):'Paused'}</h2><small>${escape(summary)}</small></div></div>
       <div class="resume-stats"><div><b>${miles(s.distanceTravelled).toFixed(2)}</b> mi<span>Distance</span></div>
         <div><b>${Math.floor(s.elapsed/60)}:${String(Math.floor(s.elapsed%60)).padStart(2,'0')}</b><span>Elapsed time</span></div>
         <div><b>${manual.length?average:s.results.length}</b> ${manual.length?(average===1?'pt':'pts'):''}<span>${manual.length?'Avg. stop score':'Stops made'}</span></div></div>
       ${end&&s.canRideCityHall?`<button class="btn amber" data-act="city-hall">${icon('RotateCcw',18)}${s.mode==='ride'?'Ride':'Drive'} through Old City Hall</button>`:''}
       ${end&&s.canAlight?`<button class="btn light" data-act="alight">${icon('PersonStanding',18)}Get off here</button>`:''}
       ${end?`<button class="btn ${s.canRideCityHall?'light':'amber'}" data-act="turn">${icon('ArrowUpDown',18)}${s.cityHall?'Continue uptown':'Start the return trip'}</button>`:`<button class="btn amber" data-act="resume">${icon('Play',18)}Resume trip</button>`}
       <button class="btn photo-open" data-act="photo" aria-haspopup="dialog">${icon('Camera',19)}Photo mode<small>Path tracing</small></button>
       <button class="btn light" data-act="restart">${icon('RotateCcw',17)}${s.cityHall?'Restart loop':'Restart trip'}</button>
       <button class="btn back-map" data-act="exit"><span>Exit</span>Back to subway map${arrow('right',18)}</button>
       <div class="menu-tools">${act('help','How to play','CircleHelp')}${act('settings','Settings','Settings')}${act('sound','Toggle sound',prefs.muted?'VolumeOff':'Volume2')}${act('full','Toggle fullscreen','Fullscreen')}</div>
       <div class="identity-notice menu-identity">${identityNotice()}</div>
    </article>`
    if(!$<HTMLDialogElement>('#modal').open)$('button',layer).focus({preventScroll:true})
  }
}
