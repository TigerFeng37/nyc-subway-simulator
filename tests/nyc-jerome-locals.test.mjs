import test from 'node:test'
import assert from 'node:assert/strict'
import {stationPoints} from '../src/nyc-station-points.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {localPlans,controls} from '../src/scene/jerome-local-plan.ts'
import {position} from '../src/scene/hub-plan.ts'
import {close} from './atlas-station.mjs'
import {pair,point,crossing} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'

const hall=(d,x)=>point(x,d,-4.431)
const deck=(d,x)=>point(x,d)
const stops=[['411',12.2],['410',-2.94],['409',0],['408',-2.85],['407',0],['406',-1.73]]

function switches({state:{main},data:{course:c}}){
  const p=stationPoints(c).filter(q=>q.id==='409').sort((a,b)=>(b.a-a.a)*c.dir)
  assert.deepEqual(p.map(q=>[q.pair,q.single]),[[0,'east'],[0,'west'],[1,'west'],[1,'east']])
  const u=d=>+position(main.axis,d,main.axis.x).v.toFixed(2)
  assert.deepEqual(p.flatMap(q=>[u(q.a),u(q.z)]).sort((a,b)=>a-b),
    [-276.99,-246.73,-208.51,-178.35,202.36,225.49,260.67,290.93])
  for(const q of p)for(const d of [q.a,q.z]){
    const row=trackOffsets(c,d)
    close(row[0]-row[1],3.86,'first interval')
    close(row[1]-row[2],3.86,'second interval')
    assert.equal(oppositeOffset(c,d),row[2])
  }
}

for(const [id,stagger] of stops)for(const dir of [-1,1]){
  test('Jerome Avenue · '+id+' walking and sightlines '+dir,t=>{
    const exam=crossing(t,id,'4',dir)
    const {state,path,data:{plan}}=exam,{main}=state
    const burnside=id==='409',{center}=localPlans[id]
    assert.deepEqual(exam.flights(),{[id]:4})
    exam.tracks()
    assert.equal(plan.rails.length,3)
    assert.equal(plan.decks.length,2)
    if(burnside)switches(exam)
    for(const {deck:q} of main.ctx){
      assert.equal(q.island,burnside)
      assert.deepEqual(q.boards,['4'])
      const s=q.uptown?1:-1
      close(position(main.axis,q.d,main.axis.x).v,-s*stagger/2,'stop')
      const lane=(burnside?6.961:5.916)*s
      path('outer through lane',[deck(-61,lane),deck(61,lane)],true)
      const flights=main.flights.filter(f=>f.ctx.deck===q)
      for(const flight of flights){
        const [a,z]=pair(main,flight)
        path('crossing',[a,z,hall(z.v,0),hall(center,0)],true)
        path('platform exit',[deck(a.v,lane),a],true)
      }
      const gate=controls(id,s)
      if(burnside)path('Burnside gate',[hall(center+4.1,0),hall(center+4.1,7.331*s),hall(center,7.331*s)],true)
      else path('gate',[hall(gate.d,0),hall(gate.d,7.331*s)],true)
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),id==='407'?['EL187','EL188']:[])
    for(const car of cars){
      const a=liftMouth(car,true),z=liftMouth(car),s=Math.sign(a.u)
      assert.equal(s>0?'EL187':'EL188',car.spec.code)
      path('upper lift lobby',[deck(a.v,5.916*s),a],true)
      path('lower lift lobby',[z,hall(z.v,0),hall(center,0)],true)
      ride(exam,car,true,true)
      ride(exam,car,false,true)
    }
  })
}
