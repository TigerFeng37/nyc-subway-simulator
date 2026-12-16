// D tracks under Hillside Avenue. All distances in metres east from
// the terminal midpoint, all offsets positive to the train's right.
// D3 and D4 climb to the upper level, joined by the short ends of D5
// and D6. D1 and D2 dip outside them and give rise to D7 and D8.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {hillsideIsland,hillsidePitch,parsonsIsland,parsonsPitch} from './nyc-queens-points.ts'

export type Relay={st:Platform;dir:1|-1}
export const relayTopX={a:104.68,z:138.03}
export const relayUpper=[
  {a:169.44,z:197.08,stub:172.64},
  {a:169.43,z:196.26,stub:171.4}
]
export const relayLower=[{a:229.74,z:264.25},{a:230.83,z:264.29}]
export const relayLowX={a:264.29,z:294.705}
export const relayExit=[{a:324,z:352.69},{a:324.05,z:352.81}]
export const relayPortal=186.5,relayUpperEnd=590.23,relayLowerEnd=593.017,relayEnd=594.043
export const relayCuts=[relayPortal,relayLowerEnd-3.57,relayUpperEnd-3.57,relayUpperEnd,relayLowerEnd,relayEnd,
  ...relayUpper.map(p=>p.stub),
  ...[relayTopX,...relayUpper,...relayLower,relayLowX,...relayExit].flatMap(p=>[p.a,p.z])]
const cache=new WeakMap<Course,Relay|undefined>()
export function hillsideRelay(c:Course){
  if(!cache.has(c)){
    const st=c.stations.find(st=>st.nyc?.id==='F01')
    cache.set(c,st?{st,dir:c.dir}:undefined)
  }
  return cache.get(c)
}
export function relayDistance(q:Relay,d:number){return (q.st.d-d)*q.dir}
export function relayMark(q:Relay,s:number){return q.st.d-s*q.dir}
export function relaySide(q:Relay,k:number){return k*q.dir>0?0:1}

const half=hillsidePitch/2,offset=hillsideIsland+half
// Short easing into opposite 3.56% grades. At the two lower portals
// there is 6.03 m between rail levels. Absolute heights are fitted.
export function relayY(s:number,lower:boolean){
  const d=Math.max(0,s-95),r=13,t=112
  const run=d<r?d*d/(2*r):d<t?d-r/2:d<t+r?t-(t+r-d)**2/(2*r):t
  return (lower?-.0356:.0356)*run
}
export function relayInner(s:number){
  return mix(half,1.812,smoothstep(136,226,s))
}
export function relayOuter(s:number){
  return 3*relayInner(s)
}
export function relayLocal(s:number){
  return mix(offset,relayOuter(s),pointProgress({a:174.1,z:236.43},s))
}
export function relayNew(s:number,index:number){
  return mix(relayLocal(s),relayInner(s),pointProgress(relayLower[index],s))
}
// The train remains on the outer road at the berth. Only the relay
// beyond the platform turns slightly away from the platform tangent.
export function relayCenter(q:Relay,s:number){
  const t=Math.max(0,s-138)
  return -offset+q.dir*.01356*(t<78?t*t/156:t-39)
}
// Extend the same tangent in the yard, past Course's ordinary 500 m
// frame cache. Passenger services still terminate at the platforms.
export function relayFrame(c:Course,q:Relay,d:number){
  const f=c.frame(q.st.d)
  return {...f,x:f.x+f.dx*(d-q.st.d),z:f.z+f.dz*(d-q.st.d)}
}

// Parsons. Each island closes into its own approach scissors, the one
// on D1/D3 facing Manhattan, the other on D4/D2 facing Jamaica.
export function parsonsTracks(c:Course,st:Platform,d:number){
  const s=(st.d-d)*c.dir
  const spread=(k:number)=>{
    const towardJamaica=k*c.dir<0
    const long=(s>=0)===towardJamaica
    const far=long?(s>0?236:223):194
    return mix(parsonsIsland,trackPitch,smoothstep(96,far,Math.abs(s)))
  }
  const inner=mix(parsonsPitch,trackPitch,smoothstep(174,294,Math.abs(s)))
  const a=spread(1)
  return [0,-a,-a-inner,-a-inner-spread(-1)]
}
