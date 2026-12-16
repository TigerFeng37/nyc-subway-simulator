import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {floorAt} from './culver-level.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {inside,local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const route of ['F','FX','G'])for(const dir of [1,-1]){
  test('Park Slope F24 via '+route+' '+dir,t=>{
    const visit=crossing(t,'F24',route,dir)
    const {data,state}=visit,{main}=state,{batch,course,plan,stop,nyc}=data
    assert.equal(plan.rails.length,4)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.length,10)
    assert.equal(inspectCrossing(data).check(),16)
    assert.deepEqual(visit.flights(),{F24:8})
    visit.tracks()
    for(const id of ['slope-water-river-0','slope-water-panel-3','slope-grout',
      'union-access-Exit 7 Av & 9 St--EL782-false'])assert.ok(batch.kit.has(id),id)
    for(const {deck} of main.ctx){
      for(const x of [deck.left+.773,deck.right-.773]){
        const p=position(main.axis,deck.d,x)
        const choice=platformDepartures(course,stop,deck,x)
        assert.deepEqual(choice.trains.map(t=>t.route).sort(),Math.abs(p.u)>6.5?['F','G']:['FX'])
        assert.ok(choice.trains.every(t=>t.dir===-Math.sign(p.u)))
      }
    }
    const cars=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
    assert.deepEqual(cars.map(c=>c.spec.code),['EL784','EL783'])
    for(const car of cars){
      ride(visit,car,false,true)
      ride(visit,car,true,true)
    }
    const [l,r]=cars.map(c=>liftMouth(c,true))
    const up=(u,v)=>point(u,v,l.h)
    visit.path('step-free crossing',[l,r],true)
    assert.ok(!state.rooms.some(q=>inside(q,up(0,0))))
    for(const k of [-1,1]){
      floorAt(visit,[-8.252,-4.133,0,3.499,7.112].map(x=>up(x,k*stop.half)))
      const flights=main.flights.filter(f=>f.divided&&pair(main,f)[1].v*k>0)
        .map(f=>pair(main,f)).sort((a,b)=>a[1].u-b[1].u)
      assert.equal(flights.length,2)
      const [[a,b],[d,c]]=flights
      const end=k>0?131.56:-94.68
      visit.path('end stairs',[a,b,up(0,b.v),up(0,end),up(0,c.v),c,d],true)
      const q=local(main.axis,up(0,end))
      const t=local(main.axis,up(0,end+7*k))
      const at=nyc.walk(q.d,q.x,t.d-q.d,t.x-q.x,q.height)
      assert.ok((position(main.axis,at.d,at.x,at.height).v-end)*k<2.42,'gates')
    }
    visit.path('mosaic passage to lift',[up(0,131.394),up(0,l.v),l],true)
    const deck=main.ctx[0].deck
    for(const x of [deck.left+.856,deck.right-.856]){
      const p=v=>position(main.axis,deck.d+v,x)
      visit.path('platform', [p(-81.1),p(81.1)],true)
    }
  })
}
