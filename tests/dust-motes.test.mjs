import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { DustMotes } from '../src/scene/dust-motes.ts'

const lamp=()=>{
  const s=new T.SpotLight(0xfff4dd,100,100,.38,.64)
  s.position.set(0,1,0);s.target.position.set(0,1,-10)
  s.updateMatrixWorld();s.target.updateMatrixWorld()
  return s
}
const cam=()=>{const c=new T.PerspectiveCamera();c.position.set(0,1,0);return c}
const run=(m,c,state,n,dt=1/60)=>{for(let i=0;i<n;i++)m.update(dt,c,state)}

test('has 1200 points',()=>{
  const m=new DustMotes(),g=m.points.geometry
  assert.equal(g.attributes.position.count,1200)
  assert.equal(g.attributes.size.count,1200)
  assert.equal(g.attributes.seed.count,1200)
  assert.equal(g.attributes.seed.itemSize,4)
  assert.equal(m.points.frustumCulled,false)
  assert.equal(m.points.visible,false)
  assert.equal(m.points.userData.skipPhoto,true)
  const pos=g.attributes.position.array,size=g.attributes.size.array,seed=g.attributes.seed.array
  for(let i=0;i<1200;i++){
    assert.ok(Math.abs(pos[i*3])<=6&&Math.abs(pos[i*3+1])<=6&&Math.abs(pos[i*3+2])<=6)
    assert.ok(size[i]>=1.5&&size[i]<3)
    for(let c=0;c<4;c++)assert.ok(seed[i*4+c]>=0&&seed[i*4+c]<1)
  }
})
test('disabled or zero density hides the points',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp()
  m.update(.016,c,{density:1,enabled:true,speed:0,wake:0,spot})
  assert.equal(m.points.visible,true)
  m.update(.016,c,{density:1,enabled:false,speed:0,wake:0,spot})
  assert.equal(m.points.visible,false)
  m.update(.016,c,{density:0,enabled:true,speed:0,wake:0,spot})
  assert.equal(m.points.visible,false)
})
test('static vertex buffers are never re-uploaded across updates',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp()
  const pos=m.points.geometry.attributes.position
  const before=Float32Array.from(pos.array)
  run(m,c,{density:1,enabled:true,speed:10,wake:1,spot},120)
  assert.equal(pos.version,0)
  assert.equal(m.points.geometry.attributes.size.version,0)
  assert.equal(m.points.geometry.attributes.seed.version,0)
  assert.deepEqual(pos.array,before)
})
test('particles wrap inside the cube around the camera',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp(),state={density:1,enabled:true,speed:10,wake:0,spot}
  const vs=m.points.material.vertexShader
  assert.match(vs,/uniform vec3 eyeMod;/)
  assert.match(vs,/floor\(/)
  assert.match(vs,/vEdge=1\.-smoothstep\(\.7,1\.,/)
  m.update(.016,c,state)
  c.position.set(20,1,-20)
  m.update(.016,c,state)
  const u=m.points.material.uniforms
  assert.deepEqual(u.eye.value.toArray(),[20,1,-20])
  assert.deepEqual(u.eyeMod.value.toArray(),[8,1,4])
  const p=new T.Vector3()
  for(let i=0;i<1200;i++){
    m.evalPosition(i,p)
    assert.ok(Math.abs(p.x-20)<=6.001&&Math.abs(p.y-1)<=6.001&&Math.abs(p.z+20)<=6.001)
  }
  // Crossing a 12 m boundary at ~12 km route coordinates keeps interior motes continuous.
  c.position.set(11999.999,1,-12000.001)
  m.update(0,c,state)
  const before=Array.from({length:1200},(_,i)=>m.evalPosition(i))
  c.position.set(12000.001,1,-11999.999)
  m.update(0,c,state)
  let checked=0
  for(let i=0;i<1200;i++){
    m.evalPosition(i,p)
    assert.ok(Math.abs(p.x-12000.001)<=6.001&&Math.abs(p.y-1)<=6.001&&Math.abs(p.z+11999.999)<=6.001)
    if(Math.abs(p.x-12000.001)<5.5&&Math.abs(p.y-1)<5.5&&Math.abs(p.z+11999.999)<5.5){
      assert.ok(p.distanceTo(before[i])<1e-6)
      checked++
    }
  }
  assert.ok(checked>800)
})
test('a passing train stirs the motes',()=>{
  const dt=1/60
  const wrapDelta=(a,b)=>{
    const wrap=d=>d-12*Math.floor((d+6)/12)
    return Math.hypot(wrap(b.x-a.x),wrap(b.y-a.y),wrap(b.z-a.z))
  }
  const measure=wake=>{
    const m=new DustMotes(),c=cam(),spot=lamp(),state={density:1,enabled:true,speed:10,wake,spot}
    m.track(0,-1)
    run(m,c,state,59,dt)
    const prev=Array.from({length:1200},(_,i)=>m.evalPosition(i))
    m.update(dt,c,state)
    let speedSum=0
    const next=new T.Vector3()
    for(let i=0;i<1200;i++){
      m.evalPosition(i,next)
      speedSum+=wrapDelta(prev[i],next)/dt
    }
    return {meanSpeed:speedSum/1200,u:m.points.material.uniforms}
  }
  const calm=measure(0),gust=measure(1)
  assert.deepEqual(calm.u.wakeOffset.value.toArray(),[0,0,0])
  assert.equal(calm.u.wakePhase.value,0)
  assert.ok(gust.u.wakeOffset.value.z<-.5)
  assert.ok(gust.u.wakePhase.value>.5)
  assert.ok(gust.meanSpeed>calm.meanSpeed*1.5)
})
test('shader reuses the shared cone and returns to hidden on tier drop',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp()
  assert.match(m.points.material.fragmentShader,/dustSpot\(/)
  m.update(.016,c,{density:1,enabled:true,speed:0,wake:0,spot})
  m.update(.016,c,{density:1,enabled:false,speed:0,wake:0,spot})
  assert.equal(m.points.visible,false)
})
