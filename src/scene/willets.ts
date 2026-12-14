import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {creekBanks} from './willets-water.ts'
import {parking} from './willets-paving.ts'
import {coronaStock} from './willets-stock.ts'
import {passerelle} from './willets-passerelle.ts'
import {coronaDepot} from './willets-depot.ts'

export function willets(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Mets–Willets Point • Roosevelt Avenue'
  const b=new Batch(c,kit,'Shea Road & Corona Yard')
  const lights=parking(b)
  creekBanks(b)
  coronaDepot(b)
  passerelle(b)
  const stock=coronaStock(b)
  b.group.position.y=-streetElevation('702')
  group.add(b.finish().group)
  group.traverse(o=>{o.castShadow=false})
  return {group,update(seconds:number,night:number){lights(night);stock.update(seconds)},
    dispose(){group.removeFromParent();stock.dispose();b.dispose()}}
}
