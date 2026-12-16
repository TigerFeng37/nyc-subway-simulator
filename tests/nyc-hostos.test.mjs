import assert from 'node:assert/strict'
import test from 'node:test'
import {threeStops} from './paid-three-stop.mjs'
import {local} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {transfer,upper,control} from '../src/scene/hostos-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'

const lower=(u,v)=>point(u,v,transfer),fare=(u,v)=>point(u,v,control)
function links(exam){
  const {state,path}=exam
  const jerome=state.lines.get('415'),mott=state.lines.get('222')
  const group=(line,up,level)=>line.flights.filter(q=>q.ctx.deck.uptown===up&&q.o.rise&&q.to===level)
    .map(q=>pair(line,q))
  const [woodlawn,manhattan]=[true,false].map(up=>group(jerome,up,transfer))
  const [bronx,brooklyn]=[true,false].map(up=>group(mott,up,transfer))
  assert.equal(woodlawn.length,2)
  assert.equal(manhattan.length,2)
  assert.equal(bronx.length,3)
  assert.equal(brooklyn.length,4)
  // Both pairs of 4 stairs must lead to both sides of the 2/5. The
  // first pair passes between two lower stairwells and the back of EL101.
  for(const [near,far] of [woodlawn,manhattan]){
    const center=lower(brooklyn[0][1].u,near[1].v)
    path('western Mott stairs to Manhattan',[...near,center,...brooklyn[0].toReversed()],true)
    path('western Mott stairs to the Bronx',[...far,lower(center.u,far[1].v),center,
      lower(bronx[0][1].u,center.v),...bronx[0].toReversed()],true)
    path('EL100 street vestibule',[near[1],lower(-8.41,center.v),lower(-8.41,14.74),lower(-11.992,14.74)],true)
  }
  path('opposing Mott stairheads',[...bronx[1],lower(bronx[1][1].u,17.513),lower(27.873,17.513),
    lower(27.873,24.297),...brooklyn[1].toReversed()],true)
  const turn=lower(93.763,33.355),junction=lower(turn.u,26.875)
  for(const stairs of [brooklyn[2],brooklyn[3],bronx[2]]){
    path('N.Y. Central passage',[...woodlawn[1],lower(4.164,turn.v),turn,junction,
      lower(turn.u,stairs[1].v),...stairs.toReversed()],true)
  }
  // Both street controls and both islands meet at the short raised span.
  for(const up of [false,true]){
    const [first,second]=group(jerome,up,control)
    const x=first[1].u
    path('4 to upper turnstiles',[...first,fare(x,-4.2),fare(up?9.13:-12.97,-4.2),fare(x,-4.2),...second.toReversed()],true)
  }
  path('steps over center track',[fare(-12.97,-4.2),point(0,-4.2,control+.462),fare(9.13,-4.2)],true)
  // Continuous accessible route between the two shafts at the shared stop.
  path('change direction without stairs',[lower(4.164,13.608),lower(6.645,13.608),lower(6.645,24.391),
    lower(-1.735,24.391),lower(-1.735,27.973),lower(-4.124,27.973)],true)
  for(const up of [true,false]){
    const v=up?16.877:24.789,u=up?6.279:-6.279
    path('full 2/5 boarding edge',[point(-24,v),point(129,v)],true)
    path('full 4 boarding edge',[point(u,-76,upper),point(u,76,upper)],true)
    for(const [i,[a,z]] of (up?bronx:brooklyn).entries()){
      const offset=up||i===0?0:i===3?.86:-.86
      path('between Mott Avenue columns',[point(a.u+offset,v),point(a.u+offset,a.v),a,z],true)
    }
    for(const [i,[a,z]] of (up?woodlawn:manhattan).entries()){
      const start=i?a.v:13.103
      path('from 4 boarding edge',[point(u,start,upper),point(a.u,start,upper),a,z],true)
    }
    const car=up?4.164:-4.124
    path('approach lower lift',[point(car,v),point(car,up?14.729:26.937)],true)
    const stop=up?8.27:28.058
    path('approach upper lift',[point(u,stop,upper),point(car,stop,upper)],true)
  }
}

for(const route of ['4','2','5'])for(const dir of [-1,1]){
  test('149 St–Hostos via '+route+' '+dir+' connects both islands, Mott Avenue sides and controls',t=>{
    const exam=crossing(t,route==='4'?'415':'222',route,dir)
    assert.deepEqual(Object.fromEntries(exam.services),{'415':'4','222':'25'})
    assert.deepEqual(exam.flights(),{'415':10,'222':7})
    links(exam)
    exam.tracks()
    const cars=hubLifts(exam.state)
    assert.deepEqual(cars.map(q=>q.spec.code),['EL101','EL102'])
    for(const lift of cars)threeStops(exam,lift,route==='4'?[2,1,0,2]:[0,1,2,0],route==='4'&&dir<0,(j,here,p)=>{
      const {state,data:{nyc}}=exam
      const {code}=lift.spec
      if(j===1)assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
      else{
        const line=state.lines.get(j===0?'222':'415')
        const {x}=local(line.axis,here)
        const deck=line.ctx.find(c=>c.deck.left<x&&c.deck.right>x).deck
        assert.equal(deck.uptown,code==='EL101')
      }
    })
  })
}
