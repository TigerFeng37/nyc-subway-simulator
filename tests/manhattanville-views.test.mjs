import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fixture,close} from './atlas-station.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stockOptions} from '../src/rolling-stock.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {inManhattanville,manhattanville} from '../src/scene/manhattanville-vista.ts'
import {loadTrees} from '../src/scene/streetscape.ts'

const towers=[
  [2265.31,-8565.73,153], // Riverside carillon
  [2429.57,-8658.62,87], // Andersen Hall
  [2478.09,-8562.03,79], // Seminary cupola
  [2349.85,-8547.69,167], // Claremont Hall
  [2444.29,-8436.12,84.8] // 528 Building roofline
]

for(const dir of [1,-1])test('125 St • passenger eye, platform walk and sightlines '+dir,t=>{
  const {course:c,stop,batch,steps,f,nyc}=fixture(t,'116','1',dir)
  const origin=surveyOrigin(c,stop.d)
  const model=manhattanville(c,batch.kit)
  model.group.position.copy(origin)
  model.group.updateMatrixWorld()
  t.after(()=>model.dispose())
  close(origin.y,9.1)
  close(c.frame(stop.d).y,24.4)
  const active=lookouts(c,stop),gallery=lookouts(c,stop,true)
  assert.ok(active.length>=4)
  assert.equal(active[0].name,'Morningside Heights')
  assert.equal(active.some(v=>v.name==='Greene Science Center'),dir===1)
  assert.ok(gallery.some(v=>v.name==='Greene Science Center'))
  assert.ok(!gallery.some(v=>v.name.includes('Tomb')))
  for(const {name,offset,x,bearing,tilt,fov} of gallery){
    const d=stop.d+offset
    // Stay on the boarding side of the central stairs, then cross the
    // open deck past the last canopy posts.
    const p=nyc.walk(stop.d,2.18,offset,0)
    const q=nyc.walk(p.d,p.x,0,x-p.x)
    close(q.x,x,name);close(q.d,d,name);close(q.height,0,name)
    for(const s of [-.04,.04]){
      const moved=nyc.walk(q.d,q.x,s,s)
      close(moved.d,d+s,name);close(moved.x,x+s,name)
    }
    const eye=batch.coord(d,x,f+1.61)
    close(eye.y,27.107,name+' NAVD88')
    const az=bearing*Math.PI/180,vx=Math.sin(az),vz=-Math.cos(az)
    const sight=new T.Vector3(vx,Math.tan(tilt*Math.PI/180),vz).normalize()
    const clear=ray=>{
      const hit=new T.Raycaster(eye,ray,.002,22).intersectObjects([batch.group,steps.group])
        .find(h=>!['glass','reflection'].includes(h.object.material.name))
      assert.ok(!hit,name+' obstructed by '+hit?.object.material.name)
    }
    clear(sight)
    const frame=c.frame(d),toward=vx*frame.dz-vz*frame.dx
    if(toward>0&&active.some(v=>v.name===name))for(const stock of stockOptions(c.line)){
      const along=(frame.dx*vx+frame.dz*vz)*(x-stock.thresholdWidth/2)/toward
      assert.ok(Math.abs(offset+along)>stock.count*stock.length/2,name+' through '+stock.series)
    }
    // Each visible target is measured at or near the center of its
    // roof. A ray should first hit the shell of that building within
    // one half-depth of its center. A closer hit screens the landmark.
    const gap=(target)=>{
      const v=target.clone().sub(eye),distance=v.length()
      const hit=new T.Raycaster(eye,v.normalize(),0,distance+.5).intersectObject(model.group)[0]
      assert.ok(hit,'no custom geometry at '+name)
      return distance-hit.distance
    }
    if(name==='Greene Science Center'){
      assert.ok(gap(new T.Vector3(origin.x+2667.91,67,origin.z-9095.9))<4)
      // From this end, 600 W 125th cuts off the memorial hundreds
      // of metres before the line would reach the dome.
      assert.ok(gap(new T.Vector3(origin.x+2273.05,86.55,origin.z-8738.94))>400)
    }
    if(name!=='Morningside Heights')continue
    const camera=new T.PerspectiveCamera(fov,16/9)
    camera.position.copy(eye)
    camera.lookAt(eye.clone().add(sight));camera.updateMatrixWorld()
    for(const [east,south,y] of towers){
      const target=new T.Vector3(origin.x+east,y,origin.z+south)
      clear(target.clone().sub(eye).normalize())
      assert.ok(gap(target)<13,'foreground obstruction at '+east)
      const point=target.project(camera)
      assert.ok(Math.abs(point.x)<.95&&Math.abs(point.y)<.95,'outside primary shot at '+east)
    }
  }
})

