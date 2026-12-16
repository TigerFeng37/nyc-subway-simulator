import {measurements,type MappedAccess} from '../nyc-dimensions.ts'
import {sasAccess} from './atlas-sas.ts'
import {deepAccess} from './atlas-deep.ts'
import {aquariumAccess} from './outdoor-aquarium.ts'
import {plaza,plazaAccess} from './outdoor-plaza-access.ts'
import {yankeeAccess} from './outdoor-yankee.ts'
import {manhattanvilleAccess} from './outdoor-manhattanville.ts'
import {brightonAccess} from './outdoor-brighton.ts'
import {oceanAccess} from './outdoor-ocean.ts'
import {howardAccess} from './outdoor-howard.ts'
// Fit street entrance groups, station notes and equipment to each physical
// platform. A street stair and a stair from the platform to fare control
// are different flights. Footprints and landings here are estimates.
import {atlasComplexes,atlasGround,atlasStops,type AtlasStop} from '../nyc-atlas.ts'
import {clamp} from '../lines.ts'
import {transferLinks} from '../nyc-selection.ts'
import type {BayContext} from './nyc-bay.ts'
import {accessBay} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {registerAlcove} from './union-gallery-layout.ts'
import {stairPanel} from './union-signs.ts'
import {streetAt} from './nyc-sign-exits.ts'
import {assignedPassages,lowerPassage,passageBoard} from './nyc-sign-passages.ts'
import {stackedAccess} from './atlas-stacked.ts'

const fareAtSide=new Set(('113 114 115 118 121 122 126 129 130 131 133 134 135 136 139 221 224 225 226 '+
  '236 243 244 245 246 302 614 615 616 617 618 622 623 627 721 A44 G18 G20').split(' '))
const downToHall=new Set(['128','235','H01','H02','501','D20','F22','F23'])
const directEntry=new Set(['L29','H15'])

// Positive offsets face the published north end (west on the L and shuttles).
// For these sites the hall position is not apparent from street stairs alone.
const plans:Record<string,number[]>={
  '101':[68],'110':[55,-18],'111':[52,19],'112':[58,26],
  '117':[-1,19],'119':[19,-16],'120':[60,37,-53,-69],'123':[64,46,-32,-56],
  '124':[54,37,-66],'125':[58,-59],'127':[59,28,3,-39,-66],'128':[19,1,-21],
  '132':[63,24,-23,-61],'137':[67,43,-16,-57],'138':[55,-62],'142':[58,32,-29,-61],
  '201':[61],'222':[-29,-61],'232':[61,-58],'234':[51,-47,3],'235':[26,6,-19],
  '238':[46,24],'239':[66,23,-45],'242':[65,42],'250':[42,-32],
  '415':[44,-23,-57],'416':[24,-29],'501':[-18,-36],
  '621':[58,26,-4,-39,-66],'626':[60,15,-18,-62],'628':[-45,-65],
  '701':[57,27,-39,-66],'720':[52,34],'723':[56,18,-19,-55,-77],
  '725':[65,36,-26,-70],'726':[72,53,35,14,-8,-28,-49,-69],
  R31:[72,46,14,-26,-64],R33:[12,-6,-73],R41:[72,54,-58,-74],
  M16:[-62],M18:[44,4,-55],A09:[64,22,-2,-54],A12:[73,49,-49,-72],
  A24:[78,56,7,-34,-68],A27:[76,48,20,-17,-42,-74],A32:[72,46,17,-29,-65],
  A42:[74,47,20],A51:[68,32,-26,-69],A55:[55,13,-36,-73],A61:[-17,-40],
  B08:[76,53,20,-47,-74],D14:[71,38,-16,-69],D17:[76,43,13,-31,-73],
  D20:[69,44,20,-31,-72],D26:[63,31,-15,-54],D43:[27,-76],
  F09:[69,42,-19,-71],F12:[74,51,-48,-72],F14:[73,55,-56,-74],
  F22:[93],F23:[46,12,-59],F24:[68,-3,-55],F27:[76,57,39,-47,-70],
  G14:[76,55,24,-29,-76],G34:[48,24],L20:[46,-51],L28:[-57],
  S01:[18,-5],S03:[19,-20],S04:[18,-15],
  H01:[41,-35],H02:[-69],H03:[58,26,-49],H04:[-12],
  S31:[51],S30:[34,-31],S29:[-35],S28:[21],S27:[-31],S26:[34],S25:[33],
  S24:[32],S23:[-27],S22:[31,-33],S21:[31,-32],S20:[16,-27],S19:[29,-27],
  S18:[-12],S17:[28,-32],S16:[33],S15:[35],S14:[-34],S13:[-24],S11:[5],S09:[29]
}

