// A single rigid district unlike the separately streamed running tracks.
// All station scenarios share the same survey for the two yards.
import type {Course} from '../course.ts'
import {coneySite} from '../nyc-coney.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {inactiveApproach} from './outdoor-coney-approach.ts'
import {parkedCars} from './outdoor-coney-stock.ts'
import {yardTrack} from './outdoor-coney-yard.ts'
import {yardShops} from './outdoor-coney-shops.ts'
import {coneyRoads} from './outdoor-coney-road.ts'
import {coneyCreek} from './outdoor-coney-creek.ts'
import {coneyPark} from './outdoor-coney-park.ts'

export function coneyYard(c:Course,kit:Surfaces){
  const p=coneySite(c)!
  const b=new Batch(c,kit,'Coney Island • West End, Sea Beach and Stillwell yards')
  inactiveApproach(b,p)
  yardTrack(b)
  parkedCars(b)
  const lamps=yardShops(b)
  const traffic=coneyRoads(b)
  coneyCreek(b)
  const park=coneyPark(b)
  b.finish()
  const group=b.group
  group.traverse(q=>{q.castShadow=false;q.receiveShadow=false})
  return {group,update(seconds:number,night:number){
    lamps(night);traffic.update(seconds);park.update(seconds,night)
  },dispose(){park.dispose();traffic.dispose();b.dispose()}}
}
