import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,MeshStandardMaterial,PerspectiveCamera,ShaderLib,Vector3} from 'three'
import {softenShadowBoundary} from '../src/scene/sun-shadow.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {WindowSpill,windowSpill,windowSpillShader,WINDOW_SPILL_MAX,spillTint,DOOR_COUNT_SCALE} from '../src/scene/window-spill.ts'

const eye=new Vector3()
const car=(x,rot=0,series='R62A')=>({
  matrix:new Matrix4().makeRotationY(rot).setPosition(x,0,0),
  series,length:15.5,width:2.7,floor:1.1,doors:[-7.87,-2.32,3.22,8.76]
})
const carAt=(x,z,rot=0,series='R62A')=>({
  matrix:new Matrix4().makeRotationY(rot).setPosition(x,0,z),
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

test('frustum culling drops behind/off-screen cars while keeping 24 m spill overlap',()=>{
  const s=new WindowSpill()
  const cam=new PerspectiveCamera(60,16/9,.1,300)
  cam.position.set(0,2,0)
  cam.lookAt(0,2,-10) // Intentionally omit cam.updateMatrixWorld() to verify update() calls it.
  const inView=carAt(0,-30)
  const justBehind=carAt(0,15) // 15.1 m behind near plane < ~31.9 m spill sphere radius
  const farBehind=carAt(0,45) // 45.1 m behind near plane > ~31.9 m spill sphere radius
  const sideOverlap=carAt(45,-30) // ~9.9 m outside right plane < ~31.9 m spill sphere radius
  const sideFar=carAt(90,-30) // ~41.3 m outside right plane > ~31.9 m spill sphere radius
  const cars=[inView,justBehind,farBehind,sideOverlap,sideFar]

  // Without camera, distance-only path keeps all 5 cars (all < 150 m).
  s.update(cars,cam.position,1,true)
  assert.equal(s.uniforms.windowSpillCount.value,5)

  // With camera, frustum culls farBehind and sideFar while preserving overlap cars.
  s.update(cars,cam.position,1,true,cam)
  assert.equal(s.uniforms.windowSpillCount.value,3)
  const zs=Array.from({length:3},(_,i)=>s.uniforms.windowSpill.value[3*i].z)
  assert.deepEqual(zs,[15,-30,-30])
  const xs=centres(s)
  assert.deepEqual(xs,[0,0,45])

  // Rotating the camera without updateMatrixWorld() updates which cars pass.
  cam.lookAt(0,2,10)
  s.update([carAt(0,45),carAt(0,-45)],cam.position,1,true,cam)
  assert.equal(s.uniforms.windowSpillCount.value,1)
  assert.equal(s.uniforms.windowSpill.value[0].z,45)
})

test('windowSpillBounds is zero when empty and encloses active spill spheres',()=>{
  const s=new WindowSpill()
  assert.deepEqual(s.uniforms.windowSpillBounds.value.toArray(),[0,0,0,0])

  s.update([car(10)],eye,1,true)
  assert.equal(s.uniforms.windowSpillCount.value,1)
  const expectedReach=Math.hypot(15.5*.5,2.7*.5)+24
  const b1=s.uniforms.windowSpillBounds.value
  assert.equal(b1.x,10)
  assert.ok(Math.abs(b1.y-2.475)<1e-9)
  assert.equal(b1.z,0)
  assert.ok(Math.abs(b1.w-expectedReach)<1e-9)

  // Reset to zero when strength is 0, when all cars are out of range, or when frustum-culled.
  s.update([car(10)],eye,0,true)
  assert.deepEqual(s.uniforms.windowSpillBounds.value.toArray(),[0,0,0,0])
  s.update([car(200)],eye,1,true)
  assert.deepEqual(s.uniforms.windowSpillBounds.value.toArray(),[0,0,0,0])
  const cam=new PerspectiveCamera(60,16/9,.1,300)
  cam.position.set(0,2,0)
  cam.lookAt(0,2,-10)
  s.update([carAt(0,45)],cam.position,1,true,cam)
  assert.equal(s.uniforms.windowSpillCount.value,0)
  assert.deepEqual(s.uniforms.windowSpillBounds.value.toArray(),[0,0,0,0])

  // Multiple cars of varying positions and sizes: bounds encloses every car's spill sphere.
  const cluster=[
    carAt(-20,5),
    carAt(30,-15),
    {...carAt(10,20),length:18.4,width:3.0,floor:1.2}
  ]
  s.update(cluster,eye,1,true)
  const count=s.uniforms.windowSpillCount.value
  assert.equal(count,3)
  const b=s.uniforms.windowSpillBounds.value
  let maxReach=0
  for(let i=0;i<count;i++){
    const a=s.uniforms.windowSpill.value[3*i],recB=s.uniforms.windowSpill.value[3*i+1]
    const ri=Math.hypot(a.w,recB.z)+24
    const req=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)+ri
    assert.ok(req<=b.w+1e-9)
    if(req>maxReach)maxReach=req
  }
  assert.ok(Math.abs(b.w-maxReach)<1e-9)
})

test('windowSpillBounds uniform is bound and checked in GLSL',()=>{
  assert.match(windowSpillShader,/uniform\s+vec4\s+windowSpillBounds;/)
  assert.match(windowSpillShader,/dot\(bd,bd\)>br\*br/)
  const light=new StructureLight()
  try{
    const {source}=compiled('sleeper',light)
    assert.equal(source.uniforms.windowSpillBounds,windowSpill.uniforms.windowSpillBounds)
    assert.match(source.fragmentShader,/uniform\s+vec4\s+windowSpillBounds;/)
    assert.match(source.fragmentShader,/if\(dot\(bd,bd\)>br\*br\)return vec3\(0\.\);/)
    const bare=compiled('sleeper')
    assert.equal(bare.source.uniforms.windowSpillBounds,windowSpill.uniforms.windowSpillBounds)
    const optedOut=compiled('car-body',light,false)
    assert.equal(optedOut.source.uniforms.windowSpillBounds,undefined)
    assert.doesNotMatch(optedOut.source.fragmentShader,/windowSpillBounds/)
  }finally{light.dispose()}
})
