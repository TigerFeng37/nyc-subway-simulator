import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {StructureLight} from '../src/scene/structure-light.ts'

// The browser fixture checks the resulting pixels. Here inspect which
// projections actually ran, including captures made inside another pass.
function fixture(){
  const light=new StructureLight(),scene=new T.Scene(),batch=new T.Group()
  const eye=new T.Vector3(1453.3,9.1,-918.8),sun=new T.Vector3(3,4,-2).normalize()
  const targets=new Set(),passes=[],original=new T.MeshBasicMaterial()
  const add=(parent,options={})=>{
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial(options))
    mesh.castShadow=true
    parent.add(mesh)
    return mesh
  }
  const roof=add(batch)
  add(batch,{transparent:true})
  add(batch,{alphaTest:.5})
  add(batch,{name:'nyc-fastener'})
  add(batch).castShadow=false
  add(batch).visible=false
  add(scene) // A moving foreground object must not enter either cache.
  light.batches.add(batch)
  scene.add(batch)
  scene.overrideMaterial=original
  const previous={name:'caller'}
  const renderer={
    target:previous,face:4,level:2,
    shadowMap:{autoUpdate:true,needsUpdate:true},
    getRenderTarget(){return this.target},
    getActiveCubeFace(){return this.face},
    getActiveMipmapLevel(){return this.level},
    setRenderTarget(t,f=0,m=0){this.target=t;this.face=f;this.level=m},
    render(object,camera){
      camera.updateMatrixWorld()
      assert.deepEqual(this.shadowMap,{autoUpdate:false,needsUpdate:false})
      assert.notEqual(scene.overrideMaterial,original)
      targets.add(this.target)
      if(object===scene){
        const objects=[]
        scene.traverseVisible(o=>{if(o.isMesh&&camera.layers.test(o.layers))objects.push(o)})
        assert.equal(objects.length,1)
        assert.equal(objects[0],roof)
      }
      passes.push(this.target.width)
      if(this.interrupt)throw new Error('interrupted capture')
    }
  }
  const update=(direct=1,ambient=1,high=false)=>light.update(renderer,scene,eye,sun,direct,ambient,high)
  const restored=()=>{
    assert.equal(scene.overrideMaterial,original)
    assert.equal(renderer.target,previous)
    assert.equal(renderer.face,4)
    assert.equal(renderer.level,2)
    assert.deepEqual(renderer.shadowMap,{autoUpdate:true,needsUpdate:true})
    scene.traverse(o=>assert.equal(o.layers.mask,1))
  }
  return {light,eye,sun,targets,passes,renderer,update,restored}
}

test('sliding leaves keep near shadows but stay out of static lighting even when closed',()=>{
  const light=new StructureLight(),mat=new T.MeshStandardMaterial()
  const batch=new Batch({},{structureLight:light,material:()=>mat})
  batch.block('steel',0,1,0,1,2,.04)
  batch.finish(true)
  assert.ok(light.batches.has(batch.group))
  batch.slide(0)
  assert.equal(light.batches.has(batch.group),false)
  batch.slide(.4)
  assert.ok(batch.group.children[0].castShadow)
  batch.dispose();mat.dispose();light.dispose()
})

test('structure lighting reuses stationary projections and rebuilds only the affected field',()=>{
  const {light,eye,sun,passes,update,restored}=fixture()
  update(0,0)
  assert.deepEqual(passes,[])
  update()
  assert.deepEqual(passes,[1280,640,640])
  restored()
  eye.x+=4
  update(.4,.7)
  assert.deepEqual(light.uniforms.coverStrength.value.toArray(),[.4,.7])
  assert.deepEqual(light.uniforms.coverEye.value,eye)
  assert.equal(passes.length,3)
  sun.set(0,1,0)
  update()
  assert.ok(light.uniforms.structureView.value.elements.every(Number.isFinite))
  update(1,1,true)
  assert.deepEqual(passes.slice(3),[1280,2048])
  eye.y+=6
  update(1,0,true)
  assert.equal(light.uniforms.skyCover.value,null)
  update(1,1,true)
  assert.deepEqual(passes.slice(5),[2048,640,640])
  eye.z+=40
  update(0,1,true)
  assert.equal(light.uniforms.structureDepth.value,null)
  update(1,1,true)
  assert.deepEqual(passes.slice(8),[640,640,2048])
  restored()
  light.dispose()
})

test('moving the cache leaves static shadow texels and sky samples on the same grid',()=>{
  const {light,eye,passes,targets,update}=fixture()
  const point=eye.clone().add(new T.Vector3(17,3,-7))
  const project=()=>point.clone().applyMatrix4(light.uniforms.structureView.value)
  update()
  const a=project(),first=light.uniforms.coverOrigin.value.clone()
  eye.add(new T.Vector3(19.6,1.7,-22.1))
  update()
  const b=project(),delta=first.sub(light.uniforms.coverOrigin.value)
  for(const n of [(b.x-a.x)*640,(b.y-a.y)*640,delta.x,delta.z,delta.y*.5]){
    assert.ok(Math.abs(n-Math.round(n))<1e-7)
  }
  assert.equal(passes.length,6)
  assert.equal(targets.size,3)
  const disposed=new Set()
  for(const t of targets)t.addEventListener('dispose',()=>disposed.add(t))
  light.dispose()
  assert.deepEqual(disposed,targets)
  assert.equal(light.uniforms.skyCover.value,null)
  assert.equal(light.uniforms.structureDepth.value,null)
})

test('Low releases both maps and a return to High reconnects the original material uniforms',()=>{
  const {light,targets,passes,update}=fixture()
  const {structureDepth,skyCover,coverStrength}=light.uniforms
  update(1,1,true)
  const depth=structureDepth.value,field=skyCover.value
  light.release()
  assert.deepEqual(coverStrength.value.toArray(),[0,0])
  assert.equal(structureDepth.value,null)
  assert.equal(skyCover.value,null)
  update(0,0)
  assert.equal(passes.length,3)
  update(1,1,true)
  assert.ok(structureDepth.value&&structureDepth.value!==depth)
  assert.ok(skyCover.value&&skyCover.value!==field)
  assert.equal(targets.size,6)
  light.dispose()
})

test('an interrupted capture restores the scene, shadow update flags, layers and framebuffer',()=>{
  const {light,renderer,passes,update,restored}=fixture()
  update()
  renderer.interrupt=true
  assert.throws(()=>update(1,1,true),/interrupted capture/)
  restored()
  assert.equal(light.uniforms.structureDepth.value,null)
  renderer.interrupt=false
  update(1,1,true)
  assert.deepEqual(passes,[1280,640,640,2048,2048])
  restored()
  light.dispose()
})
