import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {headroom} from './hub-rays.mjs'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {crossing,pair} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {deck,ground,elStops} from '../src/scene/broadway-el-plan.ts'

const at=(d,x)=>position(deck,d,x)
for(const id of ['108','107','106','104','103'])for(const dir of [1,-1]){
  test('Broadway elevated '+id+' street controls '+dir,t=>{
    const fixture=crossing(t,id,'1',dir)
    const {state,tracks,path,services,flights,data}=fixture,{main}=state
    const {west,east,bank}=elStops[id]
    assert.equal(services.get(id),'1')
    assert.equal(main.ctx[0].plan.rails.length,3)
    tracks()
    assert.equal(flights()[id],{108:4,107:4,106:2,104:4,103:3}[id])
    const keys=hubLifts(state)
    assert.equal(keys.length,id==='104'?2:0)
    const flight=stair=>main.flights.find(q=>Math.abs(q.axis.u-stair[1])<.005&&Math.abs(q.axis.v-stair[0])<.005)
    const street=ground(id)
    for(const q of main.flights)assert.equal(q.from,street.h)
    const d=west.center,g=d-bank*.3915-1.155
    const branch=[at(d,-6.951),at(d,-10.716),at(g,-10.716),at(g,-14.171)]
    for(const st of west.stairs){
      const [low,high]=pair(main,flight(st))
      path('west stairs '+st[0],[...branch,at(high.v,-14.171),high,low],true)
    }
    if(west.lift){
      const lift=keys.find(q=>q.spec.code==='EL184')
      path('west elevator',[...branch,at(1.1,-14.367),liftMouth(lift,true)],true)
      const p=ride(fixture,lift,true,true)
      path('west curb',[p,position(street,1.1,-17.785)],true)
    }
    for(const [i,st] of east.stairs.entries()){
      const [low,high]=pair(main,flight(st)),d=east.doors[id==='104'?0:i]
      const points=[at(d,7.137),at(d,id==='106'?11.949:high.u)]
      if(id==='106')points.push(at(-43.024,11.949),at(-43.024,high.u))
      points.push(high,low)
      path('east stairs '+st[0],points,!st[4])
      if(st[4]){
        const p=local(main.axis,at(d,11.213))
        const {d:q,x:r,height:h}=data.nyc.walk(p.d,p.x,0,-3.5*main.axis.c,0)
        assert.ok(position(main.axis,q,r,h).u>9.38,'exit-only rotor blocks entry')
      }
    }
    if(east.lift){
      const lift=keys.find(q=>q.spec.code==='EL185')
      const branch=[at(5.659,7.202),at(5.659,14.381),at(-.53,14.381),liftMouth(lift,true)]
      path('east elevator',branch,true)
      const p=ride(fixture,lift,true,true)
      path('east curb',[p,position(street,-.53,15.196)],true)
    }
  })
}

for(const dir of [1,-1])test('Dyckman Street mine portal, control house and ADA switchback '+dir,t=>{
  const fixture=crossing(t,'109','1',dir)
  const {state,path,tracks,flights}=fixture,{main}=state
  const {course}=main.batch
  const portal=main.axis.d+dir*104.02
  assert.ok(course.track.zones.some(([d])=>Math.abs(d-portal)<.0001))
  assert.equal(course.tunnel(portal+dir*3),true)
  assert.equal(course.tunnel(portal-dir*3),false)
  assert.equal(main.ctx[0].plan.rails.length,2)
  tracks()
  assert.equal(flights()['109'],5)
  const H=(v,u)=>({u,v,h:-6.556})
  const from=main.flights.filter(q=>q.o.ramp)
  const [low,high]=pair(main,from[0])
  path('full exterior flight',[low,high,H(65.322,high.u),H(65.322,-4.456),H(61.032,-4.456)],true)
  const [start,mid]=pair(main,from[1]),[land,end]=pair(main,from[2])
  const paid=H(51.68,-2.724)
  path('switchback and broad gate',[start,mid,land,end,H(66.354,-1.197),H(61.325,-1.197),
    H(58.331,-2.724),paid],true)
  const lifts=hubLifts(state)
  assert.deepEqual(lifts.map(q=>q.spec.code),['EL178','EL179'])
  for(const k of [-1,1]){
    const lift=lifts[k>0?1:0]
    path('paid area to car',[paid,liftMouth(lift)],true)
    const top=ride(fixture,lift,false,true)
    path('landing to platform',[top,at(51.68,k*4.683)],true)
    const shaft=main.flights.find(q=>!q.axis&&q.ctx.deck.uptown===(k>0))
    const [head,foot]=pair(main,shaft)
    path('down to fare area',[at(30.57,head.u),head,foot,H(49.02,foot.u),paid],true)
  }
})

for(const dir of [1,-1])test('242 Street island, covered footbridge and all four sidewalks '+dir,t=>{
  const fixture=crossing(t,'101','1',dir)
  const {state,path,flights,services}=fixture,{main}=state
  assert.equal(services.get('101'),'1')
  assert.equal(main.ctx.length,1)
  assert.equal(main.ctx[0].deck.island,true)
  assert.equal(main.ctx[0].plan.remnants.length,2)
  // Stop the roof rays at the two physical buffers. The usual through
  // test continues another 35 m into the house beyond the rail ends.
  const ray=headroom(fixture.data),c=main.batch.course
  const end=terminalPlan(c).ends.find(q=>q.id==='101')
  assert.equal(end.buffers.length,2)
  for(const [i,rail] of main.ctx[0].plan.rails.entries()){
    const limit=(main.st.d-end.buffers[i].d)*dir
    assert.ok(Math.abs(limit-84.83)<.001)
    if(ray)for(const w of [-1.318,0,1.318]){
      let p
      for(let d=-120;d<=limit+5;d+=5){
        const {x,y,z}=c.place(main.st.d-dir*Math.min(d,limit),rail+w,4.299)
        const v=new Vector3(x,y,z)
        if(p)ray(p,v,'242 St roof '+[i,d,w])
        p=v
      }
    }
  }
  assert.equal(flights()['101'],4)
  assert.equal(hubLifts(state).length,0)
  const entry=[at(77.38,.016),at(86.704,.016),at(86.704,-3.504),at(89.573,-3.504)]
  for(const q of main.flights){
    const [low,high]=pair(main,q)
    const points=high.u>0?[at(89.837,9.115),at(87.783,9.115),at(87.783,34.744)]:
      [at(89.573,-9.911),at(89.484,-10.301)]
    path('west 242 St flight '+q.axis.v,[...entry,...points,high,low],true)
  }
})
