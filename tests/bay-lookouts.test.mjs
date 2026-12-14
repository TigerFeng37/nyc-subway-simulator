import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {close,fixture} from './atlas-station.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {section} from '../src/union.ts'
import {coord} from '../src/scene/geometry.ts'
import {stockOptions} from '../src/rolling-stock.ts'
import {streetElevation} from '../src/nyc-atlas.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {arverneEast,arverneBuilding,arverneGround,arvernePlanting} from '../src/scene/arverne-east.ts'
import {coast} from '../src/scene/arverne-coast.ts'
import {loadTrees,prepareStreets} from '../src/scene/streetscape.ts'

for(const id of ['H08','H09'])for(const dir of [-1,1]){
  test('A platform sightlines at '+id+' direction '+dir,t=>{
    const {course:c,stop:st,batch,steps,nyc,plan,f}=fixture(t,id,'A',dir)
    const deck=plan.decks[0],live=lookouts(c,st),all=lookouts(c,st,true)
    const base=surveyOrigin(c,c.stations.find(s=>s.nyc?.id==='H08').d)
    assert.ok(live.length>=2)
    assert.deepEqual(all.slice(0,live.length),live)
    assert.ok(live.some(v=>v.name===(id==='H08'?'Rockaway Beach':'Atlantic Ocean')))
    const wire=batch.group.children.find(o=>o.material.name==='outdoor-coastal-wire')
    assert.ok(wire?.material.transparent)
    assert.ok(!wire.material.depthWrite)
    // Local interpolation prevents aliasing on the 50 km eastbound run.
    assert.ok(wire.geometry.attributes.uv.array.every(x=>Math.abs(x)<300))
    for(const {name,offset,x,bearing,tilt,fov} of all){
      const d=st.d+offset,p=c.frame(d),eye=batch.coord(d,x,f+1.61)
      close(eye.y,id==='H08'?13.144:12.744,'eye NAVD88')
      assert.ok(d>plan.a&&d<plan.z&&x>deck.left&&x<deck.right,name)
      for(const step of [-.035,.035]){
        const next=nyc.walk(d,x,step,step,0)
        close(next.d,d+step,name);close(next.x,x+step,name);close(next.height,0,name)
      }
      const vx=Math.sin(bearing*Math.PI/180),vz=-Math.cos(bearing*Math.PI/180)
      const sight=new T.Vector3(vx,Math.tan(tilt*Math.PI/180),vz).normalize()
      const objects=new T.Raycaster(eye,sight,.002,20).intersectObjects([batch.group,steps.group])
      const hit=objects.find(h=>!['reflection','outdoor-coastal-wire'].includes(h.object.material.name))
      assert.ok(!hit,name+' blocked by '+hit?.object.material.name)
      if(dir===1)assert.ok(objects.some(h=>h.object===wire),name+' must look through mesh')

      const toward=(vx*p.dz-vz*p.dx)*Math.sign(x)
      if(toward>0&&live.some(v=>v.name===name)){
        for(const stock of stockOptions(c.line)){
          const half=Math.max(stock.width,stock.thresholdWidth)/2
          const along=(p.dx*vx+p.dz*vz)*(Math.abs(x)-half)/toward
          assert.ok(Math.abs(offset+along)>stock.count*stock.length/2,name+' through '+stock.series)
        }
      }
      const target=name==='Coastal Conservation Center'?[18140.75,15861.5]:
        name==='Lighthouse Elementary'||name==='Edgemere'?[18809.75,15611]:null
      if(target){
        const angle=Math.atan2(target[0]+base.x-eye.x,eye.z-target[1]-base.z)*180/Math.PI
        const error=Math.abs((angle-bearing+540)%360-180)
        assert.ok(error<fov*.5,name+' bearing error '+error)
      }
    }
  })
}

test('Arverne preserves the street, filters the replaced footprints and grades down to sea level',()=>{
  for(const [x,z] of [[18140.75,15861.5],[18809.75,15611]]){
    assert.ok(arverneBuilding(x,z))
    assert.ok(arvernePlanting(x,z))
    assert.equal(arverneGround(x,z,1.91),1.91)
    assert.ok(!arvernePlanting(x,coast(x,1)-10))
    assert.ok(arverneGround(x,coast(x,3),1.5)<-1)
  }
  assert.ok(!arverneBuilding(18839.5,15620.25))
  assert.equal(arverneGround(14288,17400,1.68),1.68)
})

