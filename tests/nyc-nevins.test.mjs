import test from 'node:test'
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {close} from './atlas-station.mjs'

function blocked({data:{nyc},state:{main}},a,b){
  const start=local(main.axis,a),end=local(main.axis,b)
  const p=nyc.walk(start.d,start.x,end.d-start.d,end.x-start.x,start.height)
  assert.ok(Math.hypot(p.d-end.d,p.x-end.x)>.325,'crossed '+JSON.stringify(a))
}

for(const dir of [-1,1])for(const route of ['2','3','4','5'])test('Nevins St from '+route+' '+dir,t=>{
  const scene=crossing(t,'234',route,dir)
  const {data:{nyc,plan,keys},state:{main},path}=scene
  assert.equal(main.ctx.length,2)
  assert.equal(plan.rails.length,4)
  close(plan.rails[1]-plan.rails[2],7.72)
  scene.tracks()
  assert.ok(keys.has('irt-nevins-letter'))
  assert.ok(keys.has('irt-nevins-tablet'))
  assert.deepEqual(scene.flights(),{'234':10})
  const trips=[[],[]]
  for(const ctx of main.ctx){
    const {deck}=ctx,k=deck.uptown?1:-1
    const center=position(main.axis,deck.d,(deck.left+deck.right)/2).u
    for(const s of [-1,1]){
      const p=local(main.axis,point(center+k*s*1.786,43.286))
      const {trains}=platformDepartures(main.batch.course,main.st,deck,p.x)
      assert.deepEqual(trains.map(t=>t.route).sort(),s>0?['2','3']:['4','5'])
      assert.ok(trains.every(t=>t.dir===-k&&t.link==='to-234'))
      assert.equal(nyc.choice(p.d,p.x,.32),undefined)
    }
    const paths=main.flights.filter(f=>f.ctx===ctx)
    const exit=paths.filter(f=>f.to>0)
    const down=paths.filter(f=>f.from===0&&f.to<0)
    const deep=paths.find(f=>f.axis)
    for(const f of exit){
      const [a,z]=pair(main,f),near=point(center,12.16,f.to),gate=point(center+k*1.91,12.16,f.to)
      path('separate upper fare controls',[a,z,near,gate],true)
      blocked(scene,gate,point(center+5*k,gate.v,gate.h))
      blocked(scene,near,point(0,gate.v,gate.h))
    }
    for(const n of [0,1]){
      const [a,z]=pair(main,down[n])
      const [p,q]=pair(main,deep,n?-.512:.512)
      const lane=point(a.u,p.v,p.h)
      path('turn to underpass',[a,z,lane,p,q],true)
      const target=point(0,q.v,q.h)
      path('to middle',[q,target],true)
      trips[n].push([a,z,lane,p,q,target])
    }
    blocked(scene,point(center+k*1.925,-28.032),point(center,-28.032))
    blocked(scene,point(center+k*1.925,-24.721),point(center,-24.721))
    path('local aisle past the underpass',[point(center+k*1.925,-34.139),point(center+k*1.925,-18.552)],true)
  }
  for(const [origin,other] of trips){
    path('change direction without leaving the paid area',[...origin,...other.toReversed().slice(1)],true)
  }
  for(const j of [-1,1])blocked(scene,point(-3.454,-24.721,-4.8),point(-3.454,-24.721+j*3,-4.8))
})
