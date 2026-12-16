import assert from 'node:assert/strict'
import test from 'node:test'
import {crossing,pair,point} from './paid-crossing.mjs'
import {locals,localHall,pelhamDrop} from '../src/scene/pelham-el-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
const floor=(u,v)=>point(u,v,-pelhamDrop)
for(const id of Object.keys(locals))for(const dir of [1,-1]){
  const route=id<'608'&&dir===1?'6X':'6'
  test('Westchester Avenue · timber mezzanines and windscreens · '+id+' '+dir,t=>{
    const exam=crossing(t,id,route,dir)
    const {path,state:{main},data}=exam
    const {center,gate,k}=localHall(id)
    assert.deepEqual(exam.flights(),{[id]:4})
    assert.equal(data.plan.rails.length,3)
    assert.equal(data.plan.decks.length,2)
    assert.equal(hallFlow({st:data.stop,batch:data.batch,nyc:data.nyc}).lanes.length,2)
    exam.tracks()
    for(const f of main.flights){
      const [a,z]=pair(main,f)
      const lane=5.916*Math.sign(a.u)
      path('platform aisle',[point(lane,-66),point(lane,66)],true)
      path('platform to stairs',[point(lane,a.v),a],true)
      path('crossunder',[a,z,floor(-z.u,z.v)],true)
      path('walk to gates',[floor(0,z.v),floor(0,center),floor(0,gate-k*1.191)],true)
    }
    if(id==='612')return
    const art=data.batch.group.children.filter(q=>q.material?.name.startsWith('pelham-screen-'+id+'-'))
    const n=art.reduce((sum,q)=>sum+q.count,0)
    assert.equal(n,2*({'611':20,'610':14,'609':6,'607':8,'606':6,'603':8,'602':6})[id])
  })
}
