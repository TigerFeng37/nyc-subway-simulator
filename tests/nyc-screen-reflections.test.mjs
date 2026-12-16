import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Film} from '../src/scene/post.ts'
import {ScreenReflections} from '../src/scene/screen-reflections.ts'

function captureRenderer(hdr=true){
  const clear=new T.Color(.12,.34,.56)
  const draws=[]
  let target=null,alpha=.8
  return {
    capabilities:{maxSamples:4},extensions:{has:()=>hdr},draws,
    setRenderTarget:t=>{target=t},getRenderTarget:()=>target,
    getClearColor:c=>c.copy(clear),getClearAlpha:()=>alpha,
    setClearColor(c,a){clear.set(c);alpha=a},
    render(o){
      draws.push({target,alpha,object:o,uniforms:o.material?.uniforms,parts:o.children
        .filter(mesh=>mesh.visible)
        .map(mesh=>({matrix:mesh.matrix.clone(),geometry:mesh.geometry,uniforms:mesh.material?.uniforms}))})
    }
  }
}

function leaf(){
  const mesh=new T.Mesh(new T.PlaneGeometry(1,2),new T.MeshStandardMaterial())
  mesh.material.name='steel'
  mesh.geometry.setAttribute('saloonLight',new T.BufferAttribute(new Uint8Array(4),1,true))
  mesh.position.z=-4
  return mesh
}

test('SSR uses current colour and depth even with AO off, following the sliding leaves without drawing the riders again',()=>{
  const r=captureRenderer(),film=new Film(r)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1.5,.035,940)
  const bank=new T.Group(),door=leaf(),rider=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
  bank.add(door);scene.add(bank,rider)
  film.screenReflections=true
  film.resize(1003,561,false,4)
  for(const x of [0,.41,.74]){
    r.draws.length=0
    bank.position.x=x
    scene.updateMatrixWorld()
    film.render(scene,camera)
    const [main,copy,trace]=r.draws,resolve=r.draws.at(-1).uniforms
    assert.equal(main.object,scene)
    assert.ok(main.target.resolveDepthBuffer)
    assert.equal(main.target.storeMultisampledDepthBuffer,false)
    assert.equal(r.draws.at(-1).target,null)
    assert.equal(copy.uniforms.frame.value,main.target.texture)
    assert.equal(copy.target.depthBuffer,false)
    assert.equal(copy.target.texture.generateMipmaps,true)
    assert.deepEqual([trace.target.width,trace.target.height],[502,281])
    assert.equal(trace.parts.length,1)
    const part=trace.parts[0]
    assert.equal(part.geometry,door.geometry)
    assert.deepEqual(part.matrix,door.matrixWorld)
    assert.equal(part.uniforms.zMap.value,main.target.depthTexture)
    assert.equal(part.uniforms.colour.value,copy.target.texture)
    assert.notEqual(trace.target.texture,part.uniforms.colour.value)
    assert.equal(resolve.reflections.value,trace.target.texture)
    assert.equal(resolve.receiverZ.value,trace.target.depthTexture)
    assert.notEqual(resolve.receiverZ.value,main.target.depthTexture)
    assert.deepEqual(resolve.planes.value.toArray(),[camera.near,camera.far])
    assert.equal(resolve.useReflections.value,true)
    assert.equal(resolve.useAO.value,false)
    assert.equal(trace.alpha,0)
    assert.equal(r.getClearAlpha(),.8)
    assert.equal(door.parent,bank)
    assert.equal(rider.parent,scene)
  }
  film.screenReflections=false
  r.draws.length=0
  film.render(scene,camera)
  assert.equal(r.draws[0].target.resolveDepthBuffer,false)
  assert.equal(r.draws[0].target.storeMultisampledDepthBuffer,false)
  assert.equal(r.draws.at(-1).target,null)
  assert.equal(r.draws.at(-1).uniforms.useReflections.value,false)
  assert.equal(r.draws.at(-1).uniforms.reflections.value,null)
  film.dispose()
})

