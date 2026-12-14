// A height belongs to a particular landing, not the nearest 2D opening.
// Consecutive flights can share coordinates on different floors. Include
// both endpoint heights in the step test to keep those paths independent.
import {clamp} from '../lines.ts'
import {escalatorRate,registerSharedGallery,type SharedPortal} from './union-gallery-layout.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'

type Ramp=Rect&{elevation:(x:number)=>number}
type Floor={height:number;rooms:Rect[];blocks:Rect[];shafts:Opening[];ramps:Ramp[]}
type Flight={
  o:Opening
  foot:number
  dir:number
  from:number
  to:number
  heightAt:(d:number)=>number
}
export type Levels={floors:Floor[];flights:Flight[]}
type Entry={levels:Levels;base:number;primary:Batch;portals:SharedPortal[]}
const plans=new WeakMap<Batch,Entry>()
const near=(a:number,b:number)=>Math.abs(a-b)<.002
export const stationLevels=(b:Batch)=>plans.get(b)?.levels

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
  atLevel(ctx.b,0)?.ramps.push({...area,elevation})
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
  fraction?:(distance:number)=>number){
  const plan=plans.get(ctx.b)
  if(!plan||!o.ascent||!Number.isFinite(from+to)||near(from,to))return
  const dir=o.ascent*Math.sign(to-from),foot=dir>0?o.a:o.z
  const length=o.z-o.a,run=(length-1.16)*.5
  const low=plan.base+from,high=plan.base+to
  const heightAt=(d:number)=>{
    const u=(d-foot)*dir
    const t=fraction?fraction(u):o.motor?clamp((u-1.05)/(length-2.1),0,1):
      .5*(clamp(u/run,0,1)+clamp((u-run-1.16)/run,0,1))
    return low+t*(high-low)
  }
  plan.levels.flights.push({o,from:low,to:high,dir,foot,heightAt})
}

const inside=(q:Rect,d:number,x:number,pad=0)=>q.a-pad<d&&q.z+pad>d&&q.l-pad<x&&q.r+pad>x
const lane=(q:Opening,x:number)=>x>q.l+.31&&x<q.r-.31&&
  (q.r-q.l<2.85||Math.abs(x-(q.l+q.r)*.5)>.19)
const matches=(q:Opening,p:Opening)=>q===p||
  near(q.a,p.a)&&near(q.z,p.z)&&near(q.l,p.l)&&near(q.r,p.r)

// On a shared island the deck covers the bottom of a descending stair.
// At some sites riders can also walk under the high end of a separate
// ascending stair. Only the opening on this floor shortens the obstacle.
function outsideWell({o,from,to}:Flight,d:number,height:number,pad=0){
  if(o.exposed===undefined)return false
  const lower=o.opening==='up'
  const entrance=lower?Math.min(from,to):Math.max(from,to)
  return near(height,entrance)&&((o.ascent===1)!==lower?o.z-d:d-o.a)>o.exposed+pad
}

export function walkLevels(plan:Levels,d:number,x:number,height:number,forward:number,across:number,dt=0){
  const {floors,flights}=plan
  const surface=(q:Floor,d:number,x:number)=>q.height+
    (q.ramps.find(v=>inside(v,d,x,.0001))?.elevation(x)??0)
  let riding=flights.find(q=>inside(q.o,d,x)&&near(q.heightAt(d),height)&&lane(q.o,x))
  if(riding?.o.motor&&dt>0)forward+=riding.o.ascent!*riding.o.motor*dt*escalatorRate
  const count=Math.max(1,Math.ceil(Math.hypot(forward,across)/.071))

  function move(v:number,w:number){
    if(!Number.isFinite(v+w))return
    let landing=height
    if(riding){
      if(!lane(riding.o,w))return
      if(inside(riding.o,v,w)){
        d=v;x=w;height=riding.heightAt(v)
        return
      }
      landing=(v-riding.foot)*riding.dir<=0?riding.from:riding.to
    }else{
      for(const stair of flights){
        if(!inside(stair.o,v,w))continue
        const {dir,foot,from,to,o}=stair
        if(!near(from,height)&&!near(to,height))continue
        if(outsideWell(stair,v,height))continue
        const u=(d-foot)*dir
        if(!lane(o,w)||(near(from,height)?u>.0001:u<o.z-o.a-.0001))return
        riding=stair
        d=v;x=w;height=stair.heightAt(v)
        return
      }
    }
    const level=floors.find(q=>near(surface(q,d,x),landing))
    if(!level||!level.rooms.some(q=>inside(q,v,w,.0001))||level.blocks.some(q=>inside(q,v,w,.25)))return
    const floor=surface(level,v,w)
    if(Math.abs(floor-landing)>.113)return
    // The open side of each well is on a different end at each floor.
    for(const q of level.shafts){
      if(!inside(q,v,w,.26))continue
      const link=flights.find(s=>matches(q,s.o)&&
        (near(s.from,landing)||near(s.to,landing)))
      if(link&&outsideWell(link,v,landing,.26))continue
      if(!link||!lane(q,w))return
      const u=(v-link.foot)*link.dir
      if(near(landing,link.from)?u>.0001:u<q.z-q.a-.0001)return
    }
    riding=undefined
    d=v;x=w;height=floor
  }
  for(let i=0;i<count;i++){
    if(forward)move(d+forward/count,x)
    if(across)move(d,x+across/count)
  }
  return {d,x,height}
}
