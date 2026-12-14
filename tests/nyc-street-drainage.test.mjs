import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Matrix4,Vector3} from 'three'
import {prefs} from '../src/preferences.ts'
import {Batch} from '../src/scene/geometry.ts'
import {sidewalk} from '../src/scene/curbs.ts'
import {railDetail} from '../src/scene/rail-seats.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const length=240,width=10.67
const corners=[{d:46.8,half:5.2,side:1,skew:.58},{d:123.9,half:7.3,side:-1,skew:-.72}]
function fixtures(t,dir,cuts,quality){
  const kit=mockKit(t),old=prefs.quality
  prefs.quality=quality
  const mark=d=>dir>0?d:length-d
  const c={dir,length,frame:d=>({x:0,y:0,z:-mark(d),dx:0,dz:-dir,yaw:dir>0?0:Math.PI})}
  const roads=corners.map(r=>({...r,side:r.side*dir,d:mark(r.d)}))
  const b=new Batch(c,kit)
  b.grade(d=>mark(d)*.06,()=>{
    for(const side of [-1,1])for(let i=1;i<cuts.length;i++)
      sidewalk(b,cuts[i-1],cuts[i],width,side,()=>0,roads)
  })
  b.finish(true)
  t.after(()=>b.dispose())
  const iron=b.group.children.filter(m=>m.material.name==='street-iron')
  railDetail(b,false)
  assert.ok(iron.every(m=>!m.visible&&!m.castShadow))
  railDetail(b,true)
  assert.ok(iron.every(m=>m.visible&&m.receiveShadow))
  prefs.quality=old
  return iron
}
function placements(meshes){
  const records=[]
  for(const mesh of meshes){
    const m=new Matrix4(),color=new Color()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      mesh.getColorAt(i,color)
      const {x,y,z}=new Vector3().setFromMatrixPosition(m)
      const n=new Vector3(0,1,0).transformDirection(m)
      assert.ok(Math.abs(n.z/n.y-.06)<1e-6,'pitch follows street grade')
      assert.ok(Math.abs(y+z*.06)<.00001)
      records.push({name:mesh.geometry.name,d:-z,x,color:color.getHex()})
    }
  }
  return records.sort((a,b)=>a.d-b.d)
}

test('drainage castings follow the map on both trips and stay out of ramps, zebra crossings and skew mouths',t=>{
  const batch=fixtures(t,1,[0,length],'high')
  assert.equal(batch.length,2,'one instanced draw per casting')
  for(const m of batch){
    assert.ok(m.isInstancedMesh&&m.count>2)
    assert.ok(m.geometry.index.count/3<400)
    m.geometry.computeBoundingBox()
    const span=m.geometry.boundingBox.getSize(new Vector3())
    assert.ok(span.z>.7&&span.z<.9)
    assert.ok(span.y<.16)
  }
  const rows=placements(batch)
  const cuts=[0,32.8,70,123.9,179.68,180,234,length]
  assert.deepEqual(placements(fixtures(t,1,cuts,'auto')),rows)
  assert.deepEqual(placements(fixtures(t,-1,cuts,'high')),rows)
  for(const {name,d,x} of rows){
    assert.ok(name==='Curb inlet'?Math.abs(Math.abs(x)-width+.308)<.001:Math.abs(x)<2.1)
    for(const r of corners){
      assert.ok(Math.abs(d-r.d)>=r.half+2.8)
      assert.ok(Math.abs(d-r.d-r.skew*(x-r.side*(width+2)))>=r.half+.81)
    }
  }
})

test('low detail leaves the sidewalks and crossings free of extra drainage draws',t=>{
  assert.equal(fixtures(t,1,[0,length],'low').length,0)
})
