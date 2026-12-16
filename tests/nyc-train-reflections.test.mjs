import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {getTrainSpec} from '../src/train/fleet.ts'
import {RollingStock} from '../src/train/stock.ts'
import {decodeIrradiance} from '../src/train/saloon-irradiance.ts'
import {clipMirror,RailReflection} from '../src/scene/rail-reflection.ts'
import {reflectedCamera} from '../src/scene/reflections.ts'
import {groundFinish,polishedFloor} from '../src/scene/ground-reflection.ts'
import {coatTrain,reflectTrain,viewedTrain} from '../src/scene/train-finish.ts'
import {SaloonProbe} from '../src/scene/saloon-probe.ts'

function renderer(draw,hdr=true){
  const base={target:'main',face:4,mip:3}
  let current=base
  return {
    extensions:{has:()=>hdr},shadowMap:{autoUpdate:true,needsUpdate:true},
    getRenderTarget:()=>current.target,getActiveCubeFace:()=>current.face,getActiveMipmapLevel:()=>current.mip,
    setRenderTarget:(target,face,mip)=>{current={target,face,mip}},
    render:(scene,camera)=>draw(scene,camera,current.target),
    restored(){
      assert.deepEqual(current,base)
      assert.deepEqual(this.shadowMap,{autoUpdate:true,needsUpdate:true})
    }
  }
}

test('the oblique near plane clips objects in front of the virtual eye without moving the reflected image',()=>{
  const eye=new T.PerspectiveCamera(55,1.75,.035,200)
  const mirror=new T.PerspectiveCamera(60,1,.08,200)
  for(const n of [new T.Vector3(0,1,0),new T.Vector3(.8,0,.6)]){
    const hit=n.clone().multiplyScalar(2)
    eye.position.copy(hit).addScaledVector(n,4).add(new T.Vector3(3,0,-4))
    eye.lookAt(hit)
    reflectedCamera(mirror,eye,n,2)
    const sample=d=>hit.clone().addScaledVector(n,d).project(mirror)
    const before=sample(.6)
    assert.ok(clipMirror(mirror,n,2))
    assert.ok(sample(-.1).z < -1)
    assert.ok(Math.abs(sample(0).z+1)<1e-6)
    const after=sample(.6)
    assert.ok(after.z > -1&&after.z < 1)
    assert.equal(after.x,before.x)
    assert.equal(after.y,before.y)
    assert.ok(after.unproject(mirror).distanceTo(hit.clone().addScaledVector(n,.6))<1e-6)
  }
})

test('a train mirror isolates visible scenery and restores layers, horizon, shadows and target even if interrupted',()=>{
  const eye=new T.PerspectiveCamera(60,1.8,.035,200),scene=new T.Scene(),view=new RailReflection()
  eye.position.set(0,5,6)
  eye.lookAt(0,0,0)
  const normal=new T.Vector3(0,1,0),piece=new T.Group(),wall=new T.Mesh(),bolt=new T.Mesh(),train=new T.Mesh()
  bolt.material.name='nyc-fastener'
  const sun=new T.DirectionalLight(),clip=new T.Vector4(1,0,0,2)
  const city=new T.Mesh(new T.InstancedBufferGeometry(),new T.ShaderMaterial({
    uniforms:{reflectingPlane:new T.Uniform(clip)}
  }))
  piece.add(wall,bolt)
  wall.layers.enable(3)
  scene.add(piece,train,sun)
  let renders=0,disposed=0
  const r=renderer((subject,camera,target)=>{
    renders++
    assert.equal(subject,scene)
    assert.equal(city.parent,scene)
    assert.deepEqual(clip.toArray(),[0,1,0,-.4])
    for(const o of [wall,city,sun])assert.ok(camera.layers.test(o.layers))
    for(const o of [train,bolt])assert.ok(!camera.layers.test(o.layers))
    assert.equal(view.texture.value,null)
    assert.equal(view.enabled.value,false)
    assert.equal(r.shadowMap.autoUpdate||r.shadowMap.needsUpdate,false)
    assert.equal(target.texture.type,T.HalfFloatType)
    assert.ok(target.texture.generateMipmaps)
    if(renders===1)target.addEventListener('dispose',()=>disposed++)
    if(renders===2)throw Error('interrupted')
  })
  function capture(now){
    try{view.capture(r,eye,scene,[piece],normal,.4,512,city,now)}
    finally{
      r.restored()
      assert.equal(city.parent,null)
      assert.deepEqual(clip.toArray(),[1,0,0,2])
      assert.deepEqual([sun,wall,bolt,train,city].map(o=>o.layers.mask),[1,9,1,1,1])
    }
  }
  capture(0)
  const image=view.texture.value
  view.reset()
  capture(5)
  assert.equal(renders,1)
  assert.equal(view.texture.value,image)
  assert.throws(()=>capture(85),/interrupted/)
  assert.equal(view.enabled.value,false)
  capture(86)
  eye.position.z+=.5
  capture(87)
  assert.equal(renders,4)
  eye.aspect=.5
  capture(88)
  assert.deepEqual([image.image.width,image.image.height],[256,512])
  view.dispose()
  assert.equal(view.texture.value,null)
  assert.equal(disposed,2) // portrait resize and final teardown
})

