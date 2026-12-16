// Rogers Junction, measured east from Franklin Av. Track numbers here are
// Eastern Parkway numbers, independent of the service or direction of view.
// 3 drops first, 4 crosses above it and drops next. Both Nostrand branches
// leave the local track, so a 5 uses a different single switch on each floor.
import type {Course,TrackStop} from './course.ts'
import {clamp,mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

// Fitted to the MTA DOS E-407A/B and E-425A/B lines and D-2/D-3 turnout.
export const upperPoints={a:425.7,z:457.5},lowerPoints={a:420.4,z:456.9}
export const nostrandFork=483,nostrandWall=nostrandFork+32
// The branch leaves a straight stock rail on a fitted, approximately
// 134-metre radius. Beyond the dividing wall it rolls into the main bend.
export function nostrandShift(s:number){
  const u=Math.max(0,s-nostrandFork)
  return u<32?u*u/268:32*(2*u-32)/268
}
export type Road=1|2|3|4
export type Rogers={
  d:number;dir:Dir;a:number;z:number;span:number;island:number
  west:number;east:number;nostrand:boolean;express:boolean;switching:boolean
}
const separation=5.7
const half=trackPitch/2
const cache=new WeakMap<Course,Rogers|undefined>()

export function rogersPlan(points:TrackStop[],dir:Dir,line:string):Rogers|undefined{
  if(!/^NYC[2345]$/.test(line))return
  const i=points.findIndex(p=>p.nyc?.id==='239')
  const start=points[i],end=points[i+dir]
  if(!start||!end)return
  const nostrand=end.nyc?.id==='241'
  if(!nostrand&&end.nyc?.id!=='248')return
  const rails=start.nyc!.decks!.rails
  return {d:start.d,dir,a:start.span!/2,z:(end.d-start.d)*dir-end.span!/2,
    span:rails[0]-rails[1],island:nostrand?-end.nyc!.decks!.rails[1]:0,
    west:start.railZ!,east:end.railZ!+(!nostrand&&dir<0?separation:0),
    nostrand,express:line==='NYC4'||line==='NYC5',switching:line==='NYC5'}
}

export function rogersSite(c:Course){
  if(!cache.has(c))cache.set(c,rogersPlan(c.scenery,c.dir,c.line.code))
  return cache.get(c)
}
export function rogersAt(c:Course,d:number){
  const q=rogersSite(c)
  if(q){
    const s=(d-q.d)*q.dir
    if(s>q.a&&s<q.z)return q
  }
}

// x is positive toward the south side of Eastern Parkway. Once the
// Manhattan tracks have traded places the pairs can move into one stack.
export function roadX(q:Rogers,s:number,road:Road){
  const pitch=mix(q.span,trackPitch,smoothstep(q.a+16,199,s))
  const under=trackPitch*smoothstep(210,256,s)
  // The lower pair is tucked under the eastbound pair only after the
  // second descent has cleared the underside of E2. E2 itself bends
  // away from the 407 crossover, leaving a straight path for the 5.
  const shift=trackPitch*(road<3?pointProgress(upperPoints,s):smoothstep(374,420,s))
  if(road===1)return half+pitch-shift
  if(road===2)return half-shift
  if(road===3)return -half-under+shift
  return -half-pitch+under+shift
}
export function presidentX(q:Rogers,s:number,upper:boolean){
  const gap=q.nostrand?q.island:9.051
  return mix(half,(upper?1:-1)*gap/2,smoothstep(535,682,s))
}
export function routeX(q:Rogers,s:number,upper:boolean){
  if(q.nostrand&&s>nostrandFork)return presidentX(q,s,upper)
  const local=roadX(q,s,upper?1:4)
  if(!q.express)return local
  const express=roadX(q,s,upper?2:3)
  if(!q.switching)return express
  return mix(express,local,pointProgress(upper?upperPoints:lowerPoints,s))
}
export function rogersHeading(q:Rogers,d:number){
  const s=(d-q.d)*q.dir
  if(s<=q.a||s>=q.z)return 0
  const turn=q.nostrand?(nostrandShift(s+1)-nostrandShift(s-1))*(1-smoothstep(nostrandWall,553,s)):0
  return Math.atan((routeX(q,s+1,q.dir>0)-routeX(q,s-1,q.dir>0)+turn)*.5)
}

// Ease the ends of a near-constant grade. A full smoothstep on these
// short inclines would introduce a spurious six percent peak gradient.
function ramp(a:number,z:number,s:number){
  const t=clamp((s-a)/(z-a),0,1),r=.115
  return (t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r*.5)/(1-r)
}
export function roadY(q:Rogers,s:number,road:Road){
  const bed=q.west-1.27*ramp(q.a+8,406,s)-1.62*smoothstep(406,nostrandFork,s)
  const east=q.nostrand?bed-1.71:q.east
  const y=mix(bed,east,ramp(nostrandWall,q.nostrand?576.5:q.z,s))
  if(road===3)return y-separation*ramp(q.a+1,227,s)
  if(road===4)return y-separation*ramp(250,402,s)
  return y
}
export function presidentY(q:Rogers,s:number,upper:boolean){
  const start=q.west-2.89-(upper?0:separation)
  return mix(start,q.nostrand?q.east:25.77,ramp(upper?nostrandWall:603,q.nostrand?q.z-22:738.5,s))
}
export function routeY(q:Rogers,s:number,upper:boolean){
  if(q.nostrand&&s>nostrandFork)return presidentY(q,s,upper)
  return roadY(q,s,upper?1:q.express?3:4)
}

export function rogersReturn(q:Rogers,s:number){
  return routeX(q,s,false)-routeX(q,s,true)
}
function chamberRoads(q:Rogers,t:number):Road[]{
  const upper=q.dir>0
  if(t<210)return upper?[1,2,3,4]:[4,3,2,1]
  if(upper)return [1,2]
  return t<256?[q.express?3:4]:[3,4]
}
export function rogersGrade(q:Rogers,d:number,index:number,branch:number){
  const s=(d-q.d)*q.dir,t=(branch-q.d)*q.dir
  if(index<0)return 0
  if(q.nostrand&&t>nostrandFork)
    return index===1?routeY(q,s,q.dir<0)-routeY(q,s,q.dir>0):0
  const road=chamberRoads(q,t)[index]
  return road?roadY(q,s,road)-routeY(q,s,q.dir>0):0
}
export function rogersTracks(q:Rogers,d:number,branch:number){
  const s=(d-q.d)*q.dir,t=(branch-q.d)*q.dir
  const upper=q.dir>0
  if(q.nostrand&&t>nostrandFork){
    return t<604?[0]:[0,rogersReturn(q,s)]
  }
  const axis=routeX(q,s,upper)
  // At the flyunder, the two return roads exchange places on separate
  // floors. Report only the roads still open into the player's chamber.
  return chamberRoads(q,t).map(i=>(roadX(q,s,i)-axis)*q.dir)
}
