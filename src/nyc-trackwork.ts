// Distances are measured south along the trunk, even on northbound trips.
// At Canal Street the two Broadway itineraries have different continuations.
import type {Course,Platform} from './course.ts'
import {dekalbAt,dekalbGrade} from './nyc-dekalb.ts'
import {columbusAt,columbusGrade} from './nyc-columbus-fork.ts'
import {queensPlazaAt,queensPlazaGrade} from './nyc-queens-plaza.ts'
import {elGap} from './nyc-unlaid.ts'
import {pwElevation} from './nyc-westchester-yard.ts'
import {wtElevation} from './nyc-wakefield.ts'
import {dyreGrade} from './nyc-dyre.ts'
import {bedfordLevel,indTailCuts} from './nyc-ind-tails.ts'
import {bedfordPark,join,level,lowerHeight} from './nyc-bedford-park.ts'
import {pitkinAt,pitkinCuts,pitkinLevel} from './nyc-pitkin.ts'
import {libertyCuts} from './nyc-liberty.ts'
import {rockawayCuts} from './nyc-rockaway-junction.ts'
import {flatbushAt,flatbushGrade} from './nyc-flatbush.ts'
import {lex63At,lex63Height,westEnd} from './nyc-lex63.ts'
import {rogersAt,rogersGrade} from './nyc-rogers.ts'
import {coronaGrade,coronaCuts} from './nyc-corona-yard.ts'
import {inwoodForks,northYards} from './nyc-inwood-yard.ts'
import {indInwood} from './nyc-ind-inwood.ts'
import {upperWest} from './nyc-broadway-yard.ts'
import {mix,smoothstep} from './lines.ts'
import {bergenLevel,bergenNorth,bergenSouth,disused,localLift} from './nyc-disused.ts'
import {parkBore} from './nyc-culver-bend.ts'
import {broadwayTurn} from './nyc-herald-points.ts'
import {northLex,murray} from './nyc-grand-tracks.ts'
import {pointProgress} from './nyc-crossovers.ts'

export const stubEnd=3606
export const throat=3379
export const splitStart=3184
export const splitEnd=3430
// All four Lexington roads share the floor through the N402 switches.
// The express tunnel dips between the outer roads after the last heels.
export const lexJoin=-478,lexLevel=-238
export const broadwayJoin=-2102
export const eighthEnd=-641
export const tubes=[1808,3882] as const
export const crossover=[-broadwayTurn.far,-broadwayTurn.near] as const
const nSwitch={a:crossover[0],z:crossover[1]}
// Keep the N on the local through the scenery handoff at 42 St.
const localNorth=-300

const origins:Record<string,number>={'634':1556,'629':-1430,'R11':-3218,'L01':-560}
export function trunk(c:Course,d:number){
  const base=c.line.nyc?.origin??origins[c.line.stops[0].code]??0
  return base+(c.dir>0?d:c.length-d)
}
export function chain(c:Course,u:number){
  return c.dir*(u-trunk(c,0))
}
export function localRise(id:string){return id==='633'?.488:id==='632'?.364:0}

export function fourWide(c:Course){
  return /^NYC(4|5|6X?)$/.test(c.line.code)
}
export function splitBroadway(c:Course){
  return /^NYC[NQRW]$/.test(c.line.code)
}

export function expressDrop(u:number){
  return 6.7*(1-smoothstep(lexJoin,lexLevel,u))
}

// Return the physical rails on the *specified* side of a junction. The
// caller building a strip needs the same number on both ends of that strip.
export function paired(c:Course,d:number,branch=d){
  if(c.line.code==='NYCFX'){
    const carroll=disused(c).carroll
    if(carroll!==undefined){
      const u=(branch-carroll)*c.dir
      if(u>bergenNorth&&u<bergenSouth)return [0,-3.86]
    }
    const [a,z]=parkBore(c)
    if(branch>a&&branch<z)return [0,-3.86]
  }
  const u=trunk(c,d),v=trunk(c,branch)
  if(fourWide(c)&&v<lexJoin&&v>=-1690){
    return [0,-3.86-(c.line.code.startsWith('NYC6')?7.72*smoothstep(lexJoin-95,lexJoin,u):0)]
  }
  if(fourWide(c)&&v>=lexJoin&&v< -80){
    // The nearest scene may already be 51 St on a local run. Keep the
    // four-road section up to the portal on both branches.
    return lexRoads(northLex,-u,c.dir,c.line.code.startsWith('NYC6')?0:1)
  }
  if(splitBroadway(c)&&c.line.code!=='NYCQ'&&v<broadwayJoin&&v>-2410){
    const separation=3.86+7.72*smoothstep(-2410,broadwayJoin,u)
    return [0,-separation]
  }
  if(c.line.code==='NYCL'&&v>=1680&&v<=3974){
    // Twin tubes. Interpolate the measured centre separation through the
    // curve at the Manhattan end, river crossing and approach to Bedford.
    const gap=3.86+5.28*smoothstep(1680,1850,u)
      -.31*smoothstep(2300,2530,u)-.66*smoothstep(3330,3490,u)+1.46*smoothstep(3490,3974,u)
    return [0,-gap]
  }
  if(c.line.code==='NYCN'&&v>=localNorth&&v<=crossover[1]){
    const gap=broadwayGap(u),shift=gap*switchProgress(u)
    return [shift,shift-gap,shift-gap-3.86,shift-2*gap-3.86]
  }
}

