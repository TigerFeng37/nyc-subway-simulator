import type {Preferences} from '../preferences.ts'

export const minScalePercent=64

// Bound allocations before shader warmup. Frame-time adaptation starts
// after the first render and cannot prevent a kill during station loading.
export function frameBudget(quality:Preferences['quality'],ios:boolean){
  if(ios){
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
