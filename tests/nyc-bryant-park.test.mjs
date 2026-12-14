import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'

for(const [id,route,dir] of [['D16','F',1],['724','7',-1],['D16','D',-1],['724','7X',1]]){
  test('Bryant Park '+id+' '+route+' '+dir+' reaches both fare arrays and 5 Av',t=>{
    const data=fixture(t,id,route,dir)
    const {state,path,check}=inspectCrossing(data)
    const ind=state.lines.get('D16'),flushing=state.lines.get('724')
    assert.equal(ind.ctx.length,2)
    for(const ctx of ind.ctx){
      const flights=ind.flights.filter(q=>q.ctx===ctx&&!q.axis)
      assert.equal(flights.length,8)
      assert.ok(flights.some(q=>q.link==='to-902'))
      assert.ok(flights.some(q=>q.link==='to-724'))
      assert.equal(flights.filter(q=>q.o.r-q.o.l>3).length,1)
    }
    assert.equal(flushing.ctx.length,1)
    assert.equal(flushing.flights.filter(q=>!q.axis).length,6)
    assert.equal(check(),50)
    const crossing=[
      [0,39.224,4.118],[108.775,39.224,.174],[108.775,59.17,.716],
      [240,59.17,.716],[265,59.17,1.457]
    ].map(([u,v,h])=>({u,v,h}))
    path(crossing,'to Fifth')
    path(crossing.toReversed(),'to Sixth')
    const s=path([{u:.4,v:70.556,h:4.118},{u:-25.742,v:70.556,h:4.118}],'west to Shuttle')
    assert.equal(data.nyc.transfer(s.d,s.x,s.height),'to-902')
  })
}
