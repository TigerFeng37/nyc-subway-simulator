import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {smithPlan,upperRun,lowerRun,upper,middle} from '../src/scene/smith-plan.ts'
import {atlasGround} from '../src/nyc-atlas.ts'

for(const route of ['F','G'])for(const dir of [1,-1]){
  test('Smith–9 Streets via '+route+' '+dir,t=>{
    const visit=crossing(t,'F22',route,dir)
    const {data,services}=visit,{nyc,plan,batch}=data
    const {state,path,check,ends}=inspectCrossing(data)
    const {main}=state,{top,low,house,base,u}=smithPlan(main)
    assert.equal(services.get('F22'),'FG')
    assert.equal(plan.rails.length,4)
    assert.equal(main.flights.length,10)
    assert.equal(check(),14)
    for(const key of ['smith-maritime','atlas-booth-N536','outdoor-smith-tablet','outdoor-entrance-F22',
      'bridge-laced-steel'])assert.ok(batch.kit.has(key),key)
    assert.ok(Math.abs((base+nyc.f-atlasGround('F22'))-.686)<.001)
    assert.ok(Math.abs(top.s*low.s+top.c*low.c)<.00001)
    const plain=(q,d,x,h)=>position(q,d,x,h-q.h)
    const first=main.flights.slice(0,2)
    for(const flight of first){
      const [platform,landing]=ends(main,flight)
      const other=first.find(q=>q!==flight)
      const [platform2,landing2]=ends(main,other)
      path([platform,landing,point(landing.u,101.86,upper),point(landing2.u,101.86,upper),
        landing2,platform2],'under tracks')
      const stairs=[platform,landing,point(landing.u,101.86,upper),point(u+6.91,101.86,upper),
        point(u+6.91,106.39,upper),plain(top,-1.13,-2.51,upper),plain(top,upperRun+3.76,-2.51,middle),
        plain(low,-1,-2.51,middle),plain(low,lowerRun+1.01,-2.51,base),position(house,1.192,0)]
      path(stairs,'down to exit')
      path(stairs.toReversed(),'back to platform')
    }
    const mach=main.flights.filter(q=>q.o.motor)
    assert.deepEqual(mach.map(q=>q.o.motor),[1,-1,1,1,-1,1])
    const belts=new Map()
    data.steps.group.traverse(q=>{
      if(q.isInstancedMesh&&q.material.name.endsWith('-tread'))belts.set(q.material.name,q)
    })
    const treadY=k=>{
      const mesh=belts.get(k)
      return mesh.instanceMatrix.array[16*Math.floor(mesh.count/2)+13]
    }
    nyc.times.update(.12)
    const initial=new Map([...belts.keys()].map(k=>[k,treadY(k)]))
    nyc.times.update(.32)
    for(const [i,q] of mach.entries()){
      const id=[349,315,316,348,313,314][i]
      const key='union-ES'+id+'-tread'
      assert.ok(batch.kit.has(key),key)
      assert.ok((treadY(key)-initial.get(key))*q.o.motor>.035,key+' moving treads')
      const {axis,o,from,to}=q,d=(o.a+o.z)/2
      const p=local(main.axis,plain(axis,d,(o.l+o.r)/2,(from+to)/2))
      const shifted=nyc.walk(p.d,p.x,0,0,p.height,.3)
      const end=local(axis,position(main.axis,shifted.d,shifted.x,shifted.height))
      assert.ok(Math.abs((end.d-d)*o.motor*o.ascent-.129)<.0001,key+' speed')
      assert.ok((shifted.height-p.height)*o.motor>0,key+' direction')
    }
    const gate=local(main.axis,position(house,1.021,0))
    const street=local(main.axis,position(house,5,0))
    const blocked=nyc.walk(gate.d,gate.x,street.d-gate.d,street.x-gate.x,base)
    const end=local(house,position(main.axis,blocked.d,blocked.x,blocked.height))
    assert.ok(end.d<2.18,'walked through the fare controls')
    visit.tracks()
  })
}
