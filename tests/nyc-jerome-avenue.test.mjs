import test from 'node:test'
import assert from 'node:assert/strict'
import {stationPoints} from '../src/nyc-station-points.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {close} from './atlas-station.mjs'
import {pair,point,crossing} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'

const hall=(d,x)=>point(x,d,-4.431)
const deck=(d,x)=>point(x,d)

function platform(exam,id){
  const {state:{main},data:{plan},path}=exam
  assert.equal(plan.decks.length,2)
  assert.equal(plan.rails.length,3)
  const [south,north]=main.ctx.map(ctx=>position(main.axis,ctx.deck.d,main.axis.x).v).sort((a,b)=>a-b)
  close(north-south,id==='413'?14.25:4.9,'stagger')
  close(north+south,0,'common origin')
  for(const {deck:q} of main.ctx){
    assert.ok(!q.island)
    close(position(main.axis,q.d,main.axis.x).v,q.uptown?south:north,'stop')
    const side=q.uptown?1:-1
    const stairs=main.flights.filter(f=>f.ctx.deck===q)
    const lane=5.916*side
    path('through boarding lane',[deck(-58,lane),deck(58,lane)],true)
    for(const flight of stairs){
      const [a,z]=pair(main,flight)
      path('approach from train',[deck(a.v,lane),a,z],true)
    }
  }
}

for(const dir of [-1,1]){
  test('167 Street · River Avenue crossover, windows and express leads '+dir,t=>{
    const exam=crossing(t,'413','4',dir)
    const {state:{main},data:{course},path}=exam
    assert.deepEqual(exam.flights(),{'413':4})
    exam.tracks()
    platform(exam,'413')
    const switches=stationPoints(course).filter(q=>q.id==='413').sort((a,b)=>(b.a-a.a)*dir)
    assert.deepEqual(switches.map(q=>[q.pair,q.single]),[[1,'west'],[0,'east']])
    const distances=switches.flatMap(q=>[q.a,q.z].map(d=>position(main.axis,d,main.axis.x).v)).sort((a,b)=>a-b)
    assert.deepEqual(distances.map(u=>+u.toFixed(2)),[93.34,116.01,117.53,140.09])
    for(const flight of main.flights){
      const [a,z]=pair(main,flight)
      path('paid side to gallery',[a,z,hall(z.v,0),hall(24.268,0),hall(24.268,9.811)],true)
    }
    path('east light arcade',[hall(19.215,9.811),hall(29.857,9.811)],true)
    path('west gates',[hall(25.319,1.772),hall(25.319,-7.192)],true)
    for(const d of [16.66,32.25])path('east gates',[hall(d,.734),hall(d,6.206)],true)
  })
  test('170 Street · accessible crossover and separate Macombs Road controls '+dir,t=>{
    const exam=crossing(t,'412','4',dir)
    const {state,path}=exam,{main}=state
    assert.deepEqual(exam.flights(),{'412':6})
    exam.tracks()
    platform(exam,'412')
    for(const flight of main.flights){
      const [a,z]=pair(main,flight),s=Math.sign(z.u)
      if(z.v>30){
        path('Macombs Road exit',[a,z,hall(46.912,s*8.893)],true)
      }else{
        path('main fare control',[a,z,hall(z.v,0),hall(-11.316,0),hall(-11.316,s*7.563)],true)
      }
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL507','EL508'])
    for(const car of cars){
      const a=liftMouth(car,true),z=liftMouth(car),s=Math.sign(a.u)
      assert.equal(s>0?'EL507':'EL508',car.spec.code)
      path('upper lift lobby',[deck(a.v,5.916*s),a],true)
      path('lower lift lobby',[z,hall(z.v,0),hall(9.663,0)],true)
      ride(exam,car,true,true)
      ride(exam,car,false,true)
    }
  })
}
