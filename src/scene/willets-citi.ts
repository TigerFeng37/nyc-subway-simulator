import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {homePlate} from './willets-citi-front.ts'
import {fieldLights} from './willets-citi-details.ts'
import {outfield} from './willets-citi-outfield.ts'
import {grandstand} from './willets-citi-bowl.ts'
import {plaza} from './willets-citi-plaza.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// The 2009 city footprint borrows the field as well as the stands.
export function inCitiField(x:number,z:number){
  return x===12168&&z===-2450.5
}

export function citiField(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Citi Field • Mets–Willets Point'
  const b=new Batch(c,kit,'Citi Field • Jackie Robinson Rotunda')
  const lighting=fieldLights(b)
  homePlate(b)
  grandstand(b)
  const screens=outfield(b)
  plaza(b)
  lighting(0);screens(0)
  b.group.position.y=-streetElevation('702')
  group.add(b.finish().group)
  group.traverse(o=>{o.castShadow=false})
  return {
    group,
    update(_seconds:number,night:number){lighting(night);screens(night)},
    dispose(){group.removeFromParent();b.dispose()}
  }
}
