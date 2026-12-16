import test from 'node:test'
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {pelhamControls} from '../src/scene/pelham-locals.ts'
import {liftMouth,ride} from './paid-lift.mjs'
import {crossing,point} from './paid-crossing.mjs'

const sidePlatforms=['618','617','616','615','614']
for(const id of sidePlatforms)for(const dir of [1,-1]){
  test('Pelham · separate controls and exits · '+id+' · '+dir,t=>{
    const exam=crossing(t,id,'6',dir),{state,path,data}=exam
    const {main}=state
    exam.tracks()
    assert.equal(data.plan.rails.length,3)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.length,0)
    const cars=hubLifts(state)
    assert.equal(cars.length,id==='615'?2:0)
    for(const ctx of main.ctx){
      const {s,gate,axis,car,half}=pelhamControls(main,ctx)
      const at=(d,x=0)=>position(axis,d,x)
      const entrance=car?-1.5935:0
      const approach=at(0,entrance).v
      const aisle=point(s*7.232,approach)
      path('platform length',[point(s*5.879,-65.143),point(s*5.879,65.143)],true)
      path('fare line',[aisle,at(gate-1.141,entrance)],true)
      path('front of gates',[at(.981,-half+.798),at(.981,half-.798)],true)
      const start=local(main.axis,at(gate-1.141,entrance))
      const stopped=data.nyc.walk(start.d,start.x,0,s*main.axis.c*4,0)
      const actual=local(axis,position(main.axis,stopped.d,stopped.x))
      assert.ok(actual.d<gate-.891)
      if(!car)continue
      assert.equal(car,s>0?'EL515':'EL516')
      const lift=cars.find(l=>l.spec.code===car)
      const v=liftMouth(lift)
      path('to elevator',[aisle,at(.998,entrance),at(.998,half-1.756),v],true)
      const up=ride(exam,lift,false,true)
      const {axis:shaft,rise,depth}=lift.spec
      path('sidewalk landing',[up,position(shaft,depth+3.177,0,rise)],true)
      ride(exam,lift,true,true)
    }
  })
}
