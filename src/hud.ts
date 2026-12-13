import type {CameraType} from './game.ts'
import {icon,action,badge,escape,basis,$,all,prefs,identityNotice,operatorLabel,type Icon} from './ui.ts'
import {displayCode} from './identity.ts'
import {lineName,modelName,stationName} from './i18n.ts'
import {type Simulation,type Phase,notchLabel} from './simulation.ts'
import {clamp,nyTime,km} from './lines.ts'

export const views:[CameraType,string,Icon][]=[
  ['cab','Cab','Gauge'],['passenger','Interior','Armchair'],['window','Window','Eye'],
  ['exterior','Exterior','TrainFront'],['front','Front','Route']
]
function verticalProfile(sim:Simulation){
  const c=sim.course
  const begin=sim.calls[0].d
  const total=Math.max(.01,sim.final.d-begin)
  const data=Array.from({length:181},(_,i)=>c.frame(begin+total*i/180).y)
  const lo=Math.min(...data)-2,hi=Math.max(...data)+2
  const x=(d:number)=>4+312*clamp((d-begin)/total,0,1)
  const y=(m:number)=>46-41*(m-lo)/(hi-lo)
  const trace=data.map((z,i)=>(i?'L':'M')+(4+i/180*312).toFixed(2)+' '+y(z).toFixed(2)).join('')
  const grade=c.grade(sim.position)*1000
  const current=c.frame(sim.position).y
  const dots=sim.calls.map(p=>'<circle cx="'+x(p.d)+'" cy="'+y(c.frame(p.d).y)+'" r="2.3" fill="#fff"/>').join('')
  return '<div class="profile"><div><b>'+'Elevation profile'+'</b><span>'+'Est. grade'+' '+(grade>0?'+':'')+grade.toFixed(1)+'‰</span></div>'+
    '<svg viewBox="0 0 320 53" role="img" aria-label="'+'Station elevations and estimated grade. The vertical scale is exaggerated.'+'">'+
    '<path d="'+trace+'L316 53H4Z" fill="var(--route)" opacity=".13"/>'+
    '<path d="'+trace+'" stroke="var(--route)" stroke-width="1.8" stroke-linejoin="round" fill="none"/>'+dots+
    '<circle cx="'+x(sim.position)+'" cy="'+y(current)+'" r="4.25" fill="#0d1620" stroke="var(--route)" stroke-width="2.5"/></svg>'+
    '<div><small>'+escape(stationName(sim.calls[0].stop))+'</small><small>'+'Approximate · vertical scale exaggerated'+'</small><small>'+escape(stationName(sim.final.stop))+'</small></div></div>'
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
  return `<div class="speedo glass">
      <div class="dial">${gauge}<div><strong id="kmh">0</strong><small>km/h</small></div></div>
      <div class="drive-metrics">
        <div class="speed-limit" title="Speed limit (km/h)"><span id="limit">65</span></div>
        <div class="notch"><b id="notch">N</b><span id="brake-kind">Coast</span></div>
      </div>
      <div id="guidance"><span>Target <b id="ideal"></b> km/h</span><span id="braking" title="Braking distance"></span></div>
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
  private stamp=0
  hidden=false
  constructor(game:HTMLElement,sim:Simulation,start:number){
    this.root=game;this.sim=sim;this.clock=start
    const line=sim.course.line
    game.style.setProperty('--route',line.color)
    game.innerHTML=`
      <canvas id="view"></canvas>
      <div id="heads-up"></div>
      <button id="capture-credit" type="button" class="capture-credit" data-act="hide"></button>
      <button data-act="hide" id="hud-return" hidden>${icon('Eye',18)}</button>
      <div id="pause-layer" hidden></div>
      <div id="route-layer" hidden></div>`
    this.refreshLanguage()
  }
  // Only the HUD controls are rebuilt. Keep the canvas, the delegated game
  // listeners and the player's current view in place while the map is open.
  refreshLanguage(){
    const game=this.root
    const scoreVisible=$('#leg-score',game)?.hidden===false
    this.text.clear()
    // Closed menus are rendered on demand. Discard labels from the last visit.
    for(const layer of all('#pause-layer[hidden],#route-layer[hidden]',game))layer.replaceChildren()
    $('#view',game).setAttribute('aria-label','3D subway simulator')
    const credit=$('#capture-credit',game)
    credit.textContent='Unofficial fan project'
    credit.setAttribute('aria-label','Unofficial fan project. Show HUD')
    $('#hud-return',game).setAttribute('aria-label','Show HUD')
    $('#heads-up',game).innerHTML=`
        <div class="game-top">
          <div class="trip-context">
          <button class="trip glass" data-act="line" title="Stops and current position (L)">
            <div class="trip-title"></div>
            <div class="next-stop"><span id="when">Next</span><b id="next-name"></b><small id="next-id"></small><em id="meters"></em></div>
            <div id="journey-progress"><i></i></div>
          </button>
          <div class="identity-notice hud-identity"><span id="hud-operator"></span>${identityNotice()}</div>
          </div>
          <div class="right-tools">
            <div class="glass game-buttons">
              <time id="watch"></time>
              <button id="time-rate" class="ib" data-act="speed" title="Simulation speed (T)">1×</button>
              ${act('pause','Pause (P)','Pause')}${action('sound','Volume2','Toggle sound (M)',18,'sound')}
              ${act('hide','Toggle HUD (H)','EyeOff')}
              ${act('pause','Menu (Esc)','Settings','game-settings')}
              ${act('chart','Show my position on the network map (G)','MapIcon')}
            </div>
            <div id="state-pill" class="glass"><i></i><span></span></div>
            <div id="in-car" class="glass" hidden>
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
            <div id="hint" class="glass"></div>
            <div class="glass views">${views.map(([key,en,ic],i)=>
              `<button type="button" data-view="${key}" aria-label="${en+' view'}" title="${en+' ('+(i+1)+')'}">${icon(ic,17)}<span>${en}</span></button>`
            ).join('')}</div>
          </div>
          <div class="console glass">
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
            <button id="follow" data-act="follow" title="Toggle live position updates" hidden></button>
          </div>
        </div>
        <div id="leg-score" class="glass" hidden></div>`
    this.rail=$('#journey-progress i',game)
    this.arc=game.querySelector<SVGElement>('#gauge-fill')!
    this.identity()
    this.mode()
    if(scoreVisible)this.showScore()
  }
  private identity(){
    const sim=this.sim,line=sim.course.line
    const dest=escape(stationName(sim.final.stop))
    $('.trip-title',this.root).innerHTML=`${badge(line,line.code)}<span class="trip-name">${escape(lineName(line.code))}</span>
      <span class="trip-dest">${'to '+dest}</span>${icon('ChevronDown',16)}`
    $('#hud-operator',this.root).innerHTML=operatorLabel(line.code)
    this.put('next-id',displayCode((sim.stopped?sim.current:sim.target).stop.code))
  }
  private put(id:string,value:string){
    let el=this.text.get(id);if(!el){el=$('#'+id,this.root);this.text.set(id,el)}
    if(el.textContent!==value)el.textContent=value
  }
  mode(){
    const sim=this.sim,ride=sim.mode==='ride'
    this.root.dataset.mode=sim.mode
    $('#mode-swap').innerHTML=`${icon(ride?'Armchair':'Gauge',17)}<span>${ride?'Riding':'Driving'}</span><b>${ride?'Drive':'Ride'}</b>${icon('ArrowRight',14)}`
    $('#driver').hidden=ride
    $('#ride-info').hidden=!ride
    $('#follow').hidden=!ride||sim.plan.train?.basis!=='live'
    this.prev=''
  }
  view(key:CameraType,car=0,sitting=false){
    all('[data-view]',this.root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)))
    $('#in-car').hidden=key!=='passenger'&&key!=='window'
    this.put('car-id','Car '+(car+1))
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
    const label=escape('Stopped at '+stationName(this.sim.current.stop))
    box.innerHTML=`<b>${label}</b><span>${r.corrected?'Adjusted':(r.error>=0?'+':'')+r.error.toFixed(2)+' m'}</span><strong>${r.score} ${r.score===1?'pt':'pts'}</strong>`
    box.hidden=false
  }
  update(rate:number){
    const sim=this.sim
    if(this.hidden)return
    const d=sim.remaining,v=sim.velocity,limit=sim.lineSpeed
    const stopped=sim.stopped
    const auto=sim.mode==='ride'
    const nearTerminus=sim.current.index===sim.final.index
    const current=sim.current.stop
    const target=nearTerminus?current:sim.target.stop
    const shown=stopped?current:target
    const when=nearTerminus?'Last stop':stopped?'At':d<160?'Arriving':'Next'
    this.put('when',when)
    this.put('next-name',stationName(shown))
    this.put('next-id',displayCode(shown.code))
    this.put('meters',nearTerminus?'Arrived':stopped?'Next · '+stationName(target):km(Math.abs(d)))
    this.rail.style.width=(nearTerminus?100:sim.progress*100)+'%'
    this.put('kmh',String(Math.round(v)))
    this.put('limit',String(limit))
    this.put('notch',notchLabel(sim.notch))
    this.put('brake-kind',sim.notch===0?'Coast':sim.notch>0?'Power':'Brake')
    this.arc.style.strokeDasharray=(Math.min(1,v/Math.max(80,limit))*100)+' 100'
    this.root.classList.toggle('overspeed',sim.overLimit&&sim.phase==='driving')
    this.root.dataset.ctrl=sim.notch<0?'brake':sim.notch>0?'power':'coast'
    this.put('ideal',String(Math.round(sim.reference)))
    this.put('braking','Braking'+' '+Math.round(sim.brakingDistance)+' m')
    this.put('time-rate',rate+'×')
    this.put('watch',nyTime(this.clock+sim.elapsed*1000))
    const state=$('#state-pill')
    const label=sim.phase==='driving'?
      (sim.autoBraking?'Auto braking':auto?'Automatic':'Manual'):labels[sim.phase]
    const side=sim.phase==='open'||sim.phase==='opening'?(sim.current.door>0?' · right':' · left'):''
    $('span',state).textContent=label+side
    state.classList.toggle('alarm',sim.phase==='missed'||sim.overLimit&&sim.phase==='driving')
    const ideal=Math.round(sim.reference)
    const brake=sim.phase==='driving'&&v>ideal+2&&!sim.driverAssist
    const cue=sim.phase==='missed'?'Adjust your stopping position':
      auto?'':sim.phase==='open'?'Close the doors to depart':
      sim.phase==='closing'?'Doors closing':sim.phase==='closed'?'Apply power to depart':
      sim.phase==='stopped'?'Open the doors':
      sim.phase==='driving'&&sim.speed<.035&&d<20?Math.abs(d).toFixed(1)+(d<0?' m past the stop marker':' m to the stop marker'):
      brake?'Brake to '+ideal+' km/h':''
    const kbd=sim.phase==='open'||sim.phase==='stopped'?'Space':sim.phase==='closed'?'↑':brake?'↓':''
    const hint=$('#hint')
    hint.hidden=!cue
    if(cue&&hint.dataset.cue!==cue){
      hint.innerHTML=escape(cue)+(kbd?'<kbd>'+kbd+'</kbd>':'')
      hint.dataset.cue=cue
    }
    if(auto){
      const wait=Math.ceil(Math.max(0,sim.dwell)+4.5)
      const info=sim.phase==='open'&&!sim.following?'Departs in '+wait+' s':'View stops'
      if(sim.plan.train?.basis==='live'){
        const follow=$('#follow')
        follow.setAttribute('aria-pressed',String(sim.followEnabled))
        follow.classList.toggle('following',sim.following)
        follow.textContent=sim.following?'● Live position · '+sim.referenceAge+' s ago':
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
    if(sim.elapsed-this.stamp>5)$('#leg-score').hidden=true
  }
  route(){
    const sim=this.sim,l=sim.course.line,train=sim.plan.train
    const dest=stationName(sim.final.stop)
    const source=train?'Started on train '+train.number+' ('+basis(train)+')':'Free play'
    const container=$('#route-layer')
    container.hidden=false
    container.innerHTML=`<article class="glass route-board">
      <header>${badge(l,l.code)}<b>${escape(lineName(l.code))}${escape(' to '+dest)}</b>${act('route-close','Close','X')}</header>
      <p>${escape(modelName(l))} · ${l.train.count} cars · ${escape(source)}</p>
      ${verticalProfile(sim)}
      <div class="call-list">${sim.calls.map(s=>{
        const state=s.index<sim.current.index?'past':s.index===sim.current.index?'now':s.index===sim.target.index?'next':''
        const depth=s.platformDepth
        const meters=depth==null?'':Math.abs(depth).toFixed(1)+' m'
        const height=depth==null?'':depth===0?'Ground level':meters+(depth>0?' deep':' above ground')
        return `<div class="call ${state}"><span><i></i></span><small>${displayCode(s.stop.code)}</small><b>${escape(stationName(s.stop))}</b>
          <em>${state==='now'?sim.stopped?'Stopped':'Departed':state==='next'?'Next stop':height||(Math.abs(s.stop.d-sim.calls[0].stop.d)/1000).toFixed(1)+' km'}</em></div>`
      }).join('')}</div>
      <div class="route-footer"><span>${Math.round(sim.distanceTravelled).toLocaleString('en-US')} m traveled</span><button data-act="route-close">Back to trip ${icon('ArrowRight',16)}</button></div>
      <div class="identity-notice menu-identity">${identityNotice()}</div>
    </article>`
    $('.call.now')?.scrollIntoView({block:'center'})
  }
  pause(end=false){
    const s=this.sim,line=s.course.line
    const layer=$('#pause-layer')
    const dest=stationName(s.final.stop)
    const summary=`${lineName(line.code)} · ${stationName(s.plan.line.stops[s.plan.start])} → ${dest}`
    layer.hidden=false
    const manual=s.results.filter(r=>!r.automatic)
    const average=manual.length?Math.round(manual.reduce((n,r)=>n+r.score,0)/manual.length):0
    layer.innerHTML=`<article class="glass menu-board">
       <div class="pause-title">${badge(line,line.code)}<div><h2>${end?escape('Arrived at '+dest):'Paused'}</h2><small>${escape(summary)}</small></div></div>
       <div class="resume-stats"><div><b>${(s.distanceTravelled/1000).toFixed(2)}</b> km<span>Distance</span></div>
         <div><b>${Math.floor(s.elapsed/60)}:${String(Math.floor(s.elapsed%60)).padStart(2,'0')}</b><span>Elapsed time</span></div>
         <div><b>${manual.length?average:s.results.length}</b> ${manual.length?average===1?'pt':'pts':''}<span>${manual.length?'Avg. stop score':'Stops made'}</span></div></div>
       ${end?`<button class="btn amber" data-act="turn">${icon('ArrowUpDown',18)}Start the return trip</button>`:`<button class="btn amber" data-act="resume">${icon('Play',18)}Resume trip</button>`}
       <button class="btn light" data-act="restart">${icon('RotateCcw',17)}Restart trip</button>
       <button class="btn light" data-act="exit">${icon('MapIcon',17)}Back to network map</button>
       <div class="menu-tools">${act('help','How to play','CircleHelp')}${act('settings','Settings','Settings')}${act('sound','Toggle sound',prefs.muted?'VolumeOff':'Volume2')}${act('full','Toggle fullscreen','Fullscreen')}</div>
       <div class="identity-notice menu-identity">${identityNotice()}</div>
    </article>`
  }
}
