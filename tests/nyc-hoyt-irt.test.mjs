import test from 'node:test'
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {crossing,point} from './paid-crossing.mjs'
import {close} from './atlas-station.mjs'

for(const dir of [-1,1])for(const route of ['2','3'])test('Hoyt St from '+route+' '+dir,t=>{
  const scene=crossing(t,'233',route,dir)
  const {data:{nyc,plan,keys,course},state:{main,rooms},path}=scene
  assert.equal(main.ctx.length,2)
  assert.equal(plan.rails.length,4)
  for(let i=1;i<4;i++)close(plan.rails[i-1]-plan.rails[i],3.86)
  scene.tracks()
  for(const key of ['hoyt-fulton-mall','hoyt-center-plates','irt-hoyt-bridge','hoyt-red-glaze',
    'hoyt-upright','nyc-expanded-steel'])assert.ok(keys.has(key),key)
  assert.deepEqual(scene.flights(),{'233':0})
  assert.equal(rooms.length,5)
  const doors=passengerDoors(course,main.st)
  assert.equal(doors.length,30)
  let checked=0
  for(const ctx of main.ctx){
    const {deck}=ctx,k=deck.uptown?1:-1
    assert.equal(deck.island,false)
    const edge=deck.inward>0?deck.left:deck.right
    const wall=deck.inward>0?deck.right:deck.left
    const p=local(main.axis,point(k*8.126,-.756))
    const {trains}=platformDepartures(course,main.st,deck,p.x)
    assert.deepEqual(trains.map(t=>t.route).sort(),['2','3'])
    assert.ok(trains.every(t=>t.dir===-k&&t.link==='to-233'))
    assert.equal(nyc.choice(p.d,p.x,.32),undefined)
    assert.equal(nyc.choice(p.d,p.x,0).where,deck.opposite?'across':'track')
    const railing=intervals(ctx)
    assert.ok(railing.length>=28)
    for(const door of doors)if(Math.abs(edge-door.edge)<.001){
      const width=course.line.train.doorWidth/2+.4
      assert.ok(railing.every(({a,z})=>door.d+width<a||door.d-width>z),'railing at door '+door.d)
      checked++
    }
    const cross=nyc.walk(p.d,p.x,0,-k*ctx.north*16,0)
    assert.equal(Math.sign(position(main.axis,cross.d,cross.x).u),k)
    const aisle=k*9.347
    path('continuous walking aisle',[point(aisle,-75.856),point(aisle,76.762)],true)
    const halls=nyc.halls.filter(h=>h.x===wall)
    assert.deepEqual(halls.map(h=>h.street),deck.uptown?
      ['Bridge St & Fulton St','Duffield St & Fulton St']:
      ['Fulton St & Hoyt St','Hoyt St & Fulton St','Elm Pl & Fulton St'])
    assert.deepEqual(halls.flatMap(h=>h.lift?[h.lift]:[]),deck.uptown?[]:['EL744X'])
    for(const h of halls){
      const {u,v}=position(main.axis,(h.a+h.z)/2,wall)
      assert.ok(h.passage)
      const gate=point(u+.481*k,v)
      path(h.street,[point(aisle,v),gate,point(gate.u,v+1.242),point(gate.u,v-1.242)],true)
      const q=local(main.axis,gate)
      const blocked=nyc.walk(q.d,q.x,0,k*ctx.north*3,0)
      assert.ok(Math.abs(blocked.x-q.x)<.24,'passed fare line')
    }
  }
  assert.equal(checked,doors.length)
})
