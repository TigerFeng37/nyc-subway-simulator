import assert from 'node:assert/strict'
import test from 'node:test'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {local} from '../src/scene/hub-plan.ts'
import {nameFields} from '../src/scene/nyc-sign-atlas.ts'
import {signData} from '../src/scene/nyc-sign-content.ts'
import {crossing,pair} from './paid-crossing.mjs'
import {close} from './atlas-station.mjs'

const point=(v,u,h=0)=>({v,u,h})
const gallery=(v,u)=>point(v,u,4.62)

test('High St enamel boards identify Brooklyn Bridge',()=>{
  assert.equal(signData.A40.column,'High St|Brooklyn|Bridge')
  assert.deepEqual(nameFields.A40,['High St','Brooklyn|Bridge'])
  assert.equal(signData.A40.wall,'High St–Brooklyn Bridge')
})

function island(scene,id,services){
  const {state:{main},data:{keys,nyc}}=scene
  assert.equal(main.id,id)
  assert.equal(main.ctx.length,1)
  const [{deck,plan}]=main.ctx
  assert.equal(deck.island,true)
  assert.equal(plan.rails.length,2)
  assert.ok(keys.has('atlas-'+id+'-block-'+(id==='A40'?'HIGH':'YORK')+'-0'))
  assert.equal(keys.has('nyct-warning'),id==='F18')
  for(const s of [-1,1]){
    const p=local(main.axis,point(14,s*((deck.right-deck.left)/2-.748)))
    const trains=platformDepartures(main.batch.course,main.st,deck,p.x).trains
    assert.deepEqual(trains.map(q=>q.route).sort(),services)
    assert.ok(trains.every(q=>q.dir===-s&&q.link==='to-'+id))
    assert.equal(nyc.choice(p.d,p.x,.29),undefined)
  }
  scene.tracks()
}

function blocked({state:{main},data:{nyc}},a,z){
  const p=local(main.axis,a),q=local(main.axis,z)
  const dest=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height)
  assert.ok(Math.hypot(dest.d-q.d,dest.x-q.x)>.344,'walked through '+JSON.stringify(z))
}

for(const dir of [-1,1]){
  for(const code of ['F','FX'])test('York Street from '+code+' '+dir,t=>{
    const scene=crossing(t,'F18',code,dir)
    island(scene,'F18',['F','FX'])
    const {state:{main},data:{keys,nyc},path}=scene
    const [stair,ramp]=main.flights
    assert.equal(stair.divided,true)
    close(stair.o.rise/.165,32)
    assert.equal(ramp.o.ramp,true)
    assert.ok(ramp.o.z-ramp.o.a>80)
    assert.ok(keys.has('nyc-other-end'))
    assert.deepEqual(scene.flights(),{F18:2})
    // Keep a clear path between the six piers and the platform columns,
    // with both halves of the divided stair usable in both directions.
    for(const k of [-1,1]){
      const [foot,head]=pair(main,stair,k*.631)
      const u=k*1.413
      path('York and Jay via the ramp',[point(-87,u),point(74.792,u),
        point(74.792,foot.u),foot,head,point(89.784,head.u,5.28),
        point(175.641,head.u,17.348),point(180.524,1.125,17.348),
        point(183.19,1.125,17.348)],true)
    }
    for(const n of [-5,-3,-1,1,3,5]){
      blocked(scene,point(n*4.572,-1.308),point(n*4.572,1.308))
      const p=local(main.axis,point(n*4.572,1.412))
      assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
    }
    blocked(scene,point(183,1,17.348),point(187,1,17.348))
  })

  for(const code of ['A','A2','C'])test('High Street from '+code+' '+dir,t=>{
    const scene=crossing(t,'A40',code,dir)
    island(scene,'A40',['A','A2','C'])
    const {state:{main},data:{steps},path}=scene
    const labels=new Set()
    steps.group.traverse(q=>{if(q.material?.name)labels.add(q.material.name)})
    for(const n of [321,322,323,324,350])assert.ok(labels.has('union-ES'+n+'-tread'))
    assert.ok([...labels].some(k=>k.startsWith('dumbo-arrow-FULTON ST.')))
    assert.ok([...labels].some(k=>k.startsWith('dumbo-arrow-ADAMS ST.')))
    assert.deepEqual(scene.flights(),{A40:11})
    const motor=main.flights.filter(q=>q.o.motor)
    assert.deepEqual(motor.map(q=>[Math.round((q.to-q.from)/.3048),q.o.motor]).sort(),
      [[37,-1],[37,1],[40,-1],[40,1],[40,1]])
    path('full-length offset lower mezzanine',[gallery(-93,-1.687),gallery(93,-1.687)],true)
    path('platform aisle past all four stairways',[point(-89,-.918),point(89,-.918)],true)
    for(const q of main.flights){
      const [a,z]=pair(main,q),k=Math.sign(z.v)
      if(!q.axis){
        // Approach from the open aisle and leave by the same side at
        // the top. Crossing the hole at a level height must fail.
        path('platform to gallery',[point(a.v,-.918),a,z,gallery(z.v,-1.687)],true)
        blocked(scene,gallery((a.v+z.v)/2,-1.687),gallery((a.v+z.v)/2,a.u))
      }else{
        const gate=point(k*(k<0?128.45:130.491),0,q.to)
        const route=[gallery(k*86,-1.687),gallery(k*94.58,-1.687),
          gallery(k*94.58,a.u),a,z,point(z.v+k*1.012,a.u,q.to),gate]
        path('both fare controls',q.o.motor<0?route.toReversed():route,!q.o.motor)
        blocked(scene,gate,point(gate.v+3*k,0,q.to))
      }
    }
    for(const k of [-1,1])blocked(scene,gallery(26.5*k,.129),gallery(30*k,.129))
    assert.ok(!main.flights.some(q=>q.lift))
  })
}
