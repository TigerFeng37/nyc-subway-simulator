import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {pointAt} from '../src/lines.ts'
import {Architecture} from '../src/scene/nyc-architecture.ts'
import {Canopy} from '../src/scene/nyc-canopy.ts'
import {districtSize} from '../src/scene/nyc-districts.ts'
import {NYCSkyline} from '../src/scene/nyc-skyline.ts'
import {loadTrees} from '../src/scene/streetscape.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'
import {course as makeCourse,mockKit} from './nyc-render-helpers.mjs'

const local=path=>readFileSync(new URL('../public'+path,import.meta.url))
const line=nycNetwork().NYCM

function setupSkylineEnv(t,withStructureLight=false){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=function(){return new Proxy({},{get:()=>()=>{}})}
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D})
  t.mock.method(globalThis,'fetch',async url=>new Response(local(url)))
  const tex=new T.Texture({width:1254,height:1254})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>tex)

  const kit=new Surfaces()
  if(withStructureLight)kit.structureLight=new StructureLight()
  kit.facades=kit.keep(new T.Texture())
  for(const name of ['bed','cement','column','sleeper','grime','stone','granite'])
    kit.set(name,new T.MeshStandardMaterial({map:kit.keep(new T.Texture())}))
  t.after(()=>kit.dispose())

  const course=new Course(line,1,unionTracks(line))
  const scene=new T.Scene()
  const city=new NYCSkyline(scene,kit,course)
  return {course,scene,kit,city}
}

function visiblePatchNames(scene){
  const names=[]
  for(const o of scene.children)if(o.visible&&o.name.startsWith('NYC buildings '))names.push(o.name)
  return names.sort()
}

function snapshotState(scene){
  const patches=[]
  for(const o of scene.children)if(o.visible&&o.name.startsWith('NYC buildings ')){
    let meshes=0,instances=0
    for(const c of o.children)if(c.isMesh){
      meshes++
      instances+=c.isInstancedMesh?c.count:1
    }
    patches.push({name:o.name,meshes,instances})
  }
  patches.sort((a,b)=>a.name.localeCompare(b.name))

  const grove=scene.getObjectByName('NYC street trees')
  const trees=[]
  if(grove)for(const m of grove.children)if(m.isInstancedMesh){
    trees.push({
      material:m.material.name,
      streetTree:!!m.geometry.userData.streetTree,
      castShadow:m.castShadow,
      count:m.count,
      matrices:Array.from(m.instanceMatrix.array.slice(0,m.count*16)),
      colors:m.instanceColor?Array.from(m.instanceColor.array.slice(0,m.count*3)):[]
    })
  }
  trees.sort((a,b)=>a.material.localeCompare(b.material)||Number(a.streetTree)-Number(b.streetTree)||a.count-b.count)

  const horizon=scene.getObjectByName('Distant NYC skyline')
  const horizonCount=horizon.geometry.instanceCount
  const horizonData=Array.from(horizon.geometry.getAttribute('site').data.array.slice(0,horizonCount*12))

  const arch=scene.getObjectByName('NYC surveyed rooflines')
  const roofline=arch.children.find(o=>o.name.startsWith('Rooflines '))
  const localCell=roofline.material.uniforms.localCell.value.toArray()
  const regions=arch.children
    .filter(o=>o.visible&&o.name.startsWith('Rooflines '))
    .map(o=>`${o.name}:${o.geometry.drawRange.count}`)
    .sort()

  return {patches,trees,horizonCount,horizonData,localCell,regions}
}

