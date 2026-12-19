// Both ends of the 125 St islands. In the downtown frame west is
// positive and u increases towards the Harlem River. Both upper tracks
// have a connection to the Jerome and Pelham lines.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {gradeProgress as ramp,levelRise} from './nyc-grades.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {atlasGround,streetElevation} from './nyc-atlas.ts'
import {harlemTubePitch,lexMouth,lexNorth} from './nyc-tubes.ts'

export {lexMouth}
export const lexFork={a:91,z:150},lexScissors={a:322,z:349},lexFly={a:292,z:386}
export const lexBox={a:316,z:398}
export const southFork={a:111.33,z:183.08},southLink={a:123.88,z:183.08}
export const upperLink={a:120.73,z:158},upperFly={a:254.5,z:422.16}
export const spur={a:130.4,z:359.85},localJoin={a:430.45,z:483.42}
export const eastHarlem={upper:164,lower:185,express:535,local:610,spread:810,wide:877,end:1050}
export type LexRoad='J1'|'J4'|'P2'|'P3'|'L3'|'L1S'|'L4B'
export const lexRoads:LexRoad[]=['J1','J4','P2','P3']
export function lexRoad(code:string,dir:number):LexRoad{
  return code.startsWith('NYC6')?dir>0?'P2':'P3':dir>0?'J1':'J4'
}
export function lex125Plan(points:TrackStop[],dir:Dir,code:string){
  if(!/^NYC(4|5|6X?)$/.test(code))return
  const st=points.find(p=>p.nyc?.id==='621'),flat=points.find(p=>p.nyc?.id==='623')
  if(!st||!flat)return
  const rails=st.nyc!.decks!.rails,rise=-levelRise('621','lower')
  return {d:st.d,half:st.span!/2,pitch:(rails[0]-rails[1])/2,dir,rise,
    via:streetElevation('622')-atlasGround('622'),flat:flat.railZ!,end:Math.abs(flat.d-st.d)-flat.span!/2,
    base:st.railZ!-(dir<0?rise:0),own:lexRoad(code,dir),opposite:lexRoad(code,-dir)}
}
type Lex125=NonNullable<ReturnType<typeof lex125Plan>>
const cache=new WeakMap<Course,Lex125|null>()
export function lex125(c:Course){
  if(!cache.has(c))cache.set(c,lex125Plan(c.scenery,c.dir,c.line.code)??null)
  return cache.get(c)
}
export const lexChain=(p:Lex125,d:number)=>(p.d-d)*p.dir
export function lex125At(c:Course,d:number){
  const p=lex125(c)
  if(!p)return
  const u=lexChain(p,d)
  if(u>p.half&&u<lexMouth||u< -p.half&&u> -eastHarlem.end)return p
}

// South of 125 St the service names continue across the different L
// track numbers. J1 uses 481/491 onto L2. P2 takes L1A, joining L1S
// above L2. The other local crosses both roads on the upper level.
const pitch=4.26
function southX(p:Lex125,s:number,r:LexRoad){
  const {express,spread,wide}=eastHarlem
  const outside=mix(p.pitch,1.5*pitch,pointProgress({a:84,z:126},s))
  const inside=mix(pitch,trackPitch,smoothstep(localJoin.z,express,s))/2
  const east=-mix(outside,inside,smoothstep(upperFly.z,express,s))
  const flare=trackPitch*pointProgress({a:spread,z:wide},s)
  if(r==='J1')return mix(outside,inside,pointProgress(southFork,s))
  if(r==='J4')return east
  if(r==='L1S')return mix(outside,inside,pointProgress(localJoin,s))
  if(r==='P2'){
    const approach=mix(-outside,-inside,smoothstep(southLink.a,southLink.z,s))
    return mix(approach,inside,pointProgress(localJoin,s))+flare
  }
  if(r==='L4B')return 1.5*pitch*(1-2*pointProgress(upperFly,spur.z))
  return mix(outside,east,pointProgress(upperFly,s))-flare
}

function southY(p:Lex125,s:number,r:LexRoad){
  // Keep the two southbound local legs below L4 until it has crossed
  // both, but above the descending express by their common heel.
  const {upper,lower,local,wide,end}=eastHarlem
  const high=p.base+p.rise,deep=p.base-5
  const express=r==='J1'||r==='J4'
  if(s>=local)return mix(p.via-(express?p.rise:0),p.flat,ramp(wide,end,16,s))
  if(r==='P3'||r==='L4B')return mix(high,p.via,ramp(430,local,12,s))
  if(s>=localJoin.z)return mix(deep+p.rise,p.via,ramp(localJoin.z,local,12,s))-(express?p.rise:0)
  if(r==='J4')return mix(high,deep,ramp(upper,408,14,s))
  if(r==='J1')return mix(p.base,deep,ramp(lower,326,12,s))
  return mix(p.base,deep+p.rise,ramp(409,localJoin.z,8,s))
}

