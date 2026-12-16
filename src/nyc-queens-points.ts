// Queens Boulevard. Distances are in timetable north (towards Jamaica)
// from the platform midpoints. MTA DOS IND-D-* tie points, in metres.
import {sutphinScissors} from './nyc-archer.ts'
import type {PointPlan} from './nyc-station-points.ts'

export const boulevardPitch=4.07
export const forestIsland=9.7,unionIsland=9.25
export const parsonsIsland=8.493,parsonsPitch=4.19
// Keep the stair and lift enclosures clear of both edge strips.
export const hillsideIsland=8.117,hillsidePitch=3.76
export const forestSwitch={a:543.55,z:576.9}
export const forestThroat={a:170.5,z:215.36}
export const unionThroat={a:429.7,z:478.9}

const change={id:'G08',end:1,midpoint:true,near:forestSwitch.a,far:forestSwitch.z} as const
export const queensPoints:PointPlan[]=[
  // South of Continental only the D1/D3 scissors remain. The D2/D4
  // scissors and old center diagonal are grey on the reference map.
  {id:'G08',end:-1,midpoint:true,pair:0,near:148.85,far:199.77},
  {id:'G08',end:1,midpoint:true,pair:1,near:109.92,far:134.75,single:'east'},
  // 75 Avenue. Both switches straddle the descending lower-level fan.
  // The F takes one diagonal in each pair. Its cab and oncoming service
  // already supply these two rails even though the other legs stay idle.
  {...change,pair:0,single:'west',running:'NYCF'},
  {...change,pair:0,single:'east'},
  {...change,pair:2,single:'east',running:'NYCF'},
  {...change,pair:2,single:'west'},
  {id:'F06',end:-1,midpoint:true,pair:0,near:128.86,far:176.65},
  {id:'F06',end:1,midpoint:true,pair:2,near:132.44,far:178.02},
  {id:'F06',end:1,midpoint:true,pair:1,near:516.74,far:542.23,single:'west'},
  {id:'G07',end:-1,midpoint:true,pair:0,near:162.47,far:237.94},
  {id:'G06',end:1,midpoint:true,pair:0,...sutphinScissors},
  // Parsons Boulevard. On the west side only D1/D3 connect. On the
  // east side D4/D2 connect first, then the two express tracks.
  {id:'F03',end:-1,midpoint:true,pair:0,near:121.66,far:166.23},
  {id:'F03',end:1,midpoint:true,pair:2,near:133.06,far:184.59},
  {id:'F03',end:1,midpoint:true,pair:1,near:221.52,far:259.55},
  // Two parallel scissors on the curve off 169 Street. The separate
  // single D3→D4 diagonal follows, beyond the overlapping switches.
  {id:'F02',end:1,midpoint:true,pair:0,near:115.67,far:152.12},
  {id:'F02',end:1,midpoint:true,pair:2,near:115.37,far:151.71},
  {id:'F02',end:1,midpoint:true,pair:1,near:185.61,far:230.1,single:'east'}
]
