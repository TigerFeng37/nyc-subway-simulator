import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'

function walk(data){
  const {batch,steps,nyc,f}=data
  const eye=p=>batch.coord(p.d,p.x,f+p.height+1.614)
  function clear(a,z){
    if(!process.env.ATLAS_RAYS)return
    const start=eye(a),end=eye(z)
    const ray=new Raycaster(start,end.clone().sub(start).normalize(),0,end.distanceTo(start))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,'passenger hit '+hit?.object.material.name+' from '+JSON.stringify(a)+' to '+JSON.stringify(z))
  }
  function to(a,d,x){
    const p=nyc.walk(a.d,a.x,d-a.d,x-a.x,a.height,.117)
    close(p.d,d,'blocked in d at '+a.d)
    close(p.x,x,'blocked in x at '+a.x)
    close(p.height,a.height,'unintended level change')
    clear(a,p)
    return p
  }
  return {to,clear,eye}
}

for(const [route,dir] of [['6',-1],['4',1]])test('125 St '+route+' EL126 connects all three paid landings',t=>{
  const data=fixture(t,'621',route,dir)
  const {batch,steps,nyc}=data
  const {to,clear,eye}=walk(data)
  const {liftSite:site}=stationLevels(batch)
  const cars=hubLifts(site)
  assert.equal(cars.length,1)
  const [lift]=cars,{axis,intermediate,rise,code,labels}=lift.spec
  assert.equal(code,'EL126')
  const cabinet='Elevator / '+code
  const car=batch.group.getObjectByName(cabinet)??steps.group.getObjectByName(cabinet)
  assert.ok(car)
  const levels=[0,intermediate[0].height,rise]
  const at=(floor,d,x=0)=>{
    const q=position(axis,d,x,levels[floor])
    return {d:q.v,x:q.u,height:q.h}
  }
  const interval=.083
  const first=dir===1?0:1
  let p=at(first,-1.376,1.972)
  close(p.height,0)
  p=to(p,p.d,axis.u)
  function step(distance=0){
    p=nyc.walk(p.d,p.x,axis.c*distance,0,p.height,interval)
  }
  function wait(stage){
    for(let i=0;i<262&&lift.stage!==stage;i++)step()
    assert.equal(lift.stage,stage,'arrived at '+p.height)
    car.updateWorldMatrix(true,true)
  }
  function door(level){
    const a=at(level,-1.375),z=at(level,1.283)
    clear(a,z);clear(z,a)
  }
  let from=first
  for(const target of [2,1-first,first]){
    assert.equal(liftPanel(site),undefined)
    wait('boarding')
    door(from)
    for(let j=0;j<21;j++)step(.122)
    const panel=liftPanel(site)
    assert.equal(panel?.floor,labels[from])
    assert.deepEqual(panel.options.map(q=>q.label),labels.filter((_,i)=>i!==from).reverse())
    assert.equal(lift.select(from),false)
    panel.options.find(q=>q.label===labels[target]).choose()
    assert.equal(liftPanel(site),undefined)
    wait('travelling')
    const entered=local(axis,{u:p.x,v:p.d,h:p.height})
    for(let j=0;j<14;j++){
      step(.081)
      assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
      close(p.height,lift.floor,'passenger follows cabin')
      close(local(axis,{u:p.x,v:p.d,h:p.height}).d,entered.d,'moving cabin retains rider')
    }
    car.updateWorldMatrix(true,true)
    const floor=new Raycaster(eye(p),new Vector3(0,-1,0),0,2).intersectObject(car)[0]
    assert.ok(floor)
    close(floor.distance,1.614,'standing on moving floor')
    wait('leaving')
    close(p.height,axis.h+levels[target])
    door(target)
    for(let i=0;i<21;i++)step(-.122)
    close(p.d,at(target,-1.376).d,'can leave at '+labels[target])
    assert.equal(lift.stage,'boarding')
    // Cross from the threshold to the boarding edge or around the
    // shaft to the north array, then return for the next ride.
    const side=at(target,-1.376,2.137)
    p=to(p,side.d,side.x)
    if(target===2){
      const gate=at(target,3.29,2.137)
      p=to(p,gate.d,gate.x)
      const blocked=nyc.walk(p.d,p.x,axis.c*26,0,p.height)
      assert.ok(Math.abs(blocked.d-p.d)<.72,'north fare line blocks access to the unpaid mezzanine')
      p=to(p,side.d,side.x)
    }
    p=to(p,side.d,axis.u)
    from=target
  }
})