export function switchProgress(u:number){return pointProgress(nSwitch,u)}
// The local rails still converge through the first lead curve. Use
// their actual separation for the moving N and its oncoming partner.
export function broadwayGap(u:number){
  return mix(10.47,3.86,pointProgress({a:94,z:94+broadwayTurn.flare},-u))
}
export function nDisplacement(u:number){return broadwayGap(u)*(switchProgress(u)-1)}
export function switching(c:Course,d:number){
  const u=trunk(c,d)
  return c.line.code==='NYCN'&&u>localNorth&&u<crossover[1]
}

function pitch(rows:number[][],u:number,j:number){
  if(u>=rows.at(-1)![0])return rows.at(-1)![j]
  if(u<=rows[0][0])return rows[0][j]
  let i=0
  while(i+2<rows.length&&rows[i+1][0]<u)i++
  const p=rows[i],q=rows[i+1]
  const prev=rows[i-1]??p,next=rows[i+2]??q
  const t=(u-p[0])/(q[0]-p[0]),delta=q[j]-p[j]
  const a=delta*(p[j]-prev[j])>0?(q[j]-prev[j])/(q[0]-prev[0]):0
  const b=delta*(next[j]-q[j])>0?(next[j]-p[j])/(next[0]-p[0]):0
  return Math.max(3.86,mix(p[j],q[j],t*t*(3-2*t))+(q[0]-p[0])*t*(1-t)*(a*(1-t)-b*t))
}

export function murrayOffsets(c:Course,d:number,player:number){
  if(!fourWide(c))return
  const u=trunk(c,d)
  if(u<80||u>728)return
  return lexRoads(murray,u,c.dir,player)
}

function lexRoads(rows:number[][],u:number,dir:number,player:number){
  const first=pitch(rows,u,dir>0?1:3),second=first+pitch(rows,u,2)
  const result=[0,-first,-second,-second-pitch(rows,u,dir>0?3:1)]
  const center=result[player]
  return result.map(x=>x-center)
}

