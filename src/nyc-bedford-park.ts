// IND Concourse. Metres south of Bedford Park on the MTA C1 alignment.
// C6 splits onto the two locals. C3 and C4 start outside those locals,
// descend on separate ramps and meet underneath them on the way to D04.
import type {Course,TrackStop} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

export const c6={a:111.67,z:168.07}
const fork={id:'D03',end:-1,midpoint:true,near:c6.a,far:c6.z} as const
export const bedfordPoints:PointPlan[]=[
  {...fork,pair:0,single:'west'},
  {...fork,pair:1,single:'east'}
]
export const c3=135.62,c4=132.36,dive=194,join=402.38,level=587
const under={a:324,z:join},down={a:dive,z:345},up={a:join,z:level}
const westLead={a:c3,z:dive},eastLead={a:c4,z:dive}
const cache=new WeakMap<Course,TrackStop>()
export function bedfordPark(c:Course){
  if(c.line.code!=='NYCB'&&c.line.code!=='NYCD')return
  let st=cache.get(c)
  if(!st){
    st=c.scenery.find(p=>p.nyc?.id==='D03')
    if(st)cache.set(c,st)
  }
  return st
}
export function lowerHeight(s:number){
  return 5.74*(pointProgress(up,s)-pointProgress(down,s))
}
export function lowerGap(s:number,west:boolean){
  const spread=pointProgress(west?westLead:eastLead,s)
  return 4.44*spread-(4.44+trackPitch)*pointProgress(under,s)
}

function pitch(st:TrackStop,s:number){
  const rails=st.nyc!.decks!.rails
  return mix(rails[0]-rails[1],trackPitch,pointProgress({a:st.span!/2,z:c6.z},s))
}
// Translate the entire section into the cab frame. The B turns off
// the center, while the D stays on C1 or C2 in the same switch plant.
export function bedfordRows(c:Course,st:TrackStop,d:number,branch:number){
  const s=(d-st.d)*c.dir,at=(branch-st.d)*c.dir
  const gap=pitch(st,s)
  if(at>c6.z&&at<join)return [0,-2*gap]
  const x=c.line.code==='NYCB'?gap*(1-pointProgress(c6,s)):0
  return [x,x-gap,x-2*gap]
}
export function bedfordHeading(st:TrackStop,dir:number,turning:boolean,d:number){
  const s=(d-st.d)*dir
  if(s<st.span!/2-1||s>c6.z+1)return 0
  const x=(u:number)=>pitch(st,u)*(turning?pointProgress(c6,u):1)
  return Math.atan((x(s+dir)-x(s-dir))*.5)
}
