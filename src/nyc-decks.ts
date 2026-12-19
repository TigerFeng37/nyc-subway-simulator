// Cross sections are described left-to-right on the published line diagrams.
// Convert into the driver's frame just once. The same platform limits are
// then used by the slab builder, stairs, signs, walker and surrounding tunnel.
import {atlasStops,routeLabel,type AtlasStop} from './nyc-atlas.ts'
import {measurements,fittedSpan,fittedWidth,fittedStagger,formerOutlines,type Outline} from './nyc-dimensions.ts'
import {regoPitch} from './nyc-rego.ts'
import {boulevardPitch,hillsidePitch,parsonsPitch} from './nyc-queens-points.ts'
import {atlasPalette} from './nyc-palette.ts'
import {vacantCenter} from './nyc-unlaid.ts'
import type {Service} from './nyc-services.ts'
import type {Course} from './course.ts'
import type {Dir} from './lines.ts'
import type {Island,Site} from './union.ts'

// MTA DOS Track LRS, D2/D3 at each platform midpoint south of President.
export const nostrandPitch:Record<string,number>={
  '242':4.123,'243':4.126,'244':4.129,'245':4.133,'246':4.137,'247':4.138
}
const sizes:Record<string,[span:number,width:number]>={
  // Forty-second Street has two six-car berths per island. Grand Central
  // includes a western extension for track 4. Its combined length is 116.34 m.
  '901':[97,16.86],'902':[97,8.54],'S01':[65,4.85],'S03':[65,4.65],'S04':[65,5.7],
  D43:[198,7.96],S31:[138,6.33],R09:[184,5.32],'718':[184,5.32],
  '726':[585*.3048,36*.3048],'719':[178,7.72],B08:[187.452,9.32],
  Q05:[187.452,8.475],Q04:[187.452,8.475],Q03:[187.452,8.475],
  A24:[194,7.3],A42:[196,7.29],M21:[168,6.15]
}
const stockLengths=(stop:AtlasStop)=>{
  if(stop.division==='SIR')return 101
  if(stop.gtfs.startsWith('7'))return 177
  if(stop.division==='IRT')return 160
  return stop.routes.every(s=>['J','Z','M','L','S'].includes(s))?157:191
}

export function citySite(stop:AtlasStop):Site{
  const {gtfs:id,division,decks}=stop
  const span=sizes[id]?.[0]??fittedSpan(stop,stockLengths(stop))
  const width=sizes[id]?.[1]??(decks.some(t=>t.includes('I'))?
    stop.structure==='Subway'?7.12:6.73:stop.structure==='Subway'?4.69:4.27)
  const stagger=id==='901'?-19.34:sizes[id]?0:fittedStagger(id)
  return {generated:true,section:decks[0],name:stop.name.replaceAll('-','–'),width,span,stagger,
    edge:id==='902'?1.476:id==='L22'?1.682:division==='IRT'?1.459:1.642,
    floor:division==='IRT'?1.097:1.134,
    inset:id==='241'?1.602:division==='IRT'?1.18:1.087,...atlasPalette(stop)}
}
export const citySites:Record<string,Site>=Object.fromEntries(
  Object.values(atlasStops).map(stop=>[stop.gtfs,citySite(stop)]))

// Select *which* level, independently of the service's stop sequence.
export function deckNumber(id:string,r:Service,dir:Dir){
  switch(id){
    case '705':case 'M11':return 1
    case '232':case '621':case '718':case 'R09':
    case 'A18':case 'A19':case 'A20':case 'A21':case 'A22':return dir===1?1:0
    case '248':case '249':case '250':case 'M22':case 'L20':
    case 'F12':case 'D14':case 'B08':return dir===1?0:1
    case 'A25':case 'D42':return r==='E'||r==='F'||r==='FX'?1:0
    case 'A46':return r==='C'?1:0
    case '626':case '629':return r==='4'||r==='5'?1:0
    case 'G05':case 'G06':return r==='E'?0:1
    default:return 0
  }
}
const stackedDirections=new Set(['232','248','249','250','621','718','R09','M22','L20',
  'A18','A19','A20','A21','A22','F12','D14','B08'])