// L-431 carries the northbound express from the east platform edge to
// the center. L-3A carries the local over the express and the other
// Pelham road. L-3 is the alternate path to P-3 along the east wall.
export function lexX(p:Lex125,u:number,r:LexRoad){
  if(u<0)return southX(p,-u,r)
  const h=mix(p.pitch,pitch,smoothstep(lexFork.a,lexFork.z,u))
  const t=smoothstep(280,lexFly.z,u),w=smoothstep(lexBox.z,lexMouth,u)
  const spread=(harlemTubePitch-pitch)*w/2
  if(r==='J1')return h+pitch*t/2+3*spread
  if(r==='P2')return -h+pitch*t/2-spread
  if(r==='J4')return mix(-h,pitch*t/2+spread,pointProgress(lexFork,u))
  if(r==='L3')return -h-pitch/2*smoothstep(lexBox.a,lexFly.z,u)-3*spread
  return mix(h,-1.5*pitch-3*spread,pointProgress(lexFly,u))
}
export function lexY(p:Lex125,u:number,r:LexRoad){
  if(u<0)return southY(p,-u,r)
  const dive=ramp(lexFork.z,lexBox.a,12,u)
  const lower=p.base-1.7*ramp(86,148,10,u)-1.36*dive-2.04*ramp(lexBox.a,368,6,u)
  if(r==='J4')return lower+p.rise*(1-dive)
  if(r==='P3'||r==='L3')return lower+p.rise*(1-ramp(368,lexMouth,6,u))
  return lower
}
export function lexOffset(p:Lex125,u:number,r:LexRoad){
  return r===p.own?0:p.dir*(lexX(p,u,r)-lexX(p,u,p.own))
}
export function lexLevel(p:Lex125,u:number,r:LexRoad){
  return lexY(p,u,r)-lexY(p,u,p.own)
}
export function lexPlace(c:Course,p:Lex125,d:number,r:LexRoad){
  const u=lexChain(p,d),f=c.place(d,lexOffset(p,u,r),lexLevel(p,u,r))
  const yaw=f.yaw+Math.atan(p.dir*(lexOffset(p,u+.5,r)-lexOffset(p,u-.5,r)))
  const pitch=Math.atan(Math.tan(f.pitch)-p.dir*(lexLevel(p,u+.5,r)-lexLevel(p,u-.5,r)))
  return {...f,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw),pitch}
}

// Only return roads in the occupied chamber. The other bores have
// their own grade and can cross this row at the same lateral position.
export function lexRows(p:Lex125,d:number,branch:number){
  const u=lexChain(p,d),s=lexChain(p,branch)
  if(s<lexFork.z&&s> -(p.dir>0?eastHarlem.lower:eastHarlem.upper))
    return (p.dir>0?['J1','P2'] as const:['J4','P3'] as const).map(r=>lexOffset(p,u,r))
  const express=p.own==='J1'||p.own==='J4'
  const expressPair=s>=lexBox.a&&s<lexBox.z||-s>=eastHarlem.express
  const localPair=-s>=eastHarlem.local&&-s<eastHarlem.spread
  return (express?expressPair:localPair)?[0,lexOffset(p,u,p.opposite)]:[0]
}
export function lex125Heading(p:Lex125,d:number){
  const u=lexChain(p,d)
  if(Math.abs(u)<p.half||u>lexMouth||u< -eastHarlem.wide)return 0
  // The 2 m path step measures distance along the rail. Its lateral
  // component must equal the full shift, including on the L-3A curve.
  return -Math.asin((lexX(p,u+1,p.own)-lexX(p,u-1,p.own))*.5)
}
export function lex125Profile(p:Lex125,profile:Track['profile'],previous?:Track['railLevel']){
  // Pin the whole four-track casing to 125 St. The two Bronx station
  // marks are rounded independently and have very different elevations.
  const beyond=([d]:Track['profile'][number])=>lexChain(p,d)>lexMouth
  const i=p.dir>0?profile.findLastIndex(beyond):profile.findIndex(beyond)
  const [,bottom,flat]=profile[i],[station,top,half]=profile[i-p.dir]
  // Carry the common grade one physics step beyond the north collar.
  const low=689,north=lexNorth+2,mouth=lexY(p,lexMouth,p.own)
  const dip:Track['profile']=[[lexMouth,mouth,0],[low,bottom,flat]]
  const end=lexChain(p,station)-half,ease=36
  const grade=(mouth-bottom)/(north-low-flat-ease/2)
  function rise(u:number){
    const run=Math.max(0,u-low-flat)
    if(u<=north)return bottom+grade*(run<ease?run*run/(2*ease):run-ease/2)
    // Continue the bore tangent at the fork and level out before each
    // platform, over the shorter Jerome and longer Pelham approaches.
    const t=(u-north)/(end-north)
    return mix(mouth,top,smoothstep(0,1,t))+grade*(u-north)*(1-t)**2
  }
  return (d:number)=>{
    const u=lexChain(p,d)
    if(u< -p.half&&u> -p.end)return lexY(p,u,p.own)-elevation(profile,d)
    if(u<=p.half||u>=end)return previous?.(d)??0
    return (u<=lexMouth?lexY(p,u,p.own):u<=low?elevation(dip,u):rise(u))-elevation(profile,d)
  }
}