test('Rockaway Beach deck, roofs, surf and dusk share the H08 survey origin',async t=>{
  const kit=mockKit(t)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1024,height:1024}))
  await loadTrees(kit,true)
  prepareStreets(kit)
  const c=course('A',-1),st=c.stations.find(s=>s.nyc?.id==='H08')
  const model=arverneEast(c,kit),batch=model.group.children[0]
  close(batch.position.y,-streetElevation('H08'))
  model.group.position.copy(surveyOrigin(c,st.d))
  model.group.updateMatrixWorld(true)
  close(batch.matrixWorld.elements[13],0)
  const surface=(x,z)=>{
    const p=batch.localToWorld(new T.Vector3(x,45,z))
    return new T.Raycaster(p,new T.Vector3(0,-1,0),0,56).intersectObject(batch)
      .find(h=>h.object.material.name!=='shadow')
  }
  close(surface(18050,coast(18050,2)).point.y,4.56,'boardwalk')
  close(surface(18146,15861.5).point.y,9.23,'welcome center roof')
  close(surface(18140.75,15848.78).point.y,11.57,'PV array')
  close(surface(18809.75,15611).point.y,19.515,'school roof')
  close(surface(18816.77,15606.03).point.y,26.745,'school chimney')
  const sea=surface(18050,16220)
  close(sea.point.y,0,'reference water level')
  // Project the beach bearings from actual standing height. A ray to
  // the water 950 m away must clear the tree cards and boardwalk.
  function sightlines(c,scene){
    const anchor=c.stations.find(s=>s.nyc?.id==='H08')
    scene.group.position.copy(surveyOrigin(c,anchor.d))
    scene.group.updateMatrixWorld(true)
    for(const id of ['H08','H09']){
      const st=c.stations.find(s=>s.nyc?.id===id)
      for(const {name,offset,x,bearing} of lookouts(c,st)){
        if(name==='Edgemere')continue // Framed between the school and the sign.
        const eye=coord(c.frame(st.d+offset),x,section(st).site.floor+1.61)
        const a=bearing*Math.PI/180
        const slope=name==='Lighthouse Elementary'?(11-eye.y)/173:
          name==='Coastal Conservation Center'?(7-eye.y)/68:-eye.y/950
        const direction=new T.Vector3(Math.sin(a),slope,-Math.cos(a)).normalize()
        const hit=new T.Raycaster(eye,direction,.002,1050).intersectObject(scene.group)[0]
        const reason=name+' met '+(hit?.object.material.name||hit?.object.name)+' at '+hit?.distance
        if(name==='Lighthouse Elementary')assert.ok(hit?.object.material.name.startsWith('PS 106')&&hit.distance<180,reason)
        else if(name==='Coastal Conservation Center')assert.ok(hit?.distance>54&&hit.distance<72,reason)
        else assert.equal(hit?.object.name,'Rockaway Beach • Atlantic surf',reason)
      }
    }
  }
  sightlines(c,model)
  const {uniforms}=sea.object.material
  const day=uniforms.tint.value.clone()
  model.update(2177,1,{x:-1,y:0,z:0})
  assert.equal(uniforms.seconds.value,129)
  assert.equal(uniforms.sun.value.x,-1)
  assert.ok(uniforms.tint.value.r<day.r*.1)
  assert.ok(kit.material('arverne-windows',true).opacity>.7)
  model.update(2260,0)
  assert.equal(kit.material('arverne-windows',true).opacity,0)
  let disposed=false
  uniforms.slopes.value.addEventListener('dispose',()=>{disposed=true})
  let triangles=0,calls=0
  model.group.traverse(o=>{
    if(!o.geometry)return
    calls++
    const g=o.geometry
    triangles+=(o.count??1)*(g.index?.count??g.attributes.position.count)/3
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    if(o.instanceMatrix)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  })
  assert.ok(calls<=32,calls+' draws')
  assert.ok(triangles<=109000,triangles+' triangles')
  const eastbound=course('A',1),other=arverneEast(eastbound,kit)
  sightlines(eastbound,other)
  model.dispose()
  assert.ok(disposed)
  assert.ok(kit.has('arverne-beachgrass'))
  other.dispose()
  for(const key of ['coastal-sand','arverne-cedar','arverne-solar','arverne-windows','arverne-beachgrass','arverne-hoarding','PS 106 • Beach 35 St façade'])
    assert.ok(!kit.has(key),'leak '+key)
})
