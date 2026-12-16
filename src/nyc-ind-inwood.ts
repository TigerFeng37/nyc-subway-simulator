// IND-A3 and A4 stay outside the two Dyckman yard leads. A5 and A6
// descend beneath 207 Street, curve toward Tenth Avenue and emerge
// beyond Broadway. All chainages increase toward Dyckman.
import type {Course} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix,smoothstep} from './lines.ts'

export const inwoodDiamond=[101.55,181.83] as const
export const dyckmanPoints:PointPlan[]=[
  {id:'A03',pair:1,midpoint:true,end:1,near:187.18,far:212.13},
  {id:'A03',pair:0,midpoint:true,end:1,near:239.23,far:264.11},
  {id:'A03',pair:2,midpoint:true,end:1,near:247.44,far:272.39},
  {id:'A03',pair:1,midpoint:true,end:1,near:299.06,far:324.13},
  // 945/947 lie tight against the original southern end. Keep the
  // entire crossover past the last tie of the longer game platform.
  {id:'A03',pair:1,end:-1,near:3.81,far:28.64}
]
export type Inwood={mark:number;k:number;local:number;north:number;south:number;limit:number;cuts:number[]}
const plans=new WeakMap<Course,Inwood|undefined>()
export function indInwood(c:Course){
  if(c.line.code!=='NYCA'&&c.line.code!=='NYCA2')return
  if(plans.has(c))return plans.get(c)
  const terminal=c.scenery.find(s=>s.nyc?.id==='A02'),dyckman=c.scenery.find(s=>s.nyc?.id==='A03')
  plans.set(c,undefined)
  if(!terminal||!dyckman)return
  const mark=terminal.d,k=c.dir,local=(dyckman.d-mark)*k
  const north=terminal.half,south=local+dyckman.half
  const cuts=[north,181.83,196,212,227,303,344,355,south,south+31.12,south+67.36,south+79,south+244].map(v=>mark+k*v)
  const high=c.scenery.find(s=>s.nyc?.id==='A05')
  const limit=high?(high.d-mark)*k:Infinity
  const q={mark,k,local,north,south,limit,cuts}
  plans.set(c,q)
  return q
}

export function inwoodThroat(c:Course,d:number){
  const q=indInwood(c)
  if(!q)return
  const u=(d-q.mark)*q.k
  return u>q.north&&u<355||u>q.south&&u<q.south+79?q:undefined
}
export function inwoodRoads(c:Course,d:number,branch:number,yard:number){
  const q=indInwood(c)
  if(!q)return
  const v=(d-q.mark)*q.k,u=(branch-q.mark)*q.k
  if(u>=196&&u<q.south+31.12)return [0,-3.86,-7.72,-11.58]
  if(u<196)return [0,mix(yard,-11.58,smoothstep(q.north,196,v))]
  if(u<=q.limit)return [0,mix(-11.58,-3.86,smoothstep(q.south+79,q.south+244,v))]
}

// A flat landing on each side of the incline leaves room for the
// #1041 and #1043 scissors and for the turn under the A diamond.
export function yardGrade(v:number){
  const t=(v-212)/(344-212),r=.079
  const climb=t<=0?0:t>=1?1:t<r?t*t/(2*r*(1-r)):t>1-r?1-(1-t)**2/(2*r*(1-r)):(t-r/2)/(1-r)
  return (climb-1)*5.721
}
