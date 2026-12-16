import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {houses,door,edge,wprHouse} from '../src/scene/wpr-ports.ts'

for(const dir of [1,-1])for(const [id,pair] of Object.entries(houses)){
  test('Contract I directional control · '+id+' · '+dir,t=>{
    const exam=crossing(t,id,'2',dir)
    const {data,state,path}=exam
    assert.equal(data.plan.decks.length,2)
    assert.deepEqual(exam.flights(),{[id]:0})
    exam.tracks()
    assert.equal(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length,2)
    assert.ok(state.rooms.every(q=>q.l*q.r>0),'no in-station crossover')
    const lifts=hubLifts(state)
    assert.deepEqual(lifts.map(l=>l.spec.code).sort(),id==='217'?['EL127','EL128']:[])
    assert.equal(pair[0].steps.length+pair[1].steps.length,id==='219'?5:4)
    for(const lift of lifts){
      ride(exam,lift,false,true)
      ride(exam,lift,true,true)
    }
    for(const s of [-1,1]){
      const {d,lift}=wprHouse(id,s)
      const x=edge(id,s)
      const center=x+s*2.147
      for(const j of [-1,1]){
        const a=d+j*door
        path('waiting room',[point(7.183*s,a),point(center,a),point(center,d),point(x+s*3.412,d)],true)
      }
      path('platform',[point(s*5.943,-66),point(s*5.943,66)],true)
      if(lift){
        const car=lifts.find(l=>l.spec.code===lift.code)
        const p=liftMouth(car,true)
        path('elevator turn',[point(center,d),point(center,p.v),p],true)
      }
    }
  })
}
