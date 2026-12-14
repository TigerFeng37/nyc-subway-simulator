// Distances are measured south along the trunk, even on northbound trips.
// At Canal Street the two Broadway itineraries have different continuations.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const stubEnd=3606
export const throat=3379
export const splitStart=3184
export const splitEnd=3430
export const lexJoin=-314,lexLevel=-80
export const broadwayJoin=-2102
export const eighthEnd=-641
export const tubes=[1808,3882] as const
export const crossover=[-319,-250] as const
export const ghost18=[1929,1996] as const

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
  const u=trunk(c,d),v=trunk(c,branch)
  if(fourWide(c)&&v<lexJoin&&v>=-1690){
    return [0,-3.86-(c.line.code.startsWith('NYC6')?7.72*smoothstep(-409,lexJoin,u):0)]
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
  if(c.line.code==='NYCN'&&v>=crossover[0]&&v<=crossover[1]){
    const shift=3.86*switchProgress(u)
    return [shift,shift-3.86,shift-7.72,shift-11.58]
  }
}

export function switchProgress(u:number){return smoothstep(crossover[0],crossover[1],u)}
export function switching(c:Course,d:number){
  const u=trunk(c,d)
  return c.line.code==='NYCN'&&u>crossover[0]&&u<crossover[1]
}

// LRS centre separations in plan, rounded off. The pairs part either
// side of the Murray Hill road tunnel. Ease back to the exact station
// offset at both ends, with no jump at the nearest-station boundary.
const murray=[
  [80,11.25,3.86,11.25],[114,13.1,4.91,11.24],[175,18.48,4.56,10.36],
  [230,17.81,6.78,9.02],[289,12.43,15.27,4.42],[330,8.86,16.63,3.93],
  [392,3.86,16.79,3.86],[492,3.86,16.39,3.86],[565,3.86,13.92,3.86],
  [652,3.86,10.38,3.86],[693,3.86,6.77,3.86],[728,3.86,3.86,3.86]
]

function pitch(u:number,j:number){
  let i=0
  while(i+2<murray.length&&murray[i+1][0]<u)i++
  const p=murray[i],q=murray[i+1]
  const prev=murray[i-1]??p,next=murray[i+2]??q
  const t=(u-p[0])/(q[0]-p[0]),delta=q[j]-p[j]
  const a=delta*(p[j]-prev[j])>0?(q[j]-prev[j])/(q[0]-prev[0]):0
  const b=delta*(next[j]-q[j])>0?(next[j]-p[j])/(next[0]-p[0]):0
  return Math.max(3.86,mix(p[j],q[j],t*t*(3-2*t))+(q[0]-p[0])*t*(1-t)*(a*(1-t)-b*t))
}

export function murrayOffsets(c:Course,d:number,player:number){
  if(!fourWide(c))return
  const u=trunk(c,d)
  if(u<80||u>728)return
  const first=pitch(u,c.dir>0?1:3),second=first+pitch(u,2)
  const result=[0,-first,-second,-second-pitch(u,c.dir>0?3:1)]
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
  const marks=fourWide(c)?[...ghost18,211,268,377,504,684,733,lexJoin,lexLevel]:
    splitBroadway(c)?[broadwayJoin,...crossover,splitStart,throat,splitEnd,stubEnd]:
      c.line.code==='NYCL'?[eighthEnd,...tubes]:[]
  return marks.map(u=>chain(c,u))
}

// An express station in the game has through platforms nearby that are
// absent from its stop list. At these locations the services have separate
// vertical profiles, even though they share the same horizontal reference.
export function gradeBase(st:Platform){
  return st.nyc?.id==='633'?localRise('633'):st.nyc?.id==='632'?localRise('632'):0
}