// The local platform hump is modest. The inner rails keep their elevation
// as the locals rise through 28 St and towards the north half of 33 St.
// These vertical excursions are estimates. NYCT's published LRS is 2D.
export function hump(u:number){
  return localRise('632')*smoothstep(612,728,u)*(1-smoothstep(771,865,u))+
    localRise('633')*smoothstep(966,1082,u)*(1-smoothstep(1242,1358,u))
}
export function ramp(u:number){
  // Shared upper throat. Interior tracks descend to the bridge branch.
  return 5.52*smoothstep(splitStart,splitEnd,u)
}
export function outerRail(i:number){return i===0||i===3}
export function railElevation(c:Course,d:number,index:number,branch=d){
  if(index===1){
    const st=bedfordPark(c)
    if(st){
      const s=(branch-st.d)*c.dir
      if(s>=join&&s<level)return lowerHeight((d-st.d)*c.dir)
    }
  }
  if(c.line.code==='NYC5'){
    const height=dyreGrade(c,d,index,branch)
    if(height)return height
  }
  if(c.line.code==='NYC2'){
    const height=wtElevation(c,d,index)
    if(height)return height
  }
  if(c.line.code==='NYC6'||c.line.code==='NYC6X'){
    const height=pwElevation(c,d,index)
    if(height!==undefined)return height
  }
  if(c.line.code==='NYC7'||c.line.code==='NYC7X')return coronaGrade(c,d,index,branch)
  const flatbush=flatbushAt(c,branch)
  if(flatbush)return flatbushGrade(flatbush,d,index,branch)
  const leads=pitkinAt(c,branch)
  if(leads)return index===1||index===4?0:pitkinLevel((d-leads.base)*c.dir)
  const lex=index===1&&lex63At(c,branch)
  if(lex){
    const u=(lex.st.d-branch)*c.dir
    if(u<westEnd||u>lex.st.half)return lex63Height(lex,(lex.st.d-d)*c.dir)
  }
  const dekalb=dekalbAt(c,branch)
  const circle=columbusAt(c,branch)
  if(circle)return columbusGrade(circle,d,index,branch)
  const queens=queensPlazaAt(c,branch)
  if(queens)return queensPlazaGrade(queens,d,index,branch)
  if(dekalb)return dekalbGrade(dekalb,d,index,branch)
  const rogers=rogersAt(c,branch)
  if(rogers)return rogersGrade(rogers,d,index,branch)
  if(c.line.code==='NYCF'||c.line.code==='NYCG'||c.line.code==='NYCFX'){
    const express=c.line.code==='NYCFX'
    if(outerRail(index)!==express)return 0
    const st=c.nearestScenery(branch)
    if(st.nyc?.id==='G33')return bedfordLevel(c,st,d,branch)
    if(st.nyc?.id!=='F21'||(branch-st.d)*c.dir<bergenSouth)return 0
    return (express?-1:1)*bergenLevel((d-st.d)*c.dir)
  }
  if(/^NYC[123]$/.test(c.line.code)){
    const crest=disused(c).crest
    if(crest!==undefined&&Math.abs(d-crest)<168)
      return ((outerRail(index)?1:0)-(c.line.code==='NYC1'?1:0))*localLift(d-crest)
  }
  const u=trunk(c,d)
  if(fourWide(c)&&trunk(c,branch)>=lexJoin&&u<lexLevel){
    if((c.line.code==='NYC4'||c.line.code==='NYC5'))return outerRail(index)?expressDrop(u):0
    return outerRail(index)?0:-expressDrop(u)
  }
  if((c.line.code==='NYC4'||c.line.code==='NYC5'))return outerRail(index)?hump(u):0
  if(c.line.code.startsWith('NYC6'))return outerRail(index)?0:-hump(u)
  if((c.line.code==='NYCR'||c.line.code==='NYCW')&&!outerRail(index)&&trunk(c,branch)<throat)return -ramp(u)
  if((c.line.code==='NYCN'||c.line.code==='NYCQ')&&outerRail(index)&&trunk(c,branch)<throat)return ramp(u)
  return 0
}

export function innerVoid(c:Course,d:number){
  const u=trunk(c,d)
  return (c.line.code==='NYCR'||c.line.code==='NYCW')&&u>=throat&&u<stubEnd
}
export function trackCuts(c:Course){
  if(c.line.code==='NYC7'||c.line.code==='NYC7X')return coronaCuts(c)
  const marks=fourWide(c)?[211,268,377,504,684,733,lexJoin,lexLevel]:
    splitBroadway(c)?[broadwayJoin,...crossover,splitStart,throat,splitEnd,stubEnd]:
      c.line.code==='NYCL'?[eighthEnd,...tubes]:[]
  const cuts=marks.map(u=>chain(c,u))
  if(c.line.code==='NYCFX'){
    const carroll=disused(c).carroll
    if(carroll!==undefined)for(const u of [bergenNorth,bergenSouth])cuts.push(carroll+c.dir*u)
    cuts.push(...parkBore(c))
  }
  if(c.line.code==='NYC1'){
    cuts.push(...upperWest(c)?.cuts??[])
    for(const p of inwoodForks(c))cuts.push(p.a,p.z)
    for(const p of northYards(c))cuts.push(...p.cuts)
  }
  const inwood=indInwood(c)
  if(inwood)cuts.push(...inwood.cuts)
  indTailCuts(c,cuts)
  pitkinCuts(c,cuts)
  libertyCuts(c,cuts)
  rockawayCuts(c,cuts)
  const gap=elGap(c)
  if(gap)for(const u of [gap.start,gap.end])cuts.push(gap.mark+c.dir*u)
  return cuts
}

// An express station in the game has through platforms nearby that are
// absent from its stop list. At these locations the services have separate
// vertical profiles, even though they share the same horizontal reference.
export function gradeBase(st:Platform){
  return st.nyc?.id==='633'?localRise('633'):st.nyc?.id==='632'?localRise('632'):0
}
