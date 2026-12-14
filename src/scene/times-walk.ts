import {galleryStep,hubChoice,hubTransfer,hubWalk,type Walking} from './hub-walk.ts'
import {broadway,east,toShuttle,threshold,local,lower,passageHeight,passageWidth,position,upper,west,
  type Layout,type Point,type Stop} from './times-plan.ts'

const eps=.0005
const match=(a:number,b:number)=>Math.abs(a-b)<eps
const inPassage=({u,v,h}:Point)=>u>west-eps&&u<east+eps&&
  Math.abs(v)<passageWidth*.5-.302&&match(h,passageHeight(u))

const options:Walking<Stop>={
  clear(_state,p){
    if(inPassage(p))return true
    if(match(p.h,upper)){
      const {d,x}=local(broadway(upper),p)
      if(((d-74.51)/6.47)**2+(x/7.61)**2<=1)return false
    }
  },
  step(state,p,next,dt){
    // 68 cm of the shuttle's west doorway overlap the W 42 St transept.
    if(toShuttle(p)&&next.u>=threshold)return galleryStep(state.lines.get('902')!,p,next,dt)
    if(!toShuttle(p)&&toShuttle(next)&&p.u<threshold&&p.v>74.25&&p.v<82.18)return next
    // The inclined floor meets each passage landing at the exact height
    // of the adjoining mezzanine.
    if(inPassage(p)||p.u<=west&&match(p.h,upper)&&next.u>=west||
      p.u>=east&&match(p.h,lower)&&next.u<=east){
      if(Math.abs(next.v)>passageWidth*.5-.303&&p.u>west&&p.u<east)return p
      next.h=passageHeight(next.u)
    }
  }
}
export function walk(state:Layout,d:number,x:number,height:number,forward:number,across:number,dt:number){
  return hubWalk(state,d,x,height,forward,across,dt,options)
}
export const choice=hubChoice
export function transfer(state:Layout,d:number,x:number,height:number){
  const p=position(state.main.axis,d,x,height)
  if(match(p.h,upper)&&p.v>74.14&&p.v<82.23&&p.u>threshold-2.2&&p.u<threshold)return 'to-902' as const
  return hubTransfer(state,d,x,height)
}
