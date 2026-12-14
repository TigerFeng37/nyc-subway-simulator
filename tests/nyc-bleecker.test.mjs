import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {local,position} from '../src/scene/hub-plan.ts'

for(const [id,route,dir] of [['D21','F',1],['637','6',-1],['D21','B',-1],['637','6X',1]]){
  test('Bleecker Street transfer from '+id+' '+route+' '+dir,t=>{
    const data=fixture(t,id,route,dir)
    const {state,path,check}=inspectCrossing(data)
    const ind=state.lines.get('D21'),irt=state.lines.get('637')
    const {h}=irt.axis
    assert.ok(Math.abs(h-(23*12+7.75)*.0254)<.0001)
    assert.deepEqual(ind.flights.map(q=>q.lift).filter(Boolean).sort(),['EL329','EL330','EL331','EL332'])
    assert.equal(ind.flights.filter(q=>q.o.motor).length,1)
    assert.deepEqual(irt.flights,[])
    assert.equal(check(),21)
    const lamp=data.steps.group.children.flatMap(g=>g.children)
      .find(q=>q.material?.name==='lafayette-rim')
    assert.ok(lamp?.geometry.attributes.color.count>2000)
    const a=lamp.geometry.attributes.color.array.slice(0,9)
    const standing=local(state.main.axis,{u:22,v:-68,h})
    data.nyc.times.view(standing.d,standing.x,standing.height)
    data.nyc.times.update(16)
    assert.notDeepEqual(lamp.geometry.attributes.color.array.slice(0,9),a)
    for(const side of [-1,1]){
      const north=-irt.batch.course.dir
      const theDoor=position(irt.axis,irt.axis.d-north*64.73,irt.axis.x+side*north*11.27)
      const route=[theDoor,{u:side*13.41,v:theDoor.v,h}]
      const p=path(route,'IRT threshold '+side)
      assert.equal(data.nyc.transfer(p.d,p.x,p.height),'to-D21')
      path(route.toReversed(),'back to 6')
    }
  })
}
