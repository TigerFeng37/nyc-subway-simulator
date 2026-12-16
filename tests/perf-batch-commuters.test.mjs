import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Batch,HALF} from '../src/scene/geometry.ts'
import {CommuterItems} from '../src/scene/commuter-items.ts'
import {CommuterModels,readCommuters,snapshotPose} from '../src/scene/commuter-models.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const level={frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0})}

test('Batch flat storage matches InstancedMesh buffers, preserves panels(), and disables shadow casting on rivets and nyc-fastener',t=>{
  const kit=mockKit(t)
  kit.set('nyc-fastener',new T.MeshStandardMaterial({vertexColors:true}))
  const b=new Batch(level,kit)

  b.box('steel',1,.5,2,.4,.8,1.2,0x336699,.25)
  b.box('steel',3,-.5,1,.2,.6,.4,new T.Color(.2,.5,.8))
  b.face('paint',2,0,1.5,1.2,.9,HALF,'#cc4422')
  b.rod('steel',new T.Vector3(0,0,0),new T.Vector3(0,2,0),.05,0xabcdef)
  b.rod('steel',new T.Vector3(1,0,0),new T.Vector3(1,1,0),.05,0x445566,.2)
  b.rivet(4,.1,1,0x778899,HALF)
  b.rivet(4,-.1,1,0x112233,-HALF)
  b.place(new T.BoxGeometry(),'nyc-fastener',5,0,0,1,1,1,0xffffff)
  b.box('glass',6,0,1,1,1,1,0xbddeea)

  // Inspect panels() before finish() clears collections; verify no aliasing across yields.
  const yielded=[...b.panels()]
  assert.equal(yielded.length,3)
  assert.equal(yielded[0].flat,false)
  assert.equal(yielded[1].flat,true)
  assert.equal(yielded[2].flat,false)
  const boxInstances=[...yielded[0].instances]
  const faceInstances=[...yielded[1].instances]
  const glassInstances=[...yielded[2].instances]
  assert.equal(boxInstances.length,3)
  assert.equal(faceInstances.length,1)
  assert.equal(glassInstances.length,1)
  assert.notEqual(boxInstances[0][0],boxInstances[1][0])
  assert.notEqual(boxInstances[0][1],boxInstances[1][1])

  b.finish()
  t.after(()=>b.dispose())

  const byMat=name=>b.group.children.filter(m=>m.isInstancedMesh&&m.material.name===name)
  const steelMeshes=byMat('steel')
  const steelBox=steelMeshes.find(m=>m.count===3)
  const steelRod=steelMeshes.find(m=>m.count===1)
  const paintMeshes=byMat('paint')
  const faceMesh=paintMeshes.find(m=>m.count===1)
  const rivetMesh=paintMeshes.find(m=>m.count===2)
  const fastenerMesh=byMat('nyc-fastener')[0]
  const glassMesh=byMat('glass')[0]

  assert.ok(steelBox&&steelRod&&faceMesh&&rivetMesh&&fastenerMesh&&glassMesh)

  // Verify shadow casting rules.
  assert.equal(steelBox.castShadow,true)
  assert.equal(steelBox.receiveShadow,true)
  assert.equal(steelRod.castShadow,true)
  assert.equal(faceMesh.castShadow,true)
  assert.equal(rivetMesh.castShadow,false)
  assert.equal(rivetMesh.receiveShadow,true)
  assert.equal(fastenerMesh.castShadow,false)
  assert.equal(fastenerMesh.receiveShadow,true)
  assert.equal(glassMesh.castShadow,false)

  // Verify flat array uploads match yielded [Matrix4, Color] pairs in float32 precision.
  for(const [idx,[mat,col]] of boxInstances.entries()){
    const gotMat=new T.Matrix4()
    steelBox.getMatrixAt(idx,gotMat)
    for(let k=0;k<16;k++)assert.ok(Math.abs(gotMat.elements[k]-mat.elements[k])<1e-6)
    const gotCol=new T.Color()
    steelBox.getColorAt(idx,gotCol)
    assert.ok(Math.abs(gotCol.r-col.r)<1e-6)
    assert.ok(Math.abs(gotCol.g-col.g)<1e-6)
    assert.ok(Math.abs(gotCol.b-col.b)<1e-6)
  }
  assert.ok(steelBox.instanceMatrix.version>=1)

  const faceCol=new T.Color('#cc4422')
  const gotFaceCol=new T.Color()
  faceMesh.getColorAt(0,gotFaceCol)
  assert.ok(Math.abs(gotFaceCol.r-faceCol.r)<1e-6)
  assert.ok(Math.abs(gotFaceCol.g-faceCol.g)<1e-6)
  assert.ok(Math.abs(gotFaceCol.b-faceCol.b)<1e-6)
})

