import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride} from './paid-lift.mjs'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const route of ['A','C'])for(const dir of [1,-1])test('A55 terminal, stairs P1–6 and elevators '+route+' '+dir,t=>{
  const visit=crossing(t,'A55',route,dir)
  const {state,data}=visit,{main}=state,{course,stop,plan}=data
  assert.equal(plan.rails.length,4)
  assert.equal(inspectCrossing(data).check(),12)
  assert.equal(visit.flights().A55,6)
  visit.tracks()
  for(const {deck} of main.ctx){
    const trains=[deck.left+.767,deck.right-.767].flatMap(x=>
      platformDepartures(course,stop,deck,x)?.trains.map(q=>q.route+' '+q.dir)??[])
    assert.deepEqual(trains.sort(),deck.uptown?['A -1','A2 -1','C -1']:['A 1','A2 1'])
    const stairs=main.flights.filter(q=>q.ctx.deck===deck&&q.o.rise)
    const ft=stairs.map(q=>Math.round((q.o.r-q.o.l-.214)/.03048))
    assert.deepEqual(ft,deck.uptown?[55,47,44]:[55,45,53])
    for(const q of stairs){
      const [a,b]=pair(main,q)
      visit.path('walk to N-128',[a,b,point(0,b.v,b.h),point(0,2.452,b.h)],true)
    }
  }
  const lifts=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
  assert.deepEqual(lifts.map(car=>car.spec.code),['EL343','EL342'])
  for(const car of lifts){
    ride(visit,car,false,true)
    ride(visit,car,true,true)
  }
  const [a,b]=lifts.map(car=>liftMouth(car,true))
  visit.path('elevator crossover',[a,b],true)
})