test('initial load builds synchronously with complete buildings, canopy and noSSR markers on frame 0',async t=>{
  const {scene,city}=setupSkylineEnv(t)
  await city.load()
  city.prepare('day').dispose()

  city.update(23000,'day')
  assert.equal(city.pending,false)

  const snap=snapshotState(scene)
  assert.ok(snap.patches.length>10)
  assert.ok(snap.trees.length>0&&snap.trees.some(m=>m.count>0))
  assert.ok(snap.horizonCount>0)
  assert.deepEqual(snap.localCell,[17,18])
  assert.ok(snap.regions.length>0)

  for(const name of ['NYC streets and parks','Distant NYC skyline','NYC surveyed rooflines','NYC street trees']){
    assert.equal(scene.getObjectByName(name)?.userData.noSSR,true,`${name} should carry noSSR`)
  }
  for(const o of scene.children)if(o.name.startsWith('NYC buildings '))
    assert.equal(o.userData.noSSR,true)

  city.dispose()
})

test('1-cell district crossing streams incrementally without popping and matches an immediate flush',async t=>{
  const {course,scene,city}=setupSkylineEnv(t)
  const ref=setupSkylineEnv(t)
  await Promise.all([city.load(),ref.city.load()])
  city.prepare('day').dispose()
  ref.city.prepare('day').dispose()

  const d0=23000 // cell [17, 18]
  const d1=23120 // cell [18, 18], 1-cell crossing
  const q0=pointAt(course.line.path,d0),q1=pointAt(course.line.path,d1)
  const cell0=[Math.floor(q0.x/districtSize),Math.floor(q0.y/districtSize)]
  const cell1=[Math.floor(q1.x/districtSize),Math.floor(q1.y/districtSize)]
  assert.equal(Math.max(Math.abs(cell1[0]-cell0[0]),Math.abs(cell1[1]-cell0[1])),1)

  city.update(d0,'day')
  ref.city.update(d0,'day')
  const startPatches=visiblePatchNames(scene)
  const startGrove=scene.getObjectByName('NYC street trees')
  assert.ok(startPatches.length>0&&startGrove)

  // Immediate flush reference for d0 -> d1.
  ref.city.update(d1,'day',0,false,false,true)
  assert.equal(ref.city.pending,false)
  const expected=snapshotState(ref.scene)

  // Force at most 1 job per update() frame to observe every transition stage.
  let clock=0
  t.mock.method(performance,'now',()=>(clock+=5))

  city.update(d1,'day')
  assert.equal(city.pending,true)

  let frames=1,committedPatchesAt=-1,committedTreesAt=-1,sawHiddenStaged=false
  const arch=scene.getObjectByName('NYC surveyed rooflines')
  const localCell=arch.children.find(o=>o.name.startsWith('Rooflines ')).material.uniforms.localCell.value

  const expectedNames=expected.patches.map(p=>p.name)

  while(city.pending){
    const hiddenStaged=scene.children.filter(o=>!o.visible&&o.name.startsWith('NYC buildings '))
    if(hiddenStaged.length>0)sawHiddenStaged=true

    const currentPatches=visiblePatchNames(scene)
    const currentGrove=scene.getObjectByName('NYC street trees')
    if(committedPatchesAt<0){
      if(localCell.x===cell0[0]&&localCell.y===cell0[1]){
        assert.deepEqual(currentPatches,startPatches,'existing buildings must remain intact before commit')
      }else{
        assert.deepEqual([localCell.x,localCell.y],cell1)
        assert.deepEqual(currentPatches,expectedNames,'patches must commit atomically with localCell')
        committedPatchesAt=frames
      }
    }else{
      assert.deepEqual([localCell.x,localCell.y],cell1)
      assert.deepEqual(currentPatches,expectedNames)
    }

    // Old trees remain visible in scene throughout building & tree staging until swap.
    assert.ok(currentGrove?.visible,'trees must stay visible mid-transition')
    if(currentGrove!==startGrove&&committedTreesAt<0)committedTreesAt=frames

    city.update(d1,'day')
    frames++
    assert.ok(frames<500,'streaming transition must converge in bounded frames')
  }

  assert.ok(frames>4,`expected multi-frame transition, got ${frames}`)
  assert.ok(sawHiddenStaged,'expected staged building tiles to stay hidden until commit')
  assert.ok(committedPatchesAt>=0)
  assert.deepEqual(snapshotState(scene),expected)

  city.dispose();ref.city.dispose()
})