test('CommuterModels.end() and CommuterItems.end() upload active prefixes only and skip empty batches',t=>{
  const bytes=gunzipSync(readFileSync('public/models/commuters.bin'))
  const bodies=readCommuters(Uint8Array.from(bytes).buffer)
  const people=new CommuterModels({bodies,sheet:new T.Texture()},8)
  t.after(()=>people.dispose())

  const id=new T.Matrix4().identity()
  const activeMotion={seed:.05,seat:0,stride:.2,pace:1,phone:true,bag:true,gaze:0}
  const plainMotion={seed:.9,seat:0,stride:.2,pace:1,phone:false,bag:false,gaze:0}

  // Frame 1: 2 LOD-0 commuters (1 with phone+bag+headphones) and 1 LOD-2 commuter (shadow only).
  people.begin()
  people.draw({model:0,hair:0,coat:1,pants:0},activeMotion,1,id,0)
  people.draw({model:0,hair:1,coat:2,pants:1},plainMotion,1,id,0)
  people.draw({model:0,hair:2,coat:3,pants:2},activeMotion,1,id,2)
  people.end()

  const bodyMeshes=people.group.children.filter(m=>m.geometry?.hasAttribute('joints'))
  const itemMeshes=people.group.children.filter(m=>m.isInstancedMesh&&!m.geometry?.hasAttribute('joints'))
  const [devices,bags,phones,shadows]=itemMeshes
  const lod0=bodyMeshes.find(m=>m.count===2)
  const lod2=bodyMeshes.find(m=>m.count===1)

  assert.ok(lod0&&lod2&&devices&&bags&&phones&&shadows)
  assert.equal(lod0.visible,true)
  assert.deepEqual(lod0.instanceMatrix.updateRanges,[{start:0,count:32}])
  assert.deepEqual(lod0.instanceColor.updateRanges,[{start:0,count:6}])
  assert.equal(lod0.instanceMatrix.version,1)
  assert.equal(lod0.instanceColor.version,1)

  assert.equal(lod2.visible,true)
  assert.deepEqual(lod2.instanceMatrix.updateRanges,[{start:0,count:16}])
  assert.deepEqual(lod2.instanceColor.updateRanges,[{start:0,count:3}])

  assert.equal(shadows.count,3)
  assert.equal(shadows.visible,true)
  assert.deepEqual(shadows.instanceMatrix.updateRanges,[{start:0,count:48}])
  assert.equal(shadows.instanceColor,null)

  for(const m of [devices,bags,phones]){
    assert.equal(m.count,1)
    assert.equal(m.visible,true)
    assert.deepEqual(m.instanceMatrix.updateRanges,[{start:0,count:16}])
  }
  assert.deepEqual(bags.instanceColor.updateRanges,[{start:0,count:3}])
  assert.ok(snapshotPose(lod0.material,0).some(v=>v!==0))

  // Simulate renderer clearing updateRanges; Frame 2 has 0 instances so nothing should upload.
  const allMeshes=[...bodyMeshes,...itemMeshes]
  for(const m of allMeshes){
    m.instanceMatrix.clearUpdateRanges()
    m.instanceColor?.clearUpdateRanges()
  }
  const versions=allMeshes.map(m=>({mat:m.instanceMatrix.version,col:m.instanceColor?.version}))

  people.begin()
  people.end()

  for(const [i,m] of allMeshes.entries()){
    assert.equal(m.count,0)
    assert.equal(m.visible,false)
    assert.deepEqual(m.instanceMatrix.updateRanges,[])
    assert.equal(m.instanceMatrix.version,versions[i].mat)
    if(m.instanceColor){
      assert.deepEqual(m.instanceColor.updateRanges,[])
      assert.equal(m.instanceColor.version,versions[i].col)
    }
  }

  // Frame 3: draw 1 commuter without bag; bags stays hidden and does not touch instanceColor.
  people.begin()
  people.draw({model:0,hair:0,coat:1,pants:0},{seed:.9,seat:0,stride:0,pace:0,phone:true,bag:false,gaze:0},1,id,0)
  people.end()

  assert.equal(bags.count,0)
  assert.equal(bags.visible,false)
  assert.equal(bags.instanceMatrix.version,1)
  assert.equal(bags.instanceColor.version,1)
  assert.deepEqual(bags.instanceColor.updateRanges,[])

  assert.equal(devices.count,1)
  assert.equal(devices.visible,true)
  assert.deepEqual(devices.instanceMatrix.updateRanges,[{start:0,count:16}])

  // Frame 4: without renderer clearing updateRanges, clearUpdateRanges() avoids stale accumulation.
  people.begin()
  people.draw({model:0,hair:0,coat:1,pants:0},activeMotion,1,id,0)
  people.draw({model:0,hair:1,coat:2,pants:1},activeMotion,1,id,0)
  people.end()
  assert.deepEqual(lod0.instanceMatrix.updateRanges,[{start:0,count:32}])
  assert.deepEqual(lod0.instanceColor.updateRanges,[{start:0,count:6}])
  assert.deepEqual(bags.instanceMatrix.updateRanges,[{start:0,count:32}])
  assert.deepEqual(bags.instanceColor.updateRanges,[{start:0,count:6}])

  // Standalone CommuterItems.end() skips instanceColor upload when count === 0.
  const g=new T.Group()
  const standalone=new CommuterItems(g,4)
  t.after(()=>standalone.dispose())
  standalone.begin()
  standalone.end()
  for(const m of g.children){
    assert.equal(m.visible,false)
    assert.equal(m.instanceMatrix.version,0)
    assert.deepEqual(m.instanceMatrix.updateRanges,[])
    if(m.instanceColor){
      assert.equal(m.instanceColor.version,0)
      assert.deepEqual(m.instanceColor.updateRanges,[])
    }
  }
})
