import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {photoDimensions,photoScene} from '../src/scene/photo-scene.ts'
import {PhotoRender} from '../src/scene/photo-render.ts'
import {CommuterModels,readCommuters,snapshotPose} from '../src/scene/commuter-models.ts'

test('photo framing preserves landscape, portrait and square cameras',()=>{
  assert.deepEqual(photoDimensions(16/9,1920),[1920,1080])
  assert.deepEqual(photoDimensions(9/16,1280),[720,1280])
  assert.deepEqual(photoDimensions(1,1600),[1600,1600])
})

test('the frozen BVH includes reflected subjects behind the camera and respects instance transforms',async()=>{
  const camera=new T.PerspectiveCamera(60,1,.1,1000),scene=new T.Scene()
  camera.position.set(14872,10,-15211)
  camera.rotation.y=Math.PI/2
  camera.updateMatrixWorld()
  const material=new T.MeshStandardMaterial({metalness:.85,roughness:.28})
  const source=new T.BoxGeometry()
  const mesh=new T.InstancedMesh(source,material,3)
  mesh.position.copy(camera.position)
  for(const [i,x] of [-4,3,-80].entries()){
    mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,0))
    mesh.setColorAt(i,new T.Color(i===0?0xff0000:0x0000ff))
  }
  scene.add(mesh)
  const hidden=new T.Mesh(source,material)
  hidden.position.copy(camera.position);hidden.visible=false;scene.add(hidden)
  scene.updateMatrixWorld()
  const snapshot=await photoScene(scene,camera,new AbortController().signal,100)
  assert.equal(snapshot.geometry.attributes.position.count,72)
  const tree=new MeshBVH(snapshot.geometry)
  mesh.position.addScalar(10);mesh.updateMatrixWorld()
  for(const [dir,distance,tint] of [[-1,3.5,[1,0,0]],[1,2.5,[0,0,1]]]){
    const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,dir))
    const hit=tree.raycastFirst(ray,T.DoubleSide)
    assert.ok(Math.abs(hit.distance-distance)<1e-5)
    const start=4*Math.floor(hit.face.a/3)
    assert.deepEqual(Array.from(snapshot.surfaces.image.data.slice(start,start+3)),tint)
    assert.ok(Math.abs(snapshot.surfaces.image.data[start+3]-1.28)<1e-5)
  }
  let disposed=0
  snapshot.geometry.addEventListener('dispose',()=>disposed++)
  snapshot.surfaces.addEventListener('dispose',()=>disposed++)
  snapshot.dispose()
  assert.equal(disposed,2)
  mesh.dispose();source.dispose();material.dispose()
})

test('an aborted photo exits before touching the scene or allocating the geometry budget',async()=>{
  const controller=new AbortController()
  controller.abort()
  await assert.rejects(photoScene(undefined,undefined,controller.signal),{name:'AbortError'})
})

test('a failed capture restores the game renderer and releases the photo resources once',async()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const game={target:{},face:3,level:4},sky=new T.Color(0x445677)
  let bound=game,color=sky.clone(),alpha=.5,disposals=0
  const renderer={
    autoClear:false,capabilities:{maxSamples:4},shadowMap:{autoUpdate:true,needsUpdate:true},
    getRenderTarget:()=>bound.target,getActiveCubeFace:()=>bound.face,getActiveMipmapLevel:()=>bound.level,
    setRenderTarget(target,face,level){bound={target,face,level}},
    getClearColor:to=>to.copy(color),getClearAlpha:()=>alpha,setClearColor(c,a){color.set(c);alpha=a},
    render(){
      assert.notEqual(bound.target,game.target)
      bound.target.addEventListener('dispose',()=>disposals++)
      assert.equal(this.shadowMap.autoUpdate,false)
      throw Error('failed snapshot')
    }
  }
  const photo=new PhotoRender(renderer,scene,camera,1,64)
  await assert.rejects(photo.prepare(scene,camera,new AbortController().signal),/failed snapshot/)
  assert.deepEqual(bound,game)
  assert.deepEqual(renderer.shadowMap,{autoUpdate:true,needsUpdate:true})
  assert.equal(renderer.autoClear,false)
  assert.equal(alpha,.5);assert.ok(color.equals(sky))
  photo.dispose();photo.dispose()
  assert.equal(disposals,1)
})

test('a posed passenger is frozen without modifying the live animation texture',async()=>{
  const bytes=gunzipSync(readFileSync('public/models/commuters.bin'))
  const bodies=readCommuters(Uint8Array.from(bytes).buffer)
  const people=new CommuterModels({bodies,sheet:new T.Texture()},1)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const motion={seed:.41,seat:.46,stride:.17,pace:0,phone:false,bag:false,gaze:.09}
  scene.add(people.group)
  people.begin()
  people.draw({model:0,hair:0,coat:1,pants:0},motion,1,new T.Matrix4().makeTranslation(0,0,-3),2)
  people.end()
  scene.updateMatrixWorld()
  const mesh=people.group.children.find(o=>o.geometry?.hasAttribute('joints'))
  const row=snapshotPose(mesh.material,0)
  const first=row[0];row[0]=Number.NaN
  assert.equal(snapshotPose(mesh.material,0)[0],first)
  const shot=await photoScene(scene,camera,new AbortController().signal,12000)
  const p=shot.geometry.attributes.position
  assert.ok(p.count>600)
  assert.ok(p.array.every(Number.isFinite))
  assert.ok(p.getZ(50)<-1.5)
  shot.dispose()
  people.dispose()
})