test('the camera selects the train in view and finished paving on the current level',()=>{
  const eye=new T.PerspectiveCamera(),trains=[-4,4].map(x=>{
    const car=new T.Group()
    car.position.set(x,0,-1)
    return {cars:[car],floor:1}
  })
  eye.position.y=2
  for(const train of trains){
    eye.lookAt(train.cars[0].position)
    assert.equal(viewedTrain(eye,trains),train)
  }
  const room=new T.Group(),tile=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({name:'nyct-paver'}))
  room.add(tile)
  assert.equal(polishedFloor(room,0),false)
  tile.geometry.rotateX(-Math.PI/2)
  assert.equal(polishedFloor(room,3),false)
  assert.equal(polishedFloor(room,0),true)
  const mirror=new RailReflection()
  const brick=new T.MeshStandardMaterial({name:'brick'})
  const original=brick.onBeforeCompile
  groundFinish(brick,mirror)
  assert.equal(brick.onBeforeCompile,original)
  for(const material of [tile.material,new T.MeshStandardMaterial({name:'rail-crown'})]){
    groundFinish(material,mirror)
    const shader={...T.ShaderLib.standard,uniforms:{}}
    let width=1440
    material.onBeforeCompile(shader,{getCurrentViewport:v=>v.set(0,0,width,810)})
    assert.equal(shader.uniforms.groundMap,mirror.texture)
    const crown=material.name==='rail-crown'
    assert.equal(!!shader.uniforms.anisotropyVector,crown)
    assert.equal(!!shader.uniforms.railPixel,crown)
    if(crown){
      // One program can draw into the main frame, a smaller mirror
      // and a full resolution photo. The highlight tracks each viewport.
      for(width of [1440,320,1920])assert.equal(shader.uniforms.railPixel.value,1/width)
      assert.ok(shader.uniforms.anisotropyVector.value.x>0)
    }
  }
})