function entranceOffsets(ctx:BayContext,stop:AtlasStop,limit:number){
  const {b,deck,north}=ctx
  const group=atlasComplexes[stop.complexId],pose=b.frame(deck.d)
  const entrances=group.entrances.filter(e=>e.exit&&!e.hold)
  const own=entrances.filter(e=>e.stationId===stop.stationId||e.gtfs?.split(/; */).includes(stop.gtfs))
  const projection=(own.length?own:entrances).map(e=>{
    const east=(e.lon-stop.lon)*84340,south=(stop.lat-e.lat)*111135
    return {d:north*(east*pose.dx+south*pose.dz),x:south*pose.dx-east*pose.dz}
  })
  const facing=projection.filter(p=>deck.island||deck.inward*p.x>0)
  const positions=(facing.length?facing:projection).map(p=>p.d).sort((a,b)=>b-a)
  const grouped:number[][]=[]
  for(const d of positions){
    const last=grouped.at(-1)
    if(last&&last[0]-d<27)last.push(d)
    else grouped.push([d])
  }
  const slots=grouped.map(group=>clamp(Math.round(group.reduce((s,x)=>s+x,0)/group.length),-limit,limit))
  if(!slots.length)slots.push(0)
  if(slots.length===1&&limit>37&&!fareAtSide.has(ctx.id)){
    const d=slots[0],near=Math.min(19,limit*.34)
    if(deck.island||/two (?:platform )?stair|paired stair|both ends|per side/i.test(stop.stairs))
      slots.splice(0,1,Math.min(limit,d+near),Math.max(-limit,d-near))
  }
  return slots
}

// Real landings take precedence over the distant street stairs where
// indoor mapping is present. Two flights separated by just a landing can
// appear as a pair of overlapping openings if drawn at their full run.
// Spread a cluster evenly around its measured centre to keep entry clear.
export function landingOffsets(stairs:MappedAccess[],limit:number,down:boolean,tall:boolean){
  // With the heads facing each other both upper landings need space beyond
  // the last tread. The longer flight on a viaduct needs a larger opening.
  const cumulative=[0]
  for(let i=1;i<stairs.length;i++){
    const facing=stairs[i-1][2]===(down?1:-1)&&stairs[i][2]===(down?-1:1)
    const gap=(tall&&down?13.91:11.08)+(facing?2.47:0)
    cumulative.push(cumulative[i-1]+gap)
  }
  // After adding those spacings the problem is a non-increasing fit.
  // Pool adjacent violators to preserve each cluster's mean position.
  const groups:{count:number;mean:number}[]=[]
  for(const [i,p] of stairs.entries()){
    let count=1,mean=p[0]+cumulative[i]
    while(groups.length&&groups.at(-1)!.mean<mean){
      const group=groups.pop()!
      mean=(group.mean*group.count+mean*count)/(count+group.count)
      count+=group.count
    }
    groups.push({count,mean})
  }
  const floor=cumulative.at(-1)!-limit
  return groups.flatMap(g=>Array<number>(g.count).fill(clamp(g.mean,floor,limit)))
    .map((v,i)=>v-cumulative[i])
}
// Surveys follow the B/D at Seventh Avenue and J/Z on the shared
// Broadway elevated. The E and M use the opposite published orientation.
export function surveyDirection(id:string,route:string){
  return id==='D14'&&route==='E'||route==='M'&&['M11','M12','M13','M14','M16','M18'].includes(id)?-1:1
}
function fittedAccess(ctx:BayContext,limit:number,down:boolean,tall:boolean,sign:number){
  const {id,deck}=ctx
  const raw=measurements[id][deck.level??0][deck.slot??0]?.access??[]
  const points=sign>0?raw:raw.map<MappedAccess>(([d,k,s,way])=>[-d,k,-s,way]).reverse()
  const stairs=points.filter(p=>p[1]==='stairs'&&Math.abs(p[0])<limit+13)
  const offsets=landingOffsets(stairs,limit,down,tall)
  const directions=new Map<number,MappedAccess>()
  offsets.forEach((d,i)=>directions.set(d,stairs[i]))
  return {offsets,directions,liftAt:points.find(p=>p[1]==='lift')?.[0],motorAt:points.find(p=>p[1]==='motor')?.[0]}
}

