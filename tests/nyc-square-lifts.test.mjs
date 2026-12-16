import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {broadway,lexington,high,services,lower} from '../src/scene/square-plan.ts'

const broad=(d,x)=>position(broadway(high),d,x)
const irt=(d,x)=>position(lexington(high),40.3-d,-x)
const hall=(u,v)=>point(u,v,high)

for(const [id,route] of Object.entries(services))for(const dir of [1,-1]){
  test('Union Square step-free L to both Broadway islands '+id+' '+dir,t=>{
    const visit=crossing(t,id,route,dir)
    const [street,...cars]=hubLifts(visit.state).sort((a,b)=>a.spec.code.localeCompare(b.spec.code))
    assert.equal(street.spec.code,'EL217')
    ride(visit,street,false,true)
    ride(visit,street,true,true)
    const access=visit.state.lines.get('635').flights.at(-1).axis
    const vestibule=(d,x,h=0)=>position(access,d,x,h)
    visit.path('street elevator to the paid side of the IRT gallery',[
      liftMouth(street),vestibule(3.492,-2.617),vestibule(-3.471,-2.617),
      irt(61.143,-9.17),irt(61.143,11.437),irt(65.6,13.12),irt(65.6,25.432),
      hall(-31.223,-6.72),hall(-32.83,-6.72),hall(-35.824,-6.72),liftMouth(cars[0],true)
    ],true)
    const level=street.spec.rise
    visit.path('street elevator to stair landing',[
      liftMouth(street,true),vestibule(17.246,-3.779,level),vestibule(17.246,2.986,level),
      vestibule(5.509,2.986),vestibule(5.509,-3.779),liftMouth(street)
    ],true)
    assert.deepEqual(cars.map(l=>l.spec.code),['EL218','EL219','EL220'])
    assert.ok(Math.abs(cars[0].spec.rise-(high-lower))<1e-7)
    for(const [i,car] of cars.entries()){
      assert.equal(car.spec.through,true)
      ride(visit,car,true,true)
      ride(visit,car,false,true)
      if(!i)continue
      visit.path('between '+cars[0].spec.code+' and '+car.spec.code,[
        liftMouth(cars[0],true),hall(-35.824,-6.72),hall(-32.83,-6.72),hall(-31.223,-6.72),
        irt(65.6,25.432),irt(65.6,13.12),irt(15,13.12),irt(15,25.432),
        hall(-67.463,31.7495),broad(-48,12.982),broad(-48,8.54),
        ...(i===1?[broad(-56.614,8.54)]:[broad(-49.546,8.54),broad(-49.546,-1.753),broad(-56.614,-1.753)]),
        liftMouth(car,true)
      ],true)
    }
  })
}
