// Shared input for the trip and the self-contained station viewer.
import {atlasStops,routeLabel} from './nyc-atlas.ts'
import {services as schedules} from './nyc-services.ts'
import {bulletSvg} from './nyc-brand.ts'
import {trainDestination,type Change,type PlatformChoice} from './nyc-platform-choice.ts'
import type {Doorway} from './scene/boarding.ts'
import type {LiftPanel} from './scene/hub-lift.ts'
import type {Service} from './union.ts'

import {connections as services,transferStation,type Connection,type Passage} from './nyc-selection.ts'

// Distinguish passages that lead to different sets of tracks at a
// station with the same name on its upper and lower platforms.
const passageNames:Record<Passage,string>={
  '635':'Lexington Av',R20:'Broadway',L03:'14 St–Canarsie',
  '629-4':'Lexington Av Express','629-6':'Lexington Av Local',R11:'Lexington Av / 59 St',
  '639':'Lexington Av',Q01:'Manhattan Bridge',R23:'Lower Manhattan',
  'times-east':'7 Av & 42 St Shuttle','times-west':'Flushing & 8 Av'
}

function stationName(id:string){
  return atlasStops[id].name.replaceAll('-','–').replace('/', ' / ')
}

type ViewMenu={names:readonly string[];index:number}

export class WalkControls{
  forward=0
  across=0
  private root:HTMLElement
  private panel:HTMLDivElement
  private previous=''
  private transfer:(route:Service,change?:Change)=>void
  private board?:()=>void
  private portal?:Connection
  private choice?:PlatformChoice
  private lift?:LiftPanel
  private showTrains?:HTMLButtonElement
  private trains?:HTMLDivElement
  private active=false
  private lookout?:HTMLButtonElement
  private gallery?:HTMLSelectElement
  onLookout?:(index?:number)=>void
  private moving?:number
  constructor(root:HTMLElement,transfer:(route:Service,change?:Change)=>void,board?:()=>void){
    this.root=root;this.transfer=transfer;this.board=board
    const pad=document.createElement('div'),knob=document.createElement('span')
    pad.className='walk-pad'
    pad.setAttribute('aria-label','Drag to walk')
    pad.append(knob)
    const panel=this.panel=document.createElement('div')
    panel.className='walk-actions'
    panel.setAttribute('role','group')
    // Keep native Enter/Space activation. The simulator also uses Space
    // to operate train doors, so a focused button must consume it first.
    panel.onkeydown=e=>{
      if(e.code==='Space'||e.code==='Enter')e.stopPropagation()
      const open=this.trains&&!this.trains.hidden
      if(open&&e.code==='Escape'){
        e.stopPropagation()
        this.options()
        return
      }
      const prev=e.code==='ArrowLeft'||open&&e.code==='ArrowUp'
      const next=e.code==='ArrowRight'||open&&e.code==='ArrowDown'
      if(!prev&&!next)return
      const options=Array.from((open?this.trains!:panel).querySelectorAll('button')).filter(q=>!q.closest('[hidden]'))
      const index=options.findIndex(button=>button===document.activeElement)
      if(index<0||options.length===1)return
      e.stopPropagation()
      e.preventDefault()
      options[(index+options.length+(prev?-1:1))%options.length].focus()
    }
    panel.addEventListener('focusout',e=>{
      if(this.trains&&!this.trains.hidden&&e.relatedTarget instanceof Node&&!panel.contains(e.relatedTarget)){
        this.trains.hidden=true
        this.showTrains?.setAttribute('aria-expanded','false')
      }
    })
    root.append(pad,panel)
    root.hidden=true
    const steer=(e:PointerEvent)=>{
      if(this.moving!==e.pointerId)return
      const p=pad.getBoundingClientRect(),r=p.width*.39
      const x=e.clientX-p.left-p.width/2,y=e.clientY-p.top-p.height/2
      const length=Math.hypot(x,y),scale=Math.max(r,length)
      this.forward=length<r*.08?0:y/scale
      this.across=length<r*.08?0:x/scale
      knob.style.transform='translate('+r*this.across+'px,'+r*this.forward+'px)'
    }
    pad.onpointerdown=e=>{
      if(this.moving!==undefined)return
      pad.setPointerCapture(e.pointerId)
      this.moving=e.pointerId
      steer(e)
    }
    pad.onpointermove=steer
    pad.onlostpointercapture=()=>{
      this.forward=this.across=0
      knob.style.transform=''
      this.moving=undefined
    }
  }
  options(){
    if(!this.active||!this.showTrains||!this.trains)return
    const open=this.trains.hidden
    this.trains.hidden=!open
    this.showTrains.setAttribute('aria-expanded',String(open))
    if(open)this.trains.querySelector('button')?.focus({preventScroll:true})
    else this.showTrains.focus({preventScroll:true})
  }
  get choosing(){return !!this.trains&&!this.trains.hidden}
  wait(preferred?:string){
    if(!this.active||!this.choice||this.choice.where==='stairs'||this.portal||this.lift)return
    if(!preferred&&this.choice.trains.length>1){this.options();return}
    const train=this.choice.trains.find(t=>t.route===preferred)??this.choice.trains[0]
    this.transfer(train.route,train)
  }
  private trainOptions(choice:PlatformChoice,waiting:boolean){
    const trigger=this.showTrains=document.createElement('button')
    trigger.className='change-trains'
    trigger.type='button'
    const single=waiting&&choice.trains.length===1
    if(!single)trigger.setAttribute('aria-expanded','false')
    trigger.setAttribute('aria-keyshortcuts',single?'Space':'X')
    const title=choice.where==='stairs'?'Other platforms':waiting?'Wait for next':'Other trains'
    trigger.textContent=title
    const symbols=document.createElement('i')
    symbols.setAttribute('aria-hidden','true')
    symbols.innerHTML=[...new Set(choice.trains.map(t=>routeLabel(t.route)))].map(bulletSvg).join('')
    const hint=document.createElement('kbd')
    hint.textContent=single?'Space':'X'
    trigger.append(symbols,hint)
    if(single){
      const train=choice.trains[0]
      trigger.title='Wait for the next '+routeLabel(train.route)+' to '+train.destination
      trigger.setAttribute('aria-label',trigger.title)
      trigger.onclick=()=>this.wait()
      this.panel.append(trigger)
      return
    }
    trigger.onclick=()=>this.options()
    const list=this.trains=document.createElement('div')
    list.className='service-list'
    list.hidden=true
    const heading=document.createElement('span')
    heading.textContent=waiting?'Wait for the next train at this track':choice.where==='track'?'At this track':
      choice.where==='across'?'Across the platform':title
    list.append(heading)
    for(const train of choice.trains){
      const {route,destination}=train
      const button=document.createElement('button')
      button.type='button'
      button.innerHTML=bulletSvg(routeLabel(route))
      const text=document.createElement('span')
      const name=document.createElement('strong')
      name.textContent=('To '+destination)
      text.append(name,schedules[route][0])
      button.append(text)
      button.onclick=()=>{if(this.choosing)this.options();this.transfer(route,train)}
      list.append(button)
    }
    this.panel.append(trigger,list)
  }
  private setGallery(menu?:ViewMenu){
    if(!menu){
      this.gallery?.parentElement?.remove()
      this.gallery=undefined
      return
    }
    if(!this.gallery){
      const label=document.createElement('label')
      label.className='walk-lookout walk-gallery'
      label.innerHTML='<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="12" cy="12" r="4"/></svg><span>Views ▾</span>'
      const select=this.gallery=document.createElement('select')
      select.setAttribute('aria-label','Station views')
      select.setAttribute('aria-keyshortcuts','O')
      for(const name of menu.names)select.add(new Option(name))
      select.onchange=()=>{this.onLookout?.(select.selectedIndex);select.blur()}
      label.append(select)
      this.root.append(label)
    }
    this.gallery.selectedIndex=menu.index
    this.gallery.title=menu.names[menu.index]+' · Next view (O)'
  }
  private setLookout(show:boolean,swap=false,subject?:string){
    if(!show){this.lookout?.remove();this.lookout=undefined;return}
    if(!this.lookout){
      const button=this.lookout=document.createElement('button')
      button.className='walk-lookout'
      button.type='button'
      button.setAttribute('aria-keyshortcuts','O')
      button.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')e.stopPropagation()}
      button.onclick=()=>this.onLookout?.()
      button.innerHTML='<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11H2V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="12.8" r="4"/></svg><span></span>'
      this.root.append(button)
    }
    this.lookout.title=subject?'Look out at '+subject+' (O)':
      swap?'Switch between the platform and plaque windows (O)':'Cycle platform views (O)'
    this.lookout.setAttribute('aria-label',subject?this.lookout.title:swap?'Swap sides':'Views')
    this.lookout.querySelector('span')!.textContent=subject??(swap?'Swap sides':'Views')
  }
  update(active:boolean,portal:Connection|undefined,door:Doorway|false=false,choice?:PlatformChoice,scenic=false,
    viewsOnly?:'window'|ViewMenu|{subject:string},lift?:LiftPanel,waiting=false){
    this.portal=portal;this.active=active
    const menu=typeof viewsOnly==='object'&&'names' in viewsOnly?viewsOnly:undefined
    const subject=typeof viewsOnly==='object'&&'subject' in viewsOnly?viewsOnly.subject:undefined
    const key=[active,portal,door&&door.id,door&&door.route,door&&door.dir,door&&door.car,scenic,menu?.index??subject??viewsOnly,waiting].join('/')
    if(this.previous===key&&this.lift===lift&&(lift||choice===this.choice))return
    const reopen=!lift&&!portal&&choice===this.choice&&this.choosing
    this.previous=key
    this.lift=lift
    this.choice=choice
    this.trains=undefined
    this.showTrains=undefined
    this.root.hidden=!active&&!viewsOnly
    this.root.classList.toggle('views-only',!!viewsOnly)
    this.setGallery(menu)
    this.setLookout((active&&scenic||viewsOnly==='window'||!!subject)&&!!this.onLookout,viewsOnly==='window',subject)
    this.panel.replaceChildren()
    this.panel.removeAttribute('aria-label')
    if(!active){
      this.forward=this.across=0
      return
    }
    if(lift){
      const title=document.createElement('span'),floor=document.createElement('strong')
      title.textContent='Elevator '+lift.code
      floor.textContent=lift.floor
      title.append(floor)
      this.panel.setAttribute('aria-label','Choose an elevator destination')
      const destinations=document.createElement('div')
      destinations.className='lift-destinations'
      for(const option of lift.options){
        const button=document.createElement('button')
        button.type='button'
        button.textContent=option.label
        button.onclick=option.choose
        destinations.append(button)
      }
      this.panel.append(title,destinations)
      return
    }
    if(portal){
      const title=document.createElement('span')
      const place=passageNames[portal as Passage]??stationName(transferStation(portal))
      title.textContent='Transfer'
      const station=document.createElement('strong')
      station.textContent=place
      title.append(station)
      this.panel.setAttribute('aria-label',('Transfer · '+place))
      this.panel.append(title)
      const options=document.createElement('div')
      options.className='transfer-options'
      this.panel.append(options)
      for(const service of services[portal]){
        const button=document.createElement('button')
        const target=stationName(transferStation(portal,service))
        const label=routeLabel(service).replace(/X$/,' express')
        button.type='button'
        button.innerHTML=bulletSvg(routeLabel(service))+'<kbd>E</kbd>'
        button.title=target+' · '+schedules[service][0]
        button.setAttribute('aria-label',('Transfer to the '+label+' train · '+button.title))
        button.onclick=()=>this.transfer(service)
        options.append(button)
      }
    }else if(door&&this.board){
      const button=document.createElement('button')
      button.className='board-train'
      button.type='button'
      const route=routeLabel(door.route)
      button.title='Board the '+route.replace(/X$/,' express')+' to '+trainDestination(door)+' · Car '+(door.car+1)
      button.setAttribute('aria-label',button.title)
      button.setAttribute('aria-keyshortcuts','E')
      button.innerHTML='Board '+bulletSvg(route)+' Car '+(door.car+1)
      const hint=document.createElement('kbd');hint.textContent='E'
      button.append(hint)
      button.onclick=this.board
      this.panel.append(button)
    }
    if(!portal&&choice){
      this.trainOptions(choice,waiting&&choice.where!=='stairs')
      if(reopen)this.options()
    }
  }
  action(){
    if(!this.active)return
    if(this.lift){
      const current=this.panel.querySelector<HTMLButtonElement>('button:focus')
      if(current)current.click()
      else this.panel.querySelector('button')?.focus({preventScroll:true})
      return
    }
    if(this.portal){
      const focused=this.panel.querySelector<HTMLButtonElement>('button:focus')
      if(focused)focused.click()
      else this.transfer(services[this.portal][0])
    }
    else if(this.panel.querySelector('.board-train'))this.board?.()
  }
}
