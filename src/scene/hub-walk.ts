// Walk in a shared pedestrian grid. Each small step is projected onto
// the active stair axis. Other stations can be perpendicular, oblique or
// rotated 180 degrees with respect to the player's original track.
import {clamp} from '../lines.ts'
import {galleryWalk,galleryTransfer,escalatorRate} from './union-gallery-layout.ts'
import {platformChoice} from '../nyc-platform-choice.ts'
import {includes,inside,local,position,type Flight,type Layout,type Line,type Point} from './hub-plan.ts'
import type {Opening} from './nyc-bay.ts'
import {liftStep} from './hub-lift.ts'

const eps=.0005
const match=(a:number,b:number)=>Math.abs(a-b)<eps
const lane=(o:Opening,x:number)=>x>=o.l+.284&&x<=o.r-.284

export type Walking<S extends string=string>={
  step?:(state:Layout<S>,p:Point,next:Point,dt:number)=>Point|undefined
  clear?:(state:Layout<S>,p:Point)=>boolean|undefined
}
export function galleryStep(line:Line,p:Point,next:Point,dt:number){
  const {axis,batch,ctx:[site]}=line
  const start=local(axis,p),end=local(axis,next)
  const q=galleryWalk(batch,start.d,start.x,Math.abs(start.height)<eps?0:start.height,end.d-start.d,end.x-start.x,
    site.openings,site.blocks,[site.deck],dt)
  return q?position(axis,q.d,q.x,q.height):p
}

function onDeck(line:Line,p:Point){
  const {d,x,height}=local(line.axis,p)
  if(Math.abs(height)>eps)return
  return line.ctx.find(({deck:q})=>d>=q.a+1.8&&d<=q.z-1.8&&x>=q.left+.405&&x<=q.right-.405)
}

// t follows the stair up. The small horizontal landing halfway along
// a flight is real geometry. Match its edges and both combs of a motor.
function slope(q:Flight,d:number){
  const {o}=q
  const run=o.z-o.a,s=o.ascent!>0?d-o.a:o.z-d
  const part=(run-1.16)/2
  const t=q.profile?q.profile(clamp(s/run,0,1)):
    o.motor?clamp((s-1.05)/(run-2.1),0,1):o.ramp?clamp(s/run,0,1):
    .5*(clamp(s/part,0,1)+clamp((s-part-1.16)/part,0,1))
  return Math.min(q.from,q.to)+Math.abs(q.from-q.to)*t
}

function clear<S extends string>(state:Layout<S>,p:Point,options:Walking<S>){
  const custom=options.clear?.(state,p)
  if(custom!==undefined)return custom
  for(const line of state.lines.values()){
    const ctx=onDeck(line,p)
    if(!ctx)continue
    const {d,x}=local(line.axis,p)
    if(ctx.blocks.some(q=>includes(q,d,x,.25)))return false
    return !line.flights.some(({o,axis})=>!axis&&includes(o,d,x,.239)&&(!o.rise||
      !lane(o,x)||d>o.a&&d<o.z||o.ascent!*(o.opening==='down'?-1:1)*(d-(o.a+o.z)/2)>0))
  }
  if(!state.rooms.some(q=>inside(q,p,-.195)))return false
  if(state.blocks.some(q=>inside(q,p,.238)))return false
  return true
}

function step<S extends string>(state:Layout<S>,p:Point,du:number,dv:number,dt:number,options:Walking<S>){
  const next={u:p.u+du,v:p.v+dv,h:p.h}
  const result=liftStep(state,p,next,dt)??options.step?.(state,p,next,dt)
  if(result)return result
  for(const line of state.lines.values()){
    for(const q of line.flights){
      const {o}=q
      // Intermediate landings can turn onto a street or avenue even
      // when the platform itself is diagonal or below the cross street.
      const axis=q.axis??line.axis
      const {d,x}=local(axis,p)
      const along=axis.curve?local(axis,next):undefined
      const dp=along?along.d-d:axis.s*du+axis.c*dv
      const xp=along?along.x-x:axis.c*du-axis.s*dv
      if(!o.rise||!lane(o,x)||d<o.a-.151||d>o.z+.151||!match(p.h,slope(q,d)))continue
      const riding=d>o.a+eps&&d<o.z-eps
      const pos=d+dp+(riding?(o.motor||0)*o.ascent!*dt*escalatorRate:0)
      if(!riding&&(pos<o.a||pos>o.z||Math.abs(dp)<eps))continue
      if(o.motor&&!riding&&dp*o.ascent!*o.motor<0)continue
      const mid=(o.l+o.r)/2
      const left=q.divided&&x>=mid?mid+.272:o.l+.321
      const right=q.divided&&x<mid?mid-.272:o.r-.321
      const at=clamp(x+xp,left,right)
      const h=slope(q,pos)
      const target=position(axis,pos,at,h-axis.h)
      if(pos>=o.a&&pos<=o.z||clear(state,target,options))return target
      // Stop at the top or bottom landing if the new heading would
      // intersect the side of an adjacent shaft.
      return position(axis,clamp(pos,o.a,o.z),at,h-axis.h)
    }
  }
  return clear(state,next,options)?next:p
}

export function hubWalk<S extends string>(state:Layout<S>,d:number,x:number,height:number,forward:number,across:number,dt:number,
  options:Walking<S>={}){
  const {axis}=state.main
  let p=position(axis,d,x,height)
  const count=Math.max(1,Math.ceil((Math.hypot(forward,across)+dt*escalatorRate)/.089))
  let du=(axis.s*forward+axis.c*across)/count,dv=(axis.c*forward-axis.s*across)/count
  let previous=p
  for(let i=0;i<count;i++){
    if(axis.curve){
      const t=(i+1)/count,target=position(axis,d+forward*t,x+across*t,height)
      du=target.u-previous.u
      dv=target.v-previous.v
      previous=target
    }
    const to=step(state,p,du,dv,dt/count,options)
    if(to===p&&Math.abs(du)>eps&&Math.abs(dv)>eps){
      const a=step(state,p,du,0,0,options)
      p=a===p?step(state,p,0,dv,0,options):a
    }else p=to
  }
  const loc=local(axis,p)
  if(Math.abs(loc.height)<eps)loc.height=0
  return loc
}

export function hubTransfer(state:Layout,d:number,x:number,height:number){
  const p=position(state.main.axis,d,x,height)
  for(const line of state.lines.values()){
    const q=local(line.axis,p)
    const link=galleryTransfer(line.batch,q.d,q.x,q.height)
    if(link)return link
  }
}

export function hubChoice(state:Layout,d:number,x:number,height:number){
  const {main}=state
  const p=position(main.axis,d,x,height)
  for(const line of state.lines.values()){
    if(!onDeck(line,p))continue
    const q=local(line.axis,p)
    return platformChoice(main.batch.course,line.st,line.ctx.map(c=>c.deck),[],q.d,q.x,0,line!==main)
  }
}
