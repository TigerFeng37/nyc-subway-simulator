import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {prefs} from '../src/preferences.ts'
import {Batch,HALF} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {glazing,metricFaces,weathering} from '../src/scene/surface-finish.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const straight={frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0})}
function compile(m,instancing=false){
  const result={...T.ShaderLib.standard,uniforms:{},instancing}
  m.onBeforeCompile(result,{})
  return result
}

test('closed instanced primitives receive FrontSide while planes, custom shapes and sweeps stay DoubleSide',t=>{
  const kit=mockKit(t),b=new Batch(straight,kit)
  const custom=new T.BufferGeometry()
  t.after(()=>{b.dispose();custom.dispose()})
  b.box('base',0,0,0,1,1,1)
  b.block('steel',1,2,3,1,1,1)
  b.pole('paint',2,0,0,.1,2)
  b.pole('column',3,0,0,.25,3)
  b.rod('chrome',new T.Vector3(0,0,0),new T.Vector3(0,2,0),.05)
  b.rod('rubber',new T.Vector3(1,0,0),new T.Vector3(1,2,0),.05,.12)
  b.rivet(4,0,1,0xffffff,HALF)
  b.face('ad0',5,0,1,2,1,0)
  b.place(custom,'granite',6,0,0,1,1,1)
  b.sweep('cement',0,4,[[0,0],[1,0]])
  b.ribbon('liner',0xffffff,2,(u,k)=>[new T.Vector3(k,0,-u),u,k])
  b.finish()

  const byKey=new Map(b.group.children.map(m=>[m.material.name,m]))
  for(const key of ['base','steel','paint','column','chrome','rubber']){
    assert.equal(byKey.get(key).material.side,T.FrontSide,key)
    assert.equal(kit.material(key).side,T.DoubleSide,key)
  }
  for(const key of ['ad0','granite','cement','liner']){
    assert.equal(byKey.get(key).material.side,T.DoubleSide,key)
  }
  assert.equal(byKey.get('cement').material,kit.material('cement',true))
  assert.equal(byKey.get('liner').material,kit.material('liner',true))
  assert.equal(kit.material('base',true).side,T.DoubleSide)
})

test('explicit FrontSide materials are reused directly for solids while vertex copies stay DoubleSide',t=>{
  const kit=mockKit(t)
  const direct=new T.MeshStandardMaterial({roughness:.5})
  kit.set('custom-front',direct)
  assert.equal(direct.side,T.DoubleSide)
  direct.side=T.FrontSide
  assert.equal(kit.material('custom-front',false,true),direct)
  assert.equal(kit.material('custom-front',true).side,T.DoubleSide)
})

test('negative-scale closed solids fall back to DoubleSide without affecting positive instances',t=>{
  const kit=mockKit(t),b=new Batch(straight,kit),custom=new T.BoxGeometry()
  t.after(()=>{b.dispose();custom.dispose()})
  b.box('base',0,0,0,1,1,1)
  b.box('base',1,0,0,-1,1,1)
  b.block('steel',2,0,0,1,-2,1)
  b.block('paint',3,0,0,-1,-1,1)
  b.pole('column',4,0,0,.1,-2)
  b.place(custom,'rubber',5,0,0,1,1,1)
  b.rod('chrome',new T.Vector3(0,0,0),new T.Vector3(0,1,0),.05,0xffffff,-.1)
  b.add(custom,'stone',new T.Matrix4().makeScale(-1,-1,-1),0xffffff)
  b.finish()

  const baseMeshes=b.group.children.filter(m=>m.material.name==='base')
  assert.equal(baseMeshes.length,2)
  assert.deepEqual(baseMeshes.map(m=>m.material.side).sort(),[T.FrontSide,T.DoubleSide])
  const byKey=name=>b.group.children.find(m=>m.material.name===name)
  assert.equal(byKey('steel').material.side,T.DoubleSide)
  assert.equal(byKey('paint').material.side,T.FrontSide)
  assert.equal(byKey('column').material.side,T.DoubleSide)
  assert.equal(byKey('chrome').material.side,T.DoubleSide)
  assert.equal(byKey('rubber').material.side,T.DoubleSide)
  assert.equal(byKey('stone').material.side,T.DoubleSide)
})