function faces({batch,steps},name){
  let count=0
  for(const group of [batch.group,steps.group])group.traverse(q=>{
    if(q.material?.name===name)count+=q.count??1
  })
  return count
}

test('125 St P2 and P3 share the south hall, with no paid crossing directly to P4',t=>{
  for(const dir of [1,-1]){
    const data=fixture(t,'621','6',dir)
    const {batch,nyc,stop}=data
    const plan=stationLevels(batch)
    const [lift]=hubLifts(plan.liftSite)
    const {to}=walk(data)
    const x=lift.spec.axis.u,d=v=>stop.d-dir*v
    const height=lift.spec.axis.h+lift.spec.rise
    let p={d:d(-23.92),x,height}
    for(const side of [1,-1]){
      p=to(p,d(-21.113),x)
      p=to(p,p.d,x+side*3.038)
      p=to(p,d(-14.902),p.x)
      const blocked=nyc.walk(p.d,p.x,-dir*26,0,p.height)
      assert.ok(Math.abs(blocked.d-p.d)<.485,'south array stops the walker')
      p=to(p,p.d,x)
    }
    p=to(p,d(-23.92),x)
    for(const id of [1,2,3,4])assert.equal(faces(data,'lexington-stair-S'+id+'/M'+id),1)
    assert.equal(faces(data,'lexington-street-EL125'),1)
    assert.equal(faces(data,'atlas-621-stage'),1)
    for(let i=0;i<4;i++)assert.ok(faces(data,'atlas-621-music-'+i)>=1)
  }
})

test('86 St keeps local and express transfers directional and the fares above the express',t=>{
  for(const [route,dir] of [['4',1],['6',-1],['6',1],['5',-1]]){
    const data=fixture(t,'626',route,dir)
    const {batch,stop,nyc,plan}=data
    const levels=stationLevels(batch)
    const {to}=walk(data)
    const center=(plan.rails[0]+plan.rails.at(-1))/2
    const d=v=>stop.d-v*dir
    const upper=Math.max(...levels.floors.map(q=>q.height))
    const lower=Math.min(...levels.floors.map(q=>q.height))
    close(upper-lower,5.7)
    for(const side of [-1,1]){
      const x=u=>center+side*u
      const platform={d:d(-1.519),x:x(5.338),height:upper}
      let p=to(platform,platform.d,x(9.479))
      assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
      const barrier=nyc.walk(p.d,p.x,0,side*15,p.height)
      assert.ok(Math.abs(barrier.x-x(9.767))<.112,'cannot go through the fare line')
      p=to(p,d(5.636),p.x)
      const work=nyc.walk(p.d,p.x,-dir*12,0,p.height)
      assert.ok(Math.abs(work.d-d(6.704))<.099,'north work zone enclosed')
      p=to(p,d(-5.621),p.x)
      p=to(p,platform.d,p.x)
      p=to(p,p.d,platform.x)
      const below=nyc.walk(p.d,p.x,0,side*9,lower)
      assert.ok(Math.abs(below.x-center)<7,'no direct express entrance')
      const crossing=nyc.walk(p.d,p.x,0,-side*19,upper)
      assert.ok((crossing.x-center)*side>3.556,'no free track crossing')
    }
    for(const corner of ['NE','NW','SE','SW'])assert.equal(faces(data,'lexington-stair-86 St '+corner),2)
    assert.equal(faces(data,'lexington-street-EL273'),1)
    assert.equal(faces(data,'lexington-86-project'),4)
    assert.equal(levels.liftSite,undefined)
  }
})
