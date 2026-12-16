import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {roomFrame,position,local} from '../src/scene/hub-plan.ts'
import {installLift,hubLifts,liftStep,liftPanel} from '../src/scene/hub-lift.ts'

function fixture(t,through=false,startUp=false,options={}){
  const m=new MeshBasicMaterial()
  const b=new Batch({}, {material:()=>m})
  const axis=roomFrame(40.5,-29.3,.672,-1.465)
  const state={frame:()=>({x:1,y:.672,z:-18,yaw:.412})}
  const car=installLift(state,b,{axis,rise:30.502,code:'EL112',through,startUp,...options})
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
  return {car,step,wait,where:()=>local(axis,p),root,place:(...q)=>p=position(axis,...q),state}
}

for(const n of [3,4])test(n+'-stop lift serves only requested floors with the correct set of doors',t=>{
  const heights=[0,3.9,8.42,16.51].slice(0,n)
  const labels=['Subway','Lower hall','Street','Elevated'].slice(0,n)
  const back=i=>i===1||i===3
  const {car,root,step,wait,place,state,where}=fixture(t,back(n-1),false,{
    rise:heights.at(-1),labels,startLevel:1,
    intermediate:heights.slice(1,-1).map((height,i)=>({height,through:back(i+1)}))
  })
  const leaves=root.getObjectByName('EL112 / Cabin').children.filter(c=>c.isGroup)
  assert.equal(car.select(2),false)
  let at=0
  for(const dest of [n-1,1,0,1,n-1,0]){
    const k=back(at)?-1:1
    place(k===1?-1.1:4.002,0,heights[at])
    step()
    assert.equal(liftPanel(state),undefined)
    wait('boarding')
    for(let i=0;i<25;i++)step(k*.098)
    for(let i=0;i<42;i++)step()
    assert.equal(car.stage,'boarding','wait for the passenger to select a floor')
    const menu=liftPanel(state)
    assert.equal(menu.floor,labels[at])
    assert.deepEqual(menu.options.map(q=>q.label),labels.filter((_,i)=>i!==at).reverse())
    assert.equal(car.select(at),false)
    assert.equal(car.select(-1),false)
    assert.equal(car.select(n),false)
    menu.options.find(o=>o.label===labels[dest]).choose()
    assert.equal(liftPanel(state),undefined)
    assert.equal(car.select(at),false)
    wait('travelling')
    const before=where()
    while(car.stage==='travelling'){
      const p=step(.09,.03)
      assert.ok(Math.abs(p.d-before.d)<.0001&&Math.abs(p.x-before.x)<.0001)
      assert.equal(car.clear,0)
      assert.equal(liftPanel(state),undefined)
    }
    wait('leaving')
    assert.ok(Math.abs(where().height-heights[dest])<.0001)
    for(let j=0;j<n;j++){
      const door=root.getObjectByName('EL112 / Landing '+j+' / 1')
      assert.equal(door.position.x>.91,j===dest)
    }
    assert.equal(leaves.filter(c=>Math.abs(c.position.x)>.91).length,2)
    assert.equal(leaves[0].position.x===0,back(dest))
    for(let i=0;i<36;i++)step(back(dest)?.08:-.08)
    assert.equal(liftPanel(state),undefined)
    assert.ok(back(dest)?where().d>3.5:where().d<-.63)
    at=dest
  }
})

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

test('inclined cars stay level, carry a rider horizontally and meet two fixed landing doors',t=>{
  const rise=24.892,travel=Math.sqrt((172*.3048)**2-rise**2),depth=2.631
  const {car,step,wait,where,root,place}=fixture(t,true,false,{rise,travel,depth})
  const cab=root.getObjectByName('EL112 / Cabin')
  const lower=root.getObjectByName('EL112 / Landing 0 / 1')
  const upper=root.getObjectByName('EL112 / Landing 1 / 1')
  assert.ok(Math.abs(upper.position.z+travel)<1e-7)
  for(const up of [true,false]){
    const k=up?1:-1
    place(up?-1.424:travel+depth+1.424,0,up?0:rise)
    step()
    wait('boarding')
    for(let j=0;j<29;j++)step(.108*k)
    wait('travelling')
    const start=where()
    let peak=0
    while(car.stage==='travelling'){
      const a=where(),p=step(-.186,.233)
      assert.equal(cab.rotation.x,0)
      assert.ok(Math.abs(p.d-start.d-(p.height-start.height)*travel/rise)<1e-7)
      assert.ok(Math.abs(cab.position.z+p.height*travel/rise)<1e-7)
      assert.ok(Math.abs(a.x-p.x)<1e-7)
      assert.equal(car.clear,0)
      peak=Math.max(peak,Math.hypot(p.d-a.d,p.height-a.height)/.05)
    }
    assert.ok(peak>=3.7&&peak<=3.732)
    wait('leaving')
    assert.ok(Math.abs(where().d-start.d-k*travel)<1e-7)
    assert.equal(lower.position.x>.91,!up)
    assert.equal(upper.position.x>.91,up)
    for(let j=0;j<36;j++)step(.107*k)
    assert.ok(up?where().d>travel+depth+.51:where().d<-.51)
    for(let j=0;j<24;j++)step()
    assert.equal(car.stage,'parked')
  }
})
