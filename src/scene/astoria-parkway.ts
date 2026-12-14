import type {Course} from '../course.ts'
import type {Surfaces} from './materials.ts'
import {Parkway} from './astoria-alignment.ts'
import {suspension} from './astoria-suspension.ts'
import {roadway} from './astoria-road.ts'
import {movingTraffic} from './astoria-traffic.ts'
import {roadside} from './astoria-streets.ts'
import {hoytPlayground,hoytStop} from './astoria-playground.ts'
import {hellGateBridge} from './astoria-hell-gate.ts'
import {hanac} from './astoria-hanac.ts'

export function astoriaParkway(c:Course,kit:Surfaces){
  const b=new Parkway(c,kit,'Astoria • RFK Bridge & Grand Central Parkway')
  const illuminate=suspension(b)
  hellGateBridge(b)
  const windows=hanac(b)
  const surface=roadway(b)
  roadside(b)
  hoytPlayground(b)
  hoytStop(b)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  const traffic=movingTraffic(b.group,kit)
  return {
    group:b.group,
    update(elapsed:number,night:number){
      surface.emissiveIntensity=night*.7
      illuminate(night)
      windows(night)
      traffic.update(elapsed,night)
    },
    dispose(){traffic.dispose();b.dispose()}
  }
}