test('coverage-only change updates horizon without rebuilding Canopy or patches',async t=>{
  const {course,scene,city}=setupSkylineEnv(t)
  await city.load()
  city.prepare('day').dispose()

  const d0=23120 // cell [18, 18], coverage 7
  const d1=23180 // still cell [18, 18], coverage 4
  const q0=pointAt(course.line.path,d0),q1=pointAt(course.line.path,d1)
  assert.equal(Math.floor(q0.x/districtSize),Math.floor(q1.x/districtSize))
  assert.equal(Math.floor(q0.y/districtSize),Math.floor(q1.y/districtSize))

  city.update(d0,'day')
  assert.equal(city.pending,false)

  const patchesBefore=scene.children.filter(o=>o.visible&&o.name.startsWith('NYC buildings '))
  const groveBefore=scene.getObjectByName('NYC street trees')
  const beginSpy=t.mock.method(Canopy.prototype,'begin')
  const selectSpy=t.mock.method(Canopy.prototype,'select')
  const placeSpy=t.mock.method(Canopy.prototype,'place')

  city.update(d1,'day')
  assert.equal(city.pending,false)
  assert.equal(beginSpy.mock.callCount(),0)
  assert.equal(selectSpy.mock.callCount(),0)
  assert.equal(placeSpy.mock.callCount(),0)

  const patchesAfter=scene.children.filter(o=>o.visible&&o.name.startsWith('NYC buildings '))
  assert.equal(patchesAfter.length,patchesBefore.length)
  for(let k=0;k<patchesBefore.length;k++)assert.equal(patchesAfter[k],patchesBefore[k])
  assert.equal(scene.getObjectByName('NYC street trees'),groveBefore)

  city.dispose()
})

test('jumping more than 1 district cell flushes synchronously in a single update',async t=>{
  const {scene,city}=setupSkylineEnv(t)
  const ref=setupSkylineEnv(t)
  await Promise.all([city.load(),ref.city.load()])
  city.prepare('day').dispose()
  ref.city.prepare('day').dispose()

  city.update(23120,'day') // cell [18, 18]
  assert.equal(city.pending,false)

  let clock=0
  t.mock.method(performance,'now',()=>(clock+=5))
  const jumpD=22500 // cell [14, 16], > 1 cell away
  city.update(jumpD,'day')
  assert.equal(city.pending,false)

  ref.city.update(jumpD,'day')
  assert.deepEqual(snapshotState(scene),snapshotState(ref.scene))

  city.dispose();ref.city.dispose()
})

