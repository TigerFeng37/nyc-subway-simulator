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
  assert.equal(new DustMotes().points.geometry.attributes.position.count,1200)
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
test('particles wrap inside the cube around the camera',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp(),state={density:1,enabled:true,speed:10,wake:0,spot}
  m.update(.016,c,state)
  c.position.set(20,1,-20)
  m.update(.016,c,state)
  const p=m.points.geometry.attributes.position.array
  for(let i=0;i<p.length;i+=3){
    assert.ok(Math.abs(p[i]-20)<=6.001&&Math.abs(p[i+1]-1)<=6.001&&Math.abs(p[i+2]+20)<=6.001)
  }
})
test('a passing train stirs the motes',()=>{
  const mean=wake=>{
    const m=new DustMotes(),c=cam(),spot=lamp()
    m.track(0,-1)
    run(m,c,{density:1,enabled:true,speed:10,wake,spot},60)
    let s=0
    for(let i=0;i<m.velocity.length;i+=3)s+=Math.hypot(m.velocity[i],m.velocity[i+1],m.velocity[i+2])
    return s/(m.velocity.length/3)
  }
  assert.ok(mean(1)>mean(0)*1.5)
})
test('shader reuses the shared cone and returns to hidden on tier drop',()=>{
  const m=new DustMotes(),c=cam(),spot=lamp()
  assert.match(m.points.material.fragmentShader,/dustSpot\(/)
  m.update(.016,c,{density:1,enabled:true,speed:0,wake:0,spot})
  m.update(.016,c,{density:1,enabled:false,speed:0,wake:0,spot})
  assert.equal(m.points.visible,false)
})
