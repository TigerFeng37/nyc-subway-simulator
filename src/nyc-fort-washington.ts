// Washington Heights, IND. The A is on the two *outside* berth faces.
// At the south end it dives under the local pair. North of the island
// platforms the two C tracks pass above the A toward 174 Street Yard.
import type {Course,Platform} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {crossovers,crossingReturn,pointProgress,type Crossover} from './nyc-crossovers.ts'
import {mix} from './lines.ts'

// A09 platform centre is the common origin for all three services.
// The C terminal also owns the first scissors on the centre pair.
export const northRelay={near:99.542,far:143.514}
export const washingtonPoints:PointPlan[]=[
  {id:'A09',end:-1,pair:0,midpoint:true,near:98.957,far:144.091},
  {id:'A09',end:1,pair:1,midpoint:true,...northRelay,running:'NYCC'},
  {id:'A09',end:1,pair:2,midpoint:true,near:149.461,far:203.674},
  {id:'A09',end:1,pair:1,midpoint:true,near:333.117,far:377.672}
]
const north=211,south=148,level=5.644
export function fortBranch(key:string,stop:Platform,cut:number){
  if(key!=='A07/A09'&&key!=='A09/A10'||stop.nyc?.id!=='A09')return
  const yard=key==='A07/A09'
  return {kind:yard?'upper' as const:'lower' as const,run:Math.abs(stop.d-cut)-(yard?north:south)}
}

type West={st:Platform;dir:number;local:boolean;cuts:number[];cross?:Crossover;extent:number}
const known=new WeakMap<Course,West|undefined>()
export function washington(c:Course){
  const route=c.line.code
  if(!c.line.nyc||route!=='NYCA'&&route!=='NYCA2'&&route!=='NYCC')return
  if(known.has(c))return known.get(c)
  const st=c.scenery.find(p=>p.nyc?.id==='A09')
  known.set(c,undefined)
  if(!st)return
  const local=route==='NYCC',dir=c.dir
  const cross=local?undefined:crossovers(c).find(q=>q.before===st||q.after===st)
  if(!local&&!cross)return
  const extent=local?Infinity:Math.abs((cross!.before===st?cross!.after:cross!.before).d-st.d)-301
  const cuts=(local?[-north,-392]:[south,291,extent-174,extent]).map(u=>st.d+dir*u)
  const q={st,dir,local,cross,extent,cuts}
  known.set(c,q)
  return q
}
export const southOf168=(q:West,d:number)=>(d-q.st.d)*q.dir
export function fortLevels(q:West,u:number){
  return q.local?u<=-north:u>=south&&u<=q.extent
}

// Use a near-constant gradient with eased ends. The sill of each
// upper road has cleared the lower car roof before the paths cross.
function climb(t:number){
  const r=.142
  return t<=0?0:t>=1?1:t<r?t*t/(2*r*(1-r)):t>1-r?1-(1-t)**2/(2*r*(1-r)):(t-r/2)/(1-r)
}
export function overpass(q:West,d:number){
  const u=southOf168(q,d)
  if(q.local)return -5.4*climb((-u-north)/(392-north))
  return level*climb((u-south)/(291-south))*climb((q.extent-u)/174)
}

// For dispatch, the equal-level tracks on either side of an ordinary
// running switch are in lateral order. Here each road instead keeps its
// identity through the vertical separation, including the far A road.
export function fortSections(q:West,d:number,stock:number[]){
  if(q.local)return stock
  const cross=q.cross!
  if(d<cross.a||d>cross.z){
    const u=southOf168(q,d)
    if(u<Math.abs(cross.a+cross.z-2*q.st.d)*.5)return stock
    // Between 163 St and 155 St, the A is directly under the C.
    // Fan the locals toward the outside again before the 145 St throat.
    const t=climb((u-q.extent+378)/186)
    return [stock[1],mix(stock[1],stock[0],t),mix(stock[2],stock[3],t),stock[2]]
  }
  const t=q.dir>0?pointProgress(cross,d):1-pointProgress(cross,d)
  const pitch=cross.pitch??3.86
  return [0,pitch*(t-1),pitch*(t-2),crossingReturn(cross,d)]
}
