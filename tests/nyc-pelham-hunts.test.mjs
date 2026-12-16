import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'

for(const route of ['6','6X'])for(const dir of [1,-1]){
  test('Hunts Point · control, separate one-way exit and three lifts · '+route+' '+dir,t=>{
    const exam=crossing(t,'613',route,dir)
    assert.deepEqual(exam.flights(),{613:6})
    const {data,path,state,state:{main}}=exam
    assert.equal(data.plan.rails.length,3)
    assert.equal(data.plan.decks.length,2)
    exam.tracks()
    const stairs=main.flights.filter(f=>!f.lift&&!f.axis)
    const steps=stairs.map(f=>pair(main,f))
    for(const [foot,head] of steps){
      const s=Math.sign(foot.u)
      path('from edge',[point(s*2.008,0),point(s*2.008,foot.v),foot],true)
      if(head.v< -54)continue
      path('crossover',[head,point(-head.u,head.v,head.h)],true)
    }
    const corner=steps.find(([,p])=>p.v< -54)[1]
    const [bend,street]=pair(main,main.flights.find(f=>f.axis))
    path('turn to second flight',[corner,point(bend.u,corner.v,bend.h),bend],true)
    path('exit rotors',[street,point(street.u,-84.417,street.h)],true)
    const lifts=hubLifts(state)
    const car=id=>lifts.find(l=>l.spec.code==='EL'+id)
    assert.equal(lifts.length,3)
    const exit=car(195),a=liftMouth(exit)
    const control=(u,v)=>point(u,v,a.h)
    for(const s of [-1,1]){
      const platform=car(s>0?196:197)
      const foot=liftMouth(platform),top=liftMouth(platform,true)
      assert.equal(Math.sign(foot.u),s)
      path('elevator approach',[point(2.008*s,foot.v),foot],true)
      ride(exam,platform,false,true)
      // Pass behind the opposite elevator's call area so the second
      // car is still at platform level for its independent ride.
      path('walk to EL195',[top,control(top.u,-2.757),control(8.634,-2.757),control(8.634,a.v),a],true)
      ride(exam,platform,true,true)
    }
    path('fare controls',[control(0,-4.47),control(0,-12.002),control(11.094,-12.002)],true)
    const out=ride(exam,exit,false,true)
    path('plaza',[out,point(19.294,out.v,out.h),point(19.294,-39.893,out.h)],true)
    ride(exam,exit,true,true)
  })
}
