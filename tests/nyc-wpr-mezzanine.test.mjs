import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {halls} from '../src/scene/wpr-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {atlasGround} from '../src/nyc-atlas.ts'

for(const dir of [1,-1])for(const [id,q] of Object.entries(halls)){
 test('White Plains Rd · '+id+' '+q.halls[0].exit+' · '+dir,t=>{
  const exam=crossing(t,id,'2',dir)
  const {data,state,path,state:{main}}=exam
  const floor=(x,d)=>point(x,d,-q.drop)
  const edge=s=>Math.sign(s)*5.949
  assert.equal(data.plan.decks.length,2)
  const lifts=hubLifts(state)
  const names=id==='205'?['EL192','EL193','EL194']:id==='211'?['EL136','EL137','EL138']:[]
  assert.deepEqual(lifts.map(l=>l.spec.code).sort(),names)
  for(const l of lifts){
    ride(exam,l,false,true)
    ride(exam,l,true,true)
  }
  assert.deepEqual(exam.flights(),{[id]:id==='211'?7:id==='214'?8:4})
  exam.tracks()
  assert.ok(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length>=2*q.halls.length)
  if(id==='211')assert.ok(Math.abs(1.097-atlasGround(id)-q.drop-5.08)<.001)

  function approach(p){
    path('platform edge',[point(edge(p.u),p.v),p],true)
  }
  for(const s of [-1,1]){
    const mid=id==='214'?s*-19.25:0
    path('full platform',[point(edge(s),mid-69),point(edge(s),mid+76.851)],true)
  }
  function through(p){
    const dir=Math.sign(p.u),hall=q.halls.find(v=>p.v>=v.a&&p.v<=v.z)
    const move=hall.cross
    const lane=dir*1.271,aisle=dir*4.368
    path('from stair or lift',[p,floor(aisle,p.v),floor(aisle,move),floor(lane,move)],true)
    if(hall.gate)path('gate',[floor(lane,move),floor(lane,hall.gate[0]-hall.gate[1]*1.281)],true)
    else if(id!=='205')path('gate',[floor(lane,move),floor(dir*8.12,move)],true)
    path('transfer',[floor(lane,move),floor(-lane,move)],true)
  }
  for(const f of main.flights){
    const [a,z]=pair(main,f)
    approach(a)
    through(z)
  }
  for(const l of lifts){
    const p=liftMouth(l,true)
    if(p.h===0){
      approach(p)
      through(liftMouth(l))
    }else{
      const stop=id==='205'?32.575:-71.239
      path('street elevator exit',[p,floor(p.u,stop),floor(-5.154,stop),floor(-5.154,q.halls[0].cross)],true)
    }
  }
 })
}