test('R211 steel, moving panes and lacquer share the right car frame and baked interior atlas',async t=>{
  const spec=getTrainSpec('A'),loader=new GLTFLoader()
  const read=file=>readFileSync(new URL('../public/models/trains/'+file,import.meta.url))
  async function car(kind){
    const bytes=read(spec.series+'-'+kind+'.glb')
    return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
  }
  const grid=decodeIrradiance(read('lighting/'+spec.series+'.bin'))
  const stock=new RollingStock(spec,await car('cab'),await car('coach'),new T.Texture(),new T.Texture(),grid)
  t.after(()=>stock.dispose())
  const rects=new Set()
  const r=renderer((_,camera,target)=>{
    assert.ok(camera.isOrthographicCamera)
    assert.ok(target.scissorTest&&target.scissor.equals(target.viewport))
    rects.add(target.viewport.toArray().join())
  })
  const probe=new SaloonProbe(r,stock,true,true,stock.cab)
  t.after(()=>probe.dispose())
  r.restored()
  assert.equal(rects.size,6)
  assert.deepEqual([probe.map.image.width,probe.map.image.height],[1024,512])
  const side=new RailReflection(),end=new RailReflection(),kit={material:()=>({map:new T.Texture()})}
  const found=new Set()
  stock.cab.traverse(m=>{
    if(!(m instanceof T.Mesh))return
    const door=m.parent.name.startsWith('door_')
    if(!door&&m.parent.name!=='body')return
    const name=m.material.name
    if(!['steel','glass','paint','chrome','door_trim'].includes(name))return
    coatTrain(m,spec,kit,side,end,probe)
    coatTrain(m,spec,kit,side,end,probe)
    const shader={...T.ShaderLib.standard,uniforms:{}}
    m.material.onBeforeCompile(shader)
    if(door&&name==='paint'){
      assert.equal(shader.uniforms.saloonMap,undefined)
      return
    }
    found.add((door?'leaf-':'body-')+name)
    assert.equal(shader.uniforms.saloonMap.value,probe.map)
    assert.equal(shader.uniforms.carSide,side.texture)
    assert.equal(shader.uniforms.carEnd,end.texture)
    assert.equal(shader.vertexShader.match(/varying vec4 vCoach;/g)?.length,1)
    assert.equal(shader.fragmentShader.match(/uniform mat4 modelMatrix;/g)?.length,1)
    if(name==='steel')assert.ok(shader.uniforms.anisotropyVector.value.y>0)
    if(name==='paint')assert.equal(shader.uniforms.isR211.value,true)
    if(name!=='glass')assert.equal(shader.uniforms.saloonIrradiance.value,grid.cab)
    if(door){
      const {panelPosition,position}=m.geometry.attributes
      assert.equal(panelPosition.count,position.count)
      const sample=i=>new T.Vector3().fromBufferAttribute(position,i).add(m.parent.position)
      for(const i of [0,position.count-1]){
        assert.ok(sample(i).distanceTo(new T.Vector3().fromBufferAttribute(panelPosition,i))<1e-5)
      }
    }
  })
  for(const part of ['body-steel','body-glass','body-paint','leaf-steel','leaf-glass'])assert.ok(found.has(part),part)
  const fail=renderer(()=>{throw new Error('atlas failure')})
  assert.throws(()=>new SaloonProbe(fail,stock,false,false),/atlas failure/)
  fail.restored()
})

test('short movements reproject a ground reflection with the oblique depth and longer moves refresh it',()=>{
  const eye=new T.PerspectiveCamera(65,16/9,.035,254),view=new RailReflection('ground')
  eye.position.set(4,5,7)
  eye.rotation.x=-.13
  const n=new T.Vector3(0,1,0),scene=new T.Scene()
  let frames=0,origin
  const r=renderer((_,camera,target)=>{
    origin=camera.position.clone()
    assert.ok(target.depthTexture.isDepthTexture)
    assert.equal(view.depth.value,null)
    frames++
  })
  const capture=t=>view.capture(r,eye,scene,[],n,2,512,undefined,t)
  capture(0)
  const previous=origin.clone()
  eye.position.z-=.52
  capture(20)
  assert.equal(frames,1)
  assert.ok(view.depth.value.isDepthTexture)
  // Project a light in front of the old mirror. Recover its inverse
  // distance from the stored NDC depth, then displace the ray origin.
  const ray=new T.Vector3(.22,.29,-1).normalize()
  for(const t of [14,36,78]){
    const lamp=previous.clone().addScaledVector(ray,t)
    const z=lamp.clone().applyMatrix4(view.projection.value).z
    const q=new T.Vector4(...ray.toArray(),0).applyMatrix4(view.projection.value)
    const corrected=ray.clone().addScaledVector(view.shift.value,z*q.w-q.z).normalize()
    const fromPrevious=lamp.add(new T.Vector3(0,0,-.52)).sub(previous).normalize()
    assert.ok(corrected.distanceTo(fromPrevious)<1e-6)
  }
  eye.position.z-=.6
  capture(40)
  assert.equal(frames,2)
  assert.equal(view.shift.value.length(),0)
  view.dispose()
  assert.equal(view.depth.value,null)
})

