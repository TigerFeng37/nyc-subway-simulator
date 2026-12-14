import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {fixture,close} from './atlas-station.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stockOptions} from '../src/rolling-stock.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {yankeePlaza,inYankeePlaza} from '../src/scene/yankee-plaza.ts'
import {loadTrees} from '../src/scene/streetscape.ts'

for(const dir of [1,-1])test('161 Street • stadium and River Avenue views from the 4, '+dir,t=>{
  const {course:c,stop,batch,steps,nyc,plan,f}=fixture(t,'414','4',dir)
  const base=surveyOrigin(c,stop.d),views=lookouts(c,stop),gallery=lookouts(c,stop,true)
  assert.ok(views.length>=3)
  assert.deepEqual(gallery.slice(0,views.length),views)
  const centers=key=>{
    const mesh=batch.group.children.find(q=>q.material.name===key)
    return Array.from({length:mesh.count},(_,i)=>{
      const m=new T.Matrix4()
      mesh.getMatrixAt(i,m)
      return new T.Vector3().setFromMatrixPosition(m)
    })
  }
  const [gate]=centers('outdoor-yankee-6')
  const lettering=centers('outdoor-yankee-stadium').find(p=>p.distanceTo(gate)<25)
  assert.ok(Math.hypot(gate.x-base.x-5382.14,gate.z-base.z+10401.07)<.05)
  close(gate.y,14.738,'lettering above entrance canopy')
  close(lettering.y,31.371,'unchanged upper sign')
  for(const {name,offset,x,bearing,tilt} of gallery){
    // The southern exit apron is wider than the straight side platform.
    // Exercise the collision surface itself, including the apron railings.
    const d=stop.d+offset,p=c.frame(d),eye=batch.coord(d,x,f+1.61)
    close(eye.y,20.807,name+' NAVD88')
    for(const h of [-.05,.05]){
      const next=nyc.walk(d,x,h,h,0)
      close(next.x,x+h,name);close(next.d,d+h,name);close(next.height,0,name)
    }
    const az=bearing*Math.PI/180,vx=Math.sin(az),vz=-Math.cos(az)
    const sight=new T.Vector3(vx,Math.tan(tilt*Math.PI/180),vz).normalize()
    const obstruction=(v,dist)=>new T.Raycaster(eye,v,.002,dist).intersectObjects([batch.group,steps.group])
      .find(hit=>!['glass','reflection'].includes(hit.object.material.name))
    assert.ok(!obstruction(sight,9),name+' blocked by station furniture')
    const toward=vx*p.dz-vz*p.dx
    if(toward>0&&views.some(v=>v.name===name))for(const train of stockOptions(c.line)){
      const along=(p.dx*vx+p.dz*vz)*(x-train.thresholdWidth/2)/toward
      assert.ok(Math.abs(offset+along)>train.count*train.length/2,name+' through '+train.series)
    }
    if(name!=='Yankee Stadium'&&name!=='Gate 6')continue
    if(name==='Yankee Stadium'){
      assert.ok(x>plan.decks[0].right)
      assert.ok(Math.hypot(eye.x-base.x-5377.09,eye.z-base.z+10310.95)<.04)
    }
    for(const target of [gate,lettering]){
      const ray=target.clone().sub(eye),distance=ray.length()
      const hit=obstruction(ray.normalize(),distance-.025)
      assert.ok(!hit,name+' blocked by '+hit?.object.material.name)
    }
  }
})

test('Gate 6 forecourt meets the raised doors and leaves River Avenue open',async t=>{
  const kit=mockKit(t)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1024,height:1024}))
  await loadTrees(kit,true)
  const c=course('4',1),stop=c.stations.find(st=>st.nyc.id==='414')
  const site=yankeePlaza(c,kit),base=surveyOrigin(c,stop.d)
  const slab=site.group.children.find(o=>o.material.name==='Gate 6 pavement')
  const hit=new T.Raycaster(new T.Vector3(5382,4,-10400),new T.Vector3(0,-1,0)).intersectObject(slab)[0]
  assert.ok(hit&&Math.abs(hit.point.y+base.y-9.77)<.06)
  assert.ok(inYankeePlaza(5382,-10400)&&!inYankeePlaza(5412,-10359))
  const matrix=new T.Matrix4()
  let cars=0
  for(const mesh of site.group.children){
    if(mesh.material.name!=='astoriaVehicles')continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix)
      assert.ok(inYankeePlaza(x,z));close(y,.16)
      const v=(-47.3*(x-5405.3)+112.4*(z+10365.6))/Math.hypot(47.3,112.4)
      assert.ok(Math.min(Math.abs(v-13.985),Math.abs(v-35.075))<1.504)
      cars++
    }
  }
  assert.ok(cars>20&&site.group.children.length<20)
  site.update(0,1)
  assert.ok(kit.material('Gate 6 lanterns').color.r>1)
  site.dispose()
  assert.ok(!kit.has('Gate 6 pavement')&&!kit.has('Gate 6 lanterns'))
})
