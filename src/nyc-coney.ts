// Stillwell has four islands, with the two outside pairs entering over
// the creek and the inside pairs turning over Surf Avenue. Survey space is
// east and south, in metres. See docs/nyc-stations/Coney-Island.md.
import {bayLimit} from './nyc-west-end.ts'
import {clamp,mix,smoothstep} from './lines.ts'
import {elevation,type Course,type Frame,type Platform,type Track} from './course.ts'
import {atlasGround,outdoorLevelRise,streetElevation} from './nyc-atlas.ts'

export type ConeyLine='D'|'F'|'N'|'Q'
export type Coney={st:Platform;line:ConeyLine;east:boolean;k:number;end:number;aquarium?:Platform;ocean?:Platform}
export const fromCreek=(r:ConeyLine)=>r==='N'||r==='D'
const origin={x:739.5,z:17520.8},half=11.244/2
const start=-.14104,span=1850
const sides:Record<ConeyLine,number>={D:-22.656,F:-7.552,Q:7.552,N:22.656}
export const partner=(r:ConeyLine):ConeyLine=>r==='D'?'N':r==='N'?'D':r==='F'?'Q':'F'
const max:Record<ConeyLine,number>={D:1211,N:1598,F:423,Q:423}
const cache=new WeakMap<Course,Coney|undefined>()
export function coneySite(c:Course){
  if(!cache.has(c)){
    const st=c.scenery.find(s=>s.nyc?.id==='D43')
    if(st){
      const line=c.line.code.slice(3,4) as ConeyLine
      const k=fromCreek(line)?-c.dir:c.dir
      const aquarium=c.scenery.find(q=>q.nyc?.id==='D42')
      const ocean=line==='Q'?c.scenery.find(q=>q.nyc?.id==='D41'):undefined
      cache.set(c,{st,line,k,east:k>0,aquarium,ocean,end:aquarium?Math.abs(aquarium.d-st.d)-aquarium.half:line==='D'?bayLimit:max[line]})
    }else cache.set(c,undefined)
  }
  return cache.get(c)
}
export function coneyRunning(c:Course,d:number){
  const p=coneySite(c)
  if(p&&(p.st.d-d)*c.dir<=p.end)return p
}

// The same measured corridor supplies each approach. Table rows are
// chainage and heading, clockwise from north (from south for F and Q).
// The steel junction spreads out slightly over each of the creek spans.
const shared=[[0,start],[121,start],[128,-.051],[140,.064],[156,.125],[169,.094],
  [188,-.018],[213,-.046],[279,-.046],[309,-.068],[329,-.037],[345,.035],
  [364,.176],[390,.308],[410,.329],[463,.329]]
const west=shared.concat([[489,.295],[519,.187],[550,.125],[577,.096],[636,.096],
  [672,.026],[701,.017],[731,-.104],[763,-.142],[795,-.224],[821,-.346],
  [852,-.43],[892,-.46],[913,-.48],[941,-.58],[970,-.602],[1006,-.642],
  [1031,-.748],[1061,-.899],[1090,-.953],[1120,-.797],[1150,-.565],
  [1180,-.222],[1207,-.141],[1320,-.142],[span,-.142]])
const beach=shared.concat([[541,.332],[581,.317],[642,.317],[680,.274],[763,.274],
  [807,.235],[1133,.235],[1173,.184],[1225,.184],[1261,.259],[1337,.259],[1368,.211],
  [1402,.211],[1447,.155],[1474,.086],[1507,-.004],[1530,-.055],[1573,-.143],
  [span,-.143]])
// Leave the full R46 truck chord on the Stillwell tangent until the
// trailing corner clears the outermost end post, including simulated cant.
const surf=[[0,-start],[124,-start],[132,.340],[189,1.351],[202,1.409],[336,1.405],
  [363,1.427],[406,1.672],[456,1.939],[482,1.961],[span,1.961]]

function bearing(line:ConeyLine,t:number){
  const points=line==='D'?west:line==='N'?beach:surf
  for(let i=1;i<points.length;i++){
    const [b,y]=points[i]
    if(b<t)continue
    const [a,x]=points[i-1]
    return mix(x,y,clamp((t-a)/(b-a),0,1))
  }
  return points.at(-1)![1]
}

