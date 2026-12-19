// The uptown local crosses OVER the uptown express at both ends of
// Central Park West. Through the two-storey section both locals are
// west of the express. All four roads use one alignment in each throat.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {gradeProgress as ramp,levelRise} from './nyc-grades.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

export type ParkRoad='A1'|'A2'|'A3'|'A4'
export const parkRoads:ParkRoad[]=['A1','A3','A4','A2']
export function parkRoad(code:string,dir:number):ParkRoad{
  const local=code==='NYCB'||code==='NYCC'
  return dir>0?local?'A1':'A3':local?'A2':'A4'
}
export const parkRise=-levelRise('A18','lower')
export function parkStack(id:string|undefined){
  return !!id&&id>='A18'&&id<='A22'
}
// Metres from the single-level station towards the stacked one. Fit
// the gradients between the existing flat platforms, keeping the local
// above the express for the entire interval where their plans overlap.
const cathedral={split:97,over:230,clear:338,under:355,stack:462,join:475}
const circle={split:268,over:460,clear:574,under:745,stack:820,join:745}
export type ParkEnd={
  d:number;k:number;dir:Dir;own:ParkRoad;opposite:ParkRoad
  start:number;end:number;base:number;lower:number;local:number;express:number
  span:typeof cathedral
}
export function parkPlan(points:TrackStop[],dir:Dir,code:string){
  if(!/^NYC(A2?|B|C|D)$/.test(code))return
  const ends:ParkEnd[]=[]
  for(const north of [true,false]){
    const flat=points.find(p=>p.nyc?.id===(north?'A17':'A24'))
    const stack=points.find(p=>p.nyc?.id===(north?'A18':'A22'))
    if(!flat||!stack)continue
    const {rails}=flat.nyc!.decks!
    ends.push({d:flat.d,k:north?dir:-dir,dir,own:parkRoad(code,dir),opposite:parkRoad(code,-dir),
      start:flat.span!/2,end:Math.abs(stack.d-flat.d)-stack.span!/2,
      base:flat.railZ!,lower:stack.railZ!-(dir<0?parkRise:0),
      local:(rails[0]-rails[3])/2,express:(rails[1]-rails[2])/2,span:north?cathedral:circle})
  }
  return ends.length?ends:undefined
}
const cache=new WeakMap<Course,ParkEnd[]|null>()
export function parkEnds(c:Course){
  if(!cache.has(c))cache.set(c,parkPlan(c.scenery,c.dir,c.line.code)??null)
  return cache.get(c)
}
export const parkChain=(p:ParkEnd,d:number)=>(d-p.d)*p.k
function at(ends:ParkEnd[],d:number){
  for(const p of ends){
    const u=parkChain(p,d)
    if(u>=p.start&&u<=p.end)return p
  }
}
export function parkAt(c:Course,d:number){
  const ends=parkEnds(c)
  return ends?at(ends,d):undefined
}

// West is positive, in the downtown frame. The local on the upper
// floor crosses first. Only then can the two lower tracks move east.
export function parkX(p:ParkEnd,u:number,r:ParkRoad){
  const {split,over,clear,under,stack}=p.span
  const pitch=trackPitch/2
  if(u<split&&p.span===circle){
    const local=r==='A1'||r==='A2'
    const width=mix(local?p.local:p.express,local?3*pitch:pitch,pointProgress({a:111,z:split},u))
    return r==='A1'||r==='A3'?width:-width
  }
  if(r==='A2')return pitch*(-3+4*smoothstep(over,clear,u))
  if(r==='A4')return -pitch
  return pitch*((r==='A1'?3:1)-2*smoothstep(under,stack,u))
}

// At 103 St the express dips below the local before they leave the upper level.
export function parkY(p:ParkEnd,u:number,r:ParkRoad){
  const high=p.lower+parkRise
  if(p.span===cathedral){
    if(r==='A2')return mix(p.base,high,ramp(97,360,14,u))
    if(r==='A4')return mix(p.base,high,ramp(212,475,14,u))
    return mix(p.base,p.lower,ramp(327,475,14,u))
  }
  const base=mix(p.base,p.lower,ramp(268,825,50,u))
  return base+parkRise*(r==='A2'?ramp(268,460,28,u):r==='A4'?ramp(574,745,22,u):0)
}
export function parkOffset(p:ParkEnd,u:number,r:ParkRoad){
  if(r===p.own)return 0
  const dx=parkX(p,u,r)-parkX(p,u,p.own)
  return dx===0?0:dx*p.dir
}
export function parkLevel(p:ParkEnd,u:number,r:ParkRoad){
  return parkY(p,u,r)-parkY(p,u,p.own)
}
// Report the occupied chamber only. Roads passing over the player
// have independent rail frames and cannot be matched by lateral slot.
export function parkRows(p:ParkEnd,d:number,branch:number){
  const u=parkChain(p,d),s=parkChain(p,branch)
  const roads:ParkRoad[]=s<p.span.split?parkRoads:p.dir>0?['A1','A3']:
    s<p.span.join?[p.own]:['A2','A4']
  const row=roads.map(r=>parkOffset(p,u,r))
  return p.dir>0?row:row.reverse()
}
export function parkProfile(ends:ParkEnd[],profile:Track['profile'],previous?:Track['railLevel']){
  return (d:number)=>{
    const p=at(ends,d)
    return p?parkY(p,parkChain(p,d),p.own)-elevation(profile,d):previous?.(d)??0
  }
}
export function parkHeading(ends:ParkEnd[],d:number){
  const p=at(ends,d)
  if(!p)return 0
  const u=parkChain(p,d)
  return Math.atan((parkX(p,u+1,p.own)-parkX(p,u-1,p.own))*.5*p.k*p.dir)
}
