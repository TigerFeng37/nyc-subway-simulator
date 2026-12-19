// Six roads under Flatbush Avenue, in order from the southwest side:
// IRT local E1, express E2, Brighton A3/A4, express E3 and local E4.
// Longitudinal positions are measured south from Atlantic Avenue on the
// IRT. The Brighton datum, around the curve to St Felix St, is separate.
import {elevation,type Course,type Platform,type Track,type TrackStop} from './course.ts'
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
// Use the Bergen platform on the 2/3 for all six tracks. The 4/5
// pass-through mark rounds 2 m farther south. B/Q trips measure the
// same ramp back from Seventh Avenue on the other side of the curve.
const bergen=448,seventh=927
function brightonRamp(height:number,atlantic=.3,avenue=22.1):Profile{
  return [[10,atlantic,97.5],[bergen,height,83.5],[seventh,avenue,97.5]]
}
function brightonPitch(s:number){
  return mix(4.15,3.86,smoothstep(bergen+90,brightonExit,s))
}
function brightonGap(atlantic:TrackStop,s:number){
  return mix(-atlantic.nyc!.decks!.rails[1],brightonPitch(s),smoothstep(122,226,s))
}
export function brightonPair(c:Course,st:Platform,d:number){
  const atAtlantic=st.nyc!.id==='D24'
  const end=atAtlantic?c.scenery[c.scenery.indexOf(st)+c.dir]:st
  const s=seventh+(d-end.d)*c.dir
  return [0,-(atAtlantic?brightonGap(st,s):brightonPitch(s))]
}

// The route shapes follow different curbs of Flatbush Avenue. Use one
// tangent through the shared box, blending back into the St Felix curve
// to the north and the Seventh Avenue approaches to the south.
function avenueAxis(k:Dir,s:number,bearing:number){
  if(s<155||s>853)return bearing
  const axis=mix(61.18,61.33,smoothstep(560,800,s))*Math.PI/180+(k<0?Math.PI:0)
  const w=smoothstep(155,230,s)*(1-smoothstep(brightonExit,853,s))
  return bearing+w*Math.atan2(Math.sin(axis-bearing),Math.cos(axis-bearing))
}

export function flatbushPlan(points:TrackStop[],k:Dir,line:string):Flatbush|undefined{
  if(!/^NYC[2345]$/.test(line))return
  const find=(id:string)=>points.find(p=>p.nyc?.id===id)
  const a=find('235'),b=find('236'),p=find('237'),m=find('238'),z=find('239')
  if(!a||!b||!z)return
  const d=a.d,s=(v:TrackStop)=>(v.d-d)*k
  const plaza=p?s(p):s(z)-1254,museum=m?s(m):s(z)-546
  const half=(v:TrackStop)=>v.span!/2
  const local:Profile=[
    [0,a.railZ!,half(a)+4],[bergen,b.railZ!,half(b)+4],
    [plaza,p?.railZ??27.702,p?half(p)+4:83.95],
    [museum,m?.railZ??38.5,m?half(m)+4:83.5],[s(z),z.railZ!,half(z)+4]
  ]
  // The express lines pass below Seventh Avenue's platforms. They are
  // next to the Brighton tracks by the time all four are under the island.
  const brighton=brightonRamp(b.railZ!)
  const lower:Profile=[local[0],local[1],[seventh,brighton[2][1]-levels,94],[plaza,local[2][1]-levels,0]]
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
export function flatbushBearing(q:Flatbush,d:number,bearing:number){
  const s=(d-q.d)*q.k
  if(s<q.a||s>q.z)return bearing
  // The offset is measured to the right of the cab in either direction.
  // Its derivative reverses on the northbound trip as s decreases.
  const slope=(flatbushX(q,s+1,q.express)-flatbushX(q,s-1,q.express))*.5
  return avenueAxis(q.k,s,bearing)+q.k*Math.atan(slope)
}
export function flatbushTracks(q:Flatbush,d:number,branch:number){
  const u=(branch-q.d)*q.k,s=(d-q.d)*q.k
  const l=flatbushX(q,s,false),e=flatbushX(q,s,true)
  const x=q.express?e:l
  if(u>=brightonExit&&u<easternJoin)return [0,-2*x]
  if(u<brightonJoin||u>=easternJoin)return [l-x,e-x,-e-x,-l-x]
  const h=brightonPitch(s)/2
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

// Ride the centre pair in either direction from the Brighton Line.
export function flatbushBrighton(points:TrackStop[],dir:Dir,bergenHeight:number){
  const start=points.find(st=>st.nyc?.id==='D24'),stop=points.find(st=>st.nyc?.id==='D25')
  if(!start||!stop)return
  const levels=brightonRamp(bergenHeight,start.railZ,stop.railZ)
  const origin=stop.d-dir*seventh
  return {
    origin,
    level(d:number){
      if((d-start.d)*dir>0&&(stop.d-d)*dir>0)return elevation(levels,(d-origin)*dir)
    },
    bearing(d:number,bearing:number){
      const s=(d-origin)*dir
      if(s<120||s>853)return bearing
      const slope=(brightonGap(start,s+1)-brightonGap(start,s-1))*.25
      return avenueAxis(dir,s,bearing)+dir*Math.atan(slope)
    }
  }
}
