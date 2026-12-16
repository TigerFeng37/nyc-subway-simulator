// Homeball Alley. North-positive chainage, measured from the centre of
// 135th St except for the first three scissors, measured from 125th.
// Addresses are track IDs in the MTA DOS linear reference. A5 and A6
// are layups between A1/A2 (local) and A3/A4 (express), not running roads.
import {pointProgress} from './nyc-crossovers.ts'
import {mix,smoothstep} from './lines.ts'
import type {Course,Platform} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'

export const harlemPoints:PointPlan[]=[
  {id:'A15',end:1,pair:0,midpoint:true,near:125.614,far:168.431},
  {id:'A15',end:1,pair:2,midpoint:true,near:125.614,far:168.431},
  {id:'A15',end:1,pair:1,midpoint:true,near:181.62,far:207.19},
  {id:'A15',end:1,pair:1,midpoint:true,roads:6,near:318.52,far:358.08,single:'west'},
  {id:'A15',end:1,pair:3,midpoint:true,roads:6,near:317.93,far:353.46,single:'east'},
  {id:'A14',end:1,pair:1,midpoint:true,near:131.52,far:157.52,single:'east'},
  {id:'A14',end:1,pair:3,midpoint:true,near:131.67,far:157.43,single:'west'},
  {id:'A12',end:-1,pair:0,midpoint:true,near:107.61,far:175.112,single:'east'},
  {id:'D13',end:-1,pair:0,midpoint:true,near:107.51,far:162.38},
  {id:'D13',end:-1,pair:1,midpoint:true,near:161.44,far:231.58}
]
export const indStNicholas=(id?:string)=>id==='A12'||id==='D13'||id==='A14'||id==='A15'
export type HarlemRail='A1'|'A2'|'A3'|'A4'|'A5'|'A6'|'C1'|'C2'|'C34'
export type Alley={origin:number;south:number;north:number;dir:number;route:string;cuts:number[];
  a:number;z:number;half:number}
const cache=new WeakMap<Course,Alley>()
const turn=(a:number,z:number,v:number)=>pointProgress({a,z},v)
export function alley(c:Course){
  if(!/^NYC(A2?|B|C|D)$/.test(c.line.code))return
  const found=cache.get(c)
  if(found)return found
  const s=c.scenery.find(t=>t.nyc?.id==='A14'),lo=c.scenery.find(t=>t.nyc?.id==='A15')
  const hi=c.scenery.find(t=>t.nyc?.id==='A12'||t.nyc?.id==='D13')
  if(!s||!hi||!lo)return
  const dir=c.dir,origin=s.d,route=c.line.code.slice(3)
  const south=(origin-lo.d)*dir,north=(origin-hi.d)*dir,a=south+lo.half,z=north-hi.half,half=s.half
  const cuts=[a,south+244.19,south+289.86,-half,half,158.331,199.956,
    201.42,248.81,280.3,325.92,364.65,407.26,421.196,474.46,516.99,536.43,589.306,649.84,657.741,z]
    .map(v=>origin-v*dir)
  const q={origin,south,north,a,z,dir,route,cuts,half}
  cache.set(c,q)
  return q
}
export const chain=(q:Alley,d:number)=>(q.origin-d)*q.dir
export const within=(q:Alley,v:number)=>v>q.a&&v<q.z&&Math.abs(v)>q.half
export function width125(q:Alley,v:number){
  return mix(10.324,9.65,smoothstep(218,506,v-q.south))
}
function shoulder(q:Alley,v:number){
  if(v<0)return width125(q,v)
  return mix(9.65,12.374,smoothstep(517,q.north-109,v))
}
function localLower(q:Alley,v:number,east:boolean){
  // Hold the local clear of the outside A road until the lower
  // track has descended. Both island widths then grow to station size.
  const x=v<0?0:smoothstep(east?565:631,q.north-106,v)
  return (east?1:-1)*mix(5.79,12.624,x)
}
export function railX(q:Alley,v:number,road:HarlemRail){
  switch(road){
    case 'A1':return -shoulder(q,v)
    case 'A2':return shoulder(q,v)
    case 'A3':return -1.93-3.86*(turn(201.42,248.81,v)-turn(421.196,474.46,v))
    case 'A4':return 1.93
    case 'A5':case 'A6':{
      const t=turn(q.south+244.19,q.south+289.86,v)-turn(158.331,199.956,v)
      return (road==='A5'?-1:1)*mix(shoulder(q,v),5.79,t)
    }
    case 'C34':return mix(-1.93,-2.18,smoothstep(556,694,v))
    case 'C1':return localLower(q,v,false)
    case 'C2':return mix(1.93,localLower(q,v,true),turn(280.3,325.92,v))
  }
}
const drop=(a:number,z:number,v:number)=>-5.644*turn(a,z,v)
export function railY(v:number,road:HarlemRail){
  if(road==='C34')return drop(248.81,410.17,v)
  if(road==='C2')return drop(407.26,589.306,v)
  if(road==='C1')return drop(516.99,657.741,v)
  return 0
}
// Northbound C2 and southbound C1 each carry both Concourse services
// beyond these points. A second consist must leave the visible pair here.
export const concourseMerge=(east:boolean)=>east?364.65:474.46
export function occupant(q:Alley,v:number,route=q.route,east=q.dir<0){
  const local=route==='B'||route==='C'
  const main=local?east?'A2':'A1':east?'A4':'A3'
  let x=railX(q,v,main),y=0
  if((route==='D'||route==='B')&&v>200){
    const road=east?'C2':'C1'
    const t=route==='D'?east?Number(v>=280.3):Number(v>=421.196):
      turn(concourseMerge(east),east?407.26:516.99,v)
    x=mix(x,railX(q,v,road),t)
    y=railY(v,road)*t
  }
  return {x,y}
}
export const otherAlley=(q:Alley,v:number)=>q.dir*(occupant(q,v).x-occupant(q,v,q.route,q.dir>0).x)
export function harlemRows(c:Course,d:number,branch:number,st:Platform){
  const q=alley(c)
  if(!q)return
  const v=chain(q,d),at=chain(q,branch)
  if(!within(q,at))return
  const own=occupant(q,v).x,ret=occupant(q,v,q.route,q.dir>0).x
  const rows:HarlemRail[]=at<0?at-q.south<289.86?['A1','A3','A4','A2']:['A1','A5','A3','A4','A6','A2']:
    at<158.331?['A1','A5','A3','A4','A6','A2']:
    st.nyc?.id==='D13'?['C1','C34','C2']:
    st.nyc?.id==='A12'||at<248.81?['A1','A3','A4','A2']:
    at<325.92?['A1','A3','C34','A4','A2']:['A1','A3','C34','A4','C2','A2']
  // During a split, only keep the through roads at ride height. The
  // diverging rail and the lower pocket use their own geometry and grade.
  const xs=rows.map(r=>railX(q,v,r)).filter(x=>Math.abs(x-own)>=3.1&&Math.abs(x-ret)>=3.1)
  xs.push(own,ret)
  return xs.map(x=>x===own?0:(own-x)*q.dir).sort((l,r)=>r-l)
}