test('dispose mid-transition leaves 0 meshes in scene and releases staged resources, signUsers and fixtures',async t=>{
  // 1. Mid-tile staging disposal.
  {
    const {scene,kit,city}=setupSkylineEnv(t,true)
    await city.load()
    city.prepare('day').dispose()
    city.update(23000,'day')

    let clock=0
    t.mock.method(performance,'now',()=>(clock+=5))
    city.update(23120,'day')
    // Advance a couple frames so staged hidden patches exist alongside live patches.
    city.update(23120,'day')
    city.update(23120,'day')
    assert.equal(city.pending,true)

    const stagedGeometries=[]
    const stagedInstances=[]
    for(const o of scene.children)if(!o.visible&&o.name.startsWith('NYC buildings ')){
      o.traverse(m=>{
        if(m.isInstancedMesh)stagedInstances.push(m)
        else if(m.isMesh)stagedGeometries.push(m.geometry)
      })
    }
    assert.ok(stagedGeometries.length>0||stagedInstances.length>0)
    let disposedCount=0,instDisposed=0
    for(const g of stagedGeometries)g.addEventListener('dispose',()=>{disposedCount++})
    const origInstDispose=T.InstancedMesh.prototype.dispose
    const instSpy=t.mock.method(T.InstancedMesh.prototype,'dispose',function(){instDisposed++;return origInstDispose.call(this)})

    city.dispose()
    assert.equal(city.pending,false)
    let meshes=0
    scene.traverse(o=>{if(o.isMesh)meshes++})
    assert.equal(meshes,0)
    assert.equal(disposedCount,stagedGeometries.length)
    assert.ok(instDisposed>=stagedInstances.length)
    assert.equal(kit.signUsers.size,0)
    assert.equal(kit.structureLight.fixtures.patches.size,0)
    instSpy.mock.restore()
  }

  // 2. Mid-Canopy staging disposal + Canopy direct begin/step/abort verification.
  {
    const {scene,kit,city}=setupSkylineEnv(t,true)
    await city.load()
    city.prepare('day').dispose()
    city.update(23000,'day')

    let clock=0
    t.mock.method(performance,'now',()=>(clock+=5))
    city.update(23120,'day')
    const arch=scene.getObjectByName('NYC surveyed rooflines')
    const localCell=arch.children.find(o=>o.name.startsWith('Rooflines ')).material.uniforms.localCell.value
    // Step until buildings commit (localCell moves to 18) while Canopy is still staging.
    while(city.pending&&localCell.x!==18)city.update(23120,'day')
    assert.equal(city.pending,true)
    // Advance a few canopy steps into selection/placement.
    for(let k=0;k<4&&city.pending;k++)city.update(23120,'day')
    assert.equal(city.pending,true)

    city.dispose()
    assert.equal(city.pending,false)
    let meshes=0
    scene.traverse(o=>{if(o.isMesh)meshes++})
    assert.equal(meshes,0)
    assert.equal(kit.signUsers.size,0)
    assert.equal(kit.structureLight.fixtures.patches.size,0)
  }
})

test('Architecture.step and Canopy incremental staging preserve live scene until commit',async t=>{
  const {kit,course}=setupSkylineEnv(t)
  const cityTiles=await (await import('../src/scene/nyc-districts.ts')).loadDistricts()
  const arch=new Architecture(course,kit,cityTiles)
  t.after(()=>arch.dispose())

  arch.update(17,18,true)
  assert.deepEqual(arch.material.uniforms.localCell.value.toArray(),[17,18])
  let guard=0
  while(arch.step(18,18,true,1,false)){
    assert.deepEqual(arch.material.uniforms.localCell.value.toArray(),[17,18])
    assert.ok(++guard<200)
  }
  assert.deepEqual(arch.material.uniforms.localCell.value.toArray(),[17,18])
  arch.step(18,18,true,Infinity,true)
  assert.deepEqual(arch.material.uniforms.localCell.value.toArray(),[18,18])

  const c=makeCourse('7',1),groveScene=new T.Scene(),treeKit=mockKit(t)
  await loadTrees(treeKit,true)
  const grove=new Canopy(groveScene,treeKit,c,cityTiles)
  t.after(()=>grove.dispose())
  const ground={surface:(x,z)=>({x,y:0,z})}
  grove.select(25,-6,true,()=>false)
  grove.place(ground)
  const initialPlants=grove.plants.slice()
  const initialGroup=groveScene.children[0]
  assert.ok(initialPlants.length>0&&initialGroup)

  grove.begin(26,-6,true,()=>false)
  assert.equal(grove.pending,true)
  assert.deepEqual(grove.plants,initialPlants)
  assert.equal(groveScene.children[0],initialGroup)

  let steps=0
  while(grove.step(ground,0)){
    assert.deepEqual(grove.plants,initialPlants)
    assert.equal(groveScene.children[0],initialGroup)
    steps++
    assert.ok(steps<500)
  }
  assert.ok(steps>2)
  assert.equal(grove.pending,false)
  assert.notEqual(groveScene.children[0],initialGroup)
  assert.equal(groveScene.children.length,1)
})

