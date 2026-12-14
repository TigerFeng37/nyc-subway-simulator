import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import type {Surfaces} from './materials.ts'
import {TennisBatch} from './willets-tennis-shell.ts'
import {tennisGrounds} from './willets-tennis-courts.ts'
import {centerSurfaces} from './willets-tennis-finish.ts'
import {arthurAshe,louisArmstrong} from './willets-tennis-stadiums.ts'

// The playing courts follow the promenade axis, 23.72° west of north.
// Keep the separate LIRR, Corona Yard and operations buildings outside.
const east=12058.5,south=-1657.5,yaw=.414,cs=Math.cos(yaw),sn=Math.sin(yaw)

export function inTennisCenter(e:number,s:number){
  const x=(e-east)*cs-(s-south)*sn,z=(e-east)*sn+(s-south)*cs
  if(x< -200||z>211||z< -106)return false
  if(x< -85)return z> -17
  if(x<112)return z> -86
  if(z<6)return x<243
  return x<Math.min(321,356-.86*z)
}

export function tennisCenter(c:Course,kit:Surfaces){
  const group=new T.Group(),b=new TennisBatch(c,kit,'USTA • grounds')
  group.name='USTA Billie Jean King National Tennis Center'
  b.group.position.set(east,-streetElevation('702'),south)
  b.group.rotation.y=yaw
  const lights=centerSurfaces(b)
  tennisGrounds(b)
  arthurAshe(b)
  louisArmstrong(b)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  group.add(b.group)
  return {group,update(_elapsed:number,night:number){lights(night)},
    dispose(){group.removeFromParent();b.dispose()}}
}
