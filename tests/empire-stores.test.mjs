import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {citySpans,waterLevel} from '../src/nyc-land.ts'
import {empireStores,inEmpireStores} from '../src/scene/empire-stores.ts'
import {riverOrigin} from '../src/scene/nyc-survey.ts'
import {StationViews} from '../src/scene/nyc-vistas.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function near(actual,expected,tol=.02){
  assert.ok(Math.abs(actual-expected)<tol,'expected '+expected+', found '+actual)
}

function modelFor(t){
  const kit=mockKit(t),model=empireStores(course('Q',1),kit)
  model.group.updateMatrixWorld(true)
  t.after(()=>model.dispose())
  return model
}

function top(model,x,z){
  const ray=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0))
  const hit=ray.intersectObject(model.group,true)[0]
  assert.ok(hit,'missing building at '+[x,z])
  return hit.point.y
}

test('the two elevations of Empire Stores, its open courtyard and the clock tower share the river datum',t=>{
  const model=modelFor(t)
  near(top(model,-203,3493),16.79)
  near(top(model,-72,3484),20.61)
  near(top(model,-182,3473),21.38)
  near(top(model,-143,3494),26.05)
  near(top(model,-142.8,3474.2),2.16)
  near(top(model,-238,3487),12)
  near(top(model,-20,3475),54.4)
  near(top(model,-31,3499.4),87.62)
  // A fifth-floor turquoise table, on the terrace east of the lift.
  const a=.04725
  near(top(model,-209.5+76.15*Math.cos(a)-3.81*Math.sin(a),
    3459.9+76.15*Math.sin(a)+3.81*Math.cos(a)),16.79+.79+.037)
})

test('the garden at St Ann’s retains the open archways of the Tobacco Warehouse',t=>{
  const model=modelFor(t)
  function wall(x,y){
    const ray=new T.Raycaster(new T.Vector3(x,y,3456.2),new T.Vector3(0,0,1),0,2.38)
    return ray.intersectObject(model.group,true).length>0
  }
  for(const y of [4.01,7.9]){
    assert.equal(wall(-271.21,y),false)
    assert.equal(wall(-269.04,y),true)
  }
  assert.equal(wall(-271.21,9.97),true)
})

test('One Main Street tells New York time and local lighting follows the simulation',t=>{
  const kit=mockKit(t),model=empireStores(course('Q',-1),kit)
  const hands=model.group.getObjectByName('One Main Street • clock hands')
  const pose=new T.Matrix4()
  const at=(month,hour,minute)=>model.update(0,0,{timestamp:Date.UTC(2026,month-1,21,hour,minute)})
  for(const [month,h] of [[1,17],[6,16]]){
    at(month,h,0)
    for(let i=0;i<8;i++){
      hands.getMatrixAt(i,pose)
      near(pose.elements[13],71.26+(i%2?2.04:1.36)*.42)
    }
    at(month,h,30)
    hands.getMatrixAt(1,pose)
    near(pose.elements[13],71.26-2.04*.42)
  }
  const lit=model.group.children.find(m=>m.material?.name==='DUMBO • 4 panes lit')
  assert.ok(lit)
  near(lit.material.emissiveIntensity,0)
  model.update(0,1)
  assert.ok(lit.material.emissiveIntensity>.65)
  let triangles=0
  for(const mesh of model.group.children){
    const g=mesh.geometry
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    triangles+=(g.index?.count??g.attributes.position.count)*(mesh.count??1)/3
  }
  assert.ok(triangles<91000&&model.group.children.length<=30,[triangles,model.group.children.length].join(' '))
  model.dispose()
  assert.equal(model.group.children.length,0)
  assert.equal(kit.has('DUMBO • Time Out Market'),false)
})

test('all eight bridge approaches align the riverfront lots, excluding only replaced buildings',t=>{
  const kit=mockKit(t)
  for(const [x,z] of [[-141,3492.5],[-250.25,3487.5],[-17.5,3498.75],[-101.75,3515.25],[-84.75,3516],
    [-135,3549.75],[-175.25,3565.5],[-84.75,3557],[-121.75,3557.75],[14.5,3507],[10.75,3476.75]])
    assert.ok(inEmpireStores(x,z),[x,z].join(','))
  for(const [x,z] of [[-201,3402],[-261.5,3564.75],[-29.5,3556.5],[-72.75,3583.25],[-300,3500],[-49,3470]])
    assert.ok(!inEmpireStores(x,z))
  for(const line of ['B','D','N','Q'])for(const dir of [1,-1]){
    const c=course(line,dir)
    const v=new StationViews(new T.Scene(),c,kit)
    const p=citySpans(c).find(s=>s.kind==='manhattan')
    const mid=(p.shore+p.farShore)/2
    const origin=riverOrigin(c,mid,waterLevel('manhattan'))
    assert.equal(v.owner(-141,3492.5),mid)
    const eye=c.frame(mid+dir*154)
    const dx=-141-(eye.x-origin.x),dz=3463-(eye.z-origin.z)
    const heading=Math.atan2(dx,-dz)*180/Math.PI+360
    assert.ok(heading>206&&heading<222,[line,dir,heading].join(' '))
    assert.ok(eye.y-origin.y>40)
    assert.ok(Math.hypot(dx,dz)>225&&Math.hypot(dx,dz)<300)
    v.dispose()
  }
})