test('polishedFloor caches horizontal height spans and invalidates on geometry mutations',t=>{
  const room=new T.Group()
  const tile=new T.Mesh(new T.PlaneGeometry(2,2,4,4).rotateX(-Math.PI/2),new T.MeshStandardMaterial({name:'nyct-paver'}))
  room.add(tile)
  assert.equal(polishedFloor(room,0),true)
  assert.equal(polishedFloor(room,.2),false)

  const getY=t.mock.method(tile.geometry.attributes.position,'getY')
  assert.equal(polishedFloor(room,0),true)
  assert.equal(polishedFloor(room,.089),true)
  assert.equal(polishedFloor(room,.091),false)
  assert.equal(getY.mock.callCount(),0,'subsequent calls reuse cached floor spans')

  // In-place array write without needsUpdate stays cached; bumping version invalidates.
  const pos=tile.geometry.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,4)
  assert.equal(polishedFloor(room,0),true)
  assert.equal(polishedFloor(room,4),false)
  pos.needsUpdate=true
  assert.equal(polishedFloor(room,0),false)
  assert.equal(polishedFloor(room,4),true)
  assert.ok(getY.mock.callCount()>0)

  // Normal mutation alone invalidates even when position.version is unchanged.
  const norm=tile.geometry.attributes.normal
  for(let i=0;i<norm.count;i++)norm.setXYZ(i,0,0,1)
  norm.needsUpdate=true
  assert.equal(polishedFloor(room,4),false)

  // Replacing the position attribute invalidates even at version 0.
  for(let i=0;i<norm.count;i++)norm.setXYZ(i,0,1,0)
  norm.needsUpdate=true
  const nextPos=new T.BufferAttribute(new Float32Array(pos.array.length),3)
  for(let i=0;i<nextPos.count;i++)nextPos.setY(i,7.5)
  tile.geometry.setAttribute('position',nextPos)
  assert.equal(polishedFloor(room,4),false)
  assert.equal(polishedFloor(room,7.5),true)

  // Interleaved attributes track data.version across cache hits and mutations.
  const interleaved=new T.InterleavedBuffer(new Float32Array([0,1.5,0,0,1,0, 1,1.5,0,0,1,0]),6)
  const slab=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({name:'nyct-granite'}))
  slab.geometry.setAttribute('position',new T.InterleavedBufferAttribute(interleaved,3,0))
  slab.geometry.setAttribute('normal',new T.InterleavedBufferAttribute(interleaved,3,3))
  const group=new T.Group().add(slab)
  assert.equal(polishedFloor(group,1.5),true)
  const igy=t.mock.method(slab.geometry.attributes.position,'getY')
  assert.equal(polishedFloor(group,1.5),true)
  assert.equal(igy.mock.callCount(),0)
  interleaved.array[1]=interleaved.array[7]=6.2
  interleaved.needsUpdate=true
  assert.equal(polishedFloor(group,1.5),false)
  assert.equal(polishedFloor(group,6.2),true)

  // Merged ramp spans and disjoint gap-separated levels match vertex-by-vertex check.
  const ys=[0,.1,.2,.38,2,2.18,5,5,5]
  const pts=new Float32Array(ys.length*3),nrms=new Float32Array(ys.length*3)
  for(let i=0;i<ys.length;i++){pts[i*3+1]=ys[i];nrms[i*3+1]=1}
  const mixed=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({name:'tile'}))
  mixed.geometry.setAttribute('position',new T.BufferAttribute(pts,3))
  mixed.geometry.setAttribute('normal',new T.BufferAttribute(nrms,3))
  const mixedPos=mixed.geometry.attributes.position,mixedNorm=mixed.geometry.attributes.normal
  const mixedGroup=new T.Group().add(mixed)
  for(const h of [-.095,-.09,-.089,0,.089,.09,.095,.15,.289,.29,.295,.38,.47,1.91,2.09,2.18,2.27,4.91,5,5.09]){
    let expected=false
    for(let i=0;i<mixedPos.count;i++)
      if(Math.abs(mixedPos.getY(i)-h)<.09&&Math.abs(mixedNorm.getY(i))>.9){expected=true;break}
    assert.equal(polishedFloor(mixedGroup,h),expected,'equivalence at height '+h)
  }
})

