import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'

for(const [id,route,dir] of [['A31','C',1],['L01','L',-1],['A31','A',-1],['L01','L',1],['A31','E',1]]){
  test('14 Street / 8 Avenue '+id+' '+route+' '+dir+' east ramp and west turn',t=>{
    const data=fixture(t,id,route,dir)
    const {state,check,ends,path}=inspectCrossing(data)
    const a=state.lines.get('A31'),l=state.lines.get('L01')
    assert.deepEqual(a.flights.map(q=>q.lift).filter(Boolean).sort(),['EL222','EL223'])
    assert.equal(l.flights.filter(q=>q.o.ramp).length,1)
    assert.equal(l.flights.find(q=>q.lift).lift,'EL224')
    assert.equal(a.ctx.length,2)
    assert.ok(l.axis.h<a.axis.h-5)
    assert.equal(check(),28)
    const [turn]=l.flights.filter(q=>q.axis&&!q.o.ramp)
    const [west,east]=l.flights.filter(q=>q.link)
    const [,head]=ends(l,west)
    const [before,after]=ends(l,turn)
    const [,lip]=ends(l,east)
    const h=after.h
    const cross=[
      head,{...before,v:head.v},before,after,
      {u:after.u,v:-96.528,h},{u:0,v:-96.528,h},
      {u:0,v:35.391,h},{u:0,v:-107.392,h},
      {u:20.246,v:-107.392,h},{u:20.246,v:lip.v,h},lip
    ]
    path(cross,'buffers to east flight')
    path(cross.toReversed(),'east flight to buffers')
  })
}
