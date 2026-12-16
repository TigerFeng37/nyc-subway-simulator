import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {CityReflection,reflectedCamera} from '../src/scene/reflections.ts'
import {StationProbe} from '../src/scene/station-probe.ts'
import {Film} from '../src/scene/post.ts'

test('a reflected ray across water or a car side projects onto the reflected building',()=>{
  const eye=new T.PerspectiveCamera(57,1.8,.035,2410)
  const out=new T.PerspectiveCamera()
  eye.position.set(27,17,19)
  eye.rotation.set(-.24,.25,-.047,'YXZ')
  for(const n of [new T.Vector3(0,1,0),new T.Vector3(.8,0,.6)]){
    const level=1.4
    reflectedCamera(out,eye,n,level)
    const direction=eye.getWorldDirection(new T.Vector3())
    const distance=(level-n.dot(eye.position))/n.dot(direction)
    const hit=eye.position.clone().addScaledVector(direction,distance)
    const light=hit.clone().addScaledVector(direction.reflect(n),50)
    assert.ok(Math.abs(n.dot(out.position)+n.dot(eye.position)-2*level)<1e-6)
    assert.ok(hit.project(out).setZ(0).length()<1e-6)
    assert.ok(light.project(out).setZ(0).length()<1e-6)
  }
})

test('station reflection streams one face per frame, excludes incomplete cubes and restores the active target',()=>{
  const probe=new StationProbe(),at={x:2,y:10,z:1},frames=[]
  const base={target:'main',face:2,mip:4}
  let current=base
  const renderer={
    coordinateSystem:T.WebGLCoordinateSystem,
    getRenderTarget:()=>current.target,getActiveCubeFace:()=>current.face,getActiveMipmapLevel:()=>current.mip,
    setRenderTarget:(target,face,mip)=>{current={target,face,mip}},
    render:(_,camera)=>{
      assert.ok(camera.isPerspectiveCamera)
      frames.push(current.face)
    }
  }
  assert.equal(probe.step(renderer,{},1,at),undefined)
  for(let i=0;i<6;i++){
    assert.equal(probe.step(renderer,{},2,at),undefined)
    assert.equal(frames.length,i+2)
    assert.deepEqual(current,base)
  }
  assert.deepEqual(frames,[0,0,1,2,3,4,5])
  const output=probe.step(renderer,{},2,at)
  assert.ok(output.isCubeTexture)
  assert.equal(output,probe.step(renderer,{},3,at,true))
  assert.deepEqual(frames.slice(7),[0,1,2,3,4,5])
  probe.dispose()
})

test('reflection capture keeps a stationary view and restores the main scene clip and framebuffer even on errors',()=>{
  const view=new CityReflection(64),eye=new T.PerspectiveCamera(60,1.7,.1,300)
  eye.position.set(0,5,6)
  const mirror=new T.Mesh(new T.InstancedBufferGeometry(),new T.ShaderMaterial({uniforms:{
    reflectingPlane:new T.Uniform(new T.Vector4(0,0,0,1)),sun:new T.Uniform(new T.Vector3(1,0,0))
  }}))
  mirror.geometry.instanceCount=1
  let cleared=1,buffer=null,renders=0,face=3,mip=2
  const r={
    getClearAlpha:()=>cleared,getClearColor:value=>value.set(0x121212),setClearColor:(_,alpha)=>{cleared=alpha},
    getRenderTarget:()=>buffer,getActiveCubeFace:()=>face,getActiveMipmapLevel:()=>mip,
    setRenderTarget:(value,f=0,m=0)=>{buffer=value;face=f;mip=m},
    render:()=>{if(++renders===2)throw new Error('failed draw')}
  }
  const capture=()=>view.capture(r,eye,null,mirror,new T.Vector3(0,1,0),-1)
  capture();capture()
  assert.equal(renders,1)
  eye.position.x+=2
  assert.throws(capture,/failed draw/)
  assert.equal(cleared,1)
  assert.equal(buffer,null)
  assert.deepEqual([face,mip],[3,2])
  assert.equal(mirror.parent,null)
  assert.deepEqual(mirror.material.uniforms.reflectingPlane.value.toArray(),[0,0,0,1])
  assert.equal(view.enabled.value,false)
  capture()
  assert.equal(renders,3)
  assert.equal(view.enabled.value,true)
  view.dispose()
  mirror.geometry.dispose();mirror.material.dispose()
})

