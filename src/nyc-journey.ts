// The map and the simulated track share stationing. The map retains the
// published georeferenced shape. A train needs a continuous tangent, a
// separate track in the opposite direction and level boarding areas.
import paths from './data/nyc-paths.json' with {type:'json'}
import {clamp,pointAt,smoothstep,type Dir,type Journey,type Line,type Point} from './lines.ts'
import type {Track,Tracks,TrackStop} from './course.ts'
import {getTrainSpec} from './train/fleet.ts'
import {atlasGround,atlasRoutes,atlasStops,outdoorRailSource,routeLabel,streetElevation} from './nyc-atlas.ts'
import {junctionGrid,isJunction} from './nyc-broadway-junction.ts'
import {forkBearing} from './nyc-canarsie-fork.ts'
import {cityDecks,citySites} from './nyc-decks.ts'
import {routeColor} from './nyc-brand.ts'
import {alignment,type Service as Corridor} from './nyc-alignment.ts'
import {broadwayExpress,broadwayLocal,lexingtonExpress,lexingtonLocal,services,type Service} from './nyc-services.ts'
import {bridges,cityProfile,levelRise} from './nyc-grades.ts'
import {culverPortal} from './nyc-land.ts'
import {riverRails} from './nyc-east-river.ts'
import {flushingPortal,flushingProfile} from './nyc-flushing.ts'
import {coneyBearing,coneyProfile,type ConeyLine} from './nyc-coney.ts'
import {plazaBearing,plazaProfile,type Division} from './nyc-plaza.ts'
import {expressDrop,hump,ramp} from './nyc-trackwork.ts'
import type {Site} from './union.ts'

type Pattern={marks:[id:string,d:number][];path:Point[];origin:number|null}
const patterns=paths as Record<Service,Pattern>
type Catalogue=Record<string,Site>
export function cityJourney(sites:Catalogue,route:Service,dir:Dir,central:boolean):Journey{
  const {path,origin,marks}=patterns[route]
  const [name,stock,count,focus]=services[route]
  const train=getTrainSpec(stock)
  const color=routeColor(routeLabel(route))
  train.count=count
  train.band=parseInt(color.slice(1),16)
  const at=new Map(marks)
  const stops=atlasRoutes[route].map(id=>{
    const d=at.get(id)!,{x,y}=pointAt(path,d)
    const name=(sites[id]??citySites[id]).name
    return {name,en:name,code:id,id,d,x,y}
  })
  const home=Math.max(0,stops.findIndex(s=>s.code===focus))
  const line:Line={
    code:'NYC'+route,name,en:name,nyc:{origin},color,ink:/^[NQRW]$/.test(route)?'#111':'#fff',
    operator:route==='SIR'?'MTA Staten Island Railway':'MTA New York City Transit',train,model:train.series,
    home,stops,path:path.map(p=>[...p]),length:stops.at(-1)!.d,
    max:route==='SIR'?72:route==='S'||route==='SF'?48:64,accel:3.8,brake:4.1
  }
  return {line,start:central?home:dir>0?0:stops.length-1,dir}
}

