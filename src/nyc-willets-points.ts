import type {PointPlan} from './nyc-station-points.ts'

// Read toward Flushing. Pair 0 is 1–M, pair 1 is M–2. The west
// approach alternates two scissors and two singles, with only the
// two eastbound diagonals between the platforms and Flushing Creek.
// Distances are estimates past the end of the passenger platforms.
export const willetsPoints:PointPlan[]=[
  {id:'702',end:-1,pair:0,near:152,far:198},
  {id:'702',end:-1,pair:1,near:102,far:148,single:'west'},
  {id:'702',end:-1,pair:0,near:55,far:98},
  {id:'702',end:-1,pair:1,near:4.3,far:51,single:'east'},
  {id:'702',end:1,pair:1,near:4.3,far:65.5,single:'east'},
  {id:'702',end:1,pair:0,near:72.8,far:119.3,single:'east'}
]

// Projected MTA DOS track-network endpoints at 74 St, referenced to
// the station midpoint. On this timetable the 7X turns local here.
const flushing={near:102.83,far:168.86}
const manhattan={near:174.94,far:240.28}
export const jacksonPoints:PointPlan[]=[
  {id:'710',end:-1,pair:1,midpoint:true,near:174.60,far:237.26,single:'west'},
  {id:'710',end:-1,pair:0,midpoint:true,near:114.83,far:169.69,single:'east'},
  {id:'710',end:1,pair:1,midpoint:true,...flushing,single:'west',running:'NYC7X',runningDir:-1},
  {id:'710',end:1,pair:0,midpoint:true,...manhattan,single:'east',running:'NYC7X',runningDir:1}
]

export function jacksonCrossover(d:number,dir:number){
  return dir>0?{a:d-manhattan.far,z:d-manhattan.near}:{a:d+flushing.near,z:d+flushing.far}
}
