import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {entrance,upper,half,gate} from '../src/scene/wpr-gun-hill.ts'

for(const dir of [1,-1])test('Gun Hill Road · both express islands via the former el level · '+dir,t=>{
  const exam=crossing(t,'208','2',dir)
  const {data,path,state,state:{main}}=exam
  assert.equal(data.plan.rails.length,3)
  assert.ok(data.plan.decks.length===2&&data.plan.decks.every(q=>q.island))
  const lifts=hubLifts(state)
  assert.deepEqual(lifts.map(l=>l.spec.code),['EL183','EL182'])
  assert.ok(lifts.every(l=>!l.spec.intermediate&&l.spec.rise===entrance))
  for(const l of lifts){
    ride(exam,l,false,true)
    ride(exam,l,true,true)
  }
  assert.deepEqual(exam.flights(),{'208':9})
  exam.tracks()
  const gallery=(u,v)=>point(u,v,-upper),fare=(u,v)=>point(u,v,-entrance)
  for(const s of [-1,1])for(const x of [2.147,5.851])
    path('both edges',[point(s*x,-68),point(s*x,68)],true)
  const platform=p=>path('edge to landing',[p,point(Math.sign(p.u)*2.147,p.v)],true)
  function mezz(p){
    path('to crossunder',[p,gallery(p.u,5.384),gallery(0,5.384)],true)
  }
  function hall(p){
    const x=Math.sign(p.u)*1.428
    path('to turnstiles',[p,fare(x,p.v),fare(x,gate+1.651)],true)
  }
  for(const l of lifts){
    platform(liftMouth(l,true))
    hall(liftMouth(l))
  }
  const landing=[]
  for(const f of main.flights){
    const [a,z]=pair(main,f)
    if(!f.axis){
      platform(a);mezz(z)
    }else{
      if(Math.abs(a.h+upper)<.001)mezz(a)
      if(Math.abs(z.h+entrance)<.001)hall(z)
      if(Math.abs(a.h+half)<.001)landing.push(a)
      if(Math.abs(z.h+half)<.001)landing.push(z)
    }
  }
  assert.equal(landing.length,2)
  path('upper stair to ES104',landing,true)
})