const turnback:Record<string,string[]>={D43:['D','F','Q','N'],S31:Array(6).fill('SIR')}
// Inactive platform widths are scenic allowances. The mapped outlines
// contain only the islands and side platforms still open for service.
const formerWidth:Record<string,number>={
  '101':3.31,'201':3.56,'401':3.34,'601':3.54,'120':3.11,M19:4.26,M20:4.13
}
// A middle road may be a relay, a short-turn berth or a spare track.
// Never advertise service on it when only the outer faces are in use.
const outsideOnly=new Set(('208 409 415 504 R03 B12 B16 B21 D41 F03 F14 F30 F35 G33 J27 M21').split(' '))
const faceGroups:Record<string,[string,string]>={
  '120':['1','23'],'123':['1','23'],'127':['1','23'],'128':['1','23'],'132':['1','23'],'137':['1','23'],
  '213':['25','5'],'234':['23','45'],'235':['23','45'],'239':['23','45'],'250':['4','3'],'621':['45','6'],
  '718':['7','NW'],R09:['7','NW'],B08:['M','Q'],D14:['E','BD'],
  R27:['R','W'],R30:['BQ','R'],R31:['R','DN'],R36:['R','DN'],R41:['R','N'],
  D03:['D','B'],D04:['BD','D'],D05:['BD','D'],D07:['BD','D'],D13:['BD','D'],M11:['JM','JZ'],
  D26:['Q','B'],D28:['Q','B'],D31:['Q','B'],D35:['Q','B'],D39:['Q','B'],D40:['Q','B'],
  A09:['A','C'],A12:['C','A'],A15:['CB','AD'],A24:['CB','AD'],A27:['CE','A'],
  A28:['CE','A'],A31:['CE','A'],A32:['CE','A'],A34:['CE','A'],A41:['F','AC'],
  A42:['AC','G'],A48:['C','A'],A51:['C','A'],A55:['C','A'],
  D15:['FM','BD'],D16:['FM','BD'],D17:['FM','BD'],D20:['FM','BD'],D21:['FM','BD'],
  F06:['F','E'],F24:['FG','FX'],F27:['FG','FX'],G08:['MR','EF'],G14:['MR','EF'],G21:['R','EF'],
  '613':['6','6X'],'619':['6','6X'],'608':['6','6X'],'701':['7','7X'],'707':['7','7X'],'712':['7','7X']
}
function levelGroup(id:string,level:number,all:string){
  switch(id){
    case 'G05':case 'G06':return level?'JZ':'E'
    case 'A25':return level?'E':'C'
    case 'A46':return level?'C':'A'
    case 'D42':return level?'F':'Q'
    case '626':return level?'45':'6'
    case 'H01':return 'A'
    default:return all
  }
}

export type AtlasDeck=Omit<Island,'d'>
export type BuiltDecks={
  pattern:string;index:number;rails:number[];decks:AtlasDeck[];other:number;side:Dir;left:number;right:number
  separated:boolean;stagger:number;remnants:{left:number;right:number;outline?:Outline}[]
}

function entersFromSouth(id:string,r:string){
  return id==='D43'&&(r==='F'||r==='FX'||r==='Q')
}
// At Hoyt, a G for Church Avenue heads west beside an A/C for
// Manhattan. The diagram and both stair rows use the Fulton direction.
export const hoytCrosstown=(id:string,route:string)=>id==='A42'&&route==='G'
export function physicalNorth(c:Course,id:string){
  const route=c.line.code.slice(3)
  return entersFromSouth(id,route)||hoytCrosstown(id,route)?c.dir:-c.dir
}

