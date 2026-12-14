import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {fireHydrant,streetLight,updateStreetFixtures} from '../src/scene/street-fixtures.ts'
import {mockKit} from './nyc-render-helpers.mjs'

test('streetlight arms and hydrant outlets face the roadway on both curbs',t=>{
  const kit=mockKit(t)
  kit.set('cityLamp',new T.MeshBasicMaterial())
  updateStreetFixtures(kit,1)
  const b=new Batch({frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0})},kit)
  b.grade(d=>d*.05,()=>{
    for(const side of [-1,1]){
      streetLight(b,0,9*side,.16,side,side>0?5.9:7.6)
      fireHydrant(b,3,9*side,.16,side)
    }
  })
  b.finish(true)
  t.after(()=>b.dispose())
  const castings=b.group.children.filter(o=>o.material.name==='street-fixtures')
  assert.equal(castings.length,2)
  const pose=new T.Matrix4()
  for(const [n,mesh] of castings.entries()){
    assert.equal(mesh.count,2)
    mesh.geometry.computeBoundingBox()
    for(let i=0;i<2;i++){
      mesh.getMatrixAt(i,pose)
      const box=mesh.geometry.boundingBox.clone().applyMatrix4(pose)
      const reach=9-(i?box.min.x:-box.max.x)
      assert.ok(n?reach>.27&&reach<.31:reach>2.8&&reach<2.85)
      assert.ok(Math.abs(box.min.y-(n?.31:.16))<1e-5)
      if(!n)assert.ok(Math.abs(box.max.y-.16-(i?5.9:7.6))<1e-5)
    }
  }
  const pools=b.group.children.find(o=>o.material.name==='street-light-pool')
  pools.getMatrixAt(0,pose)
  const normal=new T.Vector3(0,0,1).transformDirection(pose)
  assert.ok(Math.abs(normal.z/normal.y-.05)<1e-6)
  assert.ok(pools.material.visible&&pools.material.opacity>0)
  updateStreetFixtures(kit,0)
  assert.equal(pools.material.visible,false)
})
