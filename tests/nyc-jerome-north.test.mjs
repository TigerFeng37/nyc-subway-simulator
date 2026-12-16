import assert from 'node:assert/strict'
import test from 'node:test'
import {northPlans,parkwayDrop,streetRise} from '../src/scene/jerome-north-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {threeStops} from './paid-three-stop.mjs'
import {ride,liftMouth} from './paid-lift.mjs'

for(const dir of [-1,1])for(const id of ['405','402','401']){
  test('Northern Jerome · '+id+' fare hall and platforms '+dir,t=>{
    const exam=crossing(t,id,'4',dir)
    const {path,state,data:{plan}}=exam,{main}=state
    const {drop}=northPlans[id]
    const hall=(d,x)=>point(x,d,-drop),deck=(d,x)=>point(x,d)
    assert.deepEqual(exam.flights(),{[id]:id==='401'?3:id==='402'?6:4})
    assert.equal(plan.rails.length,id==='401'?2:3)
    assert.equal(plan.decks.length,id==='401'?1:2)
    if(id!=='401')exam.tracks()
    for(const {deck:q} of main.ctx){
      const s=q.uptown?1:-1
      assert.equal(q.island,id==='401')
      assert.deepEqual(q.boards,id==='401'?['4','4']:['4'])
      const lane=id==='401'?1.79:5.918*s
      path('through platform',[deck(-69,lane),deck(74,lane)],true)
      if(id==='401')path('other platform edge',[deck(-69,-lane),deck(74,-lane)],true)
      for(const flight of main.flights.filter(f=>f.ctx.deck===q)){
        const [a,z]=pair(main,flight)
        path('boarding edge',[deck(a.v,lane),a],true)
        if(id==='401'){
          path('Bainbridge Avenue',[z,hall(z.v,2.625),hall(77.266,2.625),hall(77.266,0)],true)
        }else{
          const far=id==='405'?9.383:z.v>0?35:-34.41
          path('paid crosswalk',[z,hall(z.v,0),hall(far,0)],true)
        }
      }
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),id==='402'?['EL523','EL524']:[])
    if(id!=='402')return
    const a=cars.find(q=>q.spec.code==='EL523'),b=cars.find(q=>q.spec.code==='EL524')
    const upper=liftMouth(a,true),west=liftMouth(b,true)
    const lobby=position(a.spec.axis,a.spec.depth+1.238,0,streetRise-parkwayDrop)
    const sidewalk=liftMouth(a,false,2.359)
    const lower=liftMouth(b)
    path('northbound landing',[deck(upper.v,5.916),upper],true)
    path('southbound landing',[deck(west.v,-5.916),west],true)
    path('elevator transfer',[lobby,hall(lobby.v,0),hall(lower.v,0),lower],true)
    path('street apron',[sidewalk,point(sidewalk.u,44.624,-streetRise)],true)
    threeStops(exam,a,[2,0,1,2,1,0,2],true,()=>{})
    ride(exam,b,true,true)
    ride(exam,b,false,true)
  })
}
