import type {PointPlan} from './nyc-station-points.ts'

// North from 34 St. The DOS A-121/123 and A-135/137 diagonals run
// between 186.9 and 211.6 m. Include the lead curves each side of
// these ties so the N reaches the turn without a sudden yaw change.
export const broadwayTurn={near:170.74,far:227.74,flare:96}
const bmt={id:'R17',end:1,midpoint:true,near:broadwayTurn.near,far:broadwayTurn.far} as const
// The IND platform ends are staggered. Reference all six locations
// from their common northern limit, 118.95 m beyond the midpoint.
const sixth=(pair:number,a:number,z:number,single?:'east'|'west'):PointPlan=>
  ({id:'D17',end:1,pair,near:a-118.95,far:z-118.95,single})
export const heraldPoints:PointPlan[]=[
  {...bmt,pair:0},{...bmt,pair:2},
  {id:'R17',end:1,midpoint:true,pair:1,near:243.91,far:268.43,single:'east'},
  sixth(1,142.21,177.18),
  sixth(0,212.23,245.49,'east'),sixth(2,212.15,245.49,'west'),
  sixth(1,280.47,314.71),
  sixth(0,356.01,405.62,'west'),sixth(2,356.16,405.79,'east')
]
