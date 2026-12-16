import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {course} from './nyc-render-helpers.mjs'

for(const route of ['F','G'])for(const dir of [1,-1]){
  test('Bergen Street local platforms from '+route+' '+dir,t=>{
    const visit=crossing(t,'F20',route,dir)
    const {data,services}=visit
    const {stop,plan,nyc,batch}=data
    const {state,path}=inspectCrossing(data)
    const {main,rooms}=state,{axis}=main
    assert.equal(services.get('F20'),'FG')
    assert.equal(stop.nyc.level,'upper')
    assert.equal(main.flights.length,0)
    assert.equal(main.ctx.length,2)
    assert.equal(rooms.length,4)
    assert.equal(plan.rails.length,2)
    assert.ok(hallFlow({batch,st:stop,nyc}).lanes.length>=2)
    for(const key of ['name','name-chipped','tiled-recess','g-stop','hxt','heet','tap'])
      assert.ok(batch.kit.has('bergen-'+key),key)
    visit.tracks()
    const blocked=(p,z,reason)=>{
      const a=local(axis,p),b=local(axis,z)
      const q=nyc.walk(a.d,a.x,b.d-a.d,b.x-a.x,0)
      assert.ok(Math.abs(q.x-b.x)>.515,reason)
      return position(axis,q.d,q.x,q.height)
    }
    for(const {deck} of main.ctx){
      const east=deck.uptown,s=east?1:-1
      const at=(d,x)=>point(x*s,d)
      const walk=(list,title)=>{
        path(list,title)
        path(list.toReversed(),title+' return')
      }
      const edge=local(axis,at(-1.524,4.391))
      const board=platformDepartures(data.course,stop,deck,edge.x).trains
      assert.deepEqual(board.map(t=>t.route).sort(),['F','G'])
      assert.ok(board.every(t=>t.dir===(east?-1:1)))
      const across=blocked(at(-1.524,4.39),at(-1.524,-4.39),'crossed tracks')
      assert.ok(s*across.u>3.571)
      for(const v of [-1.524,60.96]){
        const wall=blocked(at(v,5.43),at(v,9.341),'entered closed stair')
        assert.ok(wall.u*s<7.253)
        assert.equal(wall.h,0)
      }
      walk([at(-87.721,5.411),at(87.721,5.411)],'continuous side aisle')
      for(const d of [78.804,-69.456]){
        walk([at(d,4.393),at(d,9.324)],'walk to fare control')
        const boundary=blocked(at(d,9.324),at(d,11.768),'passed turnstiles')
        assert.ok(boundary.u*s<10.168)
      }
    }
  })
}

test('Culver express has no boarding or alighting stop at Bergen Street',()=>{
  for(const dir of [1,-1]){
    const express=course('FX',dir)
    assert.ok(!express.stations.some(st=>st.nyc.id==='F20'))
    const i=express.stations.findIndex(st=>st.nyc.id==='A41')
    assert.equal(express.stations[i+dir].nyc.id,'F24')
  }
})
