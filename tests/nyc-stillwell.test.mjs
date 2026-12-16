import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {decks,curb,lower,upper,lines} from '../src/scene/stillwell-platform.ts'
import {mermaid} from '../src/scene/stillwell-arcade.ts'
import {turn} from '../src/scene/stillwell-hall.ts'
import {crossLevel} from './cross-level.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {floor} from './brighton-rays.mjs'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {coneyCuts,stillwellSingles} from '../src/scene/outdoor-coney-approach.ts'
import {coneyDistance,coneySite} from '../src/nyc-coney.ts'

for(const dir of [1,-1])for(const route of ['Q','F','FX','D','N']){
  test('Stillwell Av '+route+' '+dir+' • all four islands, north crossover and Surf arcade',t=>{
    const data=crossLevel(t,'D43',route,dir)
    const {state,nyc,at,both,allFlights}=data
    assert.equal(allFlights(),15)
    const {course,stop,ray}=data
    const rooms=lookouts(course,stop).filter(v=>v.height!==undefined)
    assert.deepEqual(rooms.map(v=>v.height),[upper.h,curb.h,lower.h])
    for(const {name,offset,x,height} of rooms){
      const d=stop.d+offset
      for(const k of [-1,1]){
        const q=nyc.walk(d,x,k*.471,k*.214,height)
        assert.ok(Math.abs(d+k*.471-q.d)<.001&&Math.abs(x+k*.214-q.x)<.001,name)
        ray?.({d,x,height},q,name)
      }
    }
    if(route==='D'||route==='N'){
      const points=stillwellSingles.filter(q=>q.line===route)
      assert.deepEqual(points.map(q=>q.single),route==='D'?['east','west','east']:['east','west'])
      const cuts=[],p=coneySite(course)
      coneyCuts(course,stop.d-416,stop.d+416,cuts)
      for(const q of points)for(const m of [q.start,q.end]){
        const d=stop.d-dir*coneyDistance(route,p.east,m)
        assert.ok(cuts.some(x=>Math.abs(x-d)<.00001),'switch fully covered on both sides of a chunk seam')
      }
    }
    const street=(v,u=0)=>floor(v,u,curb.h),mid=(v,u=0)=>floor(v,u,lower.h),north=(v,u=0)=>floor(v,u,upper.h)
    both('Surf Avenue to Mermaid bus loop',[
      street(-196.4),street(-144),mid(-80.617),mid(-80.617,.853),
      street(-64.487,.853),street(-64.487,mermaid.center),street(-45.13,mermaid.center)
    ])
    both('Stillwell unpaid passage',[
      street(turn.side,-24),street(turn.side,-17.438),street(-52.765,-17.438),
      street(-52.765,mermaid.center),street(-64.487,mermaid.center)
    ])
    const transfer=mid(-80.617)
    const cars=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
    assert.deepEqual(cars.map(c=>c.spec.code),['EL702','EL701'])
    both('paid overpass',[liftMouth(cars[0],true),north(55.682,decks[0]),north(55.682,decks[3]),liftMouth(cars[1],true)])
    for(const [i,x] of decks.entries()){
      const line=lines[i],platform=floor(-5.391,x)
      const p=both(line+' ramp',[transfer,mid(transfer.v,x),platform])
      if(route[0]!==line){
        const choices=[-1,1].flatMap(s=>nyc.choice(p.d,p.x+s*2.949,p.height)?.trains??[])
        assert.ok(choices.some(q=>q.route===line),line+' platform can be selected')
      }
      both('stairs to '+line,[north(55.682),north(55.682,x),floor(70.75,x)])
      if(i===0||i===3){
        const car=cars[i===0?0:1]
        const lane=x+2.851
        both('ramp to '+car.spec.code,[platform,floor(platform.v,lane),floor(47.223,lane),floor(47.223,x),liftMouth(car)])
        const far=at(transfer)
        for(let j=0;j<149;j++)nyc.walk(far.d,far.x,0,0,far.height,.084)
        const rider={state,data,transfer:p=>{
          const q=at(p)
          return nyc.transfer(q.d,q.x,q.height)
        }}
        ride(rider,car,false,true)
        ride(rider,car,true,true)
      }
    }
  })
}
