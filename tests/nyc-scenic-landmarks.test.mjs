import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {streetElevation} from '../src/nyc-atlas.ts'
import {plazaRail,plazaRunning} from '../src/nyc-plaza.ts'
import {queensPlazaSouth} from '../src/scene/queens-plaza-south.ts'
import {smithVista} from '../src/scene/smith-vista.ts'
import {solarPosition} from '../src/scene/solar.ts'
import {StationViews,surveyOrigin} from '../src/scene/nyc-vistas.ts'

test('the reconstructed Queens Plaza South block clears both pairs of curved tracks',t=>{
  const kit=mockKit(t)
  const size=new T.Vector3(4.2,5.4,4.2)
  for(const route of ['7','7X','N','W'])for(const dir of [-1,1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='718'||s.nyc.id==='R09')
    const site=queensPlazaSouth(c,kit)
    try{
      site.group.position.copy(surveyOrigin(c,st.d))
      site.group.updateMatrixWorld(true)
      const building=site.group.children[0],zone=new T.Box3().setFromObject(building)
      const positions=[]
      for(let u=70;u<330;u++){
        const d=st.d+u*dir,frame=plazaRunning(c,d)
        assert.ok(frame)
        for(const id of ['718','R09'])for(const upper of [false,true]){
          const p=plazaRail(c,frame,d,id,upper)
          const box=new T.Box3().setFromCenterAndSize(new T.Vector3(p.x,p.y+1.4,p.z),size)
          if(zone.intersectsBox(box))positions.push({box,u,id,upper})
        }
      }
      assert.ok(positions.length>0,'the approach must cross the broad bounding box')
      const matrix=new T.Matrix4(),bounds=new T.Box3(),triangle=new T.Triangle()
      for(const o of building.children){
        const g=o.geometry,points=g.attributes.position
        g.computeBoundingBox()
        for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
          if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
          else matrix.identity()
          matrix.premultiply(o.matrixWorld)
          bounds.copy(g.boundingBox).applyMatrix4(matrix)
          const nearby=positions.filter(p=>p.box.intersectsBox(bounds))
          if(!nearby.length)continue
          for(let j=0;j<(g.index?.count??points.count);j+=3){
            for(const [k,p] of [triangle.a,triangle.b,triangle.c].entries())
              p.fromBufferAttribute(points,g.index?.getX(j+k)??j+k).applyMatrix4(matrix)
            for(const p of nearby){
              if(p.box.intersectsTriangle(triangle))assert.fail([route,dir,p.id,p.upper,p.u,o.material.name,i].join(' '))
            }
          }
        }
      }
    }finally{site.dispose()}
    assert.equal(kit.has('Queens Plaza loft shade'),false)
  }
})

test('Smith–9 Sts keeps the church on its own absolute datum and the canal wing below the skyline',t=>{
  const kit=mockKit(t)
  for(const route of ['F','FX','G'])for(const dir of [-1,1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F22')
    const model=smithVista(c,kit)
    model.group.position.copy(surveyOrigin(c,st.d))
    model.group.updateMatrixWorld(true)
    const church=model.group.getObjectByName('St Mary Star of the Sea')
    const box=new T.Box3().setFromObject(church,true)
    assert.ok(Math.abs(box.max.y-42.54)<.3)
    const property=model.group.getObjectByName('300 Huntington Street')
    const lowWing=new T.Vector3(-553.41,80,6709.74)
    const origin=surveyOrigin(c,st.d)
    origin.y-=streetElevation('F22')
    const hicks=model.group.getObjectByName('Sacred Hearts and St Stephen')
    const tip=new T.Box3().setFromObject(hicks,true)
    assert.ok(Math.abs(tip.max.y-72.9)<.1)
    const anchor=hicks.getWorldPosition(new T.Vector3()).sub(origin)
    assert.ok(Math.abs(anchor.x+1008.5)<.05&&Math.abs(anchor.z-5898.24)<.05)
    const ray=new T.Raycaster(lowWing.add(origin),new T.Vector3(0,-1,0))
    const hit=ray.intersectObject(property)[0]
    assert.ok(hit&&hit.point.y>17&&hit.point.y<19)
    const lighting=kit.material('Huntington Street • occupied')
    model.update(10,0);assert.equal(lighting.emissiveIntensity,0)
    model.update(10,1);assert.ok(lighting.emissiveIntensity>1)
    const hands=model.group.getObjectByName('Court Street clock hands'),matrix=new T.Matrix4()
    for(const [month,utc] of [[5,7],[11,8]]){
      model.update(0,1,solarPosition(Date.UTC(2026,month,21,utc)))
      // 3 am in New York. Hour hand right and minute hand up in both seasons.
      hands.getMatrixAt(0,matrix);assert.ok(matrix.elements[4]>.56)
      hands.getMatrixAt(1,matrix);assert.ok(matrix.elements[5]>.8)
    }
    model.dispose()
    assert.equal(kit.has('Court Street slate'),false)
    assert.equal(kit.has('Huntington Street • occupied'),false)
  }
})

test('station views replace only matching parcels and release their streaming resources',t=>{
  const kit=mockKit(t),scene=new T.Scene(),c=course('G',1)
  const s=c.scenery.find(st=>st.nyc.id==='F22')
  const views=new StationViews(scene,c,kit)
  assert.ok(views.replaces(-679.5,6483.5))
  assert.ok(views.replaces(-568.75,6687))
  assert.ok(views.replaces(-986.25,5880.25,s.d))
  assert.ok(!views.replaces(-986.25,5880.25,s.d+1730))
  assert.ok(!views.replaces(5955.75,-4019))
  views.update(s.d,true,0,0)
  const church=scene.getObjectByName('St Mary Star of the Sea')
  assert.ok(church)
  views.update(s.d+15,true,10,0)
  assert.equal(scene.getObjectByName(church.name),church)
  views.update(s.d+1780,false,10,0)
  assert.ok(!church.parent.visible)
  views.update(s.d+2430,false,10,0)
  assert.ok(!scene.getObjectByName(church.name))
  assert.ok(!kit.has('Court Street slate'))
  views.dispose()
})
