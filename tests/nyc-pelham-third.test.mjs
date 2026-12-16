import assert from 'node:assert/strict'
import test from 'node:test'
import {pair,point,crossing} from './paid-crossing.mjs'

for(const route of ['6','6X'])for(const dir of [1,-1]){
  test('Third Ave · E 138 St · two walkable fare levels · '+route+' '+dir,t=>{
    const q=crossing(t,'619',route,dir)
    const {state:{main},path,data:{plan}}=q
    assert.deepEqual(q.flights(),{619:4})
    assert.equal(plan.rails.length,3)
    assert.equal(plan.decks.length,2)
    q.tracks()
    for(const f of main.flights){
      const [a,z]=pair(main,f)
      const k=Math.sign(z.v),s=Math.sign(a.u)
      path('island edge to stair',[point(2.013*s,0),point(2.013*s,a.v),a],true)
      path('other island',[z,point(0,z.v,z.h),point(-z.u,z.v,z.h)],true)
      path('exit lobby',[point(0,z.v,z.h),point(0,51.737*k,z.h)],true)
      if(k>0)path('open mezzanine rail',[point(0,z.v,z.h),point(0,37.308,z.h)],true)
    }
  })
}
