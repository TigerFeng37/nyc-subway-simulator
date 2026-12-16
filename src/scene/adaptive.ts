import type {Preferences} from '../preferences.ts'

export const minScalePercent=64

// Bound allocations before shader warmup. Frame-time adaptation starts
// after the first render and cannot prevent a kill during station loading.
export function frameBudget(quality:Preferences['quality'],mobile:boolean){
  if(mobile){
    if(quality==='high')return {ratio:1.5,pixels:960000,samples:0}
    if(quality==='low')return {ratio:1,pixels:540000,samples:0}
    return {ratio:1.25,pixels:720000,samples:0}
  }
  if(quality==='high')return {ratio:2,pixels:4200000,samples:4}
  if(quality==='low')return {ratio:1,pixels:960000,samples:0}
  return {ratio:1.55,pixels:2500000,samples:4}
}

export function useAmbientOcclusion({ambientOcclusion,quality}:Preferences,scale:number){
  if(ambientOcclusion!=='auto')return ambientOcclusion==='on'
  return quality==='high'||(quality==='auto'&&scale>minScalePercent/100)
}

/** A single shader upload or a paused tab must not ratchet quality down.
 * Respond to sustained frame times, keeping a wider margin for recovery
 * than for a reduction. High/low presets bypass this policy. */
export class ResolutionPolicy{
  scale=1
  private previous=0
  private frames=0
  private slow=0
  private total=0
  private stable=0
  reset(){
    this.previous=this.stable=0
    this.clear()
    this.scale=1
  }
  private clear(){
    this.total=this.frames=this.slow=0
  }
  sample(now:number){
    const dt=now-this.previous
    const first=this.previous===0
    this.previous=now
    if(first||dt<=0)return false
    if(dt>250){this.stable=0;this.clear();return false}
    this.total+=Math.min(dt,80)
    this.frames++
    if(dt>28)this.slow++
    if(this.total<1350)return false
    const mean=this.total/this.frames,fraction=this.slow/this.frames
    this.clear()
    const previous=this.scale
    if(mean>31&&fraction>.4){
      this.stable=0
      this.scale=Math.max(minScalePercent,Math.round(previous*100)-12)/100
    }else if(previous<1&&mean<21.5&&fraction<.08){
      if(++this.stable>=3){
        this.stable=0
        this.scale=Math.min(100,Math.round(previous*100)+12)/100
      }
    }else this.stable=0
    return previous!==this.scale
  }
}

/** High never renders below this fraction of its base scale (about 2.0M px at
 * 1470x920 dpr2): lower, fine tile grout and plate lettering break up. It also
 * never goes below Low's pixel count, so on a small canvas it only loses MSAA. */
export const highFloorScale=.70
export const lowPixels=960000
export const frameTarget=1000/60
const levelStep=.85

/** The High preset keeps every effect and instead adapts how many pixels it
 * shades: MSAA off first (FXAA already covers edges), then render scale down a
 * ladder toward `highFloorScale`. It targets 60 fps (or a whole fraction of a
 * fast display's refresh, never above 60). Display vsync hides headroom, since
 * the mean frame time cannot fall below the refresh interval, so recovery is a
 * probe: after a quiet stretch it steps one level up, and a probe that fails
 * quickly doubles the quiet time required before the next one. A GPU that holds
 * the budget never leaves scale 1 with MSAA on.
 * Hitches (a shader compile, a hidden tab, a resize) are ignored the same way
 * as in ResolutionPolicy: a mean alone never triggers, and neither does a gap.
 * A step must earn its place: the first full window after each degrade is
 * compared with the mean that triggered it, and a step that saved too little
 * (a frame cap such as 30 Hz battery saver, or a CPU-bound scene) is reverted and
 * the observed frame time becomes the target (`cap`) until a canvas resize or
 * reset. Vsync quantizes frame times, so an unproven MSAA step is carried one
 * more step and both are judged together. */
