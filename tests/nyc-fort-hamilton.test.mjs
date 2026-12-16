import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {floorAt} from './culver-level.mjs'
import {inside,local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const service of ['F','G'])for(const dir of [1,-1]){
  test('F26 Fort Hamilton crossovers via '+service+' '+dir,t=>{
    const visit=crossing(t,'F26',service,dir),{state,data}=visit
    const {main,rooms}=state,{course,stop,plan,nyc}=data
    const [north,south,alcove]=rooms
    assert.equal(plan.rails.length,2)
    assert.equal(plan.decks.length,2)
    assert.ok(main.axis.curve)
    assert.equal(main.flights.length,6)
    assert.equal(rooms.length,3)
    assert.equal(inspectCrossing(data).check(),12)
    assert.deepEqual(visit.flights(),{F26:6})
    visit.tracks()
    const p=(v,u)=>position(north.axis,v,u)
    const bottom=(v,u)=>position(alcove.axis,v,u)
    const landings={north:[],south:[]}
    for(const {deck} of main.ctx){
      const k=deck.uptown?1:-1
      const x=main.axis.x+main.ctx[0].north*k*4.018
      const choices=platformDepartures(course,stop,deck,x)
      assert.deepEqual(choices.trains.map(q=>q.route).sort(),['F','G'])
      assert.ok(choices.trains.every(q=>q.dir===-k))
      visit.path('along edge',[bottom(-94,k*4.018),bottom(95,k*4.018)],true)
    }
    for(const q of main.flights){
      const [start,end]=pair(main,q)
      const {d,x}=local(north.axis,end)
      const {d:v}=local(alcove.axis,start),k=Math.sign(x)
      if(inside(alcove,start)){
        assert.equal(k,-1)
        visit.path('open side gate',[bottom(v,-4.018),start,end],true)
      }else visit.path('platform foot',[bottom(v,k*4.018),start,end],true)
      if(d>0){
        assert.ok(inside(north,end))
        visit.path('north hall',[end,p(d,k*1.35),p(83.852,k*1.35),p(83.852,0)],true)
        landings.north.push(end)
      }else{
        assert.ok(inside(south,end))
        visit.path('crossover',[end,p(-93.574,x),p(-93.574,-1.621)],true)
        landings.south.push(end)
      }
    }
    assert.equal(landings.north.length,4)
    assert.equal(landings.south.length,2)
    floorAt(visit,[p(-93.574,0),p(82.711,0),bottom(-78.36,-8.622)])
    for(const [room,from,to] of [[north,p(83,0),p(94,0)],[south,p(-93,-1.8),p(-102,-1.8)]]){
      const a=local(main.axis,from),z=local(main.axis,to)
      const q=nyc.walk(a.d,a.x,z.d-a.d,z.x-a.x,a.height)
      assert.ok(inside(room,position(main.axis,q.d,q.x,q.height)))
    }
    assert.ok(!rooms.some(q=>inside(q,bottom(99,8.211))||inside(q,p(0,0))))
  })
}