// Rail spacing changes as the island ends. At Bay 50 the West End
// express joins the middle. The Sea Beach line resumes four tracks
// after the leads from the inspection shops and south of 86 Street.
export function coneySpacing(line:ConeyLine,t:number){
  const w=mix(half*2,3.86,smoothstep(123,223,t))
  if(line==='D')return w+3.86*smoothstep(896,1059,t)
  if(line==='N')return w+7.72*smoothstep(1434,1567,t)
  return w
}
function axis(line:ConeyLine,t:number){
  if(fromCreek(line))return Math.sign(sides[line])*(mix(22.656,3.86,smoothstep(122,239,t))+
    2.294*smoothstep(338,413,t))
  return sides[line]*(1-smoothstep(282,373,t))
}
type Road={x:Float64Array;z:Float64Array;arc:Float64Array}
const roads=new Map<string,Road>()
function road(line:ConeyLine,east:boolean){
  const key=line+Number(east)
  let row=roads.get(key)
  if(row)return row
  const x=new Float64Array(span+1),z=new Float64Array(span+1),arc=new Float64Array(span+1)
  const k=fromCreek(line)?-1:1
  let X=origin.x,Z=origin.z
  for(let t=0;t<=span;t++){
    const h=bearing(line,t)
    if(t){
      const m=bearing(line,t-.5)
      X+=Math.sin(m);Z+=k*Math.cos(m)
    }
    const v=axis(line,t)+(east?.5:-.5)*coneySpacing(line,t)
    x[t]=X+v*Math.cos(h);z[t]=Z-v*k*Math.sin(h)
    if(t)arc[t]=arc[t-1]+Math.hypot(x[t]-x[t-1],z[t]-z[t-1])
  }
  row={x,z,arc}
  roads.set(key,row)
  return row
}
function at(a:Float64Array,t:number){
  const i=clamp(Math.floor(t),0,span-1)
  return mix(a[i],a[i+1],t-i)
}
// Each driver follows true arc length, even where the six approach
// roads curve at different radii. t identifies the physical cross section.
export function coneyT(line:ConeyLine,east:boolean,u:number){
  if(u<=110)return u
  const {arc}=road(line,east)
  let a=0,b=span
  while(b-a>1){
    const j=(a+b)>>1
    if(arc[j]>u)b=j
    else a=j
  }
  return a+(u-arc[a])/(arc[b]-arc[a])
}
export const coneyDistance=(line:ConeyLine,east:boolean,t:number)=>at(road(line,east).arc,t)
export function coneyPoint(line:ConeyLine,east:boolean,t:number){
  const r=road(line,east)
  return {x:at(r.x,t),z:at(r.z,t)}
}
export function coneyBearing(line:ConeyLine,dir:number,u:number,original:number){
  if(u>max[line]+44)return original
  const east=fromCreek(line)?dir<0:dir>0,r=road(line,east),t=coneyT(line,east,u)
  const dx=at(r.x,t+2)-at(r.x,t-2),dz=at(r.z,t+2)-at(r.z,t-2)
  const turn=Math.atan2(-dir*dz,-dir*dx)-original
  return original+(1-smoothstep(max[line]-39,max[line]+44,u))*Math.atan2(Math.sin(turn),Math.cos(turn))
}

const aquariumLower=streetElevation('D42')-atlasGround('D42')
const aquariumUpper=aquariumLower+outdoorLevelRise('D42')
const grades:Record<ConeyLine,Track['profile']>={
  D:[[0,9.1,103],[279,8.551,0],[433,6.459,17],[629,3.589,0],[791,3.672,0],
    [1004,9.423,0],[1185,11.5,0],[1352,11.5,107]],
  N:[[0,9.1,103],[279,8.551,0],[433,6.459,17],[629,3.589,0],[882,3.007,0],
    [1282,3.417,0],[1547,1.8,0],[1742,1.8,100.05]],
  F:[[0,9.1,103],[290,aquariumLower,0],[564,aquariumLower,97.55]],
  Q:[[0,9.1,103],[282,aquariumUpper,0],[562,aquariumUpper,97.55]]
}
export function coneyProfile(profile:Track['profile'],line:ConeyLine,mark:number,dir:number){
  for(const [s,h,r] of grades[line].slice(1,-1))profile.push([mark-dir*s,h,r])
  profile.sort(([a],[b])=>a-b)
}
export const coneyHeight=(line:ConeyLine,t:number)=>elevation(grades[line],t)
export function coneyAnchor(c:Course,p:Coney){
  const start=c.frame(p.st.d),q=coneyPoint(p.line,p.east,0)
  return {x:start.x-q.x,z:start.z-q.z}
}

export function coneyOffsets(c:Course,p:Coney,d:number,branch:number){
  if((p.st.d-branch)*c.dir<=p.st.half+3)return p.st.nyc!.decks!.rails
  const t=coneyT(p.line,p.east,(p.st.d-d)*c.dir)
  const w=coneySpacing(p.line,t)
  if(p.line==='N'&&t>1566)return [0,-w/3,-2*w/3,-w]
  return [0,-w]
}
export function coneyReturn(c:Course,p:Coney,d:number){
  return -coneySpacing(p.line,coneyT(p.line,p.east,(p.st.d-d)*c.dir))
}

