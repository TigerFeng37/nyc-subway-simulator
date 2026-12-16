import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride} from './paid-lift.mjs'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const route of ['A','C'])for(const dir of [1,-1])test('A48 ramps, crossovers and elevators '+route+' '+dir,t=>{
  const visit=crossing(t,'A48',route,dir)
  const {state,data}=visit,{main}=state,{course,stop,plan}=data
  assert.equal(plan.rails.length,4)
  assert.equal(inspectCrossing(data).check(),24)
  visit.flights()
  visit.tracks()
  const stairs=main.flights.filter(q=>q.o.rise&&!q.axis)
  assert.equal(stairs.length,8)
  const ramps=main.flights.filter(q=>q.o.ramp)
  assert.equal(ramps.length,3)
  for(const r of ramps)assert.ok(Math.abs(r.from-r.to)*12<=r.o.z-r.o.a)
  const steps=main.flights.find(q=>q.axis&&!q.o.ramp)
  const [lo,hi]=pair(main,steps)
  for(const k of [-1,1]){
    for(const deck of main.ctx.map(p=>p.deck)){
      const trains=[deck.left+.767,deck.right-.767].map(x=>
        platformDepartures(course,stop,deck,x).trains.find(q=>q.dir===(deck.uptown?-1:1)).route)
      assert.deepEqual(trains.sort(),['A','C'])
      const branches=stairs.filter(q=>q.ctx.deck===deck&&pair(main,q)[0].v*k>0)
      const [[a,b],[d,e]]=branches.map(q=>pair(main,q))
      if(k>0){
        const [r,s]=pair(main,ramps[2])
        visit.path('Fulton Park circuit',[a,b,point(r.u,b.v,b.h),r,s,point(s.u,e.v,e.h),e,d],true)
      }else{
        const [r,s]=pair(main,ramps[0])
        visit.path('Utica circuit',[a,b,point(lo.u,b.v,b.h),lo,hi,s,r,point(r.u,e.v,e.h),e,d],true)
      }
    }
  }
  const lifts=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
  assert.deepEqual(lifts.map(car=>car.spec.code),['EL346','EL345'])
  for(const car of lifts){
    ride(visit,car,false,true)
    ride(visit,car,true,true)
  }
  const [west,east]=lifts.map(car=>liftMouth(car,true))
  visit.path('elevator crossover',[west,east],true)
  const [r,s]=pair(main,ramps[1])
  visit.path('step-free incline',[east,point(s.u,east.v,east.h),s,r,point(r.u,-99.631,r.h)],true)
})
