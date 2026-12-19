// The map and the simulated track share stationing. The map retains the
// published georeferenced shape. A train needs a continuous tangent, a
// separate track in the opposite direction and level boarding areas.
import paths from './data/nyc-paths.json' with {type:'json'}
import {dekalbPlan,dekalbHeading,dekalbProfile} from './nyc-dekalb.ts'
import {parkPlan,parkHeading,parkProfile} from './nyc-central-park.ts'
import {columbusPlan,columbusBearing,columbusProfile} from './nyc-columbus-fork.ts'
import {queensPlazaPlan,queensPlazaBearing,queensPlazaProfile,commonBox} from './nyc-queens-plaza.ts'
import {clamp,pointAt,smoothstep,type Dir,type Journey,type Line,type Point} from './lines.ts'
import {elevation,type Track,type Tracks,type TrackStop} from './course.ts'
import {regoBends} from './nyc-rego.ts'
import {forestSwitch} from './nyc-queens-points.ts'
import {briarwoodPlan,briarwoodHeading,briarwoodY,hillsideSplit} from './nyc-briarwood.ts'
import {boulevardPlan,boulevardHeading} from './nyc-queens-blvd.ts'
import {flatbushPlan,flatbushBrighton,flatbushY,flatbushBearing,brightonJoin,brightonExit,type Flatbush} from './nyc-flatbush.ts'
import {rogersPlan,rogersHeading,routeY,type Rogers} from './nyc-rogers.ts'
import {getTrainSpec} from './train/fleet.ts'
import {atlasGround,atlasRoutes,atlasStops,outdoorRailSource,routeLabel,streetElevation} from './nyc-atlas.ts'
import {junctionGrid,isJunction} from './nyc-broadway-junction.ts'
import {jamaicaHeading} from './nyc-jamaica-line.ts'
import {fultonHeading} from './nyc-fulton-leads.ts'
import {forkBearing} from './nyc-canarsie-fork.ts'
import {prospectBearing,prospectMouth,shuttleMouth} from './nyc-brighton.ts'
import {culverBends,expressUnderPark} from './nyc-culver-bend.ts'
import {rockawayPlan,rockawayHeading,rockawayY} from './nyc-rockaway-junction.ts'
import {churchPlan,churchHeading,churchPortal,extendChurch} from './nyc-church-yard.ts'
import {churchEast,churchWest} from './nyc-brooklyn-points.ts'
import {cityDecks,citySites} from './nyc-decks.ts'
import {routeColor} from './nyc-brand.ts'
import {alignment,type Service as Corridor} from './nyc-alignment.ts'
import {broadwayExpress,broadwayLocal,lexingtonExpress,lexingtonLocal,services,type Service} from './nyc-services.ts'
import {bridges,cityProfile,levelRise} from './nyc-grades.ts'
import {westchesterMark,westchesterBearing,roadY} from './nyc-westchester-yard.ts'
import {parkchester,pelhamHeading,thirdHeel,thirdToe} from './nyc-pelham-rail.ts'
import {bedfordHeading,c6} from './nyc-bedford-park.ts'
import {grandGap} from './nyc-jerome-yard.ts'
import {jackson} from './nyc-white-plains.ts'
import {wtHeight,wtBearing} from './nyc-wakefield.ts'
import {flyRise,dyreBearing,northTunnel,southTunnel} from './nyc-dyre.ts'
import {culverPortal,dyckmanMouth} from './nyc-land.ts'
import {riverRails} from './nyc-east-river.ts'
import {flushingPortal,flushingProfile} from './nyc-flushing.ts'
import {huntersMouth} from './nyc-hunters-point.ts'
import {flushingHeading,coronaProfile} from './nyc-corona-yard.ts'
import {campusMouth,cityCollegeMouth,collegeBearing} from './nyc-broadway-yard.ts'
import {coneyBearing,coneyProfile,type ConeyLine} from './nyc-coney.ts'
import {eastEnd as lexEast,westEnd as lexWest,lex63Bearing,lex63Profile} from './nyc-lex63.ts'
import {extendWhitehall,whitehallBearing} from './nyc-whitehall.ts'
import {lenoxEnd,lenoxHeading} from './nyc-lenox.ts'
import {eastHarlem,lex125Plan,lex125Heading,lex125Profile,lexMouth} from './nyc-lex125.ts'
import {plazaBearing,plazaProfile,type Division} from './nyc-plaza.ts'
import {bergenLevel,localLift,westCrest} from './nyc-disused.ts'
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
function trackShape(line:Line,dir:Dir,points:TrackStop[],fit?:Fit,rogers?:Rogers,flatbush?:Flatbush,
                    brighton?:ReturnType<typeof flatbushBrighton>,turnoutHeading?:(d:number)=>number){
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
    // The B shape ends halfway along the islands. Use the D's full chord.
    const theta=id==='D03'?2.0714+(dir<0?Math.PI:0):
      isJunction(id)?junctionGrid[id].bearing+(dir===-1?Math.PI:0):tangent(st.d,st.span!*.39)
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
  const boulevard=boulevardPlan(line.code,dir,points)
  const dekalb=dekalbPlan(points,dir,line.code)
  const lex125=lex125Plan(points,dir,line.code)
  const circle=columbusPlan(points,dir,line.code)
  const central=parkPlan(points,dir,line.code)
  const queens=queensPlazaPlan(points,dir,line.code)
  const briar=briarwoodPlan(line.code,dir,points)
  const cortlandt=points.find(p=>p.nyc?.id==='138')
  const park=points.find(p=>p.nyc?.id==='D26')
  const rego=regoBends(points,dir)
  const culver=culverBends(line.code,dir,points)
  const crossBay=rockawayPlan(line.code,dir,points)
  const church=churchPlan(line.code,dir,points)
  const broadway103=points.find(p=>p.nyc?.id==='119')
  const westchester=westchesterMark(points)
  const pelham=westchester!==undefined?pelhamHeading(points,dir,line.code==='NYC6X'):undefined
  const bedford=points.find(p=>p.nyc?.id==='D03')
  const grand=dir<0?points.find(p=>p.nyc?.id==='416'):undefined
  const nereid=points.find(p=>p.nyc?.id==='204')
  const unionport=line.code==='NYC5'?points.find(p=>p.nyc?.id==='213'):undefined
  const broadway145=dir<0?points.find(p=>p.nyc?.id==='114'):undefined
  const coney=points.find(p=>p.nyc?.id==='D43')
  const canarsie=points.find(p=>p.nyc?.id==='L22')
  const lex63=points.find(p=>p.nyc?.id==='B08')
  const whitehall=points.find(p=>p.nyc?.id==='R27')
  const lenox=dir<0?points.find(p=>p.nyc?.id==='224'):undefined
  const plaza=points.find(p=>p.nyc?.id==='718'||p.nyc?.id==='R09')
  const flushing=flushingHeading(points,line.code==='NYC7X',dir)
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
    if(broadway103){
      // Midpoints between OSM platform ways 449067971 and 449067972.
      // In a frame .37217 rad east of north, the center is approximately
      // x = 1.934 - .07222 n - .0007497 n². Blend the tangent into the
      // approaches beyond the ends, keeping the modeled length unchanged.
      const n=(broadway103.d-d-1)*dir
      if(Math.abs(n)<222){
        const axis=Math.PI/2+.37217+Math.atan(-.07222-.0014994*n)+(dir<0?Math.PI:0)
        bearing+=wrap(axis-bearing)*(1-smoothstep(111,222,Math.abs(n)))
      }
    }
    if(park&&Math.abs(park.d-d)<455)bearing=prospectBearing(line.code,dir,(park.d-d-1)*dir,bearing)
    if(cortlandt){
      // WTC Cortlandt. Both mapped lips (907110754/5) turn together
      // around a point 48 m north of centre. Ease through that change
      // before the sharper curve out from under Vesey toward Chambers.
      const n=(cortlandt.d-d-1)*dir
      if(n> -220&&n<225){
        const turn=.2945+.0961*smoothstep(19.3,76.7,n)+.231*smoothstep(94,166,n)
        const axis=Math.PI/2+turn+(dir<0?Math.PI:0)
        bearing+=wrap(axis-bearing)*smoothstep(-220,-110,n)*(1-smoothstep(166,225,n))
      }
    }
    if(rego)bearing=rego(d+1,bearing)
    if(culver)bearing=culver(d+1,bearing)
    if(crossBay)bearing=rockawayHeading(crossBay,d+1,bearing)
    if(church)bearing=churchHeading(church,d+1,bearing)
    if(coney)bearing=coneyBearing(line.code[3] as ConeyLine,dir,(coney.d-d-1)*dir,bearing)
    if(canarsie)bearing=forkBearing(dir,(d+1-canarsie.d)*dir,bearing)
    if(lex63)bearing=lex63Bearing(line.code==='NYCQ',(lex63.d-d-1)*dir,dir,bearing)
    if(whitehall)bearing=whitehallBearing(whitehall,(d+1-whitehall.d)*dir,dir,bearing)
    if(lenox)bearing+=lenoxHeading(d+1-lenox.d)
    if(plaza)bearing=plazaBearing(plaza.nyc!.id as Division,dir,(plaza.d-d-1)*dir,bearing)
    if(line.code==='NYCS'){
      // The GTFS shape still begins on the old western curve. Following
      // that tangent east would bend the 2021 Bryant Park corridor. Only
      // the first 26 m of the island follow the approach to Broadway.
      const east=start+dir*(d+1)
      const curve=clamp((-22.1-east)/159,0,.86)
      bearing=.508+curve+(dir<0?Math.PI:0)
    }
    if(boulevard)bearing+=boulevardHeading(boulevard,d+1)
    if(dekalb)bearing=dekalbHeading(dekalb,d+1,bearing)
    if(lex125)bearing+=lex125Heading(lex125,d+1)
    if(circle)bearing+=columbusBearing(circle,d+1)
    if(queens)bearing=queensPlazaBearing(queens,d+1,bearing)
    if(central)bearing+=parkHeading(central,d+1)
    if(briar)bearing=briarwoodHeading(briar,d+1,bearing)
    if(rogers)bearing+=rogersHeading(rogers,d+1)
    if(flatbush)bearing=flatbushBearing(flatbush,d+1,bearing)
    if(brighton)bearing=brighton.bearing(d+1,bearing)
    if(flushing)bearing+=flushing(d+1)
    if(turnoutHeading)bearing+=turnoutHeading(d+1)
    if(pelham)bearing+=pelham(d+1)
    if(bedford)bearing+=bedfordHeading(bedford,dir,line.code==='NYCB',d+1)
    if(grand){
      const s=grand.d-d-1
      bearing+=Math.atan((grandGap(s-1)-grandGap(s+1))*.5)
    }
    if(westchester!==undefined)bearing+=westchesterBearing((westchester-d-1)*dir,dir)
    if(nereid)bearing+=wtBearing((nereid.d-d-1)*dir,dir)
    if(unionport)bearing+=dyreBearing((unionport.d-d-1)*dir,dir)
    if(broadway145)bearing+=collegeBearing(d+1-broadway145.d-broadway145.nyc!.decks!.stagger-broadway145.span!/2)
    x+=2*Math.cos(bearing);z+=2*Math.sin(bearing)
  }
  const [east,south]=path[100]
  for(const p of path){p[0]-=east;p[1]-=south}
  if(church&&line.code==='NYCG')extendChurch(church,path)
  if(whitehall&&line.code==='NYCW')extendWhitehall(whitehall,dir,path)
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
    if(id==='B08')lex63Profile(profile,d,dir,route==='Q',base)
    // Hold the shared 135 St throat level before the 2 descends
    // toward the Harlem River and the 3 continues to 145 St.
    if(id==='224'){
      const i=profile.findIndex(p=>p[0]===d)
      profile.splice(dir>0?i:i+1,0,[d-dir*lenoxEnd,base,0])
    }
    if(id==='R27'&&route==='W'){
      // Match the R descent visible beyond the end of the W timetable.
      const at=new Map(patterns.R.marks).get('R27')!
      const [low,y,half]=cityProfile(sites,patterns,corridor,'R',1).find(p=>p[0]>at)!
      const anchor:[number,number,number]=[d+dir*(low-at),y,half]
      if(dir>0)profile.push(anchor)
      else profile.unshift(anchor)
    }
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
    if(id==='F27'){
      assign(d+dir*churchPortal,false)
      if(route==='G'){
        // Use the next F rail height for the visible G tail. No extra
        // platform, timetable mark or passenger stop is created.
        const marks=new Map(patterns.F.marks),at=marks.get('F29')!
        const [,y,half]=cityProfile(sites,patterns,corridor,'F',1).find(p=>p[0]===at)!
        const anchor:[number,number,number]=[d+dir*(at-marks.get(id)!),y,half]
        if(dir>0)profile.push(anchor)
        else profile.unshift(anchor)
      }
      continue
    }
    if(!next)continue
    const after=next.nyc!.id,link=id+'/'+after
    const run=Math.abs(next.d-d),at=(s:number)=>d+dir*s
    const beyond=atlasStops[after].structure==='Subway'
    const bridge=bridges[link]
    if(bridge){
      const [entry,exit]=bridge
      if(indoor)assign(at(entry),false,55)
      if(beyond)assign(at(Math.min(exit,run-165)),true)
    }else if(link==='D25/D26'){
      assign(at(run-prospectMouth),false)
    }else if(link==='S04/D26'){
      // Eastern Parkway platforms are already covered by the station
      // geometry. A separate short tunnel carries the two tracks under
      // the Botanic Garden before the open cut at the old station.
      assign(at(286.3),true)
      assign(at(390.8),false)
      assign(at(run-shuttleMouth),true)
      assign(at(run-prospectMouth),false)
    }else if(link==='F21/F22'){
      assign(at(run-culverPortal),false)
    }else if(link==='220/221'){
      assign(at(jackson.mouth),true)
    }else if(link==='503/504'){
      // Southbound entering the former NYW&B tunnel under the
      // Esplanade. The far portal is partway along Morris Park.
      assign(at(run-northTunnel),true)
    }else if(link==='504/505'){
      assign(at(run-southTunnel),false)
    }else if(link==='109/110'){
      assign(at(dyckmanMouth+dir*shift/2),true)
    }else if(link==='115/116'){
      assign(at(cityCollegeMouth),false)
    }else if(link==='116/117'){
      assign(at(campusMouth),true)
    }else if(link==='701/702'){
      assign(at(run-flushingPortal),false)
    }else if(link==='719/720'){
      assign(at(run-huntersMouth),true)
    }else if(indoor!==beyond){
      const ratio=id==='R09'?610/run:id==='G21'?.16:.5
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
    const fit=reference?alignment(reference,dir,true,id=>sites[id].stagger??0,route==='N'):undefined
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
    if(route==='6'||route==='6X'){
      const westchester=westchesterMark(points)
      if(westchester!==undefined)railLevel=d=>roadY((westchester-d)*dir,dir)
    }
    if(route==='2'){
      const nereid=points.find(p=>p.nyc?.id==='204')
      const previous=railLevel
      if(nereid)railLevel=d=>(previous?.(d)??0)+wtHeight((nereid.d-d)*dir,dir)
    }
    if(route==='5'&&dir>0){
      const unionport=points.find(p=>p.nyc?.id==='213')
      const previous=railLevel
      if(unionport)railLevel=d=>(previous?.(d)??0)+flyRise(unionport.d-d)
    }
    if(route==='1'){
      const crest=westCrest(points)
      if(crest!==undefined)railLevel=d=>localLift(d-crest)
    }
    if(route==='FX'){
      const carroll=points.find(p=>p.nyc?.id==='F21')?.d
      const local=cityProfile(sites,patterns,corridor,'F',dir)
      const underPark=expressUnderPark(dir,points,local,patterns.F.marks)
      railLevel=d=>{
        const y=underPark(d)
        if(y!==undefined)return y-elevation(profile,d)
        return carroll===undefined?0:bergenLevel((d-carroll)*dir)
      }
    }
    for(let j=1;j<marks.length;j++){
      const [id,at]=marks[j-1],bridge=bridges[id+'/'+marks[j][0]]
      if(!bridge)continue
      const mid=(at+bridge[2]-start)*dir
      railLevel=riverRails(profile,mid,route==='M'?-dir:dir,id==='D22'||id==='Q01',railLevel)
    }
    if(route==='7X'){
      const willets=points.find(q=>q.nyc?.id==='702')
      if(willets)railLevel=coronaProfile(profile,willets.d,dir)
    }
    const briar=briarwoodPlan(line.code,dir,points)
    const rogers=rogersPlan(points,dir,line.code)
    const flatbush=flatbushPlan(points,dir,line.code)
    let brighton:ReturnType<typeof flatbushBrighton>
    if(route==='B'||route==='Q'){
      const at=new Map(patterns['2'].marks).get('236')!
      const [,height]=cityProfile(sites,patterns,corridor,'2',1).find(p=>p[0]===at)!
      brighton=flatbushBrighton(points,dir,height)
    }
    if(briar||rogers||flatbush||brighton){
      const before=railLevel
      railLevel=d=>{
        if(briar){
          const s=(briar.d-d)*dir
          if(s>0&&s<briar.next)return briarwoodY(s,briar.archer)-elevation(profile,d)
        }
        if(rogers){
          const s=(d-rogers.d)*dir
          if(s>rogers.a&&s<rogers.z)return routeY(rogers,s,dir>0)-elevation(profile,d)
        }
        if(flatbush?.express){
          const s=(d-flatbush.d)*dir
          if(s>flatbush.a&&s<flatbush.z)return flatbushY(flatbush,s,true)-elevation(profile,d)
        }
        const y=brighton?.level(d)
        return y===undefined?before?.(d)??0:y-elevation(profile,d)
      }
    }
    const forest=route==='F'||route==='FX'?points.find(p=>p.nyc?.id==='G08'):undefined
    const turnouts:NonNullable<Track['turnouts']>=[]
    const preserve=(origin:number,points:{a:number;z:number})=>{
      const a=origin-dir*points.a,z=origin-dir*points.z
      turnouts.push([Math.min(a,z)-10,Math.max(a,z)+10])
    }
    const crossBay=rockawayPlan(line.code,dir,points)
    if(crossBay){
      const previous=railLevel
      railLevel=d=>{
        const current=elevation(profile,d)
        return rockawayY(crossBay,d,current+(previous?.(d)??0))-current
      }
      preserve(crossBay.base,{a:-294,z:-113})
      if(!crossBay.lefferts)preserve(crossBay.race,{a:451,z:545})
    }
    const dekalb=dekalbPlan(points,dir,line.code)
    const circle=columbusPlan(points,dir,line.code)
    const queens=queensPlazaPlan(points,dir,line.code)
    if(queens){
      railLevel=queensPlazaProfile(queens,profile,railLevel)
      preserve(queens.d,{a:-commonBox,z:-queens.half})
    }
    if(circle){
      railLevel=columbusProfile(circle,profile,railLevel)
      preserve(circle.d,{a:-546,z:-circle.half})
    }
    if(dekalb){
      railLevel=dekalbProfile(dekalb,profile,railLevel)
      preserve(dekalb.d,{a:100,z:route==='R'?268:760})
    }
    if(forest)preserve(forest.d,forestSwitch)
    const atlantic=flatbush?.d??brighton?.origin
    if(atlantic!==undefined)preserve(atlantic,{a:-brightonExit,z:-brightonJoin})
    // Use the same authored tangents as the adjacent Q/M tracks in the
    // two 63 Street chambers, through the fan and into the north turn.
    const lex63=points.find(st=>st.nyc?.id==='B08')
    if(lex63)preserve(lex63.d,{a:lexWest,z:lexEast})
    const whitehall=points.find(st=>st.nyc?.id==='R27')
    if(whitehall)preserve(whitehall.d,{a:-170,z:170})
    const lenox=points.find(st=>st.nyc?.id==='224')
    if(lenox)preserve(lenox.d,{a:-lenoxEnd,z:lenoxEnd})
    const lex125=lex125Plan(points,dir,line.code)
    if(lex125){
      railLevel=lex125Profile(lex125,profile,railLevel)
      preserve(lex125.d,{a:-eastHarlem.wide,z:lexMouth})
    }
    if(route==='B'||route==='D'){
      const st=points.find(p=>p.nyc?.id==='D03')
      if(st)preserve(st.d,{a:-c6.z,z:-st.span!/2})
    }
    if(route==='6X'){
      const park=dir>0?parkchester.inbound:parkchester.outbound
      preserve(points.find(p=>p.nyc!.id==='608')!.d,{a:park.near,z:park.far})
      preserve(points.find(p=>p.nyc!.id==='619')!.d,{a:-thirdToe,z:-thirdHeel})
    }
    if(briar)preserve(briar.d,hillsideSplit)
    if(route==='FX'){
      const sw=dir>0?churchWest:churchEast
      const church=points.find(p=>p.nyc?.id==='F27')
      if(church)preserve(church.d,{a:-sw.z,z:-sw.a})
    }
    const central=parkPlan(points,dir,line.code)
    if(central){
      railLevel=parkProfile(central,profile,railLevel)
      for(const p of central){
        const a=p.d+p.start*p.k,z=p.d+p.end*p.k
        turnouts.push([Math.min(a,z),Math.max(a,z)])
      }
    }
    const heading=jamaicaHeading(points,line.code,dir,turnouts)??fultonHeading(points,line.code,dir,turnouts)
    return {path:trackShape(line,dir,points,fit,rogers,flatbush,brighton,heading),stops,passing,profile,zones,railLevel,turnouts}
  }
  return {[line.code]:[build(1),build(-1)]}
}