type Fit=ReturnType<typeof alignment>
function corridor(r:Service):Corridor|undefined{
  if(lexingtonExpress(r))return '4'
  if(lexingtonLocal(r))return '6'
  if(broadwayExpress(r))return 'N'
  if(broadwayLocal(r))return 'R'
  if(r==='L')return 'L'
}
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
function trackShape(line:Line,dir:Dir,points:TrackStop[],fit?:Fit){
  const length=line.length,start=dir===1?0:length
  const headings=new Float64Array(length/2+201)
  const tangent=(d:number,span:number)=>{
    const a=pointAt(line.path,start+dir*(d-span)),b=pointAt(line.path,start+dir*(d+span))
    return Math.atan2(b.y-a.y,b.x-a.x)
  }
  // A centred chord removes small GPS / drawing wiggles. Blend each station
  // into its platform tangent before the sharper turns at the street corners.
  for(let i=0;i<headings.length;i++){
    const theta=tangent(clamp(i*2-199,0,length),41)
    headings[i]=i?headings[i-1]+wrap(theta-headings[i-1]):theta
  }
  // Leave room for the end overhang of a 75 ft car and both rounds of
  // smoothing (the tangent filter below and the course position filter).
  const apron=27
  for(const st of points){
    const half=st.span!/2+apron
    const id=st.nyc?.id
    const theta=isJunction(id)?junctionGrid[id].bearing+(dir===-1?Math.PI:0):tangent(st.d,st.span!*.39)
    const lo=Math.max(0,Math.floor((st.d-half+104)/2))
    const hi=Math.min(headings.length,Math.ceil((st.d+half+296)/2))
    for(let i=lo;i<hi;i++){
      const delta=Math.abs(i*2-199-st.d)
      headings[i]+=wrap(theta-headings[i])*(1-smoothstep(half,half+87,delta))
    }
  }
  // Keep bends in short interstation gaps clear of the platform lips. A
  // cartographic corner has no physical radius. Bound the rate of yaw on
  // both sides of the bend while preserving the tangent at each stop.
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j]
    const lo=Math.floor((a.d+a.span!/2+200+apron)/2)
    const hi=Math.ceil((b.d-b.span!/2+200-apron)/2)
    if(hi<=lo)continue
    const change=wrap(headings[hi]-headings[lo])
    const limit=Math.max(2/86,Math.abs(change)/(hi-lo))
    const end=headings[lo]+change
    for(let i=lo+1;i<hi;i++){
      const delta=(hi-i)*limit,prev=headings[i-1]
      const angle=prev+wrap(headings[i]-prev)
      headings[i]=clamp(angle,Math.max(prev-limit,end-delta),Math.min(prev+limit,end+delta))
    }
  }
  const path:Point[]=[]
  const coney=points.find(p=>p.nyc?.id==='D43')
  const canarsie=points.find(p=>p.nyc?.id==='L22')
  const plaza=points.find(p=>p.nyc?.id==='718'||p.nyc?.id==='R09')
  let x=0,z=0
  const origin=line.nyc!.origin
  const first=fit?.sites[0].metres??0
  for(let i=0;i<headings.length;i++){
    const d=i*2-200
    path.push([x,z,d])
    let bearing=0
    for(let h=-10;h<=10;h++)bearing+=wrap(headings[clamp(i+h,0,headings.length-1)]-headings[i])/21
    bearing+=headings[i]
    if(fit&&origin!==null){
      const u=start+dir*d+origin,q=dir*(u-first)
      const j=(q+200)/2
      const min=line.code==='NYCQ'?-1810:-Infinity
      if(j>=0&&j+1<fit.trackPath.length&&u>=min-200){
        const a=fit.trackPath[j],b=fit.trackPath[j+1]
        const measured=Math.atan2(b[1]-a[1],b[0]-a[0])
        const weight=1-smoothstep(106,198,Math.max(-q,q-fit.total,min-u))
        bearing+=weight*wrap(measured-bearing)
      }
    }
    if(coney)bearing=coneyBearing(line.code[3] as ConeyLine,dir,(coney.d-d-1)*dir,bearing)
    if(canarsie)bearing=forkBearing(dir,(d+1-canarsie.d)*dir,bearing)
    if(plaza)bearing=plazaBearing(plaza.nyc!.id as Division,dir,(plaza.d-d-1)*dir,bearing)
    if(line.code==='NYCS'){
      // The GTFS shape still begins on the old western curve. Following
      // that tangent east would bend the 2021 Bryant Park corridor. Only
      // the first 26 m of the island follow the approach to Broadway.
      const east=start+dir*(d+1)
      const curve=clamp((-22.1-east)/159,0,.86)
      bearing=.508+curve+(dir<0?Math.PI:0)
    }
    x+=2*Math.cos(bearing);z+=2*Math.sin(bearing)
  }
  const [east,south]=path[100]
  for(const p of path){p[0]-=east;p[1]-=south}
  return path
}

