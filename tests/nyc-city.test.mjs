import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {citySpans} from '../src/nyc-land.ts'
import {NYCSkyline} from '../src/scene/nyc-skyline.ts'
import {Rivers} from '../src/scene/rivers.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {solarPosition,startTime} from '../src/scene/solar.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'

const local=path=>readFileSync(new URL('../public'+path,import.meta.url))
// The M crosses the East River on the Williamsburg Bridge.
const line=nycNetwork().NYCM

test('sunset updates one façade atlas, shops and water without rebuilding the visible city',async t=>{
  // Use the production scene, footprint files and Three instance matrices.
  // Substitute only the canvas drawing context and browser image loader.
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=function(){return new Proxy({},{get:()=>()=>{}})}
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D})
  t.mock.method(globalThis,'fetch',async url=>new Response(local(url)))
  const trees=new T.Texture({width:1254,height:1254})
  const loader=t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>trees)
  let released=0
  trees.addEventListener('dispose',()=>released++)

  const course=new Course(line,1,unionTracks(line)),scene=new T.Scene(),kit=new Surfaces()
  kit.facades=kit.keep(new T.Texture())
  for(const name of ['bed','cement','column','sleeper','grime','stone','granite'])
    kit.set(name,new T.MeshStandardMaterial({map:kit.keep(new T.Texture())}))
  const city=new NYCSkyline(scene,kit,course),rivers=new Rivers(course,kit,scene)
  await Promise.all([city.load(),rivers.load()])
  assert.ok(loader.mock.callCount()>0)
  city.prepare('day').dispose()
  // Hold time fixed near Marcy Av. Moving bridge traffic can switch
  // between near and distant vehicle meshes independently of lighting.
  const d=23000,elapsed=100
  city.update(d,'day',elapsed);rivers.update(d,elapsed,'day')
  const facade=kit.material('nyc-bay'),shops=kit.material('cityShop')
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
  facade.onBeforeCompile(shader)
  const objects=new Set(),walls=new Set()
  let water
  scene.traverseVisible(o=>{
    if(!o.isMesh)return
    objects.add(o)
    if(o.material===facade)walls.add(o.parent)
    if(o.material.isShaderMaterial&&o.material.uniforms.phase)water=o.material
    if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  })
  assert.ok(water&&walls.size>1)
  assert.ok([...objects].some(o=>o.material===shops))
  const levels=[]
  for(const mode of ['day','dusk','night']){
    const sun=solarPosition(startTime(mode,Date.UTC(2026,5,21,16)))
    city.setNight(sun.windows,sun);rivers.setNight(sun.windows,sun)
    city.update(d,mode,elapsed);rivers.update(d,elapsed,mode)
    assert.equal(shader.uniforms.streetNight.value,sun.windows)
    assert.equal(water.uniforms.phase.value,elapsed)
    assert.deepEqual(water.uniforms.sun.value.toArray(),[sun.x,sun.y,sun.z])
    const current=new Set()
    scene.traverseVisible(o=>{if(o.isMesh)current.add(o)})
    assert.equal(current.size,objects.size)
    for(const m of objects)assert.ok(current.has(m))
    levels.push(shops.emissiveIntensity)
  }
  assert.ok(levels[0]<levels[1]&&levels[1]<levels[2])
  // At midspan the first surface below the deck is the river, not a street.
  const [span]=citySpans(course)
  const mid=(span.shore+span.farShore)/2
  city.update(mid,'night');rivers.update(mid,0,'night')
  scene.updateMatrixWorld(true)
  const visible=[]
  scene.traverseVisible(o=>{if(o.isMesh)visible.push(o)})
  const f=course.frame(mid)
  const [below]=new T.Raycaster(new T.Vector3(f.x,f.y-3,f.z),new T.Vector3(0,-1,0),0,100).intersectObjects(visible,false)
  assert.match(below.object.name,/^Tidal water/)
  city.dispose();rivers.dispose()
  // Landmark groups emptied by dispose() are still parented to the scene
  // (see the East River • Manhattan shore vista), so check for meshes.
  let left=0
  scene.traverse(o=>{if(o.isMesh)left++})
  assert.equal(left,0)
  assert.equal(released,0)
  kit.dispose()
  assert.equal(released,1)
})
