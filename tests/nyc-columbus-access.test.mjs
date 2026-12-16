import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point as p} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'

for(const route of ['1','A','A2','B','C','D'])for(const dir of [1,-1]){
  test('Columbus Circle elevator transfers and both fare halls '+route+' '+dir,t=>{
    const f=crossing(t,route==='1'?'125':'A24',route,dir)
    const {state,path}=f
    const lifts=Object.fromEntries(hubLifts(state).map(l=>[l.spec.code,l]))
    assert.deepEqual(Object.keys(lifts).sort(),['EL276X','EL277','EL278','EL279','EL280','EL622'])
    const lower=code=>liftMouth(lifts[code]),upper=code=>liftMouth(lifts[code],true)
    const north=p(23.1985,53.4),south=p(26.495,-86.3)
    path('N49 to public EL280',[north,p(north.u,60.132),p(2.294,60.132),lower('EL280')],true)
    path('N51 to public EL276X',[south,p(south.u,-93.173),lower('EL276X')],true)
    path('TurnStyle to 57 St',[south,p(south.u,-96.831),p(18.28,-96.831),p(18.28,-235.123)],true)
    for(const [k,n,s] of [[-1,'EL622','EL277'],[1,'EL279','EL278']]){
      const a=lower(n),z=lower(s)
      const x=a.u-k*1.712
      path(n+' to '+s+' along boarding island',[a,p(x,a.v,a.h),p(x,z.v,z.h),z],true)
      const top=upper(n),bottom=upper(s),lane=k<0?12.691:24.739
      path(n+' to north hall',[top,p(lane,top.v),p(lane,north.v),north],true)
      path(s+' to south hall',[bottom,p(lane,bottom.v),p(lane,south.v),south],true)
    }
    for(const lift of Object.values(lifts)){
      ride(f,lift,false,true)
      ride(f,lift,true,true)
    }
  })
}
