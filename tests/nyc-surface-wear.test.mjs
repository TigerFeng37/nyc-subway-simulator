import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {prefs} from '../src/preferences.ts'
import {Batch,HALF} from '../src/scene/geometry.ts'
import {ceramic} from '../src/scene/irt-surfaces.ts'
import {litterBin,woodBench} from '../src/scene/nyc-furniture.ts'
import {exteriorSkin} from '../src/scene/outdoor-surfaces.ts'
import {warningPanels} from '../src/scene/tactile.ts'
import {wearMap} from '../src/scene/wear-map.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const level={frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0})}
async function loaded(t,quality){
  const kit=mockKit(t),previous=prefs.quality
  t.after(()=>{prefs.quality=previous})
  prefs.quality=quality
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture())
  t.mock.method(HDRLoader.prototype,'loadAsync',async()=>new T.DataTexture())
  await kit.load(()=>{})
  return kit
}
function shader(m){
  const result={...T.ShaderLib.standard,uniforms:{}}
  m.onBeforeCompile(result,{})
  return result
}

test('one mipmapped linear wear field per scene keeps chips and scuffs sparse',t=>{
  const kit=mockKit(t),field=wearMap(kit)
  assert.equal(wearMap(kit),field)
  assert.equal(field.colorSpace,T.NoColorSpace)
  assert.equal(field.wrapS,T.RepeatWrapping)
  assert.equal(field.wrapT,T.RepeatWrapping)
  assert.ok(field.generateMipmaps)
  assert.equal(field.minFilter,T.LinearMipmapLinearFilter)
  const {data,width,height}=field.image
  assert.equal(data.length,width*height*4)
  const coverage=[0,0,0,0]
  for(let i=0;i<data.length;i++)if(data[i]>90)coverage[i%4]++
  const [grain,...marks]=coverage.map(n=>n/(width*height))
  assert.ok(grain>.4&&grain<.96)
  for(const fraction of marks)assert.ok(fraction>.001&&fraction<.1)
  let disposed=0
  field.addEventListener('dispose',()=>disposed++)
  kit.dispose()
  assert.equal(disposed,1)
})

test('sweeps and instances share wear without losing the ground reflection or cladding hook',async t=>{
  const kit=await loaded(t,'high'),b=new Batch(level,kit)
  const floor=ceramic(b,'granite'),brick=exteriorSkin(b,'brick')
  b.box(floor,0,0,0,1,1,1)
  b.sweep(floor,0,2,[[0,0],[2,0]])
  b.finish()
  for(const m of b.group.children){
    const {uniforms,fragmentShader}=shader(m.material)
    assert.equal(uniforms.groundMap,kit.groundReflection.texture)
    assert.equal(uniforms.wearField.value,wearMap(kit))
    assert.deepEqual(uniforms.ceramicField.value.toArray(),[4,4,1.2192,0])
    assert.match(fragmentShader,/normal=applyWear/)
    assert.equal(m.material.bumpMap,null)
  }
  assert.equal(shader(kit.material(brick)).uniforms.claddingWear.value,kit.material('bed').map)
  for(const key of [brick,'cement','bed','column','steel','paint','bumps','sleeper'])
    assert.equal(shader(kit.material(key)).uniforms.wearField.value,wearMap(kit),key)
  for(const key of [ceramic(b,'warning'),'ad0','rubber','chrome'])
    assert.equal(shader(kit.material(key)).uniforms.wearField,undefined,key)
  b.dispose()
})

test('low quality retains the original station, metal and tactile finishes',async t=>{
  const kit=await loaded(t,'low'),b=new Batch(level,kit)
  const key=ceramic(b,'subway')
  for(const name of [key,'tile','bed','bumps','column','steel','paint','sleeper'])
    assert.equal(shader(kit.material(name)).uniforms.wearField,undefined,name)
  assert.ok(kit.material(key).bumpMap)
  assert.ok(kit.material('bumps').normalMap)
  assert.equal(shader(kit.material(key)).uniforms.groundMap,kit.groundReflection.texture)
  b.dispose()
})