function equipment(ctx:BayContext,stop:AtlasStop){
  const {deck,plan}=ctx
  const inventory=atlasComplexes[stop.complexId].equipment.filter(e=>
    e.stationId===stop.stationId&&/in service|functioning/i.test(e.status)&&
    (!!e.landings?.match(/platform|train|service|track/i)||e.street==='NO'))
  const useful=inventory.filter(e=>{
    // EL719 serves the Broad Street side and the IND below. EL722
    // terminates on the street mezzanine above that same platform.
    if(ctx.id==='M22'&&(deck.level===1||e.code!=='EL719'))return false
    if(deck.platform==='shared')return true
    const north=/uptown|northbound/i.test(e.landings),south=/downtown|southbound/i.test(e.landings)
    return north===south||north===deck.uptown
  })
  const index=deck.slot??plan.decks.findIndex(q=>q.left===deck.left)
  const pick=(type:string)=>{
    const records=useful.filter(q=>q.type===type)
    if(records.length===1&&plan.decks.length>1&&index>0&&useful.length===inventory.length)return
    return records[Math.max(0,index)%records.length]?.code
  }
  return {lift:pick('Elevator'),motor:pick('Escalator')}
}

function ramp(ctx:BayContext){
  const {deck,b,f,north,openings}=ctx
  const x=(deck.left+deck.right)/2,k=-north,d=k>0?deck.z:deck.a,width=Math.min(4.52,deck.right-deck.left-1)
  const along=(u:number)=>d+k*u
  const level=(u:number)=>-.82*clamp((u-.5)/10,0,1)
  registerAlcove(b,{a:along(-2.28),z:along(11),l:x-width/2,r:x+width/2},(_,v)=>level((v-d)*k))
  openings.push({a:along(-.6)-.4,z:along(-.6)+.4,l:x-width/2,r:x+width/2,opening:'down',entry:false,ramp:true})
  b.grade(v=>level((v-d)*k),()=>{
    b.sweep('cement',Math.min(d,along(11)),Math.max(d,along(11)),
      [[x-width/2,f-.3],[x-width/2,f],[x+width/2,f],[x+width/2,f-.3]],0xaba9a0,1.52,.5)
    for(const s of [-1,1]){
      const edge=x+s*(width/2-.08)
      for(let i=0;i<=9;i++)b.pole('column',along(i*1.21),edge,f+.541,.037,1.09,0x525452)
      for(const h of [.12,.75,1.078])b.pipe('steel',Math.min(d,along(11)),Math.max(d,along(11)),edge,f+h,.03,0xbbb9b2)
    }
  })
}

