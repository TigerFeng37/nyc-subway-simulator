// North of Briarwood, D1 and D2 each fork. Archer's D1A and D2A
// accept moves from the express and local. The Hillside tracks rise
// over both ramps before turning east. Chainage is in metres toward
// Jamaica from the middle of the two Briarwood platforms.
import type {Course,TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {atlasGround,streetElevation} from './nyc-atlas.ts'
import {boulevardPitch} from './nyc-queens-points.ts'

export type Briarwood={d:number;dir:Dir;archer:boolean;next:number}
export const archerPoints=[{a:198.95,z:241.82},{a:198.89,z:242.38}]
export const archerGate=198.45,archerCut=254,archerCover=410,archerFar=469
export const hillsideSplit={a:archerGate,z:260.45}
const northLimit=696
export function briarwoodPlan(line:string,dir:Dir,points:TrackStop[]):Briarwood|undefined{
  if(line!=='NYCE'&&line!=='NYCF'&&line!=='NYCFX')return
  const st=points.find(p=>p.nyc?.id==='F05')
  const archer=line==='NYCE',beyond=points.find(p=>p.nyc?.id===(archer?'G07':'F04'))
  if(st&&beyond)return {d:st.d,dir,archer,next:(st.d-beyond.d)*dir}
}
const sites=new WeakMap<Course,Briarwood|undefined>()
export function briarwood(c:Course){
  if(!sites.has(c))sites.set(c,briarwoodPlan(c.line.code,c.dir,c.scenery))
  return sites.get(c)
}
export function briarwoodAt(c:Course,d:number){
  const q=briarwood(c)
  if(!q)return
  const s=(q.d-d)*q.dir
  if(s>=-231&&s<=(q.archer?742:1104))return q
}

export function insideD(s:number){
  if(s<0)return mix(trackPitch,boulevardPitch,smoothstep(-228,-106,s))/2
  if(s<106)return boulevardPitch/2
  return mix(boulevardPitch/2,2.119,smoothstep(106,192,s))-.084*smoothstep(433,625,s)
}
export function outsideD(s:number){
  const near=3*insideD(s)
  if(s<106)return near
  if(s<archerGate)return mix(3*boulevardPitch/2,6.936,smoothstep(106,193,s))
  const far=6.936+4.17*pointProgress(hillsideSplit,s)
  return mix(far,1.5*boulevardPitch,smoothstep(403,624,s))
}
export function archerRoad(s:number){
  return mix(6.936,5.037,smoothstep(357,544,s))
}
export function archerMove(s:number,towardJamaica:boolean){
  return mix(insideD(s),archerRoad(s),pointProgress(archerPoints[towardJamaica?1:0],s))
}
export function runningD(q:Briarwood,s:number,reverse=false){
  return q.archer?archerMove(s,(q.dir<0)!==reverse):outsideD(s)
}
export function briarwoodReturn(q:Briarwood,d:number){
  const s=(q.d-d)*q.dir
  return -runningD(q,s)-runningD(q,s,true)
}
export function briarwoodRoads(q:Briarwood,d:number,branch:number){
  const s=(q.d-d)*q.dir,lead=runningD(q,s)
  // Where the two levels overlap, each course describes the active
  // floor. The other level is drawn in its own frame by the junction.
  if(q.archer&&(q.d-branch)*q.dir>=archerGate)return [0,-lead-runningD(q,s,true)]
  const near=outsideD(s),center=insideD(s)
  return [near-lead,center-lead,-center-lead,-near-lead]
}

// Smoothed hinge at a change of gradient. The two slopes coincide at
// both ends of the switches and reach their own level station berths.
// Subgrade elevations are fitted, not part of the DOS plan survey.
function hinge(s:number,at:number,half:number){
  const u=s-at
  return u<=-half?0:u>=half?u:(u+half)**2/(4*half)
}
const vanWyckRail=streetElevation('G07')-atlasGround('G07')
export function briarwoodY(s:number,archer:boolean){
  // Start the descent on the common roads. Waiting until the split
  // would require a 4.8% grade to reach the 89 Av landing datum.
  const start=22.4,common=-.024,first=archer?-.0355:.006
  const end=archer?vanWyckRail:10.8,stop=archer?678:1034
  const last=(end-start-common*156-first*169)/(stop-435)
  return start+common*hinge(s,110,12)+(first-common)*hinge(s,266,12)+
    (last-first)*hinge(s,435,21)-last*hinge(s,stop,23)
}
export function briarwoodHeading(q:Briarwood,d:number,bearing:number){
  const s=(q.d-d)*q.dir
  if(s< -231||s>northLimit)return bearing
  // The paired outside switches belong to the same tangent on the E,
  // F and rush-hour F express, before the sweeping Hillside curve.
  const axis=2.7204-Math.PI/2+(q.dir>0?Math.PI:0)
  const weight=smoothstep(-231,-106,s)*(1-smoothstep(388,531,s))
  const delta=axis-bearing
  const slope=(runningD(q,s+1)-runningD(q,s-1))/2
  return bearing+weight*Math.atan2(Math.sin(delta),Math.cos(delta))-q.dir*Math.atan(slope)
}
