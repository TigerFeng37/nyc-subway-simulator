import type {Network,Journey,Point,Vehicle} from './lines.ts'
import type {Mode} from './simulation.ts'
export interface Host {
  back:()=>void
  chart:(line:Journey['line'],d:number,loop?:Point[])=>void
  restart:(mode:Mode,plan:Journey)=>void
  help:()=>void
  settings:()=>void
  message:(text:string)=>void
  full:()=>void
  sound:()=>void
  vehicles:()=>{vehicles:Vehicle[];now:number}
}
export type CameraType='cab'|'passenger'|'window'|'exterior'|'front'|'platform'

import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/600.css'
import './nyc-walk.css'
import {WalkControls} from './nyc-walk.ts'
import {transferJourney} from './nyc-selection.ts'
import {cityHallTrip} from './trip-planner.ts'
import {unionTracks} from './union.ts'
import {Course} from './course.ts'
import {Simulation} from './simulation.ts'
import {RailWorld} from './scene/world.ts'
import {RailAudio} from './audio.ts'
import {Hud,views} from './hud.ts'
import {$,prefs,toast,savePrefs} from './ui.ts'
import './hud.css'

/** Own one local copy of a service. A later live observation must never
 * teleport a player or silently change their braking distance. */
export class Game {
  audioContext?:AudioContext
  private audio:RailAudio
  private net:Network
  private plan:Journey
  private mode:Mode
  private host:Host
  private game:HTMLElement
  private sim!:Simulation
  private world!:RailWorld
  private hud!:Hud
  private stage:'loading'|'on'|'pause'|'route'|'chart'|'finish'|'off'='loading'
  private photo?:AbortController
  private keys=new Set<string>()
  private walkControls?:WalkControls
  private exploring=false
  private abort=new AbortController()
  private raf=0
  private last=0
  private rate=1
  private lastUiTime=0
  private lastObservation=-500
  private lastCamera=0
  private block=0
  private hold=0
  private quality=prefs.quality
  private ambientOcclusion=prefs.ambientOcclusion
  private light=prefs.light
  constructor(net:Network,plan:Journey,mode:Mode,audio:AudioContext|undefined,host:Host){
    this.net=net;this.plan={...plan};this.mode=mode;this.host=host
    this.audioContext=audio;this.audio=new RailAudio(audio,plan.line)
    this.game=$('#game')
  }
  async open(){
    this.host.message('Loading tracks')
    const initAudio=this.audio.init()
    const tracks=unionTracks(this.plan.line)
    if(this.abort.signal.aborted)return
    this.sim=new Simulation(new Course(this.plan.line,this.plan.dir,tracks),this.plan,this.mode)
    this.sim.driverAssist=prefs.assist
    this.sim.events=name=>{
      this.audio.event(name,this.sim)
      if(name==='arrival')this.hud.arrival()
    }
    this.hud=new Hud(this.game,this.sim,Date.now())
    const controls=document.createElement('div')
    controls.className='nyc-walk'
    $('#heads-up').after(controls)
    this.walkControls=new WalkControls(controls,(route,change)=>{
      const link=change?.link??this.world.transfer
      if(this.stage==='on'&&link)
        this.host.restart(this.sim.mode,transferJourney(route,link,change?.dir??this.world.transferDirection))
    },()=>{
      if(this.stage==='on'&&this.exploring)this.view('passenger')
    })
    this.walkControls.onLookout=index=>this.changeViewpoint(index)
    const onPlatform=this.mode==='ride'&&!this.sim.cityHall
    if(onPlatform)this.sim.dwell=32
    this.world=new RailWorld($<HTMLCanvasElement>('#view'),this.sim,this.net,
      onPlatform?'platform':this.mode==='ride'?'window':'cab',this.host.vehicles())
    this.hud.view(this.world.mode)
    this.world.onDrag=()=>{if(this.stage==='pause')this.world.render()}
    this.install()
    await Promise.all([this.world.open(this.host.message),initAudio])
  }
  begin(){
    if(this.abort.signal.aborted)return
    this.stage='on';this.last=performance.now()
    this.hud.update(this.rate)
    this.frame(this.last)
    if(!this.audioContext||!this.audio.ready)toast('Audio couldn’t start. Check your sound settings.')
  }
  private changeViewpoint(index?:number){
    if(this.stage!=='on')return
    if(this.world.mode!=='platform'){
      if(this.world.showWindowLookout()){
        this.hud.view('window',this.world.car,false)
        this.keys.clear();this.playAudio()
      }
      return
    }
    const shot=this.world.showLookout(index)
    if(!shot)return
    if(this.sim.cityHall){
      if(!this.hud.hidden)toast(shot.name,1250)
      return
    }
    // A composed view walks the rider to another point on the island.
    // Use the normal platform hold until they board again.
    if(this.sim.mode==='ride'&&this.sim.phase==='open')this.exploring=true
  }
  private frame=(t:number)=>{
    if(this.stage==='off')return
    this.raf=requestAnimationFrame(this.frame)
    const dt=Math.max(0,(t-this.last)/1000)
    this.last=Math.max(t,this.last)
    if(this.stage!=='on')return
    // The integrator already substeps at 60 Hz. Consume the entire visible
    // frame interval, including a loading hitch. A long OS suspension is
    // a real pause, never an unseen drive past a station.
    if(dt>2){this.autoPause();return}
    const s=this.sim
    if(s.plan.train?.basis==='live'&&t-this.lastObservation>=300){
      const data=this.host.vehicles()
      s.observe(data.vehicles.find(v=>v.id===s.plan.train?.id),data.now,Date.now(),this.rate)
      this.lastObservation=t
    }
    const walking=this.world.mode==='platform'&&s.stopped&&!s.cityHall&&!!this.walkControls
    const pad=this.walkControls
    if(this.keys.size||walking){
      const n=(k:string)=>Number(this.keys.has(k))
      const car=this.world.car
      const forward=n('KeyS')-n('KeyW')+(walking?pad!.forward:0)
      const across=n('KeyD')-n('KeyA')+(walking?pad!.across:0)
      if(walking){
        const motion=Math.hypot(forward,across)
        const rate=n('ShiftLeft')||n('ShiftRight')?4.2:pad!.forward||pad!.across?3.3:1.65
        const stride=dt*rate/Math.max(1,motion)
        if(motion>0||s.current.nyc)
          this.world.walk(forward*stride,across*stride,Math.min(dt*this.rate,.25))
        if(motion>0&&s.mode==='ride'&&s.phase==='open')this.exploring=true
      }else if(forward||across)this.world.walk(forward*dt*1.57,across*dt)
      if(car!==this.world.car)this.hud.view(this.world.mode,this.world.car,this.world.sitting)
    }
    // Leave enough time to reach a gallery or inspect a sign. Only
    // hold an automatic departure after the passenger actually walks.
    if(!walking||s.phase!=='open')this.exploring=false
    s.platformHold=this.exploring||walking&&!!pad?.choosing
    pad?.update(walking,this.world.transfer,this.exploring,this.world.choice,this.world.hasLookout,this.world.loopControls)
    s.step(dt*this.rate)
    this.world.render(t)
    if(t-this.lastUiTime>40||dt===0){
      this.hud.update(this.rate,this.world.listenerPosition.ear,this.world.plaqueWindow);this.lastUiTime=t
      this.playAudio()
    }
    if(s.phase==='end')this.pause(true)
  }
  private playAudio(){
    if(this.sim&&this.world)this.audio.update(this.sim,this.world.mode,this.stage!=='on',prefs.muted?0:prefs.volume,
      this.rate,this.world.listenerCar,this.world.traffic?.distance,{...this.world.listenerPosition,announcements:prefs.announcements})
  }
  private install(){
    const signal=this.abort.signal
    const resize=()=>{if(this.photo)return;this.world.resize();if(this.stage!=='loading')this.world.render()}
    window.addEventListener('resize',resize,{signal})
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal})
    window.addEventListener('blur',()=>{this.keys.clear();this.clearRepeat()},{signal})
    window.addEventListener('pointerup',this.clearRepeat,{signal})
    window.addEventListener('pointercancel',this.clearRepeat,{signal})
    this.game.addEventListener('click',e=>{
      const button=(e.target as HTMLElement).closest<HTMLButtonElement>('button')
      if(!button||button.disabled)return
      button.blur()
      const {act,view}=button.dataset
      if(view)this.view(view as CameraType)
      if(act&&(!this.block||performance.now()-this.block>260||!['brake','power'].includes(act)))this.action(act)
    },{signal})
    this.game.addEventListener('pointerdown',e=>{
      const btn=(e.target as HTMLElement).closest<HTMLButtonElement>('button')
      const act=btn?.dataset.act
      if(btn?.disabled||!act||!['brake','power'].includes(act))return
      this.clearRepeat()
      this.hold=window.setTimeout(()=>{
        const repeat=()=>{
          this.block=performance.now();this.action(act)
          this.hold=window.setTimeout(repeat,135)
        }
        repeat()
      },305)
    },{signal})
    this.game.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
    $('#view').addEventListener('webglcontextlost',e=>{
      e.preventDefault();this.autoPause()
      toast('3D rendering stopped. If you can’t resume, lower the graphics quality in Settings and restart your trip.',7000)
    },{signal})
  }
  private clearRepeat=()=>{window.clearTimeout(this.hold);this.hold=0}
  private view(mode:CameraType){
    if(this.exploring&&mode!=='platform'){
      this.exploring=false
      this.sim.dwell=Math.min(this.sim.dwell,3.5)
      this.sim.platformHold=false
    }
    this.world.switchTo(mode);this.hud.view(mode,this.world.car);this.keys.clear();this.playAudio()
  }
  private speed(){this.rate=this.rate===1?2:this.rate===2?4:1;this.hud.update(this.rate)}
  private swap(){
    const s=this.sim
    s.switchMode();this.hud.mode();this.view(s.mode==='ride'?'passenger':'cab')
    this.hud.update(this.rate)
  }
  private action(k:string){
    const s=this.sim
    if(this.photo||this.stage==='loading'||this.stage==='off')return
    switch(k){
      case 'pause':case 'resume':this.togglePause();return
      case 'photo':void this.takePhoto();return
      case 'exit':this.host.back();return
      case 'chart':
        if(this.stage==='on'){
          this.stage='chart';this.keys.clear();this.clearRepeat();this.playAudio()
          this.host.chart(s.course.line,s.cityHall?s.position:s.course.chainage(s.position),s.cityHall?.mapPath())
        }
        return
      case 'line':this.route();return
      case 'route-close':this.resume();return
      case 'restart':this.host.restart(s.mode,s.cityHall?cityHallTrip(s.course.line):this.plan);return
      case 'city-hall':
        if(this.stage==='finish'&&s.rideCityHall())void this.continueCityHall()
        return
      case 'turn':this.host.restart(s.mode,{line:this.plan.line,start:s.final.i,dir:this.plan.dir===1?-1:1});return
      case 'settings':this.host.settings();return
      case 'help':this.host.help();return
      case 'full':this.host.full();return
      case 'sound':this.host.sound();return
    }
    if(this.stage!=='on')return
    switch(k){
      case 'hide':this.hud.toggle();break
      case 'prev-car':case 'next-car':case 'seat':{
        const car=this.world.car+(k==='prev-car'?-1:k==='next-car'?1:0)
        this.world.passengerChoice(car,k==='seat'?!this.world.sitting:this.world.sitting)
        this.hud.view(this.world.mode,this.world.car,this.world.sitting)
        break
      }
      case 'speed':this.speed();break
      case 'follow':
        s.followEnabled=!s.followEnabled
        if(s.followEnabled)this.rate=1
        this.lastObservation=-500
        break
      case 'swap':this.swap();break
      case 'assist':
        prefs.assist=!prefs.assist;s.driverAssist=prefs.assist;savePrefs()
        toast(prefs.assist?'Brake assist on':'Brake assist off',1800);break
      case 'power':s.setNotch(s.notch+1);break
      case 'brake':s.setNotch(s.notch-1);break
      case 'neutral':s.setNotch(0);break
      case 'emergency':s.setNotch(-9);break
      case 'door':
        if(s.mode==='ride')return
        if(s.phase==='missed'||s.phase==='driving')s.recover()
        else s.useDoor()
        break
    }
    this.hud.update(this.rate)
  }
  key(ev:KeyboardEvent){
    if(this.photo||this.stage==='off'||this.stage==='loading')return
    const code=ev.code
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(code)&&code!=='Tab')ev.preventDefault()
    if(code==='Escape'||code==='KeyP'){
      if(!ev.repeat)this.togglePause()
      return
    }
    if(this.stage!=='on')return
    if(code==='KeyO'&&!ev.repeat)return this.changeViewpoint()
    if(code==='KeyE'&&!ev.repeat&&this.world.mode==='platform')return this.walkControls?.action()
    if(code==='KeyX'&&!ev.repeat&&this.world.mode==='platform')return this.walkControls?.options()
    if(this.walkControls&&this.world.mode==='platform'&&['ShiftLeft','ShiftRight'].includes(code)){
      this.keys.add(code);return
    }
    if((this.sim.mode==='ride'||this.world.mode==='platform')&&['KeyW','KeyS','KeyA','KeyD'].includes(code)){
      this.keys.add(code);return
    }
    if(ev.repeat&&!['KeyW','KeyS','ArrowUp','ArrowDown'].includes(code))return
    if(ev.repeat&&performance.now()-this.lastCamera<105)return
    if(ev.repeat)this.lastCamera=performance.now()
    const mapping:Record<string,string>={
      ArrowUp:'power',KeyW:'power',ArrowDown:'brake',KeyS:'brake',
      KeyN:'neutral',Space:'door',KeyB:'emergency',KeyC:'swap',KeyH:'hide',KeyT:'speed',KeyL:'line',KeyG:'chart'
    }
    if(mapping[code])return this.action(mapping[code])
    if(code==='KeyV')return this.view(views[(views.findIndex(v=>v[0]===this.world.mode)+1)%views.length][0])
    if(/^Digit[1-6]$/.test(code)&&Number(code.slice(-1))<=views.length)return this.view(views[Number(code.slice(-1))-1][0])
    if(code==='KeyR')this.world.reset()
  }
  private pause(end=false){
    if(this.hud.hidden)this.hud.toggle()
    this.stage=end?'finish':'pause'
    this.keys.clear();this.clearRepeat();this.playAudio()
    this.hud.pause(end)
  }
  private async continueCityHall(){
    // Leave the clock stopped while the glass and the extra train
    // shaders are prepared. Never count that time against the dwell.
    this.stage='loading'
    const button=$<HTMLButtonElement>('[data-act="city-hall"]',this.game)
    button.disabled=true
    button.textContent='Preparing Old City Hall…'
    try{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(this.abort.signal.aborted)return
      this.rate=1
      this.hud.render()
      this.view(this.sim.mode==='ride'?'window':'cab')
      this.hud.update(this.rate)
      await this.world.prepareCityHall()
      if(this.abort.signal.aborted)return
      this.resume()
      if(document.hidden)this.autoPause()
    }catch(error){
      if(this.abort.signal.aborted)return
      console.error('Could not load Old City Hall',error)
      this.host.back()
      toast('Couldn’t load Old City Hall. Try the loop again from the map.')
    }
  }
  private async takePhoto(){
    if(this.stage!=='pause'&&this.stage!=='finish')return
    const capture=this.photo=new AbortController()
    try{
      const {openPhoto}=await import('./photo.ts')
      if(!capture.signal.aborted)await openPhoto(this.world,capture.signal)
    }catch(error){
      if(!capture.signal.aborted){
        console.warn('Photo mode unavailable',error)
        toast('Couldn’t open photo mode.')
      }
    }finally{
      this.photo=undefined
      if(!capture.signal.aborted){
        this.world.resize();this.world.render()
        $('[data-act="photo"]',this.game)?.focus({preventScroll:true})
      }
    }
  }
  autoPause(){
    if(this.stage==='on')this.pause()
  }
  get onMap(){return this.stage==='chart'}
  fromMap(){
    if(!this.onMap)return
    this.world.resize()
    this.resume()
  }
  private togglePause(){
    if(this.stage==='on')this.pause()
    else if(this.stage==='pause'||this.stage==='route')this.resume()
  }
  private route(){
    this.stage='route';this.keys.clear();this.clearRepeat();this.hud.route();this.playAudio()
  }
  private resume(){
    $('#route-layer').hidden=true;$('#pause-layer').hidden=true
    this.stage='on';this.last=performance.now()
    if(this.audioContext?.state==='suspended')void this.audioContext.resume().catch(()=>{})
    this.playAudio()
  }
  applySettings(){
    if(!this.world||!this.sim)return
    const lightingChanged=this.quality!==prefs.quality||this.light!==prefs.light
    if(lightingChanged||this.ambientOcclusion!==prefs.ambientOcclusion){
      if(lightingChanged)this.world.updateSettings()
      else this.world.resize()
      this.quality=prefs.quality;this.light=prefs.light
      this.ambientOcclusion=prefs.ambientOcclusion
      if(this.stage!=='loading')this.world.render()
    }
    this.sim.driverAssist=prefs.assist
    if(this.stage==='pause'||this.stage==='finish')this.hud.pause(this.stage==='finish')
    this.playAudio()
  }
  dispose(reuseAudio=false){
    this.stage='off';this.abort.abort();cancelAnimationFrame(this.raf);this.clearRepeat()
    this.photo?.abort()
    this.audio.dispose()
    if(!reuseAudio)void this.audioContext?.close().catch(()=>{})
    this.world?.dispose();this.game.replaceChildren()
  }
}
