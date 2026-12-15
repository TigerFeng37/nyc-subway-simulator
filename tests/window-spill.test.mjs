import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Vector3} from 'three'
import {WindowSpill,WINDOW_SPILL_MAX,spillTint} from '../src/scene/window-spill.ts'

const eye=new Vector3()
const car=(x,rot=0,series='R62A')=>({
  matrix:new Matrix4().makeRotationY(rot).setPosition(x,0,0),
  series,length:15.5,width:2.7,floor:1.1,doors:[-7.87,-2.32,3.22,8.76]
})
const centres=s=>Array.from({length:s.uniforms.windowSpillCount.value},(_,i)=>s.uniforms.windowSpill.value[3*i].x)

test('count is 0 when strength is 0',()=>{
  const s=new WindowSpill()
  s.update([car(10),car(-10)],eye,0,true)
  assert.equal(s.uniforms.windowSpillCount.value,0)
})

test('keeps the 16 nearest cars',()=>{
  const s=new WindowSpill()
  s.update(Array.from({length:20},(_,i)=>car(5*(i+1))).reverse(),eye,1,true)
  assert.equal(s.uniforms.windowSpillCount.value,WINDOW_SPILL_MAX)
  const xs=centres(s)
  assert.ok(!xs.includes(100))
  assert.deepEqual(xs,Array.from({length:16},(_,i)=>5*(i+1)))
})

test('weight fades between 120 and 150 m',()=>{
  const s=new WindowSpill(),tint=spillTint('R62A')
  const w=x=>{s.update([car(x)],eye,.8,true);return s.uniforms.windowSpillCount.value?s.uniforms.windowSpill.value[2].x/tint[0]:null}
  assert.ok(Math.abs(w(100)-.8)<1e-9)
  const mid=w(135)
  assert.ok(mid>0&&mid<.8)
  assert.equal(w(160),null)
})

test("packs axis from the car's world matrix",()=>{
  const s=new WindowSpill()
  // Car long axis is local Z (see makeTrain), so a plain car packs (0,1)
  s.update([car(10,0)],eye,1,true)
  let r=s.uniforms.windowSpill.value[1]
  assert.ok(Math.abs(r.x)<1e-9&&Math.abs(Math.abs(r.y)-1)<1e-9)
  s.update([car(10,Math.PI)],eye,1,true)
  r=s.uniforms.windowSpill.value[1]
  assert.ok(Math.abs(r.x)<1e-9&&Math.abs(r.y+1)<1e-9)
  s.update([car(10,Math.PI/2)],eye,1,true)
  r=s.uniforms.windowSpill.value[1]
  assert.ok(Math.abs(Math.abs(r.x)-1)<1e-9&&Math.abs(r.y)<1e-9)
  assert.equal(r.z,1.35)
})

test('tint follows the model',()=>{
  assert.ok(spillTint('R62A')[2]<spillTint('R188')[2])
  const k=1.56/2.5,t=spillTint('R62A')
  ;[1,.781,.54].forEach((v,i)=>assert.ok(Math.abs(t[i]-v*k)<1e-9))
  assert.deepEqual(spillTint('nope'),spillTint('R160'))
})

test('door pattern fields',()=>{
  const s=new WindowSpill()
  s.update([car(10)],eye,1,true)
  const a=s.uniforms.windowSpill.value
  assert.ok(Math.abs(a[1].w-5.543333)<1e-3)
  assert.equal(a[2].w,-7.87)
  assert.equal(s.uniforms.windowSpillPattern.value,1)
  s.update([car(10)],eye,1,false)
  assert.equal(s.uniforms.windowSpillPattern.value,0)
})
