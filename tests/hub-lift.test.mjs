import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {roomFrame,position,local} from '../src/scene/hub-plan.ts'
import {installLift,hubLifts,liftStep} from '../src/scene/hub-lift.ts'

function fixture(t,through=false,startUp=false){
  const m=new MeshBasicMaterial()
  const b=new Batch({}, {material:()=>m})
  const axis=roomFrame(40.5,-29.3,.672,-1.465)
  const state={frame:()=>({x:1,y:.672,z:-18,yaw:.412})}
  const car=installLift(state,b,{axis,rise:30.502,code:'EL112',through,startUp})
  assert.deepEqual(hubLifts(state),[car])
  const root=b.group.getObjectByName('Elevator / EL112'),cab=root.getObjectByName('EL112 / Cabin')
  t.after(()=>{b.dispose();m.dispose()})
  let p=position(axis,-2,0)
  const step=(dd=0,dx=0,dt=.05)=>{
    const a=local(axis,p)
    const z=position(axis,a.d+dd,a.x+dx,a.height)
    p=liftStep(state,p,z,dt)??z
    assert.ok(Math.abs(cab.position.y+root.position.y-car.floor)<1e-8)
    return local(axis,p)
  }
  function wait(stage,n=400){
    while(car.stage!==stage&&n-->0)step()
    assert.equal(car.stage,stage)
  }
  return {car,step,wait,where:()=>local(axis,p),root,place:(...q)=>p=position(axis,...q)}
}

for(const through of [false,true])test('moving lift '+(through?'opposite landings':'same-side landings')+' carries a standing rider and returns',t=>{
  const {car,step,wait,where,root}=fixture(t,through)
  for(let i=0;i<17;i++)step(.1)
  assert.equal(car.stage,'opening')
  assert.ok(where().d<-.4)
  wait('boarding')
  for(let i=0;i<34;i++)step(.08)
  wait('closing')
  assert.ok(where().d>1.5)
  const start=where()
  wait('travelling')
  assert.equal(car.clear,0)
  let max=0,last=car.floor
  for(let i=0;i<350&&car.stage==='travelling';i++){
    const p=step(-.07,.05)
    max=Math.max(max,(car.floor-last)/.05)
    assert.ok(car.floor>=last&&Math.abs(p.height+.672-car.floor)<1e-8)
    assert.ok(Math.abs(p.d-start.d)<1e-8&&Math.abs(p.x-start.x)<1e-8)
    last=car.floor
  }
  assert.ok(max<=3.732&&max>3.65)
  wait('leaving')
  assert.ok(Math.abs(car.floor-31.174)<1e-6)
  const shut=root.getObjectByName('EL112 / Landing 0 / 1')
  const open=root.getObjectByName('EL112 / Landing 1 / 1')
  assert.equal(shut.position.x,0)
  assert.ok(open.position.x>.91)
  if(through){
    const leaves=root.getObjectByName('EL112 / Cabin').children.filter(c=>c.isGroup)
    assert.equal(leaves.filter(c=>Math.abs(c.position.x)<.01).length,2)
  }
  const dir=through?1:-1
  for(let i=0;i<48;i++)step(.08*dir)
  assert.ok(through?where().d>4:where().d<-1)
  for(let i=0;i<48;i++)step(-.08*dir)
  wait('closing')
  wait('leaving')
  assert.ok(Math.abs(where().height)<1e-6)
  for(let i=0;i<48;i++)step(-.08)
  assert.ok(where().d<-1)
})

test('an empty lift answers a call before the door unlocks',t=>{
  const {step,wait,where,car,place}=fixture(t,true,true)
  for(let i=0;i<100;i++)step(.08)
  assert.ok(where().d<-.4)
  assert.equal(car.stage,'returning')
  assert.equal(car.clear,0)
  wait('boarding')
  for(let i=0;i<24;i++)step(.08)
  for(let i=0;i<3;i++)step(0,.038)
  wait('travelling')
  place(-12,4,0)
  const walk=step(.08)
  assert.ok(Math.abs(walk.d+11.92)<1e-8&&Math.abs(walk.x-4)<1e-8)
  assert.equal(car.stage,'parked')
})
