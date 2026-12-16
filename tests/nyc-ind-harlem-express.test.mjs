import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {apolloMezz} from '../src/scene/ind-harlem-express.ts'

for(const route of ['A','A2','B','C','D'])for(const dir of [1,-1]){
  test('125 St IND all islands, N-26 and N-25K '+route+' '+dir,t=>{
    const f=crossing(t,'A15',route,dir),{state,path,services,tracks,flights}=f,{main}=state
    tracks()
    assert.equal(services.get('A15'),'AA2BCD')
    assert.equal(flights().A15,16)
    const m=(d,x)=>position(apolloMezz,d,x)
    const lifts=Object.fromEntries(hubLifts(state).map(q=>[q.spec.code,q]))
    assert.deepEqual(Object.keys(lifts).sort(),['EL142','EL143','EL144'])
    for(const k of [-1,1]){
      const lift=k<0?lifts.EL143:lifts.EL144
      assert.ok(Math.abs(lift.spec.rise-3.38455)<.0001)
      const start=ride(f,lift,false,true)
      path('both sides through N-26',[start,m(-45.139,6.126*k),m(-45.139,k*.634),m(-55.863,k*.634)],true)
    }
    const south=m(-55.863,.634)
    path('accessible corner',[south,m(-55.863,-11.351),m(-51.765,-11.351),m(-51.765,-19.94),liftMouth(lifts.EL142)],true)
    ride(f,lifts.EL142,false,true)
    const north=m(99.331,4.1355)
    path('full mezzanine',[south,m(91.625,.634),m(91.625,4.1355),north],true)
    const stairs=main.flights.filter(o=>o.axis)
    assert.equal(stairs.length,6)
    const approaches=[
      [north,m(99.331,-9.43)],
      [north,m(104.153,4.1355),m(104.153,27)],
      [south,m(-55.863,-11.351),m(-32.679,-11.351),m(-32.679,-15.3)],
      [south,m(-55.863,11.351),m(-32.679,11.351),m(-32.679,12.41)],
      [south,m(-55.863,-11.351),m(-51.924,-11.351)],
      [south,m(-55.863,11.351),m(-51.56,11.351)]
    ]
    for(const [i,q] of stairs.entries())path('St Nicholas stair '+i,[...approaches[i],...pair(main,q)],true)
  })
}
