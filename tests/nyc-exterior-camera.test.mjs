import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clearPassingCars,exterior} from '../src/scene/exterior.ts'
import {trackSection} from '../src/scene/way.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('the exterior view clears wall lights and supports on both sides of shared junctions',t=>{
  const kit=mockKit(t)
  const probes=[
    ['A','A17',124.65],['C','A24',-796.68],['D','A24',381.5],['B','D03',421.2],
    ['A','A34',-390],['C','A42',191.3],['N','R30',-344.2],['Q','R30',-508.8],
    ['6','621',-80.285],['6X','621',-80.285]
  ]
  for(const [route,id,u] of probes)for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(q=>q.nyc.id===id)
    const front=st.d+dir*u,b=trackSection(c,kit,front-3,front+11)
    try{
      b.group.updateMatrixWorld(true)
      const solids=b.group.children.filter(m=>!m.material.transparent)
      for(const side of [1,-1])for(const tilt of [0,-.26,-.41,-.8])for(const small of [0,1]){
        const {d,x,height}=exterior(c,front,side,0,tilt,small)
        const eye=b.coord(d,x,height),aim=b.coord(front-1.62,x*.24,c.line.train.height*.5+tilt*.9)
        const ray=new T.Raycaster(eye,aim.clone().sub(eye).normalize(),0,eye.distanceTo(aim))
        const hit=ray.intersectObjects(solids)[0]
        assert.ok(!hit,route+' '+dir+' at '+id+' blocked by '+hit?.object.material.name)
      }
    }finally{b.dispose()}
  }
})

test('an exterior camera clears a passing consist on either side of the elevated local',()=>{
  const line=course('7',1)
  const train={length:15.64,width:2.692,height:3.67,cars:Array.from({length:11},()=>new T.Group())}
  const {x,d,height}=exterior(line,4930,1,-.98,-.4,0)
  assert.ok(x< -3)
  const axis=line.frame(d),wanted=Math.abs(x)
  for(const sign of [-1,1])for(const reverse of [0,Math.PI]){
    let last=wanted
    // Each step moves the other train half a metre closer. The lens
    // moves much less, and stays put across the inter-car gaps.
    for(let t=-48;t<=212;t+=.5){
      for(const [i,car] of train.cars.entries()){
        const p=line.place(d+t-i*train.length,3.81*sign)
        car.position.set(p.x,p.y,p.z)
        car.rotation.set(p.pitch,p.yaw+reverse,0,'YXZ')
      }
      const safe=clearPassingCars(axis,sign*wanted,height,train)
      assert.ok(safe*sign>=0&&Math.abs(safe)<=wanted)
      assert.ok(Math.abs(Math.abs(safe)-last)<.09)
      const at=line.place(d,safe,height)
      for(const car of train.cars){
        const local=car.worldToLocal(new T.Vector3(at.x,at.y,at.z))
        if(Math.abs(local.z)<=train.length*.5)assert.ok(Math.abs(local.x)>train.width*.5+.25)
      }
      last=Math.abs(safe)
    }
    assert.equal(last,wanted)
  }
})

test('a hidden train or a train on another level leaves the orbit unchanged',()=>{
  const car=new T.Group()
  const p={x:0,y:0,z:0,dx:0,dz:-1,yaw:0,pitch:0}
  car.position.set(-3.8,0,0)
  const train={cars:[car],width:3.01,height:3.72,length:18.37}
  assert.ok(clearPassingCars(p,-3.5,2,train)>-2)
  assert.equal(clearPassingCars(p,3.5,2,train),3.5)
  for(const h of [-6,6]){
    car.position.y=h
    assert.equal(clearPassingCars(p,-3.5,2,train),-3.5)
  }
  car.position.y=0;car.visible=false
  assert.equal(clearPassingCars(p,-3.5,2,train),-3.5)
})
