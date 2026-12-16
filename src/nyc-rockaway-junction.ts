// The two Rockaway roads leave between K1 and K2. F4 starts on the
// centre track. The normal inbound A uses 17, which joins F4 to K2.
import type {Course,Frame,TrackStop} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {ozone} from './nyc-queens-branch.ts'
import {pointProgress} from './nyc-crossovers.ts'
import type {PointPlan} from './nyc-station-points.ts'

const throat=119,curve=204,tail=371,angle=1.398
export const k37=[243.21,274.98] as const
export const f7=[121.9,153.65] as const
export const f17=[126.57,158.31] as const
export const flyingEnd=313
const auxiliaryEnd=423
const f1=[540.47,494.29] as const,f2=[528.67,453.15] as const
const pitch=3.86
export const rockawayPoints:PointPlan[]=[
  {id:'A63',end:1,pair:0,midpoint:true,near:177.87,far:209.65,single:'west'},
  // The former LIRR right-of-way has only two live tracks here.
  {id:'H01',end:1,pair:0,roads:2,midpoint:true,near:670.14,far:724.94,single:'west'},
  {id:'H01',end:1,pair:0,roads:2,midpoint:true,near:584.55,far:639.32,single:'east'}
]

export type Rockaway={base:number;lefferts:boolean;dir:number;race:number}
export function rockawayPlan(code:string,dir:number,points:TrackStop[]):Rockaway|undefined{
  if(code!=='NYCA'&&code!=='NYCA2')return
  const at=(id:string)=>points.find(s=>s.nyc?.id===id)?.d
  const base=at('A61')
  if(base===undefined)return
  return {base,lefferts:code==='NYCA2',dir,race:at('H01')??base+dir*1328}
}
const cache=new WeakMap<Course,Rockaway|null>()
export function rockaway(c:Course){
  if(c.line.code!=='NYCA'&&c.line.code!=='NYCA2')return
  if(!cache.has(c))cache.set(c,rockawayPlan(c.line.code,c.dir,c.scenery)??null)
  return cache.get(c)
}
export const towardsBay=(q:Rockaway,d:number)=>(d-q.base)*q.dir
const racing=(q:Rockaway,d:number)=>(q.race-d)*q.dir
const fade=(a:number,z:number,d:number)=>pointProgress({a,z},d)
export const k1=(v:number)=>7.32*(fade(throat,191.34,v)-fade(198.33,279.58,v))
export const slide=(v:number)=>pitch*fade(...f17,v)
export const runout=(s:number)=>pitch*fade(f1[1],f1[0],s)
const runin=(s:number)=>pitch*fade(f2[1],f2[0],s)
const rotation=(u:number)=>angle*fade(curve,tail,u)
const gradient=(offset:(v:number)=>number,u:number)=>Math.asin((offset(u+1)-offset(u-1))/2)

export function rockawayHeading(q:Rockaway,d:number,bearing:number){
  const v=towardsBay(q,d),s=racing(q,d)
  let shift=0
  if(q.lefferts&&q.dir>0)shift=gradient(k1,v)
  if(!q.lefferts){
    shift=rotation(v)
    if(q.dir<0)shift+=gradient(slide,v)
    if(s<557){
      const bump=q.dir>0?gradient(runout,s):-gradient(runin,s)
      return bearing+bump
    }
  }
  if(v<103||v>(q.lefferts?319:434))return bearing
  const delta=-.233174+shift+(q.dir<0?Math.PI:0)-bearing
  return bearing+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-smoothstep(q.lefferts?288:tail,q.lefferts?319:434,v))
}

// Rise from the common throat after the last blade. At the crossing
// the underside of K1 clears the tops of both F3 and F4 trains.
export function forkHeight(lefferts:boolean,v:number){
  const t=Math.max(0,Math.min(1,(v-158.31)/78))
  const r=.099
  const s=(t<r?.5*t*t/r:t>1-r?1-r-.5*(1-t)**2/r:t-r*.5)/(1-r)
  return 17.9+(lefferts?3.217:-3.217)*s
}
export function rockawayY(q:Rockaway,d:number,current:number){
  const v=towardsBay(q,d)
  if(v<103||v>428)return current
  return mix(forkHeight(q.lefferts,v),current,smoothstep(281,428,v))
}
export function rockawayCuts(c:Course,cuts:number[]){
  const q=rockaway(c)
  if(!q)return
  for(const u of [throat,...f7,...f17,171,191.34,198.33,curve,231,...k37,269,279.58,flyingEnd,auxiliaryEnd])
    cuts.push(q.base+c.dir*u)
  for(const u of [ozone.split,ozone.bank,ozone.end])cuts.push(q.base+c.dir*(ozone.lead+u))
  if(!q.lefferts)for(const v of [...f1,...f2])cuts.push(q.race-c.dir*v)
}

export function forkInterval(c:Course,d:number){
  const q=rockaway(c)
  if(q&&towardsBay(q,d)>=throat&&towardsBay(q,d)<=flyingEnd)return q
}
export function rockawayApproach(c:Course,d:number){
  const q=rockaway(c)
  return !!q&&towardsBay(q,d)>=throat-.01&&(q.lefferts?towardsBay(q,d)<flyingEnd:racing(q,d)>376)
}
export function rockawayRows(c:Course,d:number,branch:number){
  const q=rockaway(c)
  if(!q)return
  const v=towardsBay(q,d),m=towardsBay(q,branch)
  if(m<throat)return m>100.5?[0,-pitch,-2*pitch]:undefined
  if(q.lefferts){
    if(m>flyingEnd)return
    const gap=2*pitch+k1(v)
    if(m<k37[1])return [0,-gap]
    return [0,q.dir>0?pitch-gap:-pitch,-gap]
  }
  const at=racing(q,branch)
  if(at<f2[1])return
  const s=racing(q,d)
  const spread=2*pitch-runout(s)-runin(s)
  const gap=at>f1[0]?pitch*2-slide(v):pitch+spread
  if(at<=f1[1])return [0,q.dir>0?-pitch:pitch-gap,-gap]
  return [0,-gap]
}

// Secondary branch, in the common coordinate frame at the points.
// Integrate the cast-steel viaduct curve by arc length so elevations,
// gauge and walkways stay independent on the perpendicular overpass.
const pts=[[0,0]]
for(let i=1;i<=ozone.lead+ozone.end+2;i++){
  const a=rotation(i-.5),p=pts.at(-1)!
  pts.push([p[0]+Math.cos(a),p[1]+Math.sin(a)])
}
export function otherBranch(c:Course,q:Rockaway,d:number):Frame{
  const u=towardsBay(q,d),k=q.dir,p=c.frame(q.base),base=c.place(q.base,k>0?0:-2*pitch)
  const a=q.lefferts?rotation(u):0,i=Math.floor(u)
  const along=q.lefferts?mix(pts[i][0],pts[i+1][0],u-i):u
  const right=q.lefferts?mix(pts[i][1],pts[i+1][1],u-i):0
  const dx=p.dx*Math.cos(a)-p.dz*Math.sin(a),dz=p.dz*Math.cos(a)+p.dx*Math.sin(a)
  // Carry the secondary Rockaway pair onto the same grade as the
  // running A, including the rise out of the flying junction.
  const y=q.lefferts?mix(forkHeight(false,u),17.9-.00264*u,smoothstep(281,428,u)):forkHeight(true,u)
  return {x:base.x+k*(p.dx*along-p.dz*right),z:base.z+k*(p.dz*along+p.dx*right),
    dx,dz,yaw:Math.atan2(-dx,-dz),pitch:0,y}
}
