// A height belongs to a particular landing, not the nearest 2D opening.
// Consecutive flights can share coordinates on different floors. Include
// both endpoint heights in the step test to keep those paths independent.
import {clamp} from '../lines.ts'
import {escalatorRate,registerSharedGallery,type SharedPortal} from './union-gallery-layout.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {archerPlace,archerStop} from '../nyc-archer-site.ts'
import {position} from './hub-plan.ts'
import {installLift,liftStep,type LiftSite,type LiftSpec} from './hub-lift.ts'

type Ramp=Rect&{elevation:(x:number,d:number)=>number}
type Floor={height:number;rooms:Rect[];blocks:Rect[];shafts:Opening[];ramps:Ramp[]}
type Flight={
  o:Opening
  transverse?:boolean
  foot:number
  dir:number
  from:number
  to:number
  heightAt:(d:number)=>number
}
export type Levels={floors:Floor[];flights:Flight[];liftSite?:LiftSite}
type Entry={levels:Levels;base:number;primary:Batch;portals:SharedPortal[]}
const plans=new WeakMap<Batch,Entry>()
const near=(a:number,b:number)=>Math.abs(a-b)<.002
export const stationLevels=(b:Batch)=>plans.get(b)?.levels

// A stacked station uses the train's frame directly. Keep the lower
// landing in its own batch, but publish the car to *both* levels in
// walk coordinates, which are always relative to the active train.
export function stackLift({b,f,id,deck}:BayContext,spec:LiftSpec){
  const plan=plans.get(b)
  if(!plan)return
  const site=plan.levels.liftSite??={
    frame(axis,d){
      const p=position(axis,d,0)
      const q=archerStop(id)?archerPlace(b.course,deck.d,p.v,p.u,f+p.h):b.course.place(p.v,p.u,f+p.h)
      const yaw=q.yaw-Math.atan2(axis.s,axis.c)
      return {...q,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
    }
  }
  return installLift(site,b,{...spec,axis:{...spec.axis,h:spec.axis.h+plan.base}})
}

export function bindLevels(b:Batch,other:Batch,height:number){
  const levels:Levels={floors:[],flights:[]}
  const common={levels,primary:b,portals:[]}
  plans.set(b,{...common,base:0})
  plans.set(other,{...common,base:height})
  return levels
}

export function registerStackPortal(ctx:BayContext,rise:number,room:Rect,station:SharedPortal['station']){
  const plan=plans.get(ctx.b)
  if(!plan)return
  if(!plan.portals.length)registerSharedGallery(plan.primary,0,[],[],[],plan.portals)
  plan.portals.push({...room,height:plan.base+rise,station})
}

function atLevel(b:Batch,rise:number){
  const plan=plans.get(b)
  if(!plan)return
  const height=plan.base+rise
  const floor=plan.levels.floors.find(q=>near(q.height,height))
  if(floor)return floor
  const next:Floor={height,rooms:[],blocks:[],shafts:[],ramps:[]}
  plan.levels.floors.push(next)
  return next
}

// Short transverse steps between a platform and fare control have no
// deck above or below them. Follow the floor across the full bay width.
export function registerCrossSlope(ctx:BayContext,area:Rect,elevation:(x:number)=>number){
  registerSlope(ctx,0,area,elevation)
}

export function registerSlope(ctx:BayContext,rise:number,area:Rect,elevation:Ramp['elevation']){
  atLevel(ctx.b,rise)?.ramps.push({...area,elevation})
}

// Geometry uses offsets above this context's platform surface. A secondary
// context carries its own rail datum so all relative rises stay unchanged.
export function registerLevel(ctx:BayContext,rise:number,rooms:Rect[],blocks:Rect[]=[],shafts:Opening[]=[]){
  const q=atLevel(ctx.b,rise)
  if(q){
    q.rooms.push(...rooms)
    q.blocks.push(...blocks)
    q.shafts.push(...shafts)
  }
}

export function registerTracks(ctx:BayContext){
  const q=atLevel(ctx.b,0)
  if(!q)return
  const {a,z,left,right}=ctx.deck
  q.rooms.push({a:a+1.6,z:z-1.6,l:left+.41,r:right-.41})
  // Runs after both platform batches have placed their furnishings.
  // Sibling islands on a single level have shared obstruction arrays.
  if(ctx.deck.left===ctx.plan.decks[0].left){
    q.blocks.push(...ctx.blocks)
    q.shafts.push(...ctx.openings.filter(o=>ctx.id!=='A32'||!o.ramp||o.ascent))
  }
}

// Ascent is always the direction of increasing elevation. Set 'from'
// and 'to' to the elevations in the context of the batch drawing the run.
export function registerFlight(ctx:BayContext,o:Opening,from:number,to:number,
  fraction?:(distance:number)=>number,transverse=false){
  const plan=plans.get(ctx.b)
  if(!plan||!o.ascent||!Number.isFinite(from+to)||near(from,to))return
  const dir=o.ascent*Math.sign(to-from)
  const a=transverse?o.l:o.a,z=transverse?o.r:o.z,foot=dir>0?a:z
  const length=z-a,run=(length-1.16)*.5
  const low=plan.base+from,high=plan.base+to
  const heightAt=(d:number)=>{
    const u=(d-foot)*dir
    const t=fraction?fraction(u):o.motor?clamp((u-1.05)/(length-2.1),0,1):
      .5*(clamp(u/run,0,1)+clamp((u-run-1.16)/run,0,1))
    return low+t*(high-low)
  }
  plan.levels.flights.push({o,from:low,to:high,dir,foot,heightAt,transverse})
}

const inside=(q:Rect,d:number,x:number,pad=0)=>q.a-pad<d&&q.z+pad>d&&q.l-pad<x&&q.r+pad>x
// Street flights can turn through 90° at a landing. The room and shaft
// bounds stay in course coordinates on both sides of the turn.
const along=(f:Flight,d:number,x:number)=>f.transverse?x:d
const lengthOf=({o,transverse}:Flight)=>transverse?o.r-o.l:o.z-o.a
function lane({o,transverse}:Flight,d:number,x:number){
  const l=transverse?o.a:o.l,r=transverse?o.z:o.r,u=transverse?d:x
  return u>l+.31&&u<r-.31&&(r-l<2.85||Math.abs(u-(l+r)*.5)>.19)
}
const matches=(q:Opening,p:Opening)=>q===p||
  near(q.a,p.a)&&near(q.z,p.z)&&near(q.l,p.l)&&near(q.r,p.r)

// On a shared island the deck covers the bottom of a descending stair.
// At some sites riders can also walk under the high end of a separate
// ascending stair. Only the opening on this floor shortens the obstacle.
function outsideWell({o,from,to,transverse}:Flight,d:number,height:number,pad=0){
  if(o.exposed===undefined)return false
  const lower=o.opening==='up'
  const entrance=lower?Math.min(from,to):Math.max(from,to)
  const a=transverse?o.l:o.a,z=transverse?o.r:o.z
  return near(height,entrance)&&((o.ascent===1)!==lower?z-d:d-a)>o.exposed+pad
}

export function walkLevels(plan:Levels,d:number,x:number,height:number,forward:number,across:number,dt=0){
  const {floors,flights}=plan
  const surface=(q:Floor,d:number,x:number)=>q.height+
    (q.ramps.find(v=>inside(v,d,x,.0001))?.elevation(x,d)??0)
  let riding=flights.find(q=>inside(q.o,d,x)&&near(q.heightAt(along(q,d,x)),height)&&lane(q,d,x))
  if(riding?.o.motor&&dt>0){
    const shift=riding.o.ascent!*riding.o.motor*dt*escalatorRate
    if(riding.transverse)across+=shift
    else forward+=shift
  }
  const count=Math.max(1,Math.ceil(Math.hypot(forward,across)/.071))

  function move(v:number,w:number){
    if(!Number.isFinite(v+w))return
    let landing=height
    if(riding){
      if(!lane(riding,v,w))return
      const at=along(riding,v,w)
      if(inside(riding.o,v,w)){
        d=v;x=w;height=riding.heightAt(at)
        return
      }
      landing=(at-riding.foot)*riding.dir<=0?riding.from:riding.to
    }else{
      for(const stair of flights){
        if(!inside(stair.o,v,w))continue
        const {dir,foot,from,to}=stair,at=along(stair,v,w)
        if(!near(from,height)&&!near(to,height))continue
        if(outsideWell(stair,at,height))continue
        const u=(along(stair,d,x)-foot)*dir
        if(!lane(stair,v,w)||(near(from,height)?u>.0001:u<lengthOf(stair)-.0001))return
        riding=stair
        d=v;x=w;height=stair.heightAt(at)
        return
      }
    }
    // A graded sidewalk may join two level curbs at the same height.
    // Pick the surface that actually continues under the next footstep.
    const level=floors.find(q=>near(surface(q,d,x),landing)&&q.rooms.some(t=>inside(t,v,w,.0001)))
    if(!level||level.blocks.some(q=>inside(q,v,w,.25)))return
    const floor=surface(level,v,w)
    if(Math.abs(floor-landing)>.113)return
    // The open side of each well is on a different end at each floor.
    for(const q of level.shafts){
      if(!inside(q,v,w,.26))continue
      const link=flights.find(s=>matches(q,s.o)&&
        (near(s.from,landing)||near(s.to,landing)))
      if(!link)return
      const at=along(link,v,w)
      if(outsideWell(link,at,landing,.26))continue
      if(!lane(link,v,w))return
      const u=(at-link.foot)*link.dir
      if(near(landing,link.from)?u>.0001:u<lengthOf(link)-.0001)return
    }
    riding=undefined
    d=v;x=w;height=floor
  }
  for(let i=0;i<count;i++){
    if(plan.liftSite){
      const p={u:x,v:d,h:height}
      const next=liftStep(plan.liftSite,p,{u:x+across/count,v:d+forward/count,h:height},dt/count)
      if(next){
        x=next.u;d=next.v;height=next.h
        continue
      }
    }
    if(forward)move(d+forward/count,x)
    if(across)move(d,x+across/count)
  }
  return {d,x,height}
}
