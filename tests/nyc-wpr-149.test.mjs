import test from 'node:test'
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hub149} from '../src/scene/wpr-149.ts'
import {liftMouth,ride} from './paid-lift.mjs'
import {crossing,point} from './paid-crossing.mjs'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'

for(const [route,dir] of [['2',1],['2',-1],['5',1],['5',-1]]){
  test('Third Avenue 149 · split platform controls · '+route+' · '+dir,t=>{
    const exam=crossing(t,'221',route,dir),{state,path,data}=exam
    const {main}=state
    exam.tracks()
    assert.equal(data.plan.rails.length,2)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.length,0)
    const cars=hubLifts(state)
    assert.equal(cars.length,2)
    assert.equal(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length,4)
    for(const ctx of main.ctx){
      const {s,gate,axis,car,x,half}=hub149(main,ctx)
      const at=(d,x=0)=>position(axis,d,x)
      const entrance=-1.749*s,approach=at(0,entrance).v
      const aisle=point(s*5.511,approach)
      path('platform length',[point(s*5.438,-66.143),point(s*5.438,66.143)],true)
      path('fare line',[aisle,at(gate-1.193,entrance)],true)
      path('front of gates',[at(.981,-half+.798),at(.981,half-.798)],true)
      const start=local(main.axis,at(gate-1.193,entrance))
      const stopped=data.nyc.walk(start.d,start.x,0,s*main.axis.c*4,0)
      const actual=local(axis,position(main.axis,stopped.d,stopped.x))
      assert.ok(actual.d<gate-.835)
      assert.equal(car,s>0?'EL129':'EL130')
      const lift=cars.find(l=>l.spec.code===car)
      const v=liftMouth(lift)
      path('to elevator',[aisle,at(.998,entrance),at(.998,x),v],true)
      const up=ride(exam,lift,false,true)
      const {axis:shaft,rise,depth}=lift.spec
      const center=position(shaft,depth/2,0)
      assert.ok(Math.abs(center.v+(s>0?12.56:9.17))<.001)
      assert.ok(Math.abs(center.u-(s>0?20.99:-16.01))<.001)
      path('upper landing',[up,position(shaft,depth+3.177,0,rise)],true)
      ride(exam,lift,true,true)
    }
  })
}
