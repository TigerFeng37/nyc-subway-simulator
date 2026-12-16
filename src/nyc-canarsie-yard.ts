// The third road at East 105 St continues into Canarsie Yard. A pair
// of scissors connects it to the Manhattan-bound track. At the south
// toe it splits into two ladders, not a merge into the revenue track.
import type {Course} from './course.ts'

export const ayToe=-290.8,ayAnchor=-191,oldSpur=51864937
export const ayThroat={id:'L28',end:-1,pair:1,midpoint:true,near:142.93,far:186.47} as const
export function canarsieU(c:Course,d:number){
  return c.line.code==='NYCL'?(c.dir>0?d-c.length:-d):Infinity
}
export function yardReach(c:Course,d:number,pad=0){
  const u=canarsieU(c,d)
  if(u<ayToe-pad||u>82+pad)return 0
  // Let the roofs on either side of the diagonal spur remain. The
  // narrow north end widens rapidly just beyond the junction.
  if(u< -268-pad)return 23
  if(u< -251-pad)return 47
  if(u< -156+pad)return 173
  if(u< -47+pad)return 112
  if(u<22+pad)return 83
  return 65
}
