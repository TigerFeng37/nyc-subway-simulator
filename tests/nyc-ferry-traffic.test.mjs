import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {coneySite} from '../src/nyc-coney.ts'
import {citySpans} from '../src/nyc-land.ts'
import {center} from '../src/scene/nyc-bridge-steel.ts'
import {riverOrigin} from '../src/scene/nyc-survey.ts'
import {ferryCourse} from '../src/scene/nyc-ferry-course.ts'
import {Rivers} from '../src/scene/rivers.ts'

function visible(scene){
  const boats=[]
  scene.traverseVisible(o=>{if(o.userData.vessel)boats.push(o)})
  return boats
}

const locations=[
  ['Q',-1,'manhattan'],['J',1,'williamsburg'],['F',1,'coney']
]

for(const [route,dir,reach] of locations){
  test(route+' • complete '+reach+' circuits keep both demi-hulls over mapped water',async t=>{
    const c=course(route,dir),scene=new T.Scene(),kit=mockKit(t)
    const rivers=new Rivers(c,kit,scene)
    t.after(()=>rivers.dispose())
    await rivers.load()
    const sea=reach==='coney',span=citySpans(c)[0]
    const d=sea?coneySite(c).st.d:center(span)
    rivers.update(d,0,'day')
    scene.updateMatrixWorld(true)
    const surface=scene.getObjectByName(sea?'Coney Island Creek and Lower Bay':'Tidal water / '+reach)
    const origin=sea?surface.position:riverOrigin(c,d,surface.position.y)
    const boats=visible(scene)
    assert.equal(boats.length,2)
    assert.notEqual(boats[0].userData.vessel,boats[1].userData.vessel)
    assert.equal(boats[0].geometry,boats[1].geometry)
    const {period}=ferryCourse(reach),originX=boats[0].position.x,originZ=boats[0].position.z
    const axis=new T.Vector3(),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
    const travel=new T.Box3(),signs=new Set()
    const frame=c.frame(d)
    const piers=sea?[]:[span.kind==='manhattan'?224.028:243.84].flatMap(half=>[c.frame(d-half),c.frame(d+half)])
    if(reach==='manhattan')for(const k of [-1,1])piers.push({
      x:origin.x-582.34+k*.68976*243.154,z:origin.z+3213.95+k*.724037*243.154})
    for(let j=0;j<=150;j++){
      rivers.update(d,period*j/150,'day')
      assert.ok(boats[0].position.distanceTo(boats[1].position)>100)
      for(const [i,boat] of boats.entries()){
        const p=boat.position
        travel.expandByPoint(p)
        const motion=surface.material.uniforms.ferries.value[i]
        assert.equal(motion.x,p.x)
        assert.equal(motion.y,p.z)
        assert.ok(surface.material.uniforms.ferryBends.value[i].toArray().every(Number.isFinite))
        const speed=Math.hypot(motion.z,motion.w)
        assert.ok(speed>2&&speed<12.89,'underway and within the 25-knot design speed')
        axis.set(0,0,-1).applyQuaternion(boat.quaternion)
        assert.ok((axis.x*motion.z+axis.z*motion.w)/speed>.999)
        assert.ok(Math.abs(p.y-origin.y)<.13)
        for(const pier of piers)assert.ok(Math.hypot(p.x-pier.x,p.z-pier.z)>70)
        for(const x of [-4,4])for(const z of [-13,13]){
          ray.ray.origin.set(x,0,z).applyQuaternion(boat.quaternion).add(p).setY(10)
          assert.ok(ray.intersectObject(surface,false).length,'full hull footprint at '+j)
        }
        // Cross the span and return the other way, or pass the aquarium
        // in both directions. Project onto the bridge's horizontal normal.
        const across=(p.x-frame.x)*frame.dz-(p.z-frame.z)*frame.dx
        if(sea?Math.abs(p.x-origin.x-1150)<35:Math.abs(across)<35)
          signs.add(Math.sign(sea?axis.x:axis.x*frame.dz-axis.z*frame.dx))
      }
    }
    assert.deepEqual(signs,new Set([-1,1]))
    assert.ok(travel.getSize(axis).length()>1850)
    assert.ok(Math.hypot(boats[0].position.x-originX,boats[0].position.z-originZ)<.00001)
  })
}

test('Q • the active waterway owns the wake, passenger positions and clock after each seek',async t=>{
  const c=course('Q',1),scene=new T.Scene(),kit=mockKit(t),rivers=new Rivers(c,kit,scene)
  await rivers.load()
  const mid=center(citySpans(c)[0]),beach=coneySite(c).st.d
  rivers.update(mid,12.4,'day')
  const boats=visible(scene),a=boats[0],p=a.position.clone(),q=a.quaternion.clone()
  const water=scene.getObjectByName('Tidal water / manhattan').material
  const motion=water.uniforms.ferries.value.map(v=>v.clone())
  const bends=water.uniforms.ferryBends.value.map(v=>v.clone())
  a.geometry.computeBoundingBox()
  const dimensions=a.geometry.boundingBox.getSize(new T.Vector3())
  assert.ok(Math.abs(dimensions.z-26)<.01&&Math.abs(dimensions.x-8)<.02)
  assert.ok(a.geometry.index.count/3<18000)
  for(const attr of Object.values(a.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
  a.material.onBeforeCompile(shader)
  const time=shader.uniforms.voyage.value
  assert.equal(time.y,0)
  const radar=time.x
  const deck=[]
  rivers.ferries.passengers(p,(_,matrix)=>deck.push(new T.Vector3().setFromMatrixPosition(matrix)))
  assert.ok(deck.length>0)
  for(const seat of deck){
    const local=seat.sub(p).applyQuaternion(q.clone().invert())
    assert.ok(Math.abs(local.x)<3&&Math.abs(local.y-4.455)<.001&&Math.abs(local.z)<6)
  }
  rivers.update(mid,13.1,'night')
  assert.equal(time.y,1)
  assert.notEqual(time.x,radar)
  assert.ok(a.position.distanceTo(p)>5)
  rivers.update(beach,6500,'night')
  const other=visible(scene)
  assert.equal(other.length,2)
  assert.ok(other.every(b=>b.name==='Coney Island ferry'))
  assert.equal(water.uniforms.ferries.value[0].x,other[0].position.x)
  assert.equal(water.uniforms.ferries.value[0].y,other[0].position.z)
  rivers.update(mid,12.4,'day')
  assert.deepEqual(visible(scene),boats)
  assert.ok(a.position.equals(p)&&a.quaternion.equals(q))
  assert.deepEqual(water.uniforms.ferries.value,motion)
  assert.deepEqual(water.uniforms.ferryBends.value,bends)
  assert.equal(time.x,radar)
  assert.equal(time.y,0)
  rivers.update((beach+mid)/2,12.4,'night')
  assert.equal(visible(scene).length,0)
  assert.equal(rivers.ferries,undefined)
  let disposed=0
  for(const item of [a.geometry,other[0].geometry,a.material,other[1].material,shader.uniforms.shipAtlas.value])
    item.addEventListener('dispose',()=>disposed++)
  rivers.dispose()
  assert.equal(disposed,5)
  assert.equal(scene.children.length,0)
})
