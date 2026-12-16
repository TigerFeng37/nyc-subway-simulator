import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {houses} from '../src/scene/dyre-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'

for(const dir of [1,-1])for(const [id,q] of Object.entries(houses)){
 test('Dyre · '+q.entry+' · '+dir,t=>{
  const exam=crossing(t,id,'5',dir)
  const {data,state,path,state:{main}}=exam
  const floor=(x,d)=>point(x,d,q.h)
  const edge=x=>id==='501'?1.978:id==='504'?Math.sign(x)*7.753:8.003*Math.sign(x)
  assert.equal(data.plan.decks.length,id==='501'?1:2)
  assert.deepEqual(exam.flights(),{[id]:id==='503'?3:2})
  exam.tracks()
  assert.equal(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length,2)
  function hall(p){
    if(id==='501'){
      path('west fare control',[p,floor(-4.343,p.v),floor(-4.343,q.side),floor(q.gate+1.33,q.side)],true)
    }else{
      const side=id==='502'?-3.064:Math.sign(p.u)*1.112
      path('fare control',[p,floor(side,p.v),floor(side,q.gate+(q.facing==='north'?-1.403:1.477))],true)
    }
  }
  for(const f of main.flights){
    if(f.lift)continue
    const [a,z]=pair(main,f),v=edge(a.u)
    path('platform edge',[point(v,-66),point(v,68)],true)
    path('stair approach',[point(v,a.v),a],true)
    hall(z)
  }
  const lifts=hubLifts(state)
  assert.equal(lifts.length,id==='503'?2:0)
  for(const lift of lifts){
    const p=liftMouth(lift)
    path('lift approach',[point(edge(p.u),p.v),p],true)
    hall(liftMouth(lift,true))
    ride(exam,lift,false,true)
    ride(exam,lift,true,true)
  }
 })
}
