import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local} from '../src/scene/hub-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {close} from './atlas-station.mjs'

for(const dir of [-1,1])for(const route of ['2','3'])test('Clark St from '+route+' '+dir,t=>{
  const scene=crossing(t,'231',route,dir)
  const {state,data:{keys,nyc,steps},services,path}=scene
  const {main}=state
  assert.equal(main.ctx.length,1)
  assert.ok(main.ctx[0].deck.island)
  assert.equal(services.get('231'),'23')
  assert.deepEqual(scene.flights(),{'231':2})
  scene.tracks()
  for(const key of ['atlas-deep-clark-tablet','atlas-deep-clark-harbor','nyc-clark-steel',
    'atlas-deep-car-231-310','atlas-deep-car-231-311','atlas-deep-car-231-312'])assert.ok(keys.has(key),key)
  const signs=new Set()
  steps.group.traverse(o=>signs.add(o.material?.name))
  for(const key of ['clark-emergency','clark-es334','clark-booth-r600','clark-arcade-Henry Street',
    'clark-arcade-Clark Street','atlas-clark-hotel','atlas-clark-mezzanine'])assert.ok(signs.has(key),key)
  const lower=4.037,upper=lower+70*.3048
  const hall=point(21.191,0,lower)
  for(const f of main.flights){
    path('both stairs to Clark Street Passage',[...pair(main,f),point(0,0,lower),hall],true)
  }
  const cars=[...hubLifts(state)]
  assert.deepEqual(cars.map(l=>l.spec.code),['EL310','EL311','EL312'])
  for(const lift of cars){
    const mouth=liftMouth(lift)
    close(mouth.h,lower,'no direct platform elevator')
    close(lift.spec.rise,21.336)
    path(lift.spec.code,[hall,point(hall.u,mouth.v,lower),mouth],true)
    const top=ride(scene,lift,false,true)
    const booth=point(21.478,1.562,upper)
    path('hotel arcade',[top,point(22.581,top.v,upper),point(22.581,booth.v,upper),booth],true)
    const q=local(main.axis,booth),z=local(main.axis,point(18.282,booth.v,upper))
    const gate=nyc.walk(q.d,q.x,z.d-q.d,z.x-q.x,q.height)
    assert.ok(Math.abs(gate.x-q.x)<.351,'crossed a turnstile')
    ride(scene,lift,true,true)
  }
})
