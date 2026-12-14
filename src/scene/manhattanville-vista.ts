import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {Bays,broadway} from './manhattanville-vista-detail.ts'
import {boulevard} from './manhattanville-vista-broadway.ts'
import {colleges} from './manhattanville-vista-colleges.ts'
import {campus} from './manhattanville-vista-campus.ts'
import {housing} from './manhattanville-vista-housing.ts'
import {morningside} from './manhattanville-vista-heights.ts'

// Only replace the matching survey records, so the Broadway walk-ups
// still screen the lower stories from a platform-height camera.
const sites=new Map<number,number>([
  // Riverside, Andersen and Claremont
  [2286.5,-8574],[2431,-8658.75],[2350.5,-8514.5],
  // Grant, Morningside Gardens and Manhattanville Houses
  [2671.25,-8863.25],[2631.5,-8790.75],[2588.25,-8703],
  [2552.25,-8637.5],[2799.25,-9060],[2818.5,-9124],
  // Columbia's Manhattanville campus
  [2635.5,-8995.75],[2658,-9134],[2649.5,-9060],
  // West 122nd Street, Teachers College and Northwest Corner
  [2501.75,-8570.25],[2529.25,-8554.75],[2558.75,-8538],
  [2458.25,-8433],[2364.75,-8353],
  // 3333 Broadway
  [2801.5,-9488.5],[2752.75,-9494],[2832.25,-9450],[2721.25,-9479.5],
  [2777.5,-9444.75],[2715.75,-9465],[2825.75,-9403.25]
])
export function inManhattanville(x:number,z:number){
  return sites.get(x)===z
}

export function manhattanville(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Broadway • Manhattanville'
  const b=new Batch(c,kit,'Manhattanville • 125 St')
  const bays=new Bays(b)
  broadway(b,()=>{
    morningside(b,bays)
    housing(b,bays)
    campus(b,bays)
    colleges(b,bays)
    boulevard(b)
  })
  const lights=bays.finish()
  lights(0)
  b.group.position.y=-streetElevation('116')
  group.add(b.finish().group)
  group.traverse(o=>{o.castShadow=false})
  return {
    group,
    update(_seconds:number,night:number){lights(night)},
    dispose(){group.removeFromParent();b.dispose()}
  }
}
