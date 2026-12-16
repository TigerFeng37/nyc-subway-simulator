import test from 'node:test'
import assert from 'node:assert/strict'
import {crossLevel} from './cross-level.mjs'
import {course} from './nyc-render-helpers.mjs'
import {sidings} from '../src/nyc-sidings.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride,multistop} from './paid-lift.mjs'
import {seven,upper,lower,flush,lift7,slope,g,cross,curb,queens,pass,e} from '../src/scene/court-square-plan.ts'
import {foot,head,streetD} from '../src/scene/court-square-street.ts'
import {accessGate,jacksonCenter,jacksonUpper,jacksonEnd,jacksonStart} from '../src/scene/court-square-plaza.ts'
import {skyline,skylineStreet,stairsEly,topEly,skyGate} from '../src/scene/court-square-ely.ts'

const P=(d,x)=>position(seven.grid,d,x)
const H=(d,x)=>position(flush(),d,x)
const R=(d,x)=>position(flush(lower),d,x)
const G=(d,x)=>position(g,d,x)
const S=(d,x)=>position(curb,d,x)
const C=(d,x)=>position(cross.grid,d,x)

test('Court Square and 21 St each have a fork onto the centre track without an extra diamond',()=>{
  for(const k of [-1,1]){
    const c=course('G',k)
    const station=terminalPlan(c).ends.find(p=>p.id==='G22')
    assert.deepEqual(station.crossings,[])
    assert.deepEqual(station.buffers,[])
    const road=sidings(c).find(p=>p.from==='G22')
    assert.equal(road.to,'G24')
    assert.equal(road.leads.length,4)
    for(const end of [road.start,road.finish]){
      const fork=road.leads.filter(p=>(p.inward?p.z:p.a)===end)
      assert.deepEqual(fork.map(p=>p.road).sort(),[0,1])
      assert.ok(fork.every(p=>!p.through))
    }
  }
})

function elevators(data){
  const {state,both,at,nyc}=data
  const cars=Object.fromEntries(hubLifts(state).map(l=>[l.spec.code,l]))
  assert.deepEqual(Object.keys(cars).sort(),['EL445X','EL446','EL447','EL469','EL482X'])
  const options={data,state,transfer:p=>{
    const q=at(p)
    return nyc.transfer(q.d,q.x,q.height)
  }}
  for(const name of ['EL446','EL447','EL469','EL482X']){
    ride(options,cars[name],false,true)
    ride(options,cars[name],true,true)
  }
  const [subway,upperDoor,platform]=multistop(data,cars.EL445X,[lower,upper,seven.grid.h],[1,2],[2,1,0])
  const paid=H(-94.6,2.797)
  both('45 Rd and EL446',[S(-103.873,foot+1.4),liftMouth(cars.EL446)])
  both('EL446 to street gates',[liftMouth(cars.EL446,true),H(-103.873,2.797),paid])
  for(const k of [-1,1]){
    const step=S(streetD-k*.738,k*(foot+.826))
    both('23 St stairs '+k,[step,H(streetD-k*.738,k*(head-.719)),
      H(-102.083,k*7.2),H(-102.083,2.797),paid])
    const middle=k<0?liftMouth(cars.EL447):upperDoor
    const high=k<0?liftMouth(cars.EL447,true):platform
    both('7 elevator '+k,[paid,H(-94.6,0),H(-68.037,0),H(-68.037,k*7.769),middle])
    both('7 landing '+k,[high,P(lift7,k*6.029),P(-66.161,k*6.029),P(-66.161,k*4.019)])
    both('7 platform '+k,[P(-66.161,k*4.019),P(85.961,k*4.019)])
    both('divided stair '+k,[P(-72.222,k*6.856),H(-86.661,k*6.856),H(-88.468,k*6.856),H(-88.468,0)])
  }
  both('Flushing elevator to G',[subway,R(lift7,29.886),R(-94.6,29.886),R(-94.6,33.19),
    G(-102.62,-7.558),G(-102.62,-4.725),G(-13.654,-4.725),G(-13.654,0),liftMouth(cars.EL469,true)])
  both('Brooklyn boarding area',[liftMouth(cars.EL469),C(-19.57,0),C(-19.57,-1.473)])
  const Q=(d,x)=>position(queens.grid,d,x),L=(d,x)=>position(skyline,d,x)
  const A=(d,x)=>position(skylineStreet,d,x)
  const lobby=L(skyGate,-12.68)
  both('EL482X switchback',[Q(83.207,-6.422),Q(83.207,-8.723),Q(94.524,-8.723),Q(94.524,-10.257),
    L(84.982,-10.257),L(84.982,-12.68),lobby,liftMouth(cars.EL482X)])
  both('EL482X short stair',[Q(82.18,-6.531),Q(82.18,-8.693),L(82.18,-12.68),lobby])
  both('Skyline Tower',[lobby,L(skyGate,-16.235),L(stairsEly+.672,-16.235),A(topEly+.826,stairsEly+.672),
    A(topEly+1,skyGate),liftMouth(cars.EL482X,true)])
  const D=(d,x)=>position(pass,d,x),J=(d,x)=>position(jacksonUpper,d,x)
  for(const k of [-1,1])both('One Court Square gates '+k,[D(k*accessGate,-6.29),D(k*accessGate,jacksonCenter),D(jacksonStart-1.115,jacksonCenter)])
  data.trace('25-01 Jackson Avenue',[D(jacksonStart-1.115,jacksonCenter+.864),J(jacksonEnd+3.442,.864),
    J(jacksonEnd+3.442,-.864),D(jacksonStart-1.115,jacksonCenter-.864)])
  for(const k of [-1,1]){
    const footClear=d=>at(position(e,d*k,-1.4,-1.52))
    data.ray?.(footClear(95.8),footClear(99.8),'53 Street end beam')
  }
  assert.ok(local(slope,subway).height<1e-5)
}

const routes=[['719','7','7X'],['G22','G'],['F09','E','F','FX']]
for(const [id,first,...extra] of routes)for(const service of process.env.ATLAS_ALL?[first,...extra]:[first])
  for(const dir of [1,-1])test('Court Square lift transfers '+id+' '+service+' '+dir,t=>{
    const data=crossLevel(t,id,service,dir)
    elevators(data)
  })
