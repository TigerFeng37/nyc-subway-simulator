// Six roads under Flatbush Avenue, in order from the southwest side:
// IRT local E1, express E2, Brighton A3/A4, express E3 and local E4.
// Longitudinal positions are measured south from Atlantic Avenue on the
// IRT. The Brighton datum, around the curve to St Felix St, is separate.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'

type Profile=Track['profile']
export type Flatbush={
  d:number;k:Dir;express:boolean;a:number;z:number;bergen:number
  plaza:number;museum:number;island:number;west:number;east:number
  local:Profile;lower:Profile;brighton:Profile
}
const levels=5.7
const cache=new WeakMap<Course,Flatbush|undefined>()
// The ramp from the St Felix St tunnels is in the middle of the IRT
// express pair before the first openings in the Bergen curtain walls.
export const brightonJoin=246,brightonExit=818,easternJoin=2186

export function flatbushPlan(points:TrackStop[],k:Dir,line:string):Flatbush|undefined{
  if(!/^NYC[2345]$/.test(line))return
  const find=(id:string)=>points.find(p=>p.nyc?.id===id)
  const a=find('235'),b=find('236'),p=find('237'),m=find('238'),z=find('239')
  if(!a||!b||!z)return
  const d=a.d,s=(v:TrackStop)=>(v.d-d)*k
  const bergen=s(b),plaza=p?s(p):s(z)-1254,museum=m?s(m):s(z)-546
  const half=(v:TrackStop)=>v.span!/2
  const local:Profile=[
    [0,a.railZ!,half(a)+4],[bergen,b.railZ!,half(b)+4],
    [plaza,p?.railZ??27.702,p?half(p)+4:83.95],
    [museum,m?.railZ??38.5,m?half(m)+4:83.5],[s(z),z.railZ!,half(z)+4]
  ]
  // The express lines pass below Seventh Avenue's platforms. They are
  // next to the Brighton tracks by the time all four are under the island.
  const lower:Profile=[local[0],local[1],[927,22.1-levels,94],[plaza,local[2][1]-levels,0]]
  const brighton:Profile=[[10,.3,97.5],[bergen,b.railZ!,83.5],[927,22.1,97.5]]
  const rails=a.nyc!.decks!.rails,franklin=z.nyc!.decks!.rails
  return {d,k,a:half(a),z:s(z)-half(z),bergen,plaza,museum,local,lower,brighton,
    island:p?-p.nyc!.decks!.rails[1]/2:6.945,west:(rails[0]-rails[3])/2,
    east:(franklin[0]-franklin[3])/2,express:line==='NYC4'||line==='NYC5'}
}
export function flatbushSite(c:Course){
  if(!cache.has(c))cache.set(c,flatbushPlan(c.scenery,c.dir,c.line.code))
  return cache.get(c)
}
export function flatbushAt(c:Course,at:number){
  const q=flatbushSite(c)
  if(q){
    const s=(at-q.d)*q.k
    if(s>q.a&&s<q.z)return q
  }
}

// Local and express half-spans measured against the DOS track lines.
// Hold the island out to the ends of the model's full-length stopping zone.
export function flatbushX(q:Flatbush,s:number,express:boolean){
  const a=express?q.west-3.86:q.west,b=express?6.35:10.423
  if(s<q.bergen)return mix(a,b,smoothstep(128,248,s))
  if(s<q.plaza){
    if(express)return mix(b,q.island,smoothstep(q.bergen+88,1002,s))
    return mix(mix(b,11.22,smoothstep(q.bergen+85,949,s)),q.island,smoothstep(977,q.plaza-94,s))
  }
  const turn=mix(q.island,1.93,smoothstep(q.plaza+96,q.plaza+404,s))
  if(express||s<q.museum)return turn
  const apart=mix(1.93,6.41,smoothstep(q.museum+236,q.museum+319,s))
  return mix(apart,q.east,smoothstep(q.museum+382,q.z-12,s))
}
export function flatbushY(q:Flatbush,s:number,express:boolean){
  if(!express)return elevation(q.local,s)
  if(s<=q.plaza)return elevation(q.lower,s)
  return elevation(q.local,s)-levels*(1-smoothstep(easternJoin,q.z-13,s))
}
export function flatbushHeading(q:Flatbush,d:number){
  const s=(d-q.d)*q.k
  if(s<q.a||s>q.z)return 0
  return Math.atan((flatbushX(q,s+1,q.express)-flatbushX(q,s-1,q.express))*.5)
}
export function flatbushTracks(q:Flatbush,d:number,branch:number){
  const u=(branch-q.d)*q.k,s=(d-q.d)*q.k
  const l=flatbushX(q,s,false),e=flatbushX(q,s,true)
  const x=q.express?e:l
  if(u>=brightonExit&&u<easternJoin)return [0,-2*x]
  if(u<brightonJoin||u>=easternJoin)return [l-x,e-x,-e-x,-l-x]
  const h=mix(2.075,1.93,smoothstep(q.bergen+90,brightonExit,s))
  return [l-x,e-x,h-x,-h-x,-e-x,-l-x]
}
export function flatbushGrade(q:Flatbush,d:number,i:number,branch:number){
  const u=(branch-q.d)*q.k
  if(u>=brightonExit&&u<easternJoin)return 0
  const s=(d-q.d)*q.k,count=u<brightonJoin||u>=easternJoin?4:6
  const pair=Math.min(i,count-i-1)
  if(pair===2)return elevation(q.brighton,s)-flatbushY(q,s,q.express)
  return flatbushY(q,s,pair===1)-flatbushY(q,s,q.express)
}

// Give the Brighton train the same grade used for the centre pair above.
export function flatbushBrighton(points:TrackStop[],dir:Dir){
  const start=points.find(st=>st.nyc?.id==='D24'),stop=points.find(st=>st.nyc?.id==='D25')
  if(!start||!stop)return
  const length=dir*(stop.d-start.d)
  const levels:Profile=[[0,start.railZ!,start.span!/2+4],[length-479,9.8,83.5],[length,stop.railZ!,stop.span!/2+4]]
  return (d:number)=>{
    const s=(d-start.d)*dir
    if(s>0&&s<length)return elevation(levels,s)
  }
}