// OSM switches 591987512 and 1413215749 are past the curve to
// Brighton Beach Av. Leave both Brighton roads together until that fan.
export const oceanSwitch=389,oceanLead=69
export function oceanRoads(c:Course,d:number,branch=d){
  if(c.line.code!=='NYCQ')return
  const p=coneySite(c)
  if(!p?.aquarium||!p.ocean)return
  const {aquarium:st,ocean}=p,u=(st.d-branch)*c.dir
  const end=(st.d-ocean.d)*c.dir-ocean.half
  if(u<st.half||u>=end)return
  if(u<oceanSwitch)return [0,-3.86]
  const rails=ocean.nyc!.decks!.rails
  const t=smoothstep(oceanSwitch,end,(st.d-d)*c.dir)
  const a=rails[1]*t,b=(rails[3]-rails[2])*t
  return [0,a,a-3.86,a-3.86+b]
}
export function oceanOffsets(c:Course,d:number,branch=d){
  const roads=oceanRoads(c,d,branch)
  if(roads?.length!==4)return roads
  const st=coneySite(c)!.aquarium!
  // A switch blade is not an independent running track. The long ties
  // and diverging rails occupy the same berth until the clearance point.
  return (st.d-branch)*c.dir<oceanSwitch+oceanLead?[0,roads[3]]:roads
}

