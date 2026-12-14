import type {Course} from '../course.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {DominoBays} from './domino-bays.ts'
import {refinery} from './domino-refinery.ts'
import {towers} from './domino-towers.ts'
import {park} from './domino-park.ts'
import {piers} from './domino-piers.ts'

// Surveyed East River bulkhead, in metres east/south. The alongshore
// axis runs north from the little headland by the volleyball court.
export const quay=Math.atan2(.328,.945)
const dx=Math.sin(quay),dz=-Math.cos(quay)

const sites=new Map<number,number>([
  [1913.5,2289], // Filter, Pan & Finishing House
  [1970,2117.25],[1938,2196], // One South First and 280 Kent
  [1856.25,2438],[1883.75,2369.5],[1971.75,2399.75] // One Domino Square, plaza, 325 Kent
])
export function inDomino(x:number,z:number){
  return sites.get(x)===z
}
export function inDominoPlanting(x:number,z:number){
  const east=x-1786.5,south=z-2423
  const n=east*dx+south*dz,u=-east*dz+south*dx
  return n> -20&&n<406&&u> -3.4&&u<99||n>=406&&n<486&&u>15&&u<61
}

export function domino(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'Domino Park • Williamsburg waterfront')
  const bays=new DominoBays(b)
  const lights:((night:number)=>void)[]=[]
  b.onRail(d=>({x:1786.5+dx*d,z:2423+dz*d,y:0,dx,dz,yaw:-quay,pitch:0}),()=>{
    park(b)
    piers(b)
    lights.push(refinery(b,bays))
    towers(b,bays)
  })
  lights.push(bays.finish())
  const update=(_seconds:number,night:number)=>{for(const set of lights)set(night)}
  update(0,0)
  const group=b.finish().group
  group.traverse(o=>{o.castShadow=false})
  return {group,update,dispose(){group.removeFromParent();b.dispose()}}
}