test('pre-finish material edits and live light/opacity animations propagate to FrontSide solids',t=>{
  const kit=mockKit(t),b=new Batch(straight,kit)
  t.after(()=>b.dispose())
  kit.set('curtain-glass',new T.MeshStandardMaterial({emissive:0xffffff,emissiveIntensity:0,transparent:true,opacity:.2}))
  b.box('curtain-glass',0,0,0,2,2,.1)
  kit.material('curtain-glass').fog=false
  b.finish()

  const solid=b.group.children[0].material
  assert.equal(solid.side,T.FrontSide)
  assert.equal(solid.fog,false)
  kit.material('curtain-glass').emissiveIntensity=.75
  kit.material('curtain-glass').opacity=.9
  kit.material('curtain-glass').visible=false
  kit.material('curtain-glass').color.setRGB(.2,.4,.6)
  assert.equal(solid.emissiveIntensity,.75)
  assert.equal(solid.opacity,.9)
  assert.equal(solid.visible,false)
  assert.deepEqual(solid.color.toArray(),[.2,.4,.6])
})

test('Surfaces.fixtures, remove, and dispose update and release FrontSide solid clones',t=>{
  const kit=mockKit(t)
  const lampBase=kit.material('lamp')
  const lampVertex=kit.material('lamp',true)
  const lampSolid=kit.material('lamp',false,true)
  const stripSolid=kit.material('strip',false,true)
  assert.equal(lampSolid.side,T.FrontSide)
  assert.equal(stripSolid.side,T.FrontSide)
  assert.notEqual(lampSolid,lampBase)

  kit.fixtures(.25)
  for(const m of [lampBase,lampVertex,lampSolid]){
    assert.ok(Math.abs(m.color.r-.9)<1e-6)
  }
  assert.ok(Math.abs(stripSolid.color.r-.36)<1e-6)

  kit.set('temp-sign',new T.MeshBasicMaterial({map:kit.keep(new T.Texture())}))
  const tempBase=kit.material('temp-sign')
  const tempVertex=kit.material('temp-sign',true)
  const tempSolid=kit.material('temp-sign',false,true)
  let disposed=0
  for(const m of [tempBase,tempVertex,tempSolid])m.addEventListener('dispose',()=>disposed++)
  kit.remove(['temp-sign'])
  assert.equal(disposed,3)
  assert.equal(kit.has('temp-sign'),false)

  let kitDisposed=0
  for(const m of [lampBase,lampVertex,lampSolid,stripSolid])m.addEventListener('dispose',()=>kitDisposed++)
  kit.dispose()
  assert.equal(kitDisposed,4)
})