export function cityDecks(id:string,route:Service,dir:Dir,passing:boolean):BuiltDecks{
  const stop=atlasStops[id],site=citySites[id],index=deckNumber(id,route,dir)
  const reverseM=route==='M'&&['M11','M12','M13','M14','M16','M18'].includes(id)
  const direction=reverseM||hoytCrosstown(id,route)?-dir:dir
  let pattern=stop.decks[index]
  if(id==='H01')pattern='BBBTS'
  if(id==='248'||id==='249')pattern='STB'
  if(id==='420')pattern='BXTITS'
  if(id==='M22')pattern=direction>0?'TS':'ST'
  // Both Wilson Av platforms lie on the same side, adjacent to the
  // station house. Trinity Cemetery faces the track across the fence.
  if(id==='232'||id==='L20')pattern='ST'
  if(id==='A42')pattern='BXTITTITXB'
  const flips=entersFromSouth(id,route)?direction>0:direction<0
  if(flips)pattern=[...pattern].reverse().join('')
  const tokens=[...pattern],outlines=measurements[id][index]
  const plaza=id==='718'||id==='R09'
  const sideWidth=Math.min(site.width,5.12)
  const rails:number[]=[],remnants:BuiltDecks['remnants']=[]
  const bays:{left:number;right:number;pos:number;island:boolean;inward:number;slot:number}[]=[]
  const tracks:number[]=[]
  // The Queens Boulevard pair is separated by a wall at 50 St.
  // On Fulton, the local roads flank two unoccupied center trackways.
  // Nevins retains the width of its original center track between
  // the two surviving express roads. Neither island grew into the gap.
  const spacing=id==='234'||vacantCenter(id)?7.72:index===1&&id==='A25'?9.02:index===1&&id==='A46'?11.58:
    id==='G08'||id==='F07'||id==='F06'||id==='F05'||id==='F04'?boulevardPitch:
    id==='F01'?hillsidePitch:id==='F03'?parsonsPitch:nostrandPitch[id]??3.86
  // IND B1/B2 reverse their platform sides either side of 19th Street.
  // Fit the intervening Hudson Tubes easement to the actual track pitch.
  const divider=id==='D18'?19.34-2*site.edge:id==='D19'?
    24.76-2*site.edge-outlines.reduce((w,p)=>w+fittedWidth(id,false,p,sideWidth),0):6.23
  let cursor=0
  for(const [pos,t] of tokens.entries()){
    if(t==='T'||t==='B'){
      // Different car widths share one island, so neither train's
      // envelope can be used for the opposite boarding edge.
      const edge=plaza?(pos===0)===(dir===-1)?1.459:1.642:site.edge
      if(pos&&'TB'.includes(tokens[pos-1])){
        // At Bergen St the Brighton pair lies inside the IRT express
        // tracks. Average opposing LRS intervals about the centreline.
        // The former NYW&B still has Y3. The empty Y4 bed is on
        // the Dyre Avenue side of the surviving test road.
        const pitch=regoPitch[id]?regoPitch[id][flips?3-rails.length:rails.length-1]:
          (id==='502'||id==='503')&&rails.length===(dir>0?2:1)?7.72:
          id==='236'?[4.073,4.275,4.15,4.275,4.073][rails.length-1]:spacing
        cursor-=pitch-2*edge
      }
      tracks.push(pos);rails.push(cursor-edge)
      cursor-=2*edge
    }else{
      const slot=flips?outlines.length-1-bays.length:bays.length
      const base=t==='S'?sideWidth:t==='I'?site.width:t==='_'?divider:formerWidth[id]??3.12
      const old=t==='X'?formerOutlines[id]?.at(flips?-1-remnants.length:remnants.length):undefined
      let width=old?.width??(sizes[id]||!['S','I'].includes(t)?base:fittedWidth(id,t==='I',outlines[slot],base))
      // Only the Manhattan side of Elmhurst has a traced polygon.
      // Match its opposite side to the same IND bays and wall setback.
      if(id==='G13'&&!outlines[slot])width=outlines[1-slot]?.width??width
      // At Nostrand, two otherwise identical plan outlines enclose a
      // wide upper express level and a narrow lower local level. Fit
      // the continuous sidewalls to the mean width of the two surveys.
      if(id==='A46')width+=index?-1.93:1.93
      // A cab on the Manhattan arm still has its rear truck on the
      // curve as the nose reaches the straight platform. Recess both
      // edges of the island without changing the surveyed rail centres.
      if(id==='L22'&&t==='I')width=11.044-2*site.edge
      if(id==='A25'&&index&&slot===1)width+=11.58-spacing
      const right=cursor,left=cursor-width
      cursor=left
      if(t==='X')remnants.push({left,right,outline:old})
      else if(t==='S'||t==='I')bays.push({left,right,pos,slot,island:t==='I',
        inward:pos&&'TB'.includes(tokens[pos-1])?-1:1})
    }
  }
  // Diamond services share the local designation outside their express
  // segment. The Brooklyn F express still takes the Queens Blvd express
  // tracks, for example, and the 7 express shares the same rail at 718.
  const display=routeLabel(route),pair=faceGroups[id]
  const label=display.endsWith('X')&&!pair?.includes(display)?display.slice(0,-1):display
  const stack=stackedDirections.has(id)
  // At Seventh Avenue the E and B/D cross the same directional island
  // in opposite geographical directions. E is on the northern track.
  // On both levels the 7 occupies the south rail at Queensboro Plaza,
  // the 3 the south rail at Utica, and the Q the north rail at 63 St.
  const swap=id==='D14'?(route==='E')!==(dir>0):dir>0&&['718','R09','B08','250'].includes(id)
  const groups:[string,string]=swap?[pair[1],pair[0]]:pair
  const yard=turnback[id],all=levelGroup(id,index,stop.routes.join(''))
  const active=tracks.map((n,i)=>tokens[n]==='T'?i:-1).filter(i=>i!==-1)
  const length=rails.length
  let riding=active[0]
  let other=active.at(-1)!
  if(yard){
    const berth=id==='S31'?2:Math.max(0,yard.indexOf(label))
    riding=2*(flips?yard.length-1-berth:berth)
    other=riding+1
  }else if(id==='H01'){
    // Aqueduct Racetrack has only one passenger platform. The other
    // outer road still carries Far Rockaway trains straight past it.
    riding=0
    other=3
  }else if(passing){
    // Through services follow bypass positions on the same level, even
    // where the passenger-facing atlas uses B instead of T for a rail.
    // Skip-stop Z uses the local track east of Myrtle. The express
    // segment begins at the junction, on the way to Marcy Avenue.
    riding=route==='Z'&&id.startsWith('J')?0:
      id==='236'?1:Math.max(0,Math.floor((length-1)/2))
    other=length===3?2:length-1-riding
    if(pattern==='BTS'||pattern==='STB')riding=tracks.findIndex(p=>tokens[p]==='B')
  }else if(id==='D26'){
    const q=route==='SF'?3:direction===1?1:2
    riding=flips?3-q:q
    other=route==='SF'?riding:flips?3-(3-q):3-q
  }else if(id==='A34'&&route==='C'){
    // At Canal the C changes tracks after its stop in either direction.
    // Downtown it shares A1 with the E, uptown it shares A4 with the A.
    riding=dir>0?0:1
    other=dir>0?2:3
  }else if(id==='702'&&route==='7X'){
    riding=active[1]
  }else if(id==='712'&&route==='7X'){
    // The selected fall timetable serves 69 and 52 Streets, running
    // local west of 74 St. Do not cross to the center and straight back.
    riding=active[0]
  }else if(id==='M18'&&route!=='M'){
    // Weekday outbound J/Z service uses the center, the M the outside.
    // All three share the single inbound track on the side platform.
    if(direction<0)riding=active[1]
    else other=active[1]
  }else if(stack&&groups&&active.length>1){
    riding=groups[1].includes(label)?active[1]:active[0]
  }else if(groups&&(groups[1].includes(label)&&!groups[0].includes(label))){
    if(active.length>=4){riding=active[1];other=active.at(-2)!}
    if(active.length===3)riding=active[1]
  }
  // At three-track through stations without separate express boards the
  // middle rail remains available for passing trains and short turns.
  const rail=tracks[riding]
  const nearest=(pos:number)=>Math.abs(pos-rail)
  // A track can face two platforms but only one opens its doors. The
  // regular L uses the side at Broadway Junction toward Canarsie, as
  // does the uptown 4/5 at Bowling Green. The facing island is fenced.
  const split=id==='420'||id==='L22'
  const wantSide=split&&(id==='420'?dir<0:dir>0)
  let target=bays.filter(b=>nearest(b.pos)===1).sort((a,b)=>
    (Number(b.island)-Number(a.island))*(wantSide?-1:1))[0]
  // The center road of a three-track line can be equally far from
  // both side platforms. Keep the opposite stagger on the far side.
  if(!target)target=bays.reduce((a,b)=>nearest(a.pos)<=nearest(b.pos)?a:b)
  const side:Dir=target.pos<rail?1:-1
  const offset=rails[riding]
  for(let i=0;i<rails.length;i++)rails[i]-=offset
  for(const m of remnants){m.left-=offset;m.right-=offset}
  const decks:AtlasDeck[]=bays.map(b=>{
    const left=b.left-offset,right=b.right-offset
    const twin=b.island&&bays.length>1&&bays.filter(v=>v.island).length>1&&!yard
    const shared=b.island&&!stack&&!twin&&!split&&id!=='M18'
    const opposite=!!(b!==target&&(split||id==='M18'||b.pos>(tokens.length-1)*.5||tracks[other]===b.pos-1))
    const isFar=b.pos>(tokens.length-1)*.5
    const single=split||outsideOnly.has(id)||id==='D26'&&isFar===flips
    const platform=b.island?single?'single':id==='702'?(dir>0?'shared':'paired'):
      shared?'shared':stack||twin||id==='M18'?'paired':'single':'side'
    let boards:[string,string?]=[all]
    if(yard){
      const j=bays.indexOf(b)
      const service=yard[flips?yard.length-1-j:j]
      boards=[service,service]
    }else if(id==='702'){
      boards=b.island?['7X','7']:['7']
    }else if(id==='M18'&&b.island){
      boards=['M','JZ']
    }else if(single&&b.island){
      boards=[id==='D26'?'BQ':all]
    }else if(twin||stack&&b.island){
      boards=groups??[all,all]
      if(id==='A34'&&direction*(opposite?-1:1)<0)boards=['E','AC']
      if(id==='D26')boards=isFar!==flips?['S','BQ']:['BQ','BQ']
    }else if(bays.length===3&&groups){
      boards=b.island?[groups[1],groups[1]]:[groups[0]]
    }else if(shared)boards=[all,all]
    const firstRight=single&&b.island?b.pos>tracks[b===target?riding:other]:shared?!flips:!isFar
    return {left,right,opposite,island:b.island,inward:b.island?isFar?-1:1:b.inward,
      level:index,slot:b.slot,boards,platform,firstRight,
      direction:(id==='H01'?-1:id==='D26'?(single?1:-1):id==='702'?(b.slot===0?1:-1):direction*(opposite?-1:1)) as Dir}
  })
  decks.unshift(...decks.splice(bays.indexOf(target),1))
  // A three-platform stop may be staggered by service instead of
  // direction. Express trains share one physical island in both runs.
  const shift=site.stagger??0
  const stagger=pattern==='STTITTS'?shift*dir*(target.island?-1:1):shift
  return {pattern,index,stagger,rails,decks,other:rails[other],side,remnants,
    left:Math.min(cursor-offset,rails.at(-1)!-2.42),right:Math.max(-offset,rails[0]+2.42),
    separated:stack||riding===other||route==='SF'&&id==='D26'}
}
