import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {local,position} from '../src/scene/hub-plan.ts'
import {liftPanel} from '../src/scene/hub-lift.ts'
import {close} from './atlas-station.mjs'

// Ride the real car through the two public floors and back. Enter and
// leave from the side of the shaft that actually opens on each level.
export function threeStops(exam,lift,sequence,rays=false,landed){
  const {state,data:{nyc,steps,batch},transfer:link}=exam
  const {axis,depth,code,labels,through,rise,intermediate:[middle]}=lift.spec
  const h=[0,middle.height,rise],main=state.main.axis
  const approach=i=>i===2&&through||i===1&&middle.through?-1:1
  const at=(i,d)=>position(axis,approach(i)>0?d:depth-d,0,h[i])
  const waitAt=i=>at(i,i===0?-2.359:-1.238)
  const car=steps.group.getObjectByName('Elevator / '+code)
  assert.ok(car)
  let p=local(main,waitAt(sequence[0]))
  const here=()=>position(main,p.d,p.x,p.height)
  const move=(d=0)=>{
    const loc=local(axis,here())
    const z=local(main,position(axis,loc.d+d,loc.x,loc.height))
    p=nyc.walk(p.d,p.x,z.d-p.d,z.x-p.x,p.height,.103)
  }
  function wait(stage,floor){
    for(let i=0;i<265&&(lift.stage!==stage||floor!==undefined&&Math.abs(lift.floor-axis.h-floor)>.001);i++)move()
    assert.equal(lift.stage,stage,code)
  }
  const eye=q=>{
    const u=local(main,q)
    const {x,y,z}=nyc.times.point(u.d,u.x,u.height+1.631)
    return new Vector3(x,y,z)
  }
  function doorway(i){
    if(!rays||!process.env.ATLAS_RAYS)return
    batch.group.updateMatrixWorld(true)
    steps.group.updateMatrixWorld(true)
    const a=eye(waitAt(i)),z=eye(at(i,depth/2))
    const ray=new Raycaster(a,z.clone().sub(a).normalize(),0,a.distanceTo(z))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,code+' stopped at '+labels[i]+' by '+hit?.object.parent.name+' / '+hit?.object.material.name)
  }
  for(let n=1;n<sequence.length;n++){
    const i=sequence[n-1],j=sequence[n]
    const side=approach(i),d=i===0?2.359:1.238
    move((d-.919)*side)
    wait('boarding',h[i])
    close(lift.clear,1)
    close(lift.floor,axis.h+h[i])
    doorway(i)
    assert.equal(lift.select(j),false,code+' cannot choose from hallway')
    move((.919+depth/2)*side)
    const panel=liftPanel(state)
    assert.equal(panel?.code,code)
    assert.equal(panel.floor,labels[i])
    assert.deepEqual(panel.options.map(q=>q.label),labels.filter((_,m)=>m!==i).toReversed())
    assert.equal(lift.select(i),false)
    panel.options.find(o=>o.label===labels[j]).choose()
    wait('travelling')
    for(let k=0;k<12;k++){
      move()
      close(lift.clear,0)
      close(here().h,lift.floor,'floor follows car')
      close(local(axis,here()).d,depth/2,'center of car')
      assert.equal(link(here()),undefined)
    }
    car.updateWorldMatrix(true,true)
    const hit=new Raycaster(eye(here()),new Vector3(0,-1,0),0,2).intersectObject(car)[0]
    assert.ok(hit,code+' cabin below rider')
    close(hit.distance,1.631)
    wait('leaving')
    close(here().h,axis.h+h[j])
    doorway(j)
    move(-approach(j)*(depth/2+(j===0?2.359:1.238)))
    const end=waitAt(j)
    close(here().u,end.u,code+' east')
    close(here().v,end.v,code+' north')
    assert.equal(liftPanel(state),undefined)
    landed(j,here(),p)
  }
}