test('surface-finish and sun-shadow shaders compile cleanly on FrontSide solids and DoubleSide sweeps',async t=>{
  const kit=mockKit(t),previous=prefs.quality
  t.after(()=>{prefs.quality=previous})
  prefs.quality='high'
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture())
  t.mock.method(HDRLoader.prototype,'loadAsync',async()=>new T.DataTexture())
  const full=new Surfaces()
  t.after(()=>full.dispose())
  await full.load(()=>{})

  const light=new StructureLight()
  full.structureLight=light
  t.after(()=>light.dispose())

  const b=new Batch(straight,full)
  t.after(()=>b.dispose())
  b.box('cement',0,0,0,1,1,1)
  b.sweep('cement',0,2,[[0,0],[1,0]])
  b.box('paint',1,0,0,.5,.5,.5)
  b.box('base',2,0,0,.5,.5,.5)
  b.box('glass',3,0,0,1,1,.1)
  b.face('paint',4,0,0,1,1,0)
  b.finish(true)

  const cementSolid=b.group.children.find(m=>m.material.name==='cement'&&m.isInstancedMesh).material
  const cementSweep=b.group.children.find(m=>m.material.name==='cement'&&!m.isInstancedMesh).material
  const paintSolid=b.group.children.find(m=>m.material.name==='paint'&&m.material.side===T.FrontSide).material
  const paintFace=b.group.children.find(m=>m.material.name==='paint'&&m.material.side===T.DoubleSide).material
  const baseSolid=b.group.children.find(m=>m.material.name==='base').material
  const glassSolid=b.group.children.find(m=>m.material.name==='glass').material

  assert.equal(cementSolid.side,T.FrontSide)
  assert.equal(cementSweep.side,T.DoubleSide)
  assert.equal(paintSolid.side,T.FrontSide)
  assert.equal(paintFace.side,T.DoubleSide)
  assert.equal(baseSolid.side,T.FrontSide)
  assert.equal(glassSolid.side,T.FrontSide)

  // metricFaces on instanced FrontSide solid vs DoubleSide sweep
  const cmSolid=compile(cementSolid,true)
  const cmSweep=compile(cementSweep,false)
  assert.equal(cmSolid.uniforms.tileSize.value,full.tile.cement)
  assert.equal(cmSweep.uniforms.tileSize.value,full.tile.cement)
  assert.match(cmSolid.fragmentShader,/faceDirection\*tilt\.x/)
  assert.doesNotMatch(cmSweep.fragmentShader,/faceDirection\*tilt\.x/)
  assert.equal(cmSolid.uniforms.structureDepth,light.uniforms.structureDepth)
  assert.equal(cmSweep.uniforms.structureDepth,light.uniforms.structureDepth)

  // weathering (enamel & infrastructure) on FrontSide solid and DoubleSide face
  const pSolid=compile(paintSolid,true)
  const pFace=compile(paintFace,true)
  const bSolid=compile(baseSolid,true)
  for(const s of [pSolid,pFace,bSolid]){
    assert.ok(s.uniforms.sheet.value)
    assert.ok(s.uniforms.grainMap.value)
    assert.ok(s.uniforms.wear.value>0)
    assert.match(s.fragmentShader,/faceDirection\*tilt\.x/)
    assert.equal(s.uniforms.structureDepth,light.uniforms.structureDepth)
  }
  assert.ok(pSolid.uniforms.wearField.value)
  assert.ok(pFace.uniforms.wearField.value)
  assert.equal(bSolid.uniforms.wearField,undefined)
  assert.equal(paintSolid.customProgramCacheKey(),paintFace.customProgramCacheKey())

  // glazing on FrontSide glass box
  const gSolid=compile(glassSolid,true)
  assert.match(glassSolid.customProgramCacheKey(),/^station-glazing/)
  assert.match(gSolid.fragmentShader,/geometryViewDir/)
  assert.equal(gSolid.uniforms.structureDepth,light.uniforms.structureDepth)

  // Direct metricFaces / weathering / glazing compile checks on standalone FrontSide materials
  const standaloneMetric=new T.MeshStandardMaterial()
  metricFaces(standaloneMetric,2)
  standaloneMetric.side=T.FrontSide
  assert.match(compile(standaloneMetric,true).fragmentShader,/faceDirection\*tilt\.x/)

  const standaloneWear=new T.MeshStandardMaterial({name:'base'})
  weathering(standaloneWear,new T.Texture(),new T.Texture(),.2)
  standaloneWear.side=T.FrontSide
  assert.match(compile(standaloneWear,true).fragmentShader,/faceDirection\*tilt\.x/)

  const standaloneGlass=new T.MeshStandardMaterial({transparent:true,opacity:.2})
  glazing(standaloneGlass)
  standaloneGlass.side=T.FrontSide
  assert.match(compile(standaloneGlass,true).fragmentShader,/geometryViewDir/)

  standaloneMetric.dispose();standaloneWear.dispose();standaloneGlass.dispose()

  // Reverse batch order (face DoubleSide wrapped before box FrontSide) avoids double-wrapping
  const b2=new Batch(straight,full)
  t.after(()=>b2.dispose())
  b2.face('stone',0,0,0,1,1,0)
  b2.box('stone',1,0,0,1,1,1)
  b2.finish(true)
  const [stoneFace,stoneSolid]=b2.group.children
  assert.equal(stoneFace.material.side,T.DoubleSide)
  assert.equal(stoneSolid.material.side,T.FrontSide)
  assert.equal(stoneFace.material.customProgramCacheKey(),stoneSolid.material.customProgramCacheKey())
  assert.equal(compile(stoneSolid.material,true).uniforms.structureDepth,light.uniforms.structureDepth)
})