// Crossing notes are positions relative to the preceding platform in the
// published direction. Surface portals and grade lengths are approximations.
function profileFor(sites:Catalogue,points:TrackStop[],dir:Dir,route:Service){
  const zones:Track['zones']=[]
  const profile=cityProfile(sites,patterns,corridor,route,dir)
  const south=dir>0?points:[...points].reverse()
  const assign=(d:number,indoor:boolean,limit=62)=>zones.push([d,indoor?1:0,limit])
  for(const [j,st] of south.entries()){
    const {id,level}=st.nyc!,d=st.d,ss=atlasStops[id],indoor=ss.structure==='Subway'
    const shift=st.nyc!.decks?.stagger??sites[id]?.stagger??0
    const ground=atlasGround(id)-levelRise(id,level)
    const base=profile.find(p=>Math.abs(p[0]-d-shift/2)<.001)![1]
    if(id==='D43')coneyProfile(profile,route[0] as ConeyLine,d,dir)
    if(id==='702')flushingProfile(profile,d,dir)
    if(id==='R09'||id==='718')plazaProfile(profile,id,d,dir)
    st.railZ=base;st.ground=isJunction(id)?streetElevation(id):base+ground
    st.elevationSource=outdoorRailSource(id)==='published'?'published':'model'
    if(!j)assign(d-500*dir,indoor)
    // Wilson Avenue has daylight on the Canarsie-bound viaduct only.
    // Portals follow OSM ways 46343175 and 814434766 on that alignment.
    if(id==='L20'&&level==='upper'){
      assign(d-424,false,49)
      assign(d+470,true)
    }
    const next=south[j+1]
    if(!next)continue
    const after=next.nyc!.id,link=id+'/'+after
    const run=Math.abs(next.d-d),at=(s:number)=>d+dir*s
    const beyond=atlasStops[after].structure==='Subway'
    const bridge=bridges[link]
    if(bridge){
      const [entry,exit]=bridge
      if(indoor)assign(at(entry),false,55)
      if(beyond)assign(at(Math.min(exit,run-165)),true)
    }else if(link==='F21/F22'){
      assign(at(run-culverPortal),false)
    }else if(link==='701/702'){
      assign(at(run-flushingPortal),false)
    }else if(indoor!==beyond){
      const ratio=id==='R09'?610/run:id==='G21'?.16:id==='719'?.52:.5
      assign(at(clamp(run*ratio,135,run-135)),beyond)
    }
  }
  // Mirror the change of environment as well as its position on reverse runs.
  if(dir<0){
    for(let i=0;i<zones.length-1;i++)zones[i][0]=zones[i+1][0]
    zones.at(-1)![0]=-500
  }
  for(const {d,nyc} of points){
    if(!['635','L03','R20'].includes(nyc!.id))continue
    assign(d-280,true,nyc!.id==='635'?32:47)
    assign(d+240,true)
  }
  zones.sort(([a],[b])=>a-b)
  return {zones,profile}
}

export function cityTracks(sites:Catalogue,line:Line):Tracks{
  const route=line.code.slice(3) as Service,reference=corridor(route)
  const {marks,origin}=patterns[route]
  const build=(dir:Dir):Track=>{
    const fit=reference?alignment(reference,dir,true,id=>sites[id].stagger??0):undefined
    const stops:Track['stops']=[],passing:NonNullable<Track['passing']>=[],points:TrackStop[]=[]
    const start=dir>0?0:line.length
    for(const [id,position] of dir>0?marks:[...marks].reverse()){
      const site=sites[id]??citySites[id],i=line.stops.findIndex(s=>s.code===id)
      const skip=i<0||id==='H01'&&dir>0
      const decks=site.generated?cityDecks(id,route,dir,skip):undefined
      const island=decks?decks.decks[0].island:site.section.includes('I')
      const local=lexingtonLocal(route)||broadwayLocal(route)||route==='L'||route==='N'&&['R11','R14','R16'].includes(id)
      const side:Dir=decks?.side??(island&&local?-1:1)
      const d=dir*(position-start)+(decks?-decks.stagger/2:dir<0?-(site.stagger??0):0)
      const width=decks?decks.decks[0].right-decks.decks[0].left:dir<0?site.upWidth??site.width:site.width
      const edge=dir<0?site.upEdge??site.edge:site.edge
      const level=id==='629'?(lexingtonExpress(route)?'lower':'upper'):
        decks&&atlasStops[id].decks.length>1?decks.index?'lower':'upper':undefined
      const st:TrackStop={d,i,side,src:i,span:site.span,width,layout:island?'island':'side',
        nyc:{id,decks,level,edge,uptown:dir<0,passing:skip}}
      points.push(st)
      if(skip){
        const {x,y}=pointAt(line.path,position)
        passing.push(Object.assign(st,{stop:{id,code:id,name:site.name,en:site.name,d:position,x,y}}))
      }else stops.push(st)
    }
    const {zones,profile}=profileFor(sites,points,dir,route)
    const adjust=lexingtonExpress(route)?(u:number)=>hump(u)+expressDrop(u)*smoothstep(-2110,-1550,u):
      broadwayExpress(route)?(u:number)=>ramp(u)*(1-smoothstep(3940,4480,u)):undefined
    let railLevel=adjust?(d:number)=>-adjust(start+dir*d+origin!):undefined
    for(let j=1;j<marks.length;j++){
      const [id,at]=marks[j-1],bridge=bridges[id+'/'+marks[j][0]]
      if(!bridge)continue
      const mid=(at+bridge[2]-start)*dir
      railLevel=riverRails(profile,mid,route==='M'?-dir:dir,id==='D22'||id==='Q01',railLevel)
    }
    return {path:trackShape(line,dir,points,fit),stops,passing,profile,zones,railLevel}
  }
  return {[line.code]:[build(1),build(-1)]}
}
