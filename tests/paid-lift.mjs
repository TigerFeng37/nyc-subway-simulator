// Walk from a called landing through the physical aperture. A zero
// stride supplies elapsed time in exactly the same way as the game loop.
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {position,local} from '../src/scene/hub-plan.ts'
import {liftPanel} from '../src/scene/hub-lift.ts'
import {close} from './atlas-station.mjs'

export function liftMouth(lift,upper=false,setback=1.374){
  const {axis,rise,through,depth=2.902,travel=0}=lift.spec
  return position(axis,(upper?travel:0)+(upper&&through?depth+setback:-setback),0,upper?rise:0)
}

export function ride({state,data,transfer},lift,fromUpper=false,check=false){
  const {nyc,steps,batch}=data
  const {axis,rise,code,depth=2.902,through,travel=0}=lift.spec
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
    const a=eye(liftMouth(lift,up)),z=eye(point(depth/2+(up?travel:0),0,up?rise:0))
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
  const cabin=()=>{
    const q=local(axis,now())
    return {...q,d:q.d-travel*q.height/rise}
  }
  const start=cabin()
  assert.ok(start.d>.32&&start.d<depth-.31)
  for(let i=0;i<14;i++){
    step()
    const current=now()
    assert.equal(transfer(current),undefined,'no X while travelling')
    close(current.h,lift.floor,'car floor')
    close(cabin().d,start.d,'car longitudinal displacement')
    if(i===8){
      car.updateWorldMatrix(true,true)
      const ray=new Raycaster(eye(current),new Vector3(0,-1,0),0,2.7)
      const hit=ray.intersectObject(car)[0]
      assert.ok(hit,code+' cabin under rider')
      close(hit.distance,1.621,code+' standing height')
    }
  }
  wait('leaving')
  close(cabin().d,start.d,code+' rider stays in cabin to opposite landing')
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

export function multistop(data,car,floors,far,order){
  const {nyc,state,main,at,batch,steps}=data
  const {axis,depth,labels,code}=car.spec
  const point=(i,d,y=0)=>at(position(axis,d,0,floors[i]-axis.h+y))
  const mouth=i=>point(i,far.includes(i)?depth+1.374:-1.374)
  const seen=[]
  function check(a,z,label){
    if(!process.env.ATLAS_RAYS)return
    batch.group.updateMatrixWorld(true);steps.group.updateMatrixWorld(true)
    const world=p=>{
      const {x,y,z}=nyc.times.point(p.d,p.x,p.height)
      return new Vector3(x,y,z)
    }
    const p=world(a),v=world(z).sub(p),distance=v.length()
    const hit=new Raycaster(p,v.normalize(),0,distance).intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,code+' '+label+' obstructed by '+hit?.object.parent.name+' '+hit?.object.material.name+' at '+hit?.distance)
  }
  function threshold(i){
    const p=mouth(i)
    check({...p,height:p.height+1.63},point(i,depth/2,1.63),labels[i])
    seen[i]=position(main,p.d,p.x,p.height)
  }
  let from=0,p=mouth(0)
  function advance(stride=0){
    const origin=local(axis,position(main,p.d,p.x,p.height))
    const target=at(position(axis,origin.d+stride,0,origin.height))
    p=nyc.walk(p.d,p.x,target.d-p.d,target.x-p.x,p.height,.084)
  }
  for(const to of order){
    for(let j=0;j<300&&(car.stage!=='boarding'||car.clear<.99);j++)advance()
    assert.equal(car.stage,'boarding',code+' '+from)
    threshold(from)
    for(let j=0;j<22;j++)advance(far.includes(from)?-.111:.111)
    const menu=liftPanel(state)
    assert.equal(menu?.floor,labels[from])
    assert.deepEqual(menu.options.map(o=>o.label),labels.filter((_,i)=>i!==from).reverse())
    menu.options.find(o=>o.label===labels[to]).choose()
    for(let j=0;j<300&&car.stage!=='leaving';j++){
      advance()
      close(p.height,car.floor-main.h,code+' rider follows the cab')
    }
    assert.equal(car.stage,'leaving',code+' '+to)
    close(p.height,floors[to]-main.h)
    threshold(to)
    if(to===floors.length-1)check(point(0,depth/2,1.61),point(to,depth/2,-.19),'shaft')
    const goal=mouth(to),d=(goal.d-p.d)/28,x=(goal.x-p.x)/28
    for(let j=0;j<28;j++)p=nyc.walk(p.d,p.x,d,x,p.height,.084)
    close(p.d,goal.d,code+' exit at '+to)
    close(p.x,goal.x)
    from=to
  }
  return seen
}
