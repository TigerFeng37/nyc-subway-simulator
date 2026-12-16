import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {inside} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {houses,drop} from '../src/scene/mcdonald-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride} from './paid-lift.mjs'

for(const dir of [1,-1])test('F39 Neptune doors and center island '+dir,t=>{
  const visit=crossing(t,'F39',dir>0?'F':'FX',dir)
  const {data,state}=visit,{main}=state,{course,stop,plan}=data
  const [{deck,north}]=main.ctx
  assert.equal(plan.rails.length,2)
  assert.equal(main.ctx.length,1)
  assert.equal(main.flights.length,2)
  assert.equal(inspectCrossing(data).check(),4)
  visit.flights();visit.tracks()
  const [[a,x],[e,y]]=main.flights.map(q=>pair(main,q))
  visit.path('both pairs of landing doors',[a,x,y,e],true)
  for(const p of [x,y]){
    visit.path('exit approach',[p,point(0,0,-drop),point(-1.368,0,-drop)],true)
  }
  assert.ok(!state.rooms.some(q=>inside(q,point(-3.741,0,-drop))))
  for(const k of [-1,1]){
    const choice=platformDepartures(course,stop,deck,k*north>0?deck.right-.72:deck.left+.72)
    assert.ok(choice.trains.some(q=>q.route==='F'&&q.dir===-k))
    visit.path('platform edge',[point(k*1.836,-87),point(k*1.836,87)],true)
  }
})

for(const id of Object.keys(houses))for(const dir of [1,-1]){
  const route=dir===1?'F':'FX'
  test(id+' Culver elevated crossunders and gate limits '+route+' '+dir,t=>{
    const visit=crossing(t,id,route,dir)
    const {data,state}=visit,{main}=state,{plan,course,stop}=data
    assert.equal(main.ctx.length,2)
    assert.equal(plan.rails.length,3)
    const stairs=main.flights.filter(q=>!q.lift)
    assert.equal(stairs.length,id==='F29'?6:id==='F38'?2:4)
    assert.equal(inspectCrossing(data).check(),stairs.length*2)
    visit.flights()
    visit.tracks()
    if(id==='F35'){
      const cars=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
      assert.deepEqual(cars.map(c=>c.spec.code),['EL797','EL796'])
      for(const car of cars){
        ride(visit,car,false,true)
        ride(visit,car,true,true)
      }
      const [l,r]=cars.map(c=>liftMouth(c))
      visit.path('step-free route between the two lifts',[l,r],true)
      visit.path('accessible aisle',[l,point(0,l.v,-drop),point(0,houses[id][0].v,-drop)],true)
    }
    for(const {deck} of main.ctx){
      const x=deck.left>main.axis.x?deck.left+.751:deck.right-.751
      const choice=platformDepartures(course,stop,deck,deck.island?deck.left+deck.right-x:x)
      assert.ok(choice.trains.some(q=>q.route==='F'&&q.dir===(deck.uptown?-1:1)))
    }
    for(const site of houses[id]){
      const legs=stairs.map(q=>pair(main,q)).filter(([,z])=>Math.abs(z.v-site.v)<5)
      const bottom=side=>legs.find(([,z])=>Math.sign(z.u)===side)
      const [a,x]=bottom(-1),[e,y]=bottom(1)
      const p=u=>point(u,site.v,-drop)
      if(site.closed){
        assert.ok(!state.rooms.some(r=>inside(r,p(0))))
        for(const [a,z] of legs)visit.path('landing',[a,z,p(z.u)],true)
      }else{
        visit.path(site.street,[a,x,p(x.u),p(y.u),y,e],true)
        const flag=point(0,site.v+site.front*3.72,-drop)
        assert.ok(!state.rooms.some(r=>inside(r,flag)))
      }
    }
  })
}