export class HighAdapt{
  scale=1
  msaa=true
  target=frameTarget
  private readonly floorScale:number
  constructor(floorScale=highFloorScale){
    this.floorScale=floorScale
  }
  private hasMsaa=true
  private floor=1
  private built=false
  private levels=[1]
  private level=0
  private previous=0
  private frames=0
  private slow=0
  private fast=0
  private fastSum=0
  private total=0
  private bad=0
  private good=0
  private pressing=false
  private fails=0
  private probeAt=0
  private settleUntil=0
  /** Last few steps as [ms timestamp, msaa, scale, mean frame ms that caused it], for debugging. */
  readonly log:[number,boolean,number,number][]=[]
  private lastMean=0
  private lastBase=0
  /** Observed frame time of a cap we could not improve on, 0 if none. */
  cap=0
  private trial:{mean:number,expected:number,kind:'msaa'|'scale',from:{level:number,msaa:boolean}}|null=null
  private strike:{level:number,msaa:boolean}|null=null
  private get goal(){return Math.max(this.target,this.cap)}
  /** Call on every resize with the pixel count at scale 1 and the MSAA the budget allows. */
  configure(basePixels:number,samples:number){
    this.hasMsaa=samples>0
    if(!this.hasMsaa)this.msaa=false
    if(Math.abs(basePixels-this.lastBase)>.01*basePixels){this.cap=0;this.trial=this.strike=null}
    this.lastBase=basePixels
    const floor=Math.min(1,Math.max(this.floorScale,Math.sqrt(lowPixels/Math.max(1,basePixels))))
    if(floor===this.floor&&this.built)return
    this.built=true;this.floor=floor
    const levels=[1]
    for(let s=1;floor<1;){
      s*=levelStep
      if(s<=floor*1.04){levels.push(Math.round(floor*100)/100);break}
      levels.push(Math.round(s*100)/100)
    }
    this.levels=levels
    // Keep the nearest rung to the current scale (a window resize can move the floor).
    let best=0
    for(let i=1;i<levels.length;i++)if(Math.abs(levels[i]-this.scale)<Math.abs(levels[best]-this.scale))best=i
    this.level=best;this.scale=levels[best]
  }
  reset(){
    this.scale=1;this.level=0;this.msaa=this.hasMsaa;this.target=frameTarget
    this.previous=this.bad=this.good=this.fails=this.probeAt=this.settleUntil=0
    this.pressing=false;this.log.length=0
    this.cap=0;this.trial=this.strike=null
    this.clear()
  }
  /** Debug snapshot. */
  get state(){return {scale:this.scale,msaa:this.msaa,floor:Math.round(this.floor*100)/100,targetMs:Math.round(this.goal*10)/10,cap:Math.round(this.cap*10)/10,fails:this.fails,log:this.log}}
  private clear(){this.total=this.frames=this.slow=this.fast=this.fastSum=0}
  private change(now:number,pressing:boolean){
    this.clear();this.bad=this.good=0;this.pressing=pressing
    this.settleUntil=now+400
    this.log.push([Math.round(now),this.msaa,this.scale,Math.round(this.lastMean*10)/10])
    if(this.log.length>12)this.log.shift()
    return true
  }
  sample(now:number){
    const dt=now-this.previous
    const first=this.previous===0
    this.previous=now
    if(first||dt<=0)return false
    if(dt>250){this.bad=this.good=0;this.clear();return false}
    if(now<this.settleUntil)return false
    this.total+=Math.min(dt,80)
    this.frames++
    if(dt>this.goal*1.5)this.slow++
    if(dt<11.5){this.fast++;this.fastSum+=dt}
    if(this.total<1350)return false
    const mean=this.lastMean=this.total/this.frames,fraction=this.slow/this.frames
    // A display well above 60 Hz: aim for a whole fraction of its refresh near 60 fps.
    if(this.fast>=20&&this.fast/this.frames>=.25){
      const period=this.fastSum/this.fast
      this.target=Math.min(frameTarget,period*Math.max(1,Math.round(frameTarget/period)))
    }
    this.clear()
    const t=this.trial
    if(t){
      this.trial=null
      if(t.mean-mean>=Math.max(1,.08*t.expected))this.strike=null
      else if(t.kind==='msaa'&&!this.strike)this.strike=t.from
      else{
        const origin=this.strike??t.from
        this.strike=null
        this.level=origin.level;this.scale=this.levels[origin.level];this.msaa=origin.msaa
        this.cap=Math.max(this.cap,mean)
        return this.change(now,false)
      }
    }
    const target=this.goal
    // Beside a known cap, only a clear worsening counts.
    if(mean>target*(this.cap?1.3:1.12)&&fraction>.12){
      this.good=0
      if(++this.bad<(this.pressing?1:3))return false
      return this.degrade(now,mean)
    }
    this.bad=0;this.pressing=false
    if(this.probeAt&&now-this.probeAt>30000){this.fails=0;this.probeAt=0}
    if((this.level>0||this.hasMsaa&&!this.msaa)&&fraction<.12&&mean<=target*1.12){
      if(++this.good>=4*2**this.fails)return this.upgrade(now)
    }else this.good=0
    return false
  }
  private degrade(now:number,mean:number){
    if(this.probeAt&&now-this.probeAt<12000)this.fails=Math.min(5,this.fails+1)
    this.probeAt=0
    const from={level:this.level,msaa:this.msaa}
    if(this.hasMsaa&&this.msaa){
      this.trial={mean,expected:mean*.15,kind:'msaa',from}
      this.msaa=false;return this.change(now,true)
    }
    const last=this.levels.length-1
    if(this.level>=last){this.bad=0;return false}
    // The lit pass is fill-bound: aim for the budget in one move, assuming cost ~ pixels.
    let j=this.level+1
    while(j<last&&mean*(this.levels[j]/this.scale)**2>this.goal*1.05)j++
    this.trial={mean,expected:mean*(1-(this.levels[j]/this.scale)**2),kind:'scale',from}
    this.level=j;this.scale=this.levels[j]
    return this.change(now,true)
  }
  private upgrade(now:number){
    if(this.level>0){this.level--;this.scale=this.levels[this.level]}
    else if(this.hasMsaa&&!this.msaa)this.msaa=true
    else return false
    this.probeAt=now;this.strike=null
    return this.change(now,false)
  }
}

/** Auto shares HighAdapt's 60 fps MSAA-first ladder down to `minScalePercent / 100`
 * (0.64), where automatic AO and volumetric dust beam/motes yield cleanly. */
export class AutoAdapt extends HighAdapt{
  constructor(){super(minScalePercent/100)}
}
