// A change of running track is different from a change in track count.
// Carry the parallel roads through a common, straight switch area and
// describe the moving train in that frame. Coordinates in metres.
import type {Course,Platform} from './course.ts'
import {mix} from './lines.ts'
import {citySpans} from './nyc-land.ts'
import {tubeSections} from './nyc-tubes.ts'

export const trackPitch=3.86
export type Crossover={
  start:number;end:number;a:number;z:number
  before:Platform;after:Platform;first:number;last:number;returnIn:number;returnOut:number
}
type Crossings={areas:Crossover[];inbound:Map<Platform,Crossover>;outbound:Map<Platform,Crossover>}
const cache=new WeakMap<Course,Crossings>()

function layout(c:Course){
  let known=cache.get(c)
  if(known)return known
  known={areas:[],inbound:new Map(),outbound:new Map()}
  if(c.line.nyc)for(let j=1;j<c.scenery.length;j++){
    const before=c.scenery[j-1],after=c.scenery[j]
    const u=before.nyc?.decks,v=after.nyc?.decks
    if(!u||!v||u.separated||v.separated||u.rails.length!==v.rails.length)continue
    const first=u.rails.indexOf(0),last=v.rails.indexOf(0)
    const returnIn=u.rails.indexOf(u.other),returnOut=v.rails.indexOf(v.other)
    if(first===last&&returnIn===returnOut)continue
    if(Math.abs(first-last)>1||Math.abs(returnIn-returnOut)>1)continue
    const start=before.d+before.half+Math.max(0,u.stagger)
    const end=after.d-after.half+Math.min(0,v.stagger)
    if(end-start<237)continue
    if(citySpans(c).some(s=>s.from<end&&s.to>start)||
      tubeSections(c).some(s=>s.begin<end&&s.end>start))continue
    // Place crossovers close to the relevant station throat on long
    // interstations. The crossing still straddles the scenery boundary on
    // either side, so it must be selected by interval, never by station.
    const near=before.nyc!.id,far=after.nyc!.id
    const towards=['D26','G08','R41','A09','M11','608','D03']
    const delta=Math.min((end-start)/2,247)
    const mid=towards.includes(near)?start+delta:towards.includes(far)?end-delta:(start+end)*.5
    const area={before,after,start,end,a:mid-41.5,z:mid+41.5,first,last,returnIn,returnOut}
    known.areas.push(area)
    known.inbound.set(after,area)
    known.outbound.set(before,area)
  }
  cache.set(c,known)
  return known
}
export function crossovers(c:Course){return layout(c).areas}
export function crossApproach(c:Course,st:Platform,branch:number){
  if(!c.line.nyc)return
  const list=layout(c)
  const cross=(branch<st.d?list.inbound:list.outbound).get(st)
  return cross&&branch>cross.start&&branch<cross.end?cross:undefined
}
// A shallow easement leads to a straight diagonal through the frog.
export function pointProgress(area:Crossover,d:number){
  const t=Math.min(1,Math.max(0,(d-area.a)/(area.z-area.a)))
  const r=.23
  return t<r?.5*t*t/(r*(1-r)):t>1-r?1-.5*(1-t)**2/(r*(1-r)):(t-.5*r)/(1-r)
}
export function crossingOffset(area:Crossover,d:number,i:number){
  return trackPitch*(mix(area.first,area.last,pointProgress(area,d))-i)
}
export function crossingReturn(area:Crossover,d:number){
  return trackPitch*mix(area.first-area.returnIn,area.last-area.returnOut,pointProgress(area,d))
}
export function crossingTracks(area:Crossover,d:number){
  const {before,after,start,end,a,z,first,last}=area
  if(d<a||d>z){
    const entering=d<a
    const {rails}=(entering?before:after).nyc!.decks!
    const t=Math.min(1,Math.max(0,entering?(d-start)/Math.min(a-start,196):(end-d)/Math.min(end-z,196)))
    return rails.map((x,i)=>mix(x,trackPitch*((entering?first:last)-i),t*t*(3-2*t)))
  }
  return before.nyc!.decks!.rails.map((_,i)=>crossingOffset(area,d,i))
}
