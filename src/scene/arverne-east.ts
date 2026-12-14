import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import type {Surfaces} from './materials.ts'
import {ShoreBatch} from './arverne-surfaces.ts'
import {rockawayShore} from './arverne-shore.ts'
import {preserve} from './arverne-preserve.ts'
import {edgemere} from './arverne-edgemere.ts'
import {lighthouseSchool} from './arverne-school.ts'
import {welcomeCenter} from './arverne-center.ts'
import {atlanticOcean} from './arverne-surf.ts'
export {arverneGround,arverneBuilding,arvernePlanting} from './arverne-coast.ts'

export function arverneEast(c:Course,kit:Surfaces){
  const group=new T.Group(),b=new ShoreBatch(c,kit,'Atlantic shore')
  group.name='Arverne East and Edgemere'
  b.group.position.y=-streetElevation('H08')
  const sea=atlanticOcean()
  b.group.add(sea.mesh)
  rockawayShore(b)
  preserve(b)
  welcomeCenter(b)
  lighthouseSchool(b)
  edgemere(b)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  group.add(b.group)
  const update:typeof sea.update=(seconds,night,sun)=>{
    sea.update(seconds,night,sun)
    b.lights(night)
  }
  return {group,update,dispose(){
    group.removeFromParent();sea.dispose();b.dispose()
  }}
}