export function atlasAccess(ctx:BayContext){
  if(ctx.id==='901'||ctx.id==='902')return // shuttle-station builds the island and its connected concourses together
  if(stackedAccess(ctx))return
  if(ctx.id==='D42')return aquariumAccess(ctx)
  if(plaza(ctx.id))return plazaAccess(ctx)
  if(ctx.id==='414')return yankeeAccess(ctx)
  if(ctx.id==='116')return manhattanvilleAccess(ctx)
  if(ctx.id==='D40')return brightonAccess(ctx)
  if(ctx.id==='D41')return oceanAccess(ctx)
  if(ctx.id==='H03')return howardAccess(ctx)
  if(sasAccess(ctx)||deepAccess(ctx))return
  const {id,station,deck,b,f,y,north,labels,plan}=ctx
  const stop=atlasStops[id],{left,right,inward,island,d}=deck,half=station.st.half
  const tall=stop.structure==='Elevated'||stop.structure==='Viaduct'
  const elevated=atlasGround(id)< -1
  const down=elevated||downToHall.has(id)
  const side=!island&&(inward>0?Math.abs(right-plan.right):Math.abs(left-plan.left))<.02
  const width=Math.min(island?2.43:2.16,right-left-(island?2.63:1.93))
  const x=island?(left+right)/2:inward>0?right-width/2-.22:left+width/2+.22
  const q=accessBay(b,d,x,f,y,north,labels,plan.site.post,false,false,station.st.outside)
  // Fulton St's Nassau platforms connect to separate IRT passages.
  // Only the IND concourse is reachable from both sides.
  const links=transferLinks(id).filter(link=>id!=='M22'||link==='to-A38'||
    link===(deck.level===1?'to-418':'to-229'))
  // The 2021 paid passage runs between the two complexes. Its short
  // staircases rise directly from the IND platforms to the old IRT beds.
  if(id==='D16')links.push('to-902')
  const {lift,motor}=equipment(ctx,stop)
  const limit=half-9.5
  const sign=surveyDirection(id,b.course.line.code.slice(3))
  const {offsets,directions,liftAt,motorAt}=fittedAccess(ctx,limit,down,tall,sign)
  const useSurvey=offsets.length>1||offsets.length===1&&!plans[id]&&!/two (?:platform )?stair|both ends/i.test(stop.stairs)
  const requested=useSurvey?offsets:plans[id]?.map(d=>d*sign)??entranceOffsets(ctx,stop,limit)
  const taken:{at:number;r:number}[]=[]
  const reserve=(aim:number,r:number)=>{
    for(let m=0;m<2*limit;m++)for(const sign of [1,-1]){
      const at=clamp(aim,-limit,limit)+m*sign
      if(Math.abs(at)>limit||taken.some(t=>Math.abs(t.at-at)<t.r+r))continue
      taken.push({at,r})
      return at
    }
  }
  if(directEntry.has(id)){ramp(ctx);return}
  if(id==='S09')ramp(ctx)
  if(fareAtSide.has(id)&&side&&links.length===0){
    const exits=requested.slice(0,2)
    for(const [i,offset] of exits.entries()){
      const at=reserve(offset,8.1)
      if(at!==undefined)ctx.fare(at,streetAt(id,at,b.course.line.code.slice(3),deck.uptown)??stop.name,13.2,i?undefined:lift)
    }
    return
  }
  const stairs=[...requested]
  while(stairs.length<links.length)stairs.push(limit-(stairs.length+.5)*2*limit/links.length)
  const flights=stairs.slice(0,8)
  const destinations=assignedPassages(id,flights,links,b.course.line.code.slice(3),deck.uptown)
  for(const [i,offset] of flights.entries()){
    const link=destinations[i]
    const above=id==='D43'&&i===0||id==='S01'&&i===1||id==='S30'&&i===0||
      id==='J27'||id==='L22'&&i===0||id==='D20'&&link==='to-A32'
    const below=!above&&(down||id==='S30'||id==='234'&&i===2||id==='127'&&i>=3||lowerPassage(id,link))
    const rise=below&&tall?5.46:3.98
    const at=reserve(offset,rise>4?6.93:useSurvey?5.52:6.19)
    if(at===undefined)continue
    const measured=useSurvey?directions.get(offset):undefined
    const ascent=measured?.[2]||(at>=0?1:-1)*(below?-1:1)
    // At 42 St / Port Authority a stair reaches the common IND mezzanine
    // before the pedestrian passage to Times Square. Sign both uses.
    const header=link&&id!=='A27'?connector(b,link,0,below):
      stairPanel(b,deck.panels,at,below,link&&passageBoard(link).routes)
    q.stair(at,ascent,id==='D43'&&below?2.84:width,header,rise,0,below,link)
  }
  if(lift){
    const at=reserve(liftAt??requested[0]*.52,2.84)
    if(at!==undefined)q.elevator(at,at>0?1:-1,lift,id==='M22'?-inward*north*.42:0,Math.min(width+.08,2.39))
  }
  if(motor&&!down){
    const at=reserve(motorAt??(requested.at(-1)??0)*.7,6.68)
    if(at!==undefined)q.escalator(at,at>0?1:-1,motor)
  }
  ctx.openings.push(...q.openings)
}