test('train mirror reuses tiny camera sway and plane vibration while refreshing on larger moves, turns, zoom or window expiry',()=>{
  const eye=new T.PerspectiveCamera(60,1.5,.035,200),scene=new T.Scene(),view=new RailReflection()
  eye.position.set(0,3,5)
  eye.lookAt(0,0,0)
  let renders=0
  const r=renderer(()=>{renders++})
  const n=new T.Vector3(0,1,0)
  const capture=(t,height=.4,normal=n)=>{view.reset();view.capture(r,eye,scene,[],normal,height,512,undefined,t)}
  capture(0)
  assert.equal(renders,1)
  assert.equal(view.hasTarget,true)
  const image=view.texture.value

  // Tiny car sway / camera vibration within 8cm, 2cm plane height, and 0.9998 normal dot reuses target.
  eye.position.x+=.015
  eye.position.y-=.01
  eye.position.z+=.01
  eye.rotateY(.004)
  capture(16,.415,new T.Vector3(.004,1,0).normalize())
  assert.equal(renders,1)
  assert.equal(view.enabled.value,true)
  assert.equal(view.texture.value,image)

  // Mirror height shift > 2cm refreshes immediately.
  capture(32,.435)
  assert.equal(renders,2)

  // Larger position move (0.5m) refreshes immediately.
  eye.position.z+=.5
  capture(48,.435)
  assert.equal(renders,3)

  // Camera turn beyond tight aim tolerance refreshes immediately.
  eye.rotateY(.08)
  capture(64,.435)
  assert.equal(renders,4)

  // Lens / zoom change refreshes immediately.
  eye.fov=50
  eye.updateProjectionMatrix()
  capture(70,.435)
  assert.equal(renders,5)

  // Stale window expiry (>= 80ms) refreshes immediately even when stationary.
  capture(150,.435)
  assert.equal(renders,6)
  view.dispose()
})

test('reflectTrain alternates end and side updates across smooth motion at corner view and refreshes both on large turn or zoom/resize',()=>{
  const eye=new T.PerspectiveCamera(60,1.6,.035,200),scene=new T.Scene()
  const side=new RailReflection(),end=new RailReflection()
  const car=new T.Group()
  const train={cars:[car],length:18,width:3,stock:{spec:{endSetback:.2}}}
  eye.position.set(4,2,-12)
  eye.lookAt(0,1.5,-6)
  const rendered=[]
  const r=renderer((_,camera)=>{
    rendered.push(Math.abs(camera.position.z-eye.position.z)<1e-6?'side':'end')
  })
  const step=(now,size=768)=>{
    side.reset();end.reset()
    reflectTrain(side,end,r,eye,scene,[],train,size,undefined,now)
  }

  // Initial capture renders both uncached targets.
  step(0)
  assert.deepEqual(rendered,['end','side'])
  assert.equal(end.enabled.value,true)
  assert.equal(side.enabled.value,true)
  const endTex=end.texture.value,sideTex=side.texture.value
  assert.ok(endTex&&sideTex)

  // Consecutive smooth motion frames alternate refreshing end and side (1 render per frame).
  for(const [t,expected] of [[16,'end'],[32,'side'],[48,'end'],[64,'side']]){
    eye.position.x+=.18
    eye.position.z-=.18
    eye.rotateY(.03)
    const before=rendered.length
    step(t)
    assert.deepEqual(rendered.slice(before),[expected])
    assert.equal(end.enabled.value,true)
    assert.equal(side.enabled.value,true)
    assert.ok(end.texture.value&&side.texture.value)
  }

  // Large camera turn refreshes both immediately.
  eye.rotateY(.45)
  let before=rendered.length
  step(80)
  assert.equal(rendered.length-before,2)

  // Zoom / fov change refreshes both immediately.
  eye.fov=45
  eye.updateProjectionMatrix()
  before=rendered.length
  step(96)
  assert.equal(rendered.length-before,2)

  // Output size change refreshes both immediately.
  before=rendered.length
  step(112,640)
  assert.equal(rendered.length-before,2)

  // Below 640px, active end suppresses side reflection.
  before=rendered.length
  step(200,512)
  assert.deepEqual(rendered.slice(before),['end'])
  assert.equal(end.enabled.value,true)
  assert.equal(side.enabled.value,false)

  side.dispose();end.dispose()
})