test('post processing shares scene depth with half-resolution RG8 AO and skips bloom and glare on SDR',()=>{
  for(const hdr of [true,false])for(const ao of [true,false]){
    let current
    const draws=[]
    const renderer={
      extensions:{has:()=>hdr},capabilities:{maxSamples:4},
      setRenderTarget:t=>{current=t},
      render:mesh=>draws.push({target:current,uniforms:mesh.material?.uniforms})
    }
    const film=new Film(renderer)
    film.resize(1003,561,ao,4)
    film.render(new T.Scene(),new T.PerspectiveCamera())
    const sizes=draws.map(({target})=>target?[target.width,target.height]:null)
    assert.deepEqual(sizes,[[1003,561],...hdr?[[502,281],[251,141],[126,71],[63,36],[32,18],[63,36],[126,71],[251,141],[502,281],[1,1],[250,140],[250,140],[250,140]]:[],...ao?[[502,281]]:[],null])
    assert.equal(draws.at(-1).target,null)
    const resolve=draws.at(-1).uniforms
    assert.equal(resolve.useAO.value,ao)
    assert.equal(draws[0].target.resolveDepthBuffer,ao)
    assert.equal(draws[0].target.storeMultisampledDepthBuffer,false)
    if(ao){
      const {target,uniforms}=draws.at(-2)
      assert.equal(target.depthBuffer,false)
      assert.equal(target.texture.format,T.RGFormat)
      assert.equal(target.texture.type,T.UnsignedByteType)
      assert.equal(uniforms.zMap.value,draws[0].target.depthTexture)
      assert.equal(resolve.occlusionMap.value,target.texture)
    }
    if(hdr)assert.equal(draws[10].uniforms.levels.value,draws[5].target.texture)
    film.dispose()
  }
})

test('post processing runs ldr and fxaa passes when MSAA is off or sharpness is positive',()=>{
  for(const [samples,sharpness] of [[0,0],[4,.25]]){
    let current
    const draws=[]
    const renderer={
      extensions:{has:()=>false},capabilities:{maxSamples:4},
      setRenderTarget:t=>{current=t},
      render:mesh=>draws.push({target:current,uniforms:mesh.material?.uniforms})
    }
    const film=new Film(renderer)
    film.sharpness=sharpness
    film.resize(1003,561,false,samples)
    film.render(new T.Scene(),new T.PerspectiveCamera())
    assert.deepEqual(draws.map(({target})=>target?[target.width,target.height]:null),[[1003,561],[1003,561],null])
    assert.equal(draws[0].target.storeMultisampledDepthBuffer,false)
    assert.equal(draws[1].uniforms.useAO.value,false)
    assert.equal(draws[2].target,null)
    assert.equal(draws[2].uniforms.inputFrame.value,draws[1].target.texture)
    assert.equal(draws[2].uniforms.sharpness.value,sharpness)
    film.dispose()
  }
})

test('moving through a station retains the same PBR shader dimensions, and steady reflections are cached',()=>{
  let count=0
  const renderer={
    extensions:{has:()=>true},coordinateSystem:T.WebGLCoordinateSystem,xr:{enabled:false},
    getRenderTarget:()=>null,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
    setRenderTarget:()=>{},render:()=>count++
  }
  const film=new Film(renderer)
  const a=new T.WebGLCubeRenderTarget(256),b=a.clone()
  for(const target of [a,b]){
    target.texture.isPMREMTexture=true
    target.texture.mipmaps=Array.from({length:6},(_,i)=>({width:256>>i,height:256>>i}))
  }
  const view=film.blendProbe(a,b,.52)
  assert.deepEqual(view.mipmaps,a.texture.mipmaps)
  assert.equal(view.isPMREMTexture,true)
  assert.equal(count,36)
  assert.equal(view,film.blendProbe(a,b,.52))
  assert.equal(count,36)
  film.invalidateProbe()
  film.blendProbe(a,b,.52)
  assert.equal(count,72)
  film.blendProbe(a,b,.52,.45)
  assert.equal(count,108)
  assert.equal(film.blendProbe(a,b,1),b.texture)
  assert.equal(film.blendProbe(a,b,0),a.texture)
  film.dispose();a.dispose();b.dispose()
})