test('switching to Low releases the screen targets and High can use the same geometry again',()=>{
  const r=captureRenderer(),film=new Film(r)
  const scene=new T.Scene(),door=leaf(),camera=new T.PerspectiveCamera()
  scene.add(door)
  scene.updateMatrixWorld()
  const high=()=>{
    r.draws.length=0
    film.screenReflections=true
    film.resize(960,540,false,4)
    film.render(scene,camera)
    return r.draws[2].target
  }
  const hit=high(),result=r.draws.at(-1).uniforms
  let disposed=0
  for(const t of [hit,r.draws[1].target])t.addEventListener('dispose',()=>disposed++)
  film.releaseReflections()
  film.releaseReflections()
  assert.equal(disposed,2)
  assert.equal(result.useReflections.value,false)
  assert.equal(result.reflections.value,null)
  assert.equal(result.receiverZ.value,null)
  const next=high()
  assert.notEqual(next,hit)
  assert.equal(result.reflections.value,next.texture)
  assert.equal(result.receiverZ.value,next.depthTexture)
  film.dispose()
})

test('SSR keeps the original frame when no reflector is in range or HDR is unavailable',()=>{
  for(const hdr of [true,false]){
    const r=captureRenderer(hdr),film=new Film(r)
    const door=leaf(),hidden=leaf(),stone=leaf(),scene=new T.Scene()
    stone.geometry.deleteAttribute('saloonLight')
    hidden.visible=false
    if(hdr)door.position.z=-35
    scene.add(door,hidden,stone)
    scene.updateMatrixWorld()
    film.screenReflections=true
    film.resize(800,450,false,4)
    film.render(scene,new T.PerspectiveCamera())
    assert.equal(r.draws.length,hdr?15:2)
    assert.equal(r.draws.at(-1).target,null)
    assert.equal(r.draws.at(-1).uniforms.useReflections.value,false)
    assert.equal(r.draws[0].target.storeMultisampledDepthBuffer,false)
    if(!hdr)assert.equal(r.draws[0].target.resolveDepthBuffer,false)
    film.dispose()
  }
  for(const [samples,sharpness] of [[0,0],[4,.3]]){
    const r=captureRenderer(false),film=new Film(r)
    film.sharpness=sharpness
    film.resize(800,450,false,samples)
    film.render(new T.Scene(),new T.PerspectiveCamera())
    assert.equal(r.draws.length,3)
    assert.equal(r.draws[0].target.storeMultisampledDepthBuffer,false)
    assert.equal(r.draws[1].uniforms.useReflections.value,false)
    assert.equal(r.draws[2].target,null)
    assert.equal(r.draws[2].uniforms.inputFrame.value,r.draws[1].target.texture)
    assert.equal(r.draws[2].uniforms.sharpness.value,sharpness)
    film.dispose()
  }
})

test('a nearby coach window and polished platform tile receive distinct finishes and disappear with their groups',()=>{
  const r=captureRenderer(),screen=new ScreenReflections(),scene=new T.Scene(),car=new T.Group()
  const camera=new T.PerspectiveCamera(),frame=new T.WebGLRenderTarget(120,80,{depthTexture:new T.DepthTexture(120,80)})
  const glass=leaf(),paving=leaf(),other=leaf()
  glass.material.name=other.material.name='glass'
  glass.geometry.deleteAttribute('saloonLight')
  glass.geometry.setAttribute('panelPosition',glass.geometry.getAttribute('position'))
  paving.material.name='nyct-granite'
  paving.geometry.deleteAttribute('saloonLight')
  car.add(glass)
  scene.add(car,paving,other)
  scene.updateMatrixWorld()
  const hit=screen.render(r,scene,camera,frame),parts=r.draws.at(-1).parts
  assert.deepEqual(parts.map(p=>p.geometry),[glass.geometry,paving.geometry])
  assert.ok(parts[0].uniforms.response.value.x<parts[1].uniforms.response.value.x)
  car.visible=false
  assert.equal(screen.render(r,scene,camera,frame),hit)
  assert.deepEqual(r.draws.at(-1).parts.map(p=>p.geometry),[paving.geometry])
  paving.material.visible=false
  assert.equal(screen.render(r,scene,camera,frame),null)
  screen.dispose();frame.dispose()
})

