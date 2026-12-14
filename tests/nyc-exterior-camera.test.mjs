import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {clearPassingCars,exterior} from '../src/scene/exterior.ts'
import {course} from './nyc-render-helpers.mjs'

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
