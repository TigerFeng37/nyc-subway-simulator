import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {bank} from './marcy-bank.ts'

export function inMarcy(x:number,z:number){
  return x===2320.5&&z===2751.75||x===2371.5&&z===2776.25
}

export function marcy(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Williamsburg • Broadway'
  const b=new Batch(c,kit,'Marcy Avenue • Broadway and Driggs')
  const lights=bank(b)
  b.group.position.y=-streetElevation('M16')
  group.add(b.finish().group)
  group.traverse(o=>{o.castShadow=false})
  return {
    group,
    update(_seconds:number,night:number){lights(night)},
    dispose(){group.removeFromParent();b.dispose()}
  }
}
