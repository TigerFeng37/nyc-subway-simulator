import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {church,under} from '../src/scene/wtc-plan.ts'
import {ride,liftMouth} from './paid-lift.mjs'
import {crossing} from './paid-crossing.mjs'
import {close} from './atlas-station.mjs'

const lower=(d,x)=>position(church(under),d,x)
for(const [id,route] of [['228','3'],['A36','C'],['E01','E'],['R25','W']])for(const dir of [-1,1])
test('Dey St underpass lifts from '+route+' '+dir,t=>{
  const scene=crossing(t,id,route,dir)
  const {path,state}=scene
  const cars=hubLifts(state).filter(q=>q.spec.code==='EL726X'||q.spec.code==='EL727X')
  assert.equal(cars.length,2)
  for(const car of cars){
    close(car.spec.axis.h,under)
    close(car.spec.rise,-under)
    ride(scene,car,false,true)
    ride(scene,car,true,true)
  }
  const at=(code,up=false)=>liftMouth(cars.find(q=>q.spec.code===code),up)
  path('Dey St both ways',[at('EL726X'),lower(23.266,-10.311),lower(.218,-10.311),
    lower(.218,6.178),at('EL727X')],true)
  path('Oculus controls',[lower(.218,6.178),lower(.218,-14.919)],true)
  path('passage to Fulton',[lower(.218,6.178),lower(.218,111.354)],true)
  path('downtown platform',[at('EL726X',true),position(church(),16.856,-6.178),position(church(),16.856,-4.353)],true)
  path('uptown platform',[at('EL727X',true),position(church(),-6.178,4.353)],true)
})
