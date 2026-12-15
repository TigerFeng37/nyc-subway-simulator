import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,MeshStandardMaterial,ShaderLib,Vector3} from 'three'
import {softenShadowBoundary} from '../src/scene/sun-shadow.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {WindowSpill,windowSpill,WINDOW_SPILL_MAX,spillTint,DOOR_COUNT_SCALE} from '../src/scene/window-spill.ts'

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

function decodeDoors(w){
  const count=Math.floor(w/DOOR_COUNT_SCALE)
  return {count,pitch:w-count*DOOR_COUNT_SCALE}
}

test('door pattern fields',()=>{
  const s=new WindowSpill()
  s.update([car(10)],eye,1,true)
  const a=s.uniforms.windowSpill.value
  const d=decodeDoors(a[1].w)
  assert.equal(d.count,4)
  assert.ok(Math.abs(d.pitch-5.543333)<1e-3)
  assert.equal(a[2].w,-7.87)
  assert.equal(s.uniforms.windowSpillPattern.value,1)
  s.update([car(10)],eye,1,false)
  assert.equal(s.uniforms.windowSpillPattern.value,0)
})

test('door count and pitch round-trip through the record',()=>{
  assert.deepEqual(decodeDoors(4005.5),{count:4,pitch:1.5*3+1})
  const s=new WindowSpill()
  s.update([{...car(0),doors:[0,5]},{...car(1),doors:[2]}],eye,1,true)
  const t=s.uniforms.windowSpill.value
  assert.equal(decodeDoors(t[1].w).count,2)
  assert.ok(Math.abs(decodeDoors(t[1].w).pitch-5)<1e-3)
  assert.deepEqual(decodeDoors(t[4].w),{count:1,pitch:0})
})

function compiled(name,light,receives=true){
  const m=new MeshStandardMaterial({name})
  softenShadowBoundary(m,light,'1.',receives)
  const {vertexShader,fragmentShader}=ShaderLib.standard
  const source={uniforms:{},vertexShader,fragmentShader}
  m.onBeforeCompile(source)
  return {m,source}
}

test('world materials receive the spill term',()=>{
  const light=new StructureLight()
  for(const name of ['sleeper','paint']){
    const {source}=compiled(name,light)
    assert.match(source.fragmentShader,/windowSpillLight\(/)
    assert.match(source.fragmentShader,/#define WINDOW_SPILL_MAX 16/)
    assert.equal(source.uniforms.windowSpill,windowSpill.uniforms.windowSpill)
  }
  light.dispose()
})

test('the spill term also applies where the structure terms are dropped (tunnels)',async()=>{
  const {litVariant}=await import('../src/scene/sun-shadow.ts')
  const light=new StructureLight()
  litVariant.structure=false
  try{
    const {source}=compiled('sleeper',light)
    assert.match(source.fragmentShader,/windowSpillLight\(/)
  }finally{litVariant.structure=true;light.dispose()}
})

test('cache key does not depend on spill state',()=>{
  const light=new StructureLight(),{m}=compiled('sleeper',light)
  const before=m.customProgramCacheKey()
  windowSpill.update([car(10)],eye,1,false)
  assert.equal(m.customProgramCacheKey(),before)
  windowSpill.update([],eye,0,true)
  assert.equal(m.customProgramCacheKey(),before)
  light.dispose()
})

test('materials wrapped without a structure light still receive the spill and share its uniforms',()=>{
  const {m,source}=compiled('sleeper')
  assert.match(source.fragmentShader,/windowSpillLight\(/)
  assert.equal(source.uniforms.windowSpill,windowSpill.uniforms.windowSpill)
  assert.equal(source.uniforms.windowSpillCount,windowSpill.uniforms.windowSpillCount)
  assert.match(m.customProgramCacheKey(),/-wspill/)
})

test('rolling stock opted out never receives the spill',()=>{
  for(const light of [undefined,new StructureLight()]){
    const {m,source}=compiled('car-body',light,false)
    assert.doesNotMatch(source.fragmentShader,/windowSpillLight/)
    assert.equal(source.uniforms.windowSpill,undefined)
    assert.doesNotMatch(m.customProgramCacheKey(),/wspill/)
    light?.dispose()
  }
})

test('the world wraps train materials with the spill opted out',async()=>{
  const {readFile}=await import('node:fs/promises')
  const src=await readFile(new URL('../src/scene/world.ts',import.meta.url),'utf8')
  const calls=[...src.matchAll(/softenShadowBoundary\(o\.material[^)]*\)/g)].map(m=>m[0])
  assert.equal(calls.length,2)
  for(const c of calls)assert.match(c,/,false\)$/)
})
