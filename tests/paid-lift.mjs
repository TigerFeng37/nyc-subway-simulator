// Walk from a called landing through the physical aperture. A zero
// stride supplies elapsed time in exactly the same way as the game loop.
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {position,local} from '../src/scene/hub-plan.ts'
import {close} from './atlas-station.mjs'

export function liftMouth(lift,upper=false,setback=1.374){
  const {axis,rise,through,depth=2.902}=lift.spec
  return position(axis,upper&&through?depth+setback:-setback,0,upper?rise:0)
}

export function ride({state,data,transfer},lift,fromUpper=false,check=false){
  const {nyc,steps,batch}=data
  const {axis,rise,code,depth=2.902,through}=lift.spec
  const point=(d,x=0,h=fromUpper?rise:0)=>position(axis,d,x,h)
  const location=p=>local(state.main.axis,p)
  const open=(h)=>h&&through?-1:1
  let p=location(liftMouth(lift,fromUpper))
  const car=steps.group.getObjectByName('Elevator / '+code)
  const dt=.084
  const now=()=>position(state.main.axis,p.d,p.x,p.height)
  function step(d=0,time=dt){
    const pos=local(axis,now())
    const q=location(point(pos.d+d,pos.x,pos.height))
    p=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height,time)
  }
  function wait(stage){
    for(let i=0;i<321&&lift.stage!==stage;i++)step()
    assert.equal(lift.stage,stage,code)
  }
  function eye(q){
    const p=location(q)
    const {x,y,z}=nyc.times.point(p.d,p.x,p.height+1.621)
    return new Vector3(x,y,z)
  }
  function threshold(up){
    if(!check||!process.env.ATLAS_RAYS)return
    batch.group.updateMatrixWorld(true)
    steps.group.updateMatrixWorld(true)
    const a=eye(liftMouth(lift,up)),z=eye(point(depth/2,0,up?rise:0))
    const ray=new Raycaster(a,z.clone().sub(a).normalize(),0,a.distanceTo(z))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,code+' '+(up?'upper':'lower')+' entrance obstructed by '+hit?.object.material.name+' '+hit?.object.parent.name)
  }
  wait('boarding')
  assert.ok(lift.clear>.99)
  threshold(fromUpper)
  for(let i=0;i<32&&lift.stage==='boarding';i++)step(.123*open(fromUpper))
  wait('travelling')
  assert.ok(lift.clear<.001)
  const start=local(axis,now())
  assert.ok(start.d>.32&&start.d<depth-.31)
  for(let i=0;i<14;i++){
    step()
    const current=now()
    assert.equal(transfer(current),undefined,'no X while travelling')
    close(current.h,lift.floor,'car floor')
    close(local(axis,current).d,start.d,'car longitudinal displacement')
    if(i===8){
      car.updateWorldMatrix(true,true)
      const ray=new Raycaster(eye(current),new Vector3(0,-1,0),0,2.7)
      const hit=ray.intersectObject(car)[0]
      assert.ok(hit,code+' cabin under rider')
      close(hit.distance,1.621,code+' standing height')
    }
  }
  wait('leaving')
  threshold(!fromUpper)
  const distance=local(axis,now()).d
  for(let i=0;i<39&&lift.stage!=='boarding';i++)step(-.123*open(!fromUpper))
  const side=local(axis,now())
  assert.ok(Math.abs(distance-side.d)>.3)
  const end=liftMouth(lift,!fromUpper)
  const z=location(end)
  p=nyc.walk(p.d,p.x,z.d-p.d,z.x-p.x,p.height,.28)
  close(p.d,z.d,code+' landing D')
  close(p.x,z.x,code+' landing X')
  close(p.height,z.height,code+' landing height')
  return end
}
