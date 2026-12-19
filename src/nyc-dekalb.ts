// North of DeKalb, in metres from the centre of the two islands.
// A3/A4 feed Brighton, F3/F4 bypass the station and B1/B2 turn off to
// Montague. Use one transverse section for all routes. The switch lengths
// include the lead curves. The DOS LRS supplies the horizontal layout.
// See docs/nyc-stations/DeKalb-Avenue.md for the fitted heights.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

export const montague=136,splitLevel=572,bridgePair=698
export const fork={a:149,z:193},bypass={a:196,z:240},over={a:403,z:490}
export const wye={a:458,z:500},join={a:652,z:bridgePair}
export type Road='A3'|'A4'|'B1'|'B2'|'F3'|'F4'|'H1'|'H2'|'H3'
export type DeKalb={d:number;dir:Dir;half:number;edge:number;code:string;south:boolean}

export function dekalbPlan(points:TrackStop[],dir:Dir,code:string):DeKalb|undefined{
  const st=points.find(p=>p.nyc?.id==='R30')
  if(!st)return
  const rails=st.nyc!.decks!.rails
  return {d:st.d,dir,code,half:st.span!/2,edge:(rails[0]-rails[5])/2,
    south:code==='NYCN'||code==='NYCQ'}
}
const cache=new WeakMap<Course,DeKalb|undefined>()
export function dekalb(c:Course){
  if(!cache.has(c))cache.set(c,dekalbPlan(c.scenery,c.dir,c.line.code))
  return cache.get(c)
}
export function dekalbAt(c:Course,d:number){
  const p=dekalb(c)
  if(p){
    const s=(p.d-d)*p.dir
    if(s>p.half&&s<=760&&(p.code!=='NYCR'||c.nearestScenery(d).nyc?.id==='R30'))return p
  }
}

// Positive toward the west. H3 drops under A3, then curves back into
// H1. H2 splits off the Manhattan-bound pair and crosses beneath both
// Sixth Avenue roads as the bridge pairs move to opposite carriageways.
const half=trackPitch/2
export function dekalbX(p:DeKalb,s:number,road:Road):number{
  if(road==='B1'||road==='B2')return (road==='B1'?3:-3)*half
  const north=smoothstep(splitLevel,686,s)
  const south=smoothstep(splitLevel,670,s)
  switch(road){
    case 'F3':return half-10.92*north
    case 'F4':return -half-10.92*north
    case 'A4':return -mix(p.edge,half+4.22,smoothstep(p.half+12,213,s))
      -4.22*(smoothstep(366,wye.a,s)-smoothstep(splitLevel,join.a,s))-10.92*north
    case 'H1':return mix(p.edge,half+8.44,smoothstep(p.half+12,193,s))+(10.92-8.44)*south
    case 'H3':return half+4.22+(10.92-8.44)*south
    case 'H2':return -half-4.22+10.56*south+4.58*smoothstep(bridgePair,752,s)
    case 'A3':return s>=over.z?dekalbX(p,s,'F3'):mix(dekalbX(p,s,'H1'),dekalbX(p,s,'F3'),pointProgress(over,s))
  }
}

export function dekalbRoute(p:DeKalb,s:number,outbound:boolean){
  const x=(r:Road)=>dekalbX(p,s,r)
  if(p.code==='NYCR')return x(outbound?'B1':'B2')
  if(outbound){
    if(p.code==='NYCB')return x('A3')
    if(p.code==='NYCD')return x('F3')
    if(p.code==='NYCQ')return x('H1')
    if(s<join.a)return s<bypass.z?mix(x('F3'),x('H3'),pointProgress(bypass,s)):x('H3')
    return s<join.z?mix(x('H3'),x('H1'),pointProgress(join,s)):x('H1')
  }
  const source=p.code==='NYCB'||p.code==='NYCQ'?x('A4'):x('F4')
  const target=p.south?x('H2'):x('F4'),points=p.south?wye:join
  return s<points.z?mix(source,target,pointProgress(points,s)):target
}
export function dekalbReturn(p:DeKalb,d:number){
  const s=(p.d-d)*p.dir
  return dekalbRoute(p,s,false)-dekalbRoute(p,s,true)
}
export function dekalbHeading(p:DeKalb,d:number,bearing:number){
  const s=(p.d-d)*p.dir
  if(s< -190||s>760)return bearing
  const tube=p.code==='NYCR'
  const slope=(dekalbRoute(p,s+1,p.dir>0)-dekalbRoute(p,s-1,p.dir>0))*.5
  // Keep the same tangent at DeKalb. On the Montague branch follow
  // the bend toward Downtown Brooklyn with room for both running roads.
  const turn=tube?pointProgress({a:montague,z:268},s):0
  const angle=mix(68.81,2.9,turn)*Math.PI/180+(p.dir<0?Math.PI:0)-bearing
  const blend=s<0?smoothstep(128,190,-s):tube?smoothstep(268,303,s):smoothstep(690,760,s)
  return bearing+(1-blend)*Math.atan2(Math.sin(angle),Math.cos(angle))-Math.atan(slope)
}

