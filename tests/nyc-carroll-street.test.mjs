import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

for(const route of ['F','G'])for(const dir of [1,-1]){
  test('Carroll Street via '+route+' '+dir,t=>{
    const visit=crossing(t,'F21',route,dir)
    const {data,services}=visit,{nyc,plan,stop,batch}=data
    const {state,path,check}=inspectCrossing(data)
    const {main}=state
    assert.equal(services.get('F21'),'FG')
    assert.equal(plan.rails.length,4)
    assert.equal(main.flights.length,4)
    assert.equal(check(),8)
    visit.tracks()
    for(const key of ['carroll-tablet','carroll-MANHATTAN|AND QUEENS','carroll-CONEY|ISLAND',
      'atlas-booth-N535','bergen-heet','bergen-hxt'])assert.ok(batch.kit.has(key),key)
    const pair=(steps,label)=>{
      path(steps,label)
      path(steps.toReversed(),label+' return')
    }
    const blocked=(a,z,label)=>{
      const p=local(main.axis,a),q=local(main.axis,z)
      const to=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height)
      const end=position(main.axis,to.d,to.x,to.height)
      assert.ok(Math.hypot(z.u-end.u,z.v-end.v)>.624,label)
    }
    const middle=1.162,top=4.012
    for(const {deck} of main.ctx){
      const s=deck.uptown?1:-1
      const grid=(u,v,h=0)=>point(s*u,v,h)
      const edge=local(main.axis,grid(8.013,12))
      const trains=platformDepartures(data.course,stop,deck,edge.x).trains
      assert.deepEqual(trains.map(t=>t.route).sort(),['F','G'])
      assert.ok(trains.every(t=>t.dir===-s))
      pair([grid(9.646,89),grid(9.646,-74),grid(14.967,-74),grid(14.967,-80.452,middle),
        grid(0,-80.452,top),grid(0,-83.984,top)],'President to Second Place')
      pair([grid(9.646,83.848),grid(12.815,83.848)],'north gate')
      blocked(grid(12.815,83.848),grid(15.046,83.848),'north controls')
      blocked(grid(8.124,84),grid(-8.124,84),'no north crossover')
      blocked(grid(0,-83.984,top),grid(0,-86,top),'main fare control')
    }
    pair([point(15.132,-81.3,middle),point(15.132,-84.16,middle)],'2 Street high gates')
    blocked(point(15.132,-84.16,middle),point(15.132,-86,middle),'east controls')
  })
}