test('tunnel approach stages without premature visibility and enclosed state cancels cleanly mid-transition',async t=>{
  const {scene,city}=setupSkylineEnv(t)
  const ref=setupSkylineEnv(t)
  await Promise.all([city.load(),ref.city.load()])
  city.prepare('day').dispose()
  ref.city.prepare('day').dispose()

  // Start enclosed (inactive), then activate incrementally.
  city.update(23000,'day',0,false,true)
  assert.equal(city.pending,false)
  assert.equal(visiblePatchNames(scene).length,0)
  assert.equal(scene.getObjectByName('Distant NYC skyline').visible,false)
  assert.equal(scene.getObjectByName('NYC surveyed rooflines').visible,false)

  let clock=0
  t.mock.method(performance,'now',()=>(clock+=5))
  city.update(23120,'day',0,false,false)
  assert.equal(city.pending,true)

  const horizon=scene.getObjectByName('Distant NYC skyline')
  const arch=scene.getObjectByName('NYC surveyed rooflines')
  // Before commit, horizon and architecture stay hidden instead of popping in partially.
  let guard=0
  while(city.pending&&visiblePatchNames(scene).length===0){
    assert.equal(horizon.visible,false)
    assert.equal(arch.visible,false)
    city.update(23120,'day',0,false,false)
    assert.ok(++guard<200)
  }
  while(city.pending)city.update(23120,'day',0,false,false)

  ref.city.update(23120,'day')
  assert.deepEqual(snapshotState(scene),snapshotState(ref.scene))

  // Start another 1-cell transition, then become enclosed mid-transition.
  city.update(23220,'day',0,false,false) // cell [18, 19]
  city.update(23220,'day',0,false,false)
  assert.equal(city.pending,true)
  city.update(23220,'day',0,false,true)
  assert.equal(city.pending,false)
  assert.equal(visiblePatchNames(scene).length,0)
  assert.equal(horizon.visible,false)
  assert.equal(arch.visible,false)
  assert.equal(scene.getObjectByName('NYC street trees'),undefined)

  city.dispose();ref.city.dispose()
})

test('mid-transition coverage change preserves queued tiles and mid-transition re-target keeps live district intact',async t=>{
  const {scene,city}=setupSkylineEnv(t)
  const ref=setupSkylineEnv(t)
  await Promise.all([city.load(),ref.city.load()])
  city.prepare('day').dispose()
  ref.city.prepare('day').dispose()

  city.update(23000,'day') // [17, 18]
  ref.city.update(23000,'day')
  ref.city.update(23180,'day',0,false,false,true) // [18, 18] with coverage 4

  let clock=0
  t.mock.method(performance,'now',()=>(clock+=5))
  city.update(23120,'day') // [18, 18] coverage 7
  let stagedBefore=[]
  let guard=0
  while(city.pending&&stagedBefore.length===0){
    city.update(23120,'day')
    stagedBefore=scene.children.filter(o=>!o.visible&&o.name.startsWith('NYC buildings '))
    assert.ok(++guard<200)
  }
  assert.ok(stagedBefore.length>0)

  // Moving to 23180 stays in [18, 18] with new coverage=4: must not discard staged patches.
  city.update(23180,'day')
  for(const o of stagedBefore)assert.equal(o.parent,scene)
  while(city.pending)city.update(23180,'day')
  assert.deepEqual(snapshotState(scene),snapshotState(ref.scene))

  // Start transition to [18, 19], then step back to [18, 18] mid-flight: must keep live [18, 18] intact.
  const liveBefore=visiblePatchNames(scene)
  city.update(23220,'day')
  city.update(23220,'day')
  assert.equal(city.pending,true)
  assert.deepEqual(visiblePatchNames(scene),liveBefore)

  city.update(23180,'day')
  while(city.pending){
    assert.deepEqual(visiblePatchNames(scene),liveBefore)
    city.update(23180,'day')
  }
  assert.deepEqual(snapshotState(scene),snapshotState(ref.scene))

  city.dispose();ref.city.dispose()
})
