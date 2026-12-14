import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {citiField,inCitiField} from '../src/scene/willets-citi.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {fixture,close} from './atlas-station.mjs'

function center(model){
  const sign=model.group.getObjectByName('Jackie Robinson Rotunda • main sign')
  const vertices=sign.geometry.getAttribute('position')
  const middle=new T.Vector3().fromBufferAttribute(vertices,12)
  middle.lerp(new T.Vector3().fromBufferAttribute(vertices,37),.5)
  return sign.localToWorld(middle)
}

test('Citi Field uses the same NAVD88 heights and survey origin on all four 7 paths',t=>{
  const kit=mockKit(t)
  for(const route of ['7','7X'])for(const dir of [-1,1]){
    const c=course(route,dir)
    const st=c.stations.find(s=>s.nyc.id==='702')
    const model=citiField(c,kit)
    const anchor=surveyOrigin(c,st.d)
    model.group.position.copy(anchor)
    close(anchor.y,3)
    close(c.frame(st.d).y,11.5)
    const sign=center(model)
    close(sign.x-anchor.x,12117.955)
    close(sign.z-anchor.z,-2291.905)
    close(sign.y,30.91)
    const plaza=model.group.getObjectByName('Seaver Way • forecourt')
    const extents=new T.Box3().setFromObject(plaza)
    close(extents.max.z-anchor.z,-2235)
    const apron=plaza.geometry.attributes.position
    for(const [i,x] of [[1,12099],[49,12163]]){
      close(apron.getX(i),x)
      close(apron.getY(i),3.014)
    }
    model.dispose()
  }
  assert.equal(inCitiField(12168,-2450.5),true)
  assert.equal(inCitiField(12178.14,-2184.63),false)
  assert.equal(inCitiField(12454.75,-2348.75),false)
})

test('a passenger can walk to the open Manhattan-bound platform view and see the rotunda',t=>{
  const {batch,course:c,stop,nyc,f}=fixture(t,'702','7',1)
  const model=citiField(c,batch.kit)
  const p=nyc.walk(stop.d,3.45,83,0)
  const q=nyc.walk(p.d,p.x,0,7.3-p.x)
  close(q.d,stop.d+83)
  close(q.x,7.3)
  model.group.position.copy(surveyOrigin(c,stop.d))
  const eye=batch.coord(q.d,q.x,f+1.61)
  close(eye.y,14.207)
  const ray=center(model).sub(eye)
  assert.ok(Math.abs(Math.atan2(ray.x,-ray.z)*180/Math.PI-10.2)<.1)
  assert.ok(Math.abs(Math.asin(ray.y/ray.length())*180/Math.PI-7.54)<.1)
  const hit=new T.Raycaster(eye,ray.normalize(),0,30).intersectObject(batch.group)[0]
  assert.equal(hit,undefined,'obstruction '+hit?.object.material.name)
  model.dispose()
})

test('surveyed gantries, both approaches, signs and window lighting share a bounded set of draws',t=>{
  const kit=mockKit(t),c=course('7',1),model=citiField(c,kit)
  const caps=[],m=new T.Matrix4()
  let triangles=0,calls=0,released=0
  model.group.traverse(o=>{
    if(!o.isMesh)return
    calls++
    const g=o.geometry
    triangles+=(g.index?.count??g.attributes.position.count)*(o.count??1)/3
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
    if(o.isInstancedMesh&&g.type==='BoxGeometry')for(let j=0;j<o.count;j++){
      o.getMatrixAt(j,m)
      const [x,y,z]=new T.Vector3().setFromMatrixPosition(m).toArray()
      if(Math.abs(y-60.86)<.001)caps.push([x,z])
    }
    if(!o.isInstancedMesh)g.addEventListener('dispose',()=>released++)
  })
  assert.ok(calls<=28,'exterior calls '+calls)
  assert.ok(triangles<55000,'exterior triangles '+triangles)
  assert.equal(caps.length,4)
  for(const [x,z] of [[12066.31,-2406.56],[12215.95,-2370.21],[12119.58,-2543.46],[12241.44,-2524.47]]){
    assert.ok(caps.some(([u,v])=>Math.hypot(x-u,z-v)<.002))
  }
  const lights=['Citi Field letters','Citi Field masonry','Citi Field displays'].map(s=>kit.material(s))
  const day=lights.map(m=>m.emissiveIntensity)
  const wash=kit.material('Citi Field uplights')
  assert.equal(wash.visible,false)
  model.update(180,1)
  assert.equal(wash.visible,true)
  lights.forEach((m,i)=>assert.ok(m.emissiveIntensity>day[i]))
  model.update(360,0)
  lights.forEach((m,i)=>assert.equal(m.emissiveIntensity,day[i]))
  const scene=new T.Scene()
  scene.add(model.group)
  model.dispose()
  assert.equal(model.group.parent,null)
  assert.ok(released>=6)
  const next=citiField(c,kit)
  assert.equal(kit.material('Citi Field masonry'),lights[1])
  next.dispose()
})
