import test from 'node:test'
import assert from 'node:assert/strict'
import {position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {diagonal,lex,seven} from '../src/scene/grand-plan.ts'
import {crossing,point} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'

const upper=diagonal(0)
for(const [stop,route] of [['631','4'],['631','6'],['723','7'],['901','S']])for(const dir of [1,-1]){
  test('Grand Central elevators and step-free concourse from '+route+' direction '+dir,t=>{
    const site=crossing(t,stop,route,dir)
    const lifts=hubLifts(site.state).slice().sort((a,b)=>a.spec.code.localeCompare(b.spec.code))
    assert.deepEqual(lifts.map(c=>c.spec.code),['EL205','EL206','EL244'])
    for(const c of lifts){
      assert.equal(c.spec.axis.h,c.spec.code==='EL244'?seven:lex)
      ride(site,c,false,true)
      ride(site,c,true,true)
    }
    const [south,north,flushing]=lifts.map(c=>liftMouth(c,true))
    const p=(d,x)=>position(upper,d,x)
    const at=p(-13.17,0)
    site.path('Lexington Avenue elevator crossover',[south,p(-12.61,-7.555),at,p(-12.61,7.555),north],true)
    site.path('Flushing transfer',[at,p(0,0),point(15,.49),point(16,3.19),point(35,3.19),flushing],true)
    site.path('Shuttle transfer',[at,p(0,0),point(-12,.936),point(-23.3,.89),point(-58.22,.89),point(-101.57,.89)],true)
  })
}
