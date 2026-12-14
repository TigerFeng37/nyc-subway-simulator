import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'
import {sacredHearts,starOfTheSea} from './smith-court.ts'
import {huntington} from './smith-huntington.ts'

export function onCourtStreet(x:number,z:number){
  return x===-679.5&&z===6483.5||x===-696.5&&z===6505.25||x===-568.75&&z===6687||
    x===-986.25&&z===5880.25
}

export function smithVista(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Carroll Gardens • Court Street & Culver Viaduct'
  const church=new Batch(c,kit,'St Mary Star of the Sea')
  const clock=starOfTheSea(church)
  church.group.rotation.y=-.35
  church.group.position.set(-685,-streetElevation('F22'),6482)
  group.add(church.finish().group)
  const hicks=new Batch(c,kit,'Sacred Hearts and St Stephen')
  sacredHearts(hicks)
  hicks.group.rotation.y=-.348
  hicks.group.position.set(-1008.5,-streetElevation('F22'),5898.24)
  group.add(hicks.finish().group)
  const loft=new Batch(c,kit,'300 Huntington Street')
  const lights=huntington(loft)
  loft.group.position.y=-streetElevation('F22')
  group.add(loft.finish().group)
  group.traverse(o=>{o.castShadow=false})
  return {
    group,
    update(seconds:number,night:number,sun?:ReturnType<typeof solarPosition>){
      lights(night)
      clock.set(sun?.timestamp??Date.UTC(2026,5,21,15,0,seconds))
    },
    dispose(){group.removeFromParent();clock.dispose();church.dispose();hicks.dispose();loft.dispose()}
  }
}
