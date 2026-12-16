import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Raycaster,Vector3} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {railsAt} from '../src/scene/way.ts'
import {railDetail} from '../src/scene/rail-seats.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function segment(t,outside=false,deck=false){
  const c=course(outside?'7':'6',1)
  const b=new Batch(c,mockKit(t))
  // Cross a streaming boundary without resetting the tie pitch.
  const d=outside?5080:21300
  // A vertical ray exactly on the truncated end of a Float32 ribbon
  // 21 km into a trip may graze the web. Leave a short lead-in before
  // the first seat and probe the actual shared seam at d + 2 below.
  for(const [a,z] of [[d-.02,d+2],[d+2,d+6.25]])railsAt(b,a,z,false,deck,outside,()=>0,1)
  b.finish(outside)
  t.after(()=>b.dispose())
  const find=name=>b.group.children.find(m=>m.material.name===name&&m.isInstancedMesh)
  const height=(at,x,objects=b.group.children)=>{
    const ray=new Raycaster(b.coord(d+at,x,1),new Vector3(0,-1,0),0,2)
    return 1-ray.intersectObjects(objects)[0]?.distance
  }
  return {b,find,height}
}

test('NYC underground rail seats leave the trough open and support the rail feet',t=>{
  const {b,find,height}=segment(t)
  assert.equal(find('sleeper'),undefined)
  const blocks=find('nyc-block'),plates=find('nyc-fastener')
  assert.equal(blocks.count,20)
  assert.equal(plates.count,20)
  const rail=(b.course.line.train.gauge+.068)/2
  for(let i=0;i<10;i++){
    const d=i*.625
    assert.ok(i%5===0?height(d,0)>-.19:height(d,0)<-.28,'gauge bar every fifth pair')
    for(const x of [rail,-rail]){
      assert.ok(Math.abs(height(d,x,[blocks])+.17)<.004,'bearing plane')
      assert.ok(Math.abs(height(d,x,[plates])+.15)<.004,'top of baseplate')
      assert.ok(Math.abs(height(d,x))<.004,'railhead')
      assert.ok(Number.isNaN(height(d,0,[blocks])),'no concrete crossing the drain')
    }
    assert.equal(Number.isFinite(height(d,1.23,[blocks])),i%4===0)
  }
  for(const x of [rail,-rail])for(const d of [1.99,2,2.01]){
    assert.ok(Math.abs(height(d,x))<.004,'continuous crown across chunk boundary')
  }
  const far=plates.geometry,pose=new Matrix4()
  plates.getMatrixAt(0,pose)
  railDetail(b,true)
  const close=new Matrix4()
  plates.getMatrixAt(0,close)
  assert.ok(pose.equals(close))
  assert.ok(plates.geometry.index.count>far.index.count)
  assert.equal(plates.castShadow,false)
  railDetail(b,false)
  assert.equal(plates.geometry,far)
  assert.equal(plates.castShadow,false)
})

for(const deck of [true,false])test('NYC '+(deck?'elevated':'ballasted')+' track retains full-width timber',t=>{
  const {find,height}=segment(t,true,deck)
  assert.equal(find('nyc-block'),undefined)
  assert.equal(find('sleeper').count,10)
  assert.equal(find('nyc-fastener').count,20)
  assert.ok(Math.abs(height(.625,0)+.17)<.004)
})
