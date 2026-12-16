import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {ride} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local} from '../src/scene/hub-plan.ts'

for(const [id,route,dir] of [['D17','F',1],['R17','N',-1],['D17','B',-1],['R17','R',1]]){
  test('Herald Square '+id+' '+route+' '+dir+' serves both transfers and all mezzanines',t=>{
    const data=fixture(t,id,route,dir)
    const {state,check,path}=inspectCrossing(data)
    const a=state.lines.get('D17'),b=state.lines.get('R17')
    assert.equal(a.ctx.length,2)
    assert.equal(b.ctx.length,2)
    assert.equal(a.flights.filter(q=>q.o.motor===1).length,4)
    assert.equal(a.flights.filter(q=>q.o.motor===-1).length,4)
    assert.deepEqual([a,b].flatMap(line=>line.flights.map(q=>q.lift).filter(Boolean)).sort(),
      ['EL209','EL210','EL211','EL212'])
    assert.equal(a.flights.filter(q=>q.o.ramp).length,4)
    assert.equal(check(),56)
    const ramp=[
      {u:1.915,v:32.61,h:4.06},{u:1.915,v:58.16,h:7},
      {u:-1.915,v:58.16,h:7},{u:-1.915,v:64.93,h:7},
      {u:-1.915,v:90.61,h:9.94}
    ]
    path(ramp,'IND to Broadway via both ramp levels')
    path(ramp.toReversed(),'Broadway return via both ramp levels')
    path([{u:-7.09,v:99.41,h:9.94},{u:7.09,v:99.41,h:9.94}],'35 St lift cross-passage')
    const transfer=p=>{
      const q=local(state.main.axis,p)
      return data.nyc.transfer(q.d,q.x,q.height)
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL209','EL210','EL211','EL212'])
    for(const car of cars)for(const upper of [false,true])ride({data,state,transfer},car,upper,true)
  })
}
