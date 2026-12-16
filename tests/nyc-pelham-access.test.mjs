import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {threeStops} from './paid-three-stop.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {big,circle} from '../src/scene/pelham-access.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'

for(const route of ['6','6X'])for(const dir of [1,-1])for(const id of ['608','604','601']){
  test('Pelham elevator stations · '+id+' · '+route+' '+dir,t=>{
    const exam=crossing(t,id,route,dir)
    const {data,state,path,state:{main}}=exam
    const {drop,gate}=big[id]
    const park=id==='608',bay=id==='601'
    const floor=(x,d)=>point(x,d,-drop)
    const street=(x,d)=>point(x,d,-circle)
    const edge=x=>bay?1.928:park?2.101*Math.sign(x):6.021*Math.sign(x)
    assert.equal(data.plan.rails.length,bay?2:3)
    assert.equal(data.plan.decks.length,bay?1:2)
    assert.deepEqual(exam.flights(),{[id]:park?11:bay?3:4})
    assert.equal(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length,park?3:2)
    exam.tracks()
    for(const f of main.flights){
      const [a,z]=pair(main,f)
      if(!f.axis){
        path('aisle',[point(edge(a.u),-67),point(edge(a.u),68)],true)
        path('stair approach',[point(edge(a.u),a.v),a],true)
      }
      if(f.o.motor||f.axis)continue
      if(park)path('crossunder side',[z,floor(Math.sign(z.u)*6.114,z.v)],true)
      else path('to turnstiles',[z,floor(2.133,z.v),floor(2.133,gate-1.337)],true)
    }
    const lifts=hubLifts(state)
    assert.equal(lifts.length,id==='604'?3:2)
    for(const lift of lifts){
      const {code}=lift.spec
      const p=liftMouth(lift,true)
      if(park){
        path('platform elevator',[point(edge(p.u),p.v),p],true)
        threeStops(exam,lift,[2,1,0,2],true,(i,q)=>{
          if(i===1)path('to crossunder',[q,floor(Math.sign(q.u)*6.134,q.v)],true)
          if(!i){
            const lane=Math.sign(q.u)*5.754
            path('to street control',[q,street(lane,q.v),street(lane,-12.066)],true)
          }
        })
      }else{
        const streetLift=code==='EL121'||code==='EL512'
        const q=streetLift?p:liftMouth(lift)
        if(!streetLift)path('platform elevator',[point(edge(p.u),p.v),p],true)
        if(code==='EL512')path('art alcove',[q,floor(-10.332,q.v),floor(-10.332,19.345),floor(2.121,19.345)],true)
        else path('fare hall elevator',[q,floor(2.121,q.v)],true)
        ride(exam,lift,true,true)
        ride(exam,lift,false,true)
      }
    }
  })
}
