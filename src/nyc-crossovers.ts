// A change of running track is different from a change in track count.
// Carry the parallel roads through a common, straight switch area and
// describe the moving train in that frame. Coordinates in metres.
import type {Course,Platform} from './course.ts'
import {mix} from './lines.ts'
import {citySpans} from './nyc-land.ts'
import {forestSwitch,boulevardPitch} from './nyc-queens-points.ts'
import {tubeSections} from './nyc-tubes.ts'
import {jacksonCrossover} from './nyc-willets-points.ts'
import {jamaicaSwitch,myrtlePitch} from './nyc-jamaica-line.ts'
import {parkchester,pelhamFlare} from './nyc-pelham-rail.ts'

export const trackPitch=3.86
// Distance south of the Prospect Park island midpoint to the Q turnouts.
export const brightonLocal=[387,452] as const
export type Crossover={
  start:number;end:number;a:number;z:number;pitch?:number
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
    // At Bedford Park the two arms of C6 replace the center track.
    if((c.dir>0?before:after).nyc?.id==='D03')continue
    // Canal's two fixed scissors also serve the C's running moves.
    if(before.nyc?.id==='A34'||after.nyc?.id==='A34')continue
    const u=before.nyc?.decks,v=after.nyc?.decks
    if(!u||!v||u.separated||v.separated||u.rails.length!==v.rails.length)continue
    const first=u.rails.indexOf(0),last=v.rails.indexOf(0)
    const returnIn=u.rails.indexOf(u.other),returnOut=v.rails.indexOf(v.other)
    if(first===last&&returnIn===returnOut)continue
    if(Math.abs(first-last)>1||Math.abs(returnIn-returnOut)>1)continue
    const start=before.d+before.half+Math.max(0,u.stagger)
    const end=after.d-after.half+Math.min(0,v.stagger)
    // The surveyed Marcy switches fit between platforms even though
    // the generic 83 m crossover with both flares would be too long.
    const jamaica=c.line.code==='NYCZ'?jamaicaSwitch(c.dir>0?after:before,c.dir):undefined
    if(jamaica?jamaica.a<start||jamaica.z>end:end-start<237)continue
    if(citySpans(c).some(s=>s.from<end&&s.to>start)||
      tubeSections(c).some(s=>s.begin<end&&s.end>start))continue
    // Place crossovers close to the relevant station throat on long
    // interstations. The crossing still straddles the scenery boundary on
    // either side, so it must be selected by interval, never by station.
    const near=before.nyc!.id,far=after.nyc!.id
    const towards=['G08','R41','A09','608']
    // Take the middle pair before the dive to Bergen lower. The generic
    // midpoint would put the crossover inside the closed platforms.
    const bergen=c.line.code==='NYCFX'&&(near==='A41'||far==='A41')
    const delta=Math.min((end-start)/2,bergen?205:247)
    const park=near==='D26'?before:far==='D26'?after:undefined
    const mid=park?park.d+c.dir*(brightonLocal[0]+brightonLocal[1])/2:bergen?(near==='A41'?start+delta:end-delta):
      towards.includes(near)?start+delta:towards.includes(far)?end-delta:(start+end)*.5
    const half=park?(brightonLocal[1]-brightonLocal[0])/2:41.5
    const area:Crossover={before,after,start,end,a:mid-half,z:mid+half,first,last,returnIn,returnOut}
    if(jamaica)Object.assign(area,jamaica)
    if(near==='G08'&&far==='F07'||near==='F07'&&far==='G08'){
      const st=near==='G08'?before:after
      const lo=st.d-c.dir*forestSwitch.a,hi=st.d-c.dir*forestSwitch.z
      area.a=Math.min(lo,hi);area.z=Math.max(lo,hi)
      area.pitch=boulevardPitch
    }
    if(c.line.code==='NYC7X'&&(near==='710'||far==='710')){
      Object.assign(area,jacksonCrossover(near==='710'?before.d:after.d,c.dir))
    }
    if(c.line.code==='NYC6X'&&(near==='608'||far==='608')){
      const d=near==='608'?before.d:after.d
      const {near:a,far:z}=c.dir<0?parkchester.outbound:parkchester.inbound
      area.a=d+(c.dir<0?a:-z)
      area.z=d+(c.dir<0?z:-a)
    }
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
export function pointProgress(area:Pick<Crossover,'a'|'z'>,d:number){
  const t=Math.min(1,Math.max(0,(d-area.a)/(area.z-area.a)))
  const r=.23
  return t<r?.5*t*t/(r*(1-r)):t>1-r?1-.5*(1-t)**2/(r*(1-r)):(t-.5*r)/(1-r)
}
export function crossingOffset(area:Crossover,d:number,i:number){
  return (area.pitch??trackPitch)*(mix(area.first,area.last,pointProgress(area,d))-i)
}
export function crossingReturn(area:Crossover,d:number){
  return (area.pitch??trackPitch)*mix(area.first-area.returnIn,area.last-area.returnOut,pointProgress(area,d))
}
export function crossingTracks(area:Crossover,d:number){
  const {before,after,start,end,a,z,first,last}=area
  if(d<a||d>z){
    const entering=d<a
    const station=entering?before:after
    const {rails}=station.nyc!.decks!
    if(station.nyc!.id==='M11'){
      const gap=myrtlePitch(station,Math.abs(d-station.d))
      return [gap,0,-gap]
    }
    const t=Math.min(1,Math.max(0,entering?(d-start)/Math.min(a-start,196):(end-d)/Math.min(end-z,196)))
    const flare=station.nyc!.id==='608'?pelhamFlare('608',station.half,-Math.abs(d-station.d)):t*t*(3-2*t)
    return rails.map((x,i)=>mix(x,(area.pitch??trackPitch)*((entering?first:last)-i),flare))
  }
  return before.nyc!.decks!.rails.map((_,i)=>crossingOffset(area,d,i))
}
