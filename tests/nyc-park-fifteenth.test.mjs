import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {floorAt} from './culver-level.mjs'
import {inside,local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const service of ['F','G'])for(const dir of [1,-1]){
  test('F25 six stairs and two paid areas via '+service+' '+dir,t=>{
    const visit=crossing(t,'F25',service,dir),{state,data}=visit
    const {main,rooms}=state,{deck,north}=main.ctx[0]
    const {course,stop,plan,nyc}=data
    assert.equal(plan.rails.length,2)
    assert.equal(plan.decks.length,1)
    assert.ok(deck.island)
    assert.ok(main.axis.curve)
    assert.equal(main.flights.length,6)
    assert.equal(rooms.length,2)
    assert.equal(inspectCrossing(data).check(),12)
    assert.deepEqual(visit.flights(),{F25:6})
    visit.tracks()
    for(const k of [-1,1]){
      const x=(deck.left+deck.right)/2+north*k*2.087
      const p=v=>position(main.axis,deck.d+north*v,x)
      const choices=platformDepartures(course,stop,deck,x)
      assert.deepEqual(choices.trains.map(q=>q.route).sort(),['F','G'])
      assert.ok(choices.trains.every(q=>q.dir===-k))
      visit.path('edge walk',[p(-89.711),p(89.711)],true)
    }
    const landings=main.flights.map(q=>pair(main,q))
    for(const [i,q] of rooms.entries()){
      const insideHere=landings.filter(([,z])=>inside(q,z))
      assert.equal(insideHere.length,i?2:4)
      const lane=v=>position(q.axis,v,2.743)
      const gate=lane(i?54.71:-47.81)
      for(const [a,z] of insideHere){
        const v=local(q.axis,z).d
        visit.path('upper gate',[a,z,lane(v),gate],true)
      }
      visit.path('curved hall',[lane(q.a+.734),lane(q.z-.734)],true)
      floorAt(visit,[lane(q.a+1),lane(q.z-1),gate])
      const from=local(main.axis,gate),to=local(main.axis,position(q.axis,i?54.71:-47.81,-5.137))
      const at=nyc.walk(from.d,from.x,to.d-from.d,to.x-from.x,from.height)
      assert.ok(inside(q,position(main.axis,at.d,at.x,at.height)))
    }
    assert.ok(!rooms.some(q=>inside(q,position(q.axis,36,2.74))))
  })
}