// The approach already climbs toward the bridge. Share the additional
// rise between upper and lower roads to keep both grades under five percent.
function rise(s:number,r:Road){
  if(s<=bypass.z||s>=760)return 0
  const ramp=(a:number,z:number)=>{
    const t=Math.max(0,Math.min(1,(s-a)/(z-a))),r=.09
    return (t<r?.5*t*t/r:t>1-r?1-r-.5*(1-t)**2/r:t-.5*r)/(1-r)
  }
  if(r==='H3'&&s<splitLevel)return -4.22*ramp(bypass.z,over.a)+1.12*ramp(over.z,splitLevel)
  const common=1.4*smoothstep(bypass.z,over.a,s)
  if(r==='H1'||r==='H2'||r==='H3')return common-4.5*ramp(wye.z,splitLevel)+3.1*ramp(splitLevel,760)
  // As soon as H2 clears the upper pair, level out beneath the highway.
  return common+1.15*ramp(wye.z,splitLevel)+.93*ramp(splitLevel,636)-3.48*ramp(636,760)
}
// Course samples heights every two metres. Use the same interpolation
// for the other track beds, including on a ramp's easing curves.
export function dekalbRise(s:number,r:Road){
  const a=Math.floor(s/2)*2
  return s===a?rise(a,r):mix(rise(a,r),rise(a+2,r),(s-a)/2)
}
export function dekalbHeight(p:DeKalb,s:number,outbound:boolean){
  if(p.code==='NYCR')return 0
  if(!p.south)return dekalbRise(s,'F3')
  if(!outbound)return dekalbRise(s,'H2')
  return dekalbRise(s,p.code==='NYCQ'?'H1':'H3')
}
// Both measured bridge approaches use the same incline through the
// switches. Ease into their individual portal profiles beyond the split.
export function dekalbProfile(p:DeKalb,profile:Track['profile'],local?:Track['railLevel']){
  const station=elevation(profile,p.d),tube=p.code==='NYCR'
  const start=tube?montague:splitLevel,end=tube?210:760
  return (d:number)=>{
    const s=(p.d-d)*p.dir,previous=local?.(d)??0
    const u=s-p.half-4
    if(u<=0||s>=end)return previous
    const base=station+.0237*(u<70?u*u/140:u-35)
    return mix(base-elevation(profile,d),previous,smoothstep(start,end,s))+dekalbHeight(p,s,p.dir>0)
  }
}
export function dekalbRoads(p:DeKalb,s:number):Road[]{
  if(s<montague)return ['A3','B1','F3','F4','B2','A4']
  if(p.code==='NYCR')return ['B1','B2']
  if(s<fork.z)return ['H1','F3','F4','A4']
  if(s<wye.z)return ['H1','H3','F3','F4','A4']
  if(s<splitLevel)return ['H1','H3','F3','F4','H2','A4']
  if(s<bridgePair)return p.south?['H1','H3','H2']:['F3','F4','A4']
  return p.south?['H1','H2']:['F3','F4']
}
export function dekalbTracks(p:DeKalb,d:number,branch:number){
  const s=(p.d-d)*p.dir,row=dekalbRoads(p,(p.d-branch)*p.dir)
  const x=dekalbRoute(p,s,p.dir>0)
  if(p.dir<0)row.reverse()
  return row.map(r=>(dekalbX(p,s,r)-x)*p.dir)
}
export function dekalbGrade(p:DeKalb,d:number,i:number,branch:number){
  if(i<0||p.code==='NYCR')return 0
  const s=(p.d-d)*p.dir,row=dekalbRoads(p,(p.d-branch)*p.dir)
  const r=row.at(p.dir>0?i:-i-1)
  return r?dekalbRise(s,r)-dekalbHeight(p,s,p.dir>0):0
}
