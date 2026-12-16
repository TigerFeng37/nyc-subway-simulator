// Track coordinates in metres east of Mets–Willets Point. The 7X passes
// over 111 St without acquiring another scheduled or selectable stop.
import type {Course,Track,TrackStop} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {willetsDistance} from './nyc-flushing.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {jacksonCrossover} from './nyc-willets-points.ts'

export const coronaWest=-1450.5,coronaEnd=-309,coronaStation=-880,coronaHalf=87.5
export const layup=-1127,diverge=-599,overpass=5.84,yardHalf=1.93
const merge=-749
export const westEnd=coronaStation-coronaHalf,eastEnd=coronaStation+coronaHalf

export function coronaProfile(profile:Track['profile'],mark:number,dir:number){
  profile.push([mark-dir*coronaStation,22.4,coronaHalf+4])
  profile.sort(([a],[b])=>a-b)
  return (d:number)=>flyover((mark-d)*dir)
}

export function flyover(s:number){
  return overpass*smoothstep(coronaWest+29,layup-9,s)*(1-smoothstep(-697,coronaEnd,s))
}

// The yard pair diverges from the outer tracks at the station's east
// throat. Start the descent after those switches. Both yard roads have
// the same profile through the crossover on the incline.
export function yardDrop(s:number){
  const r=21,run=diverge-merge
  const v=Math.min(run,Math.max(0,s-merge))
  return 6.341*(v<r?v*v/(2*r):v-r/2)/(run-r/2)
}

export function coronaGround(s:number){
  const west=mix(14,14.6,smoothstep(coronaWest,westEnd,s))
  return mix(west,3,smoothstep(eastEnd,-454,s))
}

export function spread(s:number){
  return 3.86+1.93*smoothstep(coronaWest+29,layup,s)+1.359*smoothstep(-366,-134,s)
}
export const median=(s:number)=>-3.289*smoothstep(-366,-134,s)

// Shift the active rail as the approaches broaden towards the World's
// Fair platforms. A heading change has the same sign in either direction.
function coronaHeading(s:number,express:boolean,dir:number){
  if(s<coronaWest-1||s> -132)return 0
  const delta=express?median(s+1)-median(s-1):dir*(spread(s-1)-spread(s+1))
  return Math.atan(delta/2)
}

// Keep M straight while the local tracks open around the two islands.
// At 74 St the driver actually changes direction at the blades of the
// selected turnout, while all three through roads stay on Roosevelt Av.
export function flushingHeading(points:TrackStop[],express:boolean,dir:number){
  const mets=points.find(p=>p.nyc?.id==='702')
  if(!mets)return
  // Both runs use the local tracks at 61 St on the selected timetable.
  // At Junction Blvd the express is already on the middle track.
  const islands=points.filter(p=>p.nyc?.id==='712'||!express&&p.nyc?.id==='707')
  const jackson=points.find(p=>p.nyc?.id==='710')
  const cross=express&&jackson?jacksonCrossover(jackson.d,dir):undefined
  const island=(st:TrackStop,d:number)=>{
    const extra=-st.nyc!.decks!.rails[1]-trackPitch
    return extra*(1-smoothstep(0,199,Math.abs(d-st.d)-st.span!/2))
  }
  return (d:number)=>{
    if(cross&&d>cross.a-1&&d<cross.z+1)
      return Math.atan(dir*trackPitch*(pointProgress(cross,d+1)-pointProgress(cross,d-1))/2)
    for(const st of islands)if(Math.abs(d-st.d)<300)
      return Math.atan((island(st,d+1)-island(st,d-1))/2)
    return coronaHeading((mets.d-d)*dir,express,dir)
  }
}

export function coronaOffsets(c:Course,d:number,branch:number){
  const q=willetsDistance(c,branch)
  if(q<coronaWest||q> -99.55)return
  const s=willetsDistance(c,d),w=spread(s)
  const center=median(s)
  if(c.line.code==='NYC7X')return [w+c.dir*center,0,-w+c.dir*center]
  if(q>layup&&q<diverge)return [0,-3.86,-7.72,-11.58]
  return [0,-w-c.dir*center,-2*w]
}

export function coronaGrade(c:Course,d:number,index:number,branch:number){
  const q=willetsDistance(c,branch)
  if(q<=coronaWest||q>=coronaEnd)return 0
  const s=willetsDistance(c,d)
  if(c.line.code==='NYC7X')return index===1?0:-flyover(s)
  if(q>layup&&q<diverge)return index===1||index===2?-yardDrop(s):0
  return index===1?flyover(s):0
}

export function coronaCuts(c:Course){
  const st=c.scenery.find(q=>q.nyc?.id==='702')
  if(!st)return []
  return [coronaWest,layup,westEnd,coronaStation-67,coronaStation+67,eastEnd,-789,merge,-743,-701,
    diverge,coronaEnd].map(s=>st.d-c.dir*s)
}