test('survey records, skyline elevations and Broadway limits remain distinct',t=>{
  const c=course('1',1),kit=mockKit(t),model=manhattanville(c,kit)
  const stop=c.stations.find(s=>s.nyc.id==='116')
  const origin=surveyOrigin(c,stop.d)
  model.group.position.copy(origin)
  model.group.updateMatrixWorld()
  const roof=(east,south)=>{
    const eye=new T.Vector3(origin.x+east,200,origin.z+south)
    return new T.Raycaster(eye,new T.Vector3(0,-1,0)).intersectObject(model.group)[0]?.point.y
  }
  const near=(x,z,y)=>{
    const actual=roof(x,z)
    assert.ok(Math.abs(actual-y)<.16,'survey roof '+x+' '+z+' expected '+y+' got '+actual)
  }
  near(2265.31,-8565.73,162)
  near(2429.57,-8658.62,101.6)
  near(2478.09,-8562.03,80.25)
  // The station origin and the open rail slot toward the 122 St
  // portal must remain clear of custom street surfaces.
  for(let i=-350;i<495;i+=15){
    assert.equal(roof(2667.85-.4842*i,-8975.68+.87495*i),undefined,'track '+i)
  }
  for(const center of [[2286.5,-8574],[2431,-8658.75],[2350.5,-8514.5],[2658,-9134],
    [2635.5,-8995.75],[2558.75,-8538],[2799.25,-9060],[2825.75,-9403.25]])
    assert.equal(inManhattanville(...center),true)
  // Preserve the front row of walk-ups, International House and the
  // General Grant National Memorial beyond them.
  for(const center of [[2595,-8924],[2584.75,-8901.75],[2401.25,-8777],[2273,-8739.5]])
    assert.equal(inManhattanville(...center),false)
  model.dispose()
})

test('Manhattanville batches the window grid, parking, trees and crown with bounded draws',async t=>{
  const kit=mockKit(t)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1024,height:1024}))
  await loadTrees(kit,true)
  const c=course('1',1),model=manhattanville(c,kit)
  const scene=new T.Scene()
  scene.add(model.group)
  const lit=model.group.getObjectByName('Manhattanville • facade bays').material
  let calls=0,triangles=0,parked=0,trees=0,shadows=0,released=0
  model.group.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    calls++
    triangles+=(g.index?.count??g.attributes.position.count)*(o.count??1)/3
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    if(o.isInstancedMesh){
      assert.ok(o.instanceMatrix.array.every(Number.isFinite))
      if(o.material.name==='astoriaVehicles')parked+=o.count
      if(o.material.name==='astoriaShadows')shadows+=o.count
      if(o.material.name==='cityBranch')trees+=o.count
      o.addEventListener('dispose',()=>released++)
    }else g.addEventListener('dispose',()=>released++)
  })
  assert.ok(parked>=85&&trees>16)
  assert.equal(parked,shadows)
  assert.ok(calls<36,'draws '+calls)
  assert.ok(triangles<160000,'triangles '+triangles)
  assert.ok(lit.map&&lit.emissiveMap&&lit.emissiveIntensity===0)
  model.update(10,1)
  assert.ok(lit.emissiveIntensity>.3)
  model.update(34,0)
  assert.equal(lit.emissiveIntensity,0)
  model.dispose()
  assert.equal(model.group.parent,null)
  assert.equal(released,calls)
  const next=manhattanville(c,kit)
  assert.equal(next.group.getObjectByName('Manhattanville • facade bays').material,lit)
  next.dispose()
})
