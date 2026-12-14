import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'

for(const [id,route,dir] of [['D17','F',1],['R17','N',-1],['D17','B',-1],['R17','R',1]]){
  test('Herald Square '+id+' '+route+' '+dir+' serves both transfers and all mezzanines',t=>{
    const data=fixture(t,id,route,dir)
    const {state,check}=inspectCrossing(data)
    const a=state.lines.get('D17'),b=state.lines.get('R17')
    assert.equal(a.ctx.length,2)
    assert.equal(b.ctx.length,2)
    assert.equal(a.flights.filter(q=>q.o.motor===1).length,4)
    assert.equal(a.flights.filter(q=>q.o.motor===-1).length,4)
    assert.deepEqual([a,b].flatMap(line=>line.flights.map(q=>q.lift).filter(Boolean)).sort(),
      ['EL209','EL210','EL211','EL212'])
    assert.equal(check(),54)
  })
}
