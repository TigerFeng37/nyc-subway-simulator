import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {ac,broad,grade,lex,loft,william} from '../src/scene/fulton-plan.ts'
import {ride,liftMouth,multistop} from './paid-lift.mjs'
import {crossing,point,pair} from './paid-crossing.mjs'
import {close} from './atlas-station.mjs'

const levels={EL716:[0,lex],EL717X:[0,lex,grade],EL718X:[lex,grade],EL728X:[0,lex,grade],EL729X:[0,lex],
  EL719:[ac,broad],EL720:[ac,0],EL721:[ac,loft],EL732:[0,loft]}
const w=(d,x)=>position(william(loft),d,x)
for(const [id,route] of [['229','2'],['A38','A'],['418','4'],['M22','J']])for(const dir of [-1,1])
test('Fulton elevator routes from '+route+' '+dir,t=>{
  const scene=crossing(t,id,route,dir)
  const {data,state,path}=scene
  const bank=hubLifts(state),main=state.main.axis
  assert.deepEqual(bank.map(q=>q.spec.code).sort(),Object.keys(levels).sort())
  const at=p=>local(main,p)
  for(const car of bank){
    const {code,axis,rise}=car.spec
    const stops=levels[code]
    close(axis.h,stops[0])
    close(axis.h+rise,stops.at(-1))
    if(code==='EL717X'||code==='EL728X')multistop({...data,state,main,at},car,stops,[1,2],[1,2,0,2,1,0])
    else{
      ride(scene,car,false,true)
      ride(scene,car,true,true)
    }
  }
  const mouth=(code,upper=true)=>liftMouth(bank.find(q=>q.spec.code===code),upper)
  const mid=mouth('EL728X')
  const street=(u,v)=>point(u,v,grade),mezz=(u,v)=>point(u,v,lex)
  const [first,last]=state.lines.get('418').flights.filter(q=>!q.o.motor&&q.axis&&q.o.l>63)
  const flight=q=>pair(state.lines.get('418'),q)
  path('Dey passage to lift',[point(-214,-73.914),point(-157.738,-73.914),
    point(-157.738,-76.812),mouth('EL728X',false)],true)
  path('Headhouse via stairs',[point(-172.512,-73.914),point(-172.512,-66.865),...flight(first),
    mezz(-157.288,-66.865),mezz(-157.288,-72.472),mezz(-161.424,-72.472),
    mezz(-161.424,-80.164),...flight(last),street(-146.338,-80.164),street(-146.338,-76.812),mid],true)
  path('middle stop to turnstiles',[mezz(mid.u,mid.v),mezz(-150.232,-70.392)],true)
  path('downtown 4/5 to Dey gates',[mezz(-143.222,-70.391),mezz(-147.883,-70.391)],true)
  path('EL719 to Broad St-bound J/Z',[mouth('EL719'),point(1.972,0,broad)],true)
  path('EL720 to Jamaica-bound J/Z',[mouth('EL720'),point(-36.22,2.757),point(-5.952,2.757)],true)
  path('EL720 to EL716',[mouth('EL720'),point(-36.22,-2.636),point(-93.651,-2.636),
    point(-93.651,-16.613),mouth('EL716',false)],true)
  path('EL716 to uptown 4/5',[mouth('EL716'),point(-131.877,-16.613,lex)],true)
  path('EL729X to downtown 4/5',[mouth('EL729X'),point(-144.881,-52.85,lex)],true)
  path('under Broadway',[mouth('EL729X',false),point(-149.503,-45.839),point(-123.3,-45.839),
    point(-123.3,-34.281),point(-104.481,-34.281),point(-104.481,-16.613),mouth('EL716',false)],true)
  for(const code of ['EL719','EL720']){
    const a=mouth(code,false),z=mouth('EL721',false)
    path('A/C island '+code,[a,point(a.u,1.715,ac),point(z.u,1.715,ac),z],true)
  }
  path('William St lifts',[mouth('EL721'),point(102,0,loft),w(22,0),w(22,1.787),w(-72.899,1.787),
    mouth('EL732')],true)
})