// Reverse stock runs on the other member of the pair, including the
// offset and tangent of its own curve as the station roads come together.
export function coneyCounter(c:Course,p:Coney,d:number):Frame{
  const off=(s:number)=>oceanOffsets(c,s,d)?.at(-1)??coneyReturn(c,p,s)
  const frame=c.place(d,off(d))
  const yaw=frame.yaw-Math.atan2(off(d+.5)-off(d-.5),1)
  return {...frame,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
}

// A surveyed rail follows the selected train in world coordinates. The
// stored yard model and inactive branches instead use the survey datum.
export function coneySurvey(line:ConeyLine,east:boolean,t:number,k=1):Frame{
  const {x,z}=coneyPoint(line,east,t)
  const a=coneyPoint(line,east,t-.5),b=coneyPoint(line,east,t+.5)
  const yaw=Math.atan2(-k*(b.x-a.x),-k*(b.z-a.z))
  const pitch=Math.atan2(k*(coneyHeight(line,t+.5)-coneyHeight(line,t-.5)),1)
  return {x,y:coneyHeight(line,t),z,dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch}
}

export function coneyRail(c:Course,p:Coney,d:number,line:ConeyLine,east:boolean):Frame{
  if(line===p.line)return p.east===east?c.frame(d):coneyCounter(c,p,d)
  if(p.aquarium&&(p.aquarium.d-d)*c.dir>p.aquarium.half)
    return aquariumBranch(c,p,d,line,east)
  const t=coneyT(p.line,p.east,(p.st.d-d)*c.dir)
  const origin=coneyAnchor(c,p),q=coneySurvey(line,east,t,-c.dir)
  q.x+=origin.x;q.z+=origin.z
  if(t<454){
    // The camera track is slightly eased by Course. Move the adjacent
    // road with it through the throat so smoothing cannot consume the
    // gap between the two inner roads as the Q starts to climb.
    const ref=coneyPoint(p.line,p.east,t),selected=c.frame(d)
    const weight=1-smoothstep(365,454,t)
    q.x+=(selected.x-ref.x-origin.x)*weight
    q.z+=(selected.z-ref.z-origin.z)*weight
  }
  // The two West 8 tiers must meet exactly on one centreline after
  // course smoothing. Blend their tangents before reaching the deck.
  if(!fromCreek(line)&&t>334){
    const rail=p.east===east?c.frame(d):coneyCounter(c,p,d)
    const f=smoothstep(334,381,t),delta=rail.yaw-q.yaw
    q.x=mix(q.x,rail.x,f);q.z=mix(q.z,rail.z,f)
    q.y=mix(q.y,rail.y+(line==='Q'?1:-1)*outdoorLevelRise('D42'),f)
    q.yaw+=f*Math.atan2(Math.sin(delta),Math.cos(delta))
    q.dx=-Math.sin(q.yaw);q.dz=-Math.cos(q.yaw)
    q.pitch=mix(q.pitch,rail.pitch,f)
  }
  return q
}

// Beyond West 8th the lower pair curls toward West 6th Street. Above
// it the Brighton pair turns gradually back toward Ocean Parkway.
// Integrate each new bearing from the lip of the common viaduct.
const beachRoads=new WeakMap<Course,Frame[]>()
function aquariumBranch(c:Course,p:Coney,d:number,line:ConeyLine,east:boolean){
  const st=p.aquarium!,k=-c.dir,u=k*(d-st.d)-st.half
  let row=beachRoads.get(c)
  if(!row){
    const brighton=line==='Q',a=st.d+k*st.half,initial=c.place(a,-1.93)
    const angles=brighton?[[0,0],[33,.004],[60,.046],[96,.219],[130,.382],[165,.475],[207,.511],[405,.497]]:
      [[0,0],[21,-.012],[46,-.137],[72,-.383],[105,-.821],[139,-1.126],[171,-1.251],[217,-1.256],[408,-1.224]]
    const y=brighton?aquariumUpper:aquariumLower
    const target=brighton?'D41':'F39'
    const level=streetElevation(target)-atlasGround(target)
    const grade:Track['profile']=[[0,y,st.half+4],[brighton?644:612,level,102]]
    const height=(s:number)=>elevation(grade,s+st.half)
    row=[]
    let x=initial.x,z=initial.z,j=1,previous=initial.yaw
    for(let i=0;i<=405;i++){
      if(angles[j][0]<i)j++
      const [a,lo]=angles[j-1],[b,hi]=angles[j]
      const yaw=initial.yaw-mix(lo,hi,(i-a)/(b-a))
      if(i){x-=k*Math.sin((yaw+previous)/2);z-=k*Math.cos((yaw+previous)/2)}
      row.push({x,z,y:height(i),dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,
        pitch:Math.atan(k*(height(i+.5)-height(i-.5)))})
      previous=yaw
    }
    beachRoads.set(c,row)
  }
  const i=clamp(Math.floor(u),0,row.length-2),f=u-i,a=row[i],b=row[i+1]
  const yaw=mix(a.yaw,b.yaw,f),dx=-Math.sin(yaw),dz=-Math.cos(yaw),offset=p.east===east?1.93:-1.93
  return {x:mix(a.x,b.x,f)-dz*offset,z:mix(a.z,b.z,f)+dx*offset,y:mix(a.y,b.y,f),dx,dz,yaw,
    pitch:mix(a.pitch,b.pitch,f)}
}

// The other pair and the fan of leads are well outside the selected
// route's GTFS corridor. Keep nearby masses rigid in survey space and
// reserve only the oriented rectangles intercepting the actual roads.
type Clearance={x:number;z:number;r:number}
const cells=new Map<number,Clearance[]>()
const cell=(v:number)=>Math.floor(v/24)
function reserve(x:number,z:number,r:number){
  const key=cell(x)*10000+cell(z)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key)!.push({x,z,r})
}
function surveyGrid(){
  if(cells.size)return
  for(const line of ['D','F','N','Q'] as const){
    const end=fromCreek(line)?line==='N'?1580:1317:504
    for(let t=0;t<end;t+=2.5){
      const l=coneyPoint(line,false,t),r=coneyPoint(line,true,t)
      const margin=fromCreek(line)?3.781:4.8
      reserve(l.x,l.z,margin);reserve(r.x,r.z,margin)
      if(t<219||t>885&&line==='D'||t>1434&&line==='N')reserve((l.x+r.x)/2,(l.z+r.z)/2,4.674)
      if(!fromCreek(line)&&t<99){
        const p=coneyPoint(line==='F'?'D':'N',line!=='F',-t)
        reserve(p.x,p.z,5.938)
      }
      if(line==='Q'&&t>=99&&t<218){
        const f=coneySurvey(line,true,t)
        const w=t<147?3.86+11.244*(1-smoothstep(109,147,t)):3.86*(1-smoothstep(147,218,t))
        reserve(f.x+f.dz*w,f.z-f.dx*w,4.315)
      }
    }
  }
}
export function coneyClear(x:number,z:number,w:number,l:number,yaw:number,pad=0){
  if(x<346||x>1414||z<15814||z>18014)return true
  surveyGrid()
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const a=w*.5+pad,b=l*.5+pad,max=a+b+6
  for(let i=cell(x-max);i<=cell(x+max);i++){
    for(let j=cell(z-max);j<=cell(z+max);j++){
      const group=cells.get(i*10000+j)
      if(!group)continue
      for(const p of group){
        const dx=x-p.x,dz=z-p.z
        if(Math.abs(dx*cs-dz*sn)<a+p.r&&Math.abs(dx*sn+dz*cs)<b+p.r)return false
      }
    }
  }
  return true
}
export const coneyWeight=(x:number,z:number)=>
  smoothstep(-112,0,Math.min(x-334,1540-x,z-16100,18209-z))

export function coneyDistrict(c:Course){
  const p=coneySite(c)
  if(p)return coneyAnchor(c,p)
}
