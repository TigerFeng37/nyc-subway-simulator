// South from 59 Street, looking down Eighth Avenue. A1 and A2 are
// locals. A3 and A4 are expresses. Both pairs feed the Sixth Avenue
// tracks between them at 113 and 133 (MTA DOS IND-A and IND-B LRS).
import {elevation,type Course,type TrackStop,type Track} from './course.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {mix,smoothstep,type Dir} from './lines.ts'

export const heel=196.16,divide=364,stack=506,queens=556
export const toes={A1:100.58,A3:117.04,A4:120.75,A2:119.57}
export type Through=keyof typeof toes
export type Road=Through|'B3'|'B4'
export type Fork={dir:Dir;d:number;half:number;end:number;outer:number;inner:number;code:string;sixth:boolean;island:number}

export function columbusPlan(points:TrackStop[],dir:Dir,code:string):Fork|undefined{
  const st=points.find(p=>p.nyc?.id==='A24')
  if(!st)return
  const next=points.find(p=>p.nyc?.id==='D14')
  const row=st.nyc!.decks!.rails,pair=next?.nyc!.decks!.rails
  return {dir,code,d:st.d,half:st.span!/2,outer:(row[0]-row[3])/2,inner:(row[1]-row[2])/2,
    sixth:!!next,end:next?(next.d-st.d)*dir-next.span!/2:550,island:pair?pair[0]-pair[1]:0}
}

const plans=new WeakMap<Course,Fork|undefined>()
export function columbus(c:Course){
  if(!plans.has(c))plans.set(c,columbusPlan(c.scenery,c.dir,c.line.code))
  return plans.get(c)
}
export function columbusAt(c:Course,d:number){
  const p=columbus(c)
  if(p){
    const s=(d-p.d)*p.dir
    if(s>p.half&&s<=p.end)return p
  }
}

// Keep each platform road straight until both arms meet. Ease the
// six single passages together before the two B tracks turn east.
export function columbusX(p:Fork,s:number,r:Road){
  const t=smoothstep(heel,346,s),after=smoothstep(divide,546,s)
  const sign=r==='A1'||r==='A3'||r==='B3'?1:-1
  if(r==='B3'||r==='B4')return sign*mix(9.90,6.25,t)*(1-smoothstep(382,stack,s))
  const local=r==='A1'||r==='A2'
  return sign*mix(mix(local?p.outer:p.inner,local?10.38:2.12,t),trackPitch*(local?1.5:.5),after)
}
export function columbusLead(p:Fork,s:number,r:Through){
  const target=r==='A1'||r==='A3'?'B3':'B4'
  if(s>=heel)return columbusX(p,s,target)
  return mix(columbusX(p,s,r),columbusX(p,s,target),pointProgress({a:toes[r],z:heel},s))
}

export function columbusRoute(p:Fork,s:number,south:boolean,code=p.code){
  const local=code==='NYCB'||code==='NYCC'
  const road=local?south?'A1':'A2':south?'A3':'A4'
  return code==='NYCB'||code==='NYCD'?columbusLead(p,s,road):columbusX(p,s,road)
}
export function columbusReturn(p:Fork,d:number){
  const s=(d-p.d)*p.dir
  return columbusRoute(p,s,false)-columbusRoute(p,s,true)
}
export function columbusBearing(p:Fork,d:number){
  const s=(d-p.d)*p.dir
  if(s<p.half||s>546)return 0
  return Math.atan((columbusRoute(p,s+1,p.dir>0)-columbusRoute(p,s-1,p.dir>0))*.5)
}

// The survey is plan-only. Fit grades between the established platform
// heights. Both B roads dive below the four through roads,
// then B4 passes under B3 before they share a stacked alignment at 7 Av.
function rise(s:number,r:Road){
  const ramp=(a:number,z:number)=>pointProgress({a,z},s)
  if(r==='B3')return -3.6*ramp(heel,350)
  if(r==='B4')return -9.3*ramp(heel,442)
  return 2.3*ramp(heel,350)
}
const road=(south:boolean)=>south?'B3':'B4'
export function columbusDelta(p:Fork,s:number,r:Road){
  return rise(s,r)-rise(s,p.sixth?road(p.dir>0):'A1')
}
export function columbusProfile(p:Fork,profile:Track['profile'],previous?:Track['railLevel']){
  const base=elevation(profile,p.d),r=p.sixth?road(p.dir>0):'A1'
  const deck=elevation(profile,p.d+p.dir*p.end)
  return (d:number)=>{
    const s=(d-p.d)*p.dir,old=previous?.(d)??0
    if(s<=p.half||s>=p.end)return old
    const floor=elevation(profile,d),target=base+rise(s,r)-floor
    if(p.sixth)return mix(target,deck-floor,pointProgress({a:442,z:670},s))
    return mix(target,old,smoothstep(divide,546,s))
  }
}

export function queensSide(p:Fork,s:number){
  return -p.dir*(p.island+5*(1-smoothstep(queens,664,s)))
}
// Through the switches report the four stock rails. The moving cab and
// its partner are on the additional diagonals drawn by the fork section.
function roads(p:Fork,s:number):Road[]{
  if(s<heel||s>=divide&&!p.sixth)return ['A1','A3','A4','A2']
  if(s<divide)return ['A1','B3','A3','A4','B4','A2']
  return ['B3','B4']
}
export function columbusTracks(p:Fork,d:number,branch:number){
  const s=(d-p.d)*p.dir,t=(branch-p.d)*p.dir
  if(p.sixth&&t>=queens)return p.dir>0?[0,queensSide(p,s)]:[queensSide(p,s),0]
  if(p.sixth&&t>=divide&&columbusX(p,t,'B3')<trackPitch/2)return [0]
  const row=roads(p,t),x=columbusRoute(p,s,p.dir>0)
  if(p.dir<0)row.reverse()
  return row.map(r=>(columbusX(p,s,r)-x)*p.dir)
}
export function columbusGrade(p:Fork,d:number,i:number,branch:number){
  const t=(branch-p.d)*p.dir
  if(i<0||t<heel||t>=queens)return 0
  const r=roads(p,t).at(p.dir>0?i:-i-1)
  return r?columbusDelta(p,(d-p.d)*p.dir,r):0
}
