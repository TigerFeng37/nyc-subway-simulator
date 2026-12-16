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
  test('F27 Church Av islands and the ramp from '+route+' '+dir,t=>{
    const visit=crossing(t,'F27',route,dir)
    const {data,state}=visit,{main}=state,{course,plan,stop,nyc}=data
    assert.equal(plan.rails.length,4)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.length,14)
    assert.equal(inspectCrossing(data).check(),24)
    assert.deepEqual(visit.flights(),{F27:12})
    visit.tracks()
    for(const {deck} of main.ctx){
      const k=deck.uptown?1:-1
      for(const x of [deck.left+.777,deck.right-.777]){
        const p=position(main.axis,deck.d,x)
        const outer=Math.abs(p.u)>6.5
        const choice=platformDepartures(course,stop,deck,x)
        assert.deepEqual(choice.trains.map(t=>t.route).sort(),outer?(k>0?['F','G']:['F']):['FX'])
        assert.ok(choice.trains.every(t=>t.dir===-k))
        visit.path('along island',[point(p.u,-81.589),point(p.u,85)],true)
      }
    }
    const cars=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
    assert.deepEqual(cars.map(c=>c.spec.code),['EL375','EL374'])
    for(const car of cars){
      ride(visit,car,false,true)
      ride(visit,car,true,true)
    }
    const [l,r]=cars.map(c=>liftMouth(c,true))
    const up=(u,v)=>point(u,v,l.h)
    visit.path('step-free crossing',[l,r],true)
    const levels=state.rooms.slice(0,2)
    assert.ok(!state.rooms.some(q=>inside(q,up(0,0))))
    for(const [i,room] of levels.entries()){
      const end=i?-91.724:86.147
      const pts=main.flights.filter(q=>q.o.rise&&!q.o.ramp)
        .map(q=>pair(main,q)).filter(([,z])=>inside(room,z))
      assert.equal(pts.length,i?4:6)
      for(const [a,z] of pts){
        const k=Math.sign(a.u)
        const lane=i&&z.v> -39?k*4.537:k*1.648
        const path=[point(k*7.818,a.v),a,z,up(lane,z.v)]
        if(i&&z.v> -39)path.push(up(lane,-52.236),up(k*1.648,-52.236))
        path.push(up(k*1.648,end),up(0,end))
        visit.path(i?'Church Av crossover':'Albemarle Rd crossover',path,true)
      }
      const q=local(main.axis,up(0,end)),to=local(main.axis,up(0,end+(i?-8:8)))
      const moved=nyc.walk(q.d,q.x,to.d-q.d,to.x-q.x,q.height)
      assert.ok(inside(room,position(main.axis,moved.d,moved.x,moved.height)))
    }
    const [[a,b],[c,d]]=main.flights.filter(q=>q.o.ramp).map(q=>pair(main,q))
    const walk=[up(0,-35.16),up(a.u,-35.16),a,b,c,d,point(d.u,-43.214,d.h),point(1.611,-43.214,d.h)]
    visit.path('restroom switchback',walk,true)
    floorAt(visit,[up(0,81.311),up(0,-90.448),up(-4.387,-45.423),a,b,c,d,walk.at(-1)])
  })
}