test('formed canopies and screens use their sheet axis and leave wire cutouts alone',async t=>{
  const kit=await loaded(t,'auto'),b=new Batch(level,kit)
  for(const [kind,u,v] of [['tin',0,12],['board',15,0],['roof',0,4],['siding',8,0],['concrete',0,0]]){
    const m=kit.material(exteriorSkin(b,kind)),s=shader(m)
    assert.equal(m.bumpMap,null)
    assert.deepEqual(s.uniforms.profile.value.toArray().slice(0,2),[u,v])
    assert.equal(s.uniforms.claddingWear.value,kit.material('bed').map)
    assert.equal(s.uniforms.wearField.value,wearMap(kit))
    for(const rate of s.uniforms.claddingRate.value.toArray()){
      const cycles=rate*s.uniforms.tileSize.value*32
      assert.ok(Math.abs(cycles-Math.round(cycles))<1e-6)
    }
  }
  const wire=kit.material(exteriorSkin(b,'wire'))
  assert.ok(wire.alphaTest>0)
  assert.equal(shader(wire).uniforms.wearField,undefined)
  b.dispose()
})

test('four marble slabs bookmatch and furniture shares the mask without modifying printed panels',async t=>{
  const kit=await loaded(t,'high')
  const b=new Batch({...level,nearestScenery:()=>({nyc:{id:'635'}})},kit)
  const marble=kit.material(ceramic(b,'marble')).map
  assert.equal(marble.wrapT,T.MirroredRepeatWrapping)
  assert.equal(marble.repeat.y,.25)
  woodBench(b,2,0,1,1)
  litterBin(b,5,0,1)
  b.finish()
  const bench=kit.material('nyc-varnished-oak'),can=kit.material('nyc-litter')
  assert.equal(bench.customProgramCacheKey(),can.customProgramCacheKey())
  assert.equal(shader(bench).uniforms.wooden.value,true)
  assert.equal(shader(can).uniforms.wooden.value,false)
  assert.equal(shader(can).uniforms.wearField.value,wearMap(kit))
  assert.equal(shader(kit.material('ad1')).uniforms.wearField,undefined)
  b.dispose()
  assert.equal(kit.has('nyc-litter'),false)
})

test('long alignments retain tile phase at batch seams and leave custom projections alone',t=>{
  const kit=mockKit(t),d=49963.321,points=[[0,0],[1,0]]
  for(const pitch of [1.2192,1.37]){
    const b=new Batch(level,kit),key=pitch===1.37?exteriorSkin(b,'tin'):ceramic(b,'granite')
    b.sweep(key,d-61,d,points,0xffffff,pitch,64)
    b.sweep(key,d,d+61,points,0xffffff,pitch,64)
    b.sweep(key,d,d+1,points,0xffffff,pitch,64,undefined,undefined,()=>[19,87])
    b.finish()
    const {uv}=b.group.children[0].geometry.attributes
    for(const index of [2,4]){
      const delta=d/pitch-uv.getY(index)
      assert.ok(Math.abs(delta-Math.round(delta/32)*32)<.00001)
      assert.ok(uv.getY(index)<100)
    }
    assert.equal(uv.getX(8),19)
    assert.equal(uv.getY(8),87)
    b.dispose()
  }
})

test('ten studs across and twenty-five along each warning panel meet physical joints on either side',t=>{
  const kit=mockKit(t),d=48867.323
  for(const s of [-1,1]){
    const b=new Batch(level,kit)
    warningPanels(b,d,d+1.524,1.453,s,1.1,s>0?d:d+1.524)
    b.finish()
    const {uv}=b.group.children[0].geometry.attributes
    assert.equal(Math.abs(uv.getX(0)),0)
    assert.equal(uv.getX(1)*5,10)
    assert.equal((uv.getY(uv.count-1)-uv.getY(0))*5,25)
    assert.ok(Math.abs(uv.getY(s>0?0:uv.count-1))<.00001)
    b.dispose()
  }
})

test('rivet heads share one instance draw and sit outside opposing web faces',t=>{
  const kit=mockKit(t),b=new Batch(level,kit)
  for(const s of [-1,1])b.rivet(s*.062,0,1,0x336655,s*HALF)
  b.finish()
  const [mesh]=b.group.children
  assert.equal(mesh.count,2)
  const {position}=mesh.geometry.attributes
  for(let i=0;i<2;i++){
    const matrix=new T.Matrix4(),v=new T.Vector3()
    mesh.getMatrixAt(i,matrix)
    let outer=0
    for(let j=0;j<position.count;j++){
      const depth=(i? -1:1)*v.fromBufferAttribute(position,j).applyMatrix4(matrix).z-.062
      assert.ok(depth>-.00001)
      outer=Math.max(outer,depth)
    }
    assert.ok(Math.abs(outer-.014)<.00001)
  }
  b.dispose()
})
