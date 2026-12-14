import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {trackOffsets,section,oppositeOffset} from '../src/union.ts'
import {position} from '../src/scene/hub-plan.ts'

for(const [id,route,dir] of [
  ['L02','L',1],['D19','F',-1],['132','1',1],['132','2',-1],['D19','M',1],['L02','L',-1],['132','3',1]
]){
  test('14th Street '+id+' '+route+' '+dir+' Sixth and Seventh Avenues',t=>{
    const data=fixture(t,id,route,dir)
    const {state,check,ends,path}=inspectCrossing(data)
    const local=state.lines.get('D19'),irt=state.lines.get('132'),l=state.lines.get('L02')
    const lifts=[...state.lines.values()].flatMap(q=>q.flights).map(q=>q.lift).filter(Boolean)
    assert.deepEqual(lifts.sort(),['EL609','EL610','EL613','EL614','EL616','EL617'])
    assert.equal(l.flights.filter(q=>q.o.ramp).length,1)
    assert.equal(check(),58)
    // PL5 and PL6 point away from the centre of the L. Each round the
    // 90 degree corner into the downward opening of its own F/M platform.
    const x=q=>position(l.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2).u
    for(const k of [-1,1]){
      const a=l.flights.find(q=>q.link==='to-D19'&&x(q)*k>0)
      const z=local.flights.find(q=>q.link==='to-L02'&&q.ctx.deck.uptown===(k>0))
      const [,foot]=ends(l,a),[,landing]=ends(local,z)
      const turn=[foot,{...foot,v:7.296},{...landing,v:7.296},landing]
      path(turn,'L to Sixth Avenue '+k)
      path(turn.toReversed(),'Sixth Avenue to L '+k)
    }
    const [,lift]=ends(l,l.flights.find(q=>q.link==='to-132'))
    const [,arrival]=ends(irt,irt.flights.find(q=>q.link==='to-L02'&&q.ctx.deck.uptown))
    // Follow the aisle to the east of the riveted column row.
    const routeWest=[lift,{...lift,v:2.624},{...arrival,u:-264.737,v:2.624},
      {...arrival,u:-264.737},arrival]
    path(routeWest,'P9 to 7 Avenue')
    path(routeWest.toReversed(),'7 Avenue to P9')
    if(id!=='D19')return
    const {course,stop}=data
    const north=course.scenery.find(q=>q.nyc.id==='D18')
    assert.equal(stop.side,-1)
    assert.equal(north.side,1)
    assert.ok(Math.abs(section(stop).other+24.76)<1e-5)
    assert.ok(Math.abs(section(north).other+19.34)<1e-5)
    let prev=19.34
    for(let j=0;j<=720;j++){
      const d=north.d+j/720*(stop.d-north.d),at=trackOffsets(course,d)
      assert.equal(at.length,2)
      assert.equal(at[0],0)
      assert.ok(Math.abs(at[1]-oppositeOffset(course,d))<1e-6)
      assert.ok(-at[1]>=prev-1e-6&&-at[1]-prev<.034)
      prev=-at[1]
    }
  })
}