test('failed traces release the borrowed geometry, clear settings and GPU buffers',()=>{
  const r=captureRenderer(),screen=new ScreenReflections()
  const scene=new T.Scene(),door=leaf()
  scene.add(door)
  scene.updateMatrixWorld()
  const camera=new T.PerspectiveCamera(),frame=new T.WebGLRenderTarget(120,80,{depthTexture:new T.DepthTexture(120,80)})
  const draw=r.render
  r.render=o=>{
    draw(o)
    if(o.isScene)throw Error('trace interrupted')
  }
  const old=r.getClearColor(new T.Color())
  r.setRenderTarget(frame)
  assert.throws(()=>screen.render(r,scene,camera,frame),/trace interrupted/)
  assert.equal(r.getRenderTarget(),frame)
  assert.deepEqual(r.getClearColor(new T.Color()),old)
  assert.equal(r.getClearAlpha(),.8)
  assert.equal(door.parent,scene)
  assert.ok(r.draws[1].object.children.every(o=>o.geometry!==door.geometry))
  let disposed=0
  for(const call of r.draws)call.target.addEventListener('dispose',()=>disposed++)
  screen.dispose()
  assert.equal(disposed,2)
  frame.dispose()
})

test('ScreenReflections skips userData.noSSR subtrees without descending into children',()=>{
  const r=captureRenderer(),screen=new ScreenReflections(),scene=new T.Scene()
  const camera=new T.PerspectiveCamera(),frame=new T.WebGLRenderTarget(120,80,{depthTexture:new T.DepthTexture(120,80)})
  const active=leaf(),skipped=new T.Group(),ignoredChild=leaf()
  skipped.userData.noSSR=true
  skipped.add(ignoredChild)
  let childReads=0
  const children=skipped.children
  Object.defineProperty(skipped,'children',{get(){childReads++;return children}})
  scene.add(active,skipped)
  scene.updateMatrixWorld()
  childReads=0

  const hit=screen.render(r,scene,camera,frame)
  assert.ok(hit)
  assert.equal(childReads,0)
  assert.deepEqual(r.draws.at(-1).parts.map(p=>p.geometry),[active.geometry])

  active.userData.noSSR=true
  assert.equal(screen.render(r,scene,camera,frame),null)
  assert.equal(childReads,0)
  screen.dispose();frame.dispose()
})

test('ScreenReflections and Film.render respect optional receivers list, visibility flags and noSSR',()=>{
  const r=captureRenderer(),screen=new ScreenReflections(),scene=new T.Scene()
  const camera=new T.PerspectiveCamera(),frame=new T.WebGLRenderTarget(120,80,{depthTexture:new T.DepthTexture(120,80)})
  const station=new T.Group(),paving=leaf(),car=new T.Group(),glass=leaf(),decoy=leaf()
  paving.material.name='nyct-granite';paving.geometry.deleteAttribute('saloonLight')
  glass.material.name='glass';glass.geometry.deleteAttribute('saloonLight')
  glass.geometry.setAttribute('panelPosition',glass.geometry.getAttribute('position'))
  const hiddenGroup=new T.Group(),hiddenLeaf=leaf()
  hiddenGroup.visible=false;hiddenGroup.add(hiddenLeaf)
  const noSSRGroup=new T.Group(),noSSRLeaf=leaf()
  noSSRGroup.userData.noSSR=true;noSSRGroup.add(noSSRLeaf)
  station.add(paving);car.add(glass)
  scene.add(station,car,decoy,hiddenGroup,noSSRGroup)
  scene.updateMatrixWorld()

  // Only receivers in the list (and visible without noSSR ancestors) are collected; decoy in scene is untouched.
  const hit=screen.render(r,scene,camera,frame,[station,car,hiddenGroup,noSSRGroup,hiddenLeaf,noSSRLeaf])
  assert.ok(hit)
  assert.deepEqual(r.draws.at(-1).parts.map(p=>p.geometry),[paving.geometry,glass.geometry])

  // Empty receivers skips tracing cleanly.
  assert.equal(screen.render(r,scene,camera,frame,[]),null)
  screen.dispose();frame.dispose()

  // Film.render forwards receivers to ScreenReflections.
  const film=new Film(r)
  film.screenReflections=true
  film.resize(640,360,false,4)
  r.draws.length=0
  film.render(scene,camera,[car])
  assert.deepEqual(r.draws[2].parts.map(p=>p.geometry),[glass.geometry])
  assert.equal(r.draws.findLast(d=>d.uniforms?.useReflections).uniforms.useReflections.value,true)

  r.draws.length=0
  film.render(scene,camera,[])
  assert.equal(r.draws.findLast(d=>d.uniforms?.useReflections).uniforms.useReflections.value,false)
  film.dispose()
})
