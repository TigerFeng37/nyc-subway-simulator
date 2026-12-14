import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {streetTiles} from '../src/city.ts'
import {Batch} from '../src/scene/geometry.ts'
import {openSignal} from '../src/scene/open-signal.ts'
import {roadsAt} from '../src/scene/nyc-open.ts'
import {curbSurvey,mouths} from '../src/scene/curbs.ts'
import {atCurb,Parcels} from '../src/scene/city-parcels.ts'
import {districts} from '../src/scene/nyc-districts.ts'
import {leafCrown} from '../src/scene/leaf-crown.ts'
import {onStreet,parkedCar} from '../src/scene/parked-car.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('the offset arms of 78 St meet the Flushing line on the correct sides in both directions',async t=>{
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.after(()=>{delete globalThis.Path2D})
  t.mock.method(globalThis,'fetch',async file=>new Response(readFileSync(new URL('../public'+file,import.meta.url))))
  const tiles=await streetTiles()
  const starts=[]
  for(const dir of [1,-1]){
    const c=course('7',dir)
    curbSurvey(c,tiles)
    const row=roadsAt(c).find(r=>r.name==='78 St'&&Math.abs((dir>0?r.d:c.length-r.d)-5106)<3)
    const branches=mouths(c,row,10.67)
    assert.equal(branches.length,2)
    const ordered=branches.sort((a,b)=>dir*(a.side-b.side)).map(r=>dir===1?r.d:c.length-r.d)
    assert.ok(ordered[0]-ordered[1]>9&&ordered[0]-ordered[1]<14)
    starts.push(ordered)
  }
  for(let i=0;i<2;i++)assert.ok(Math.abs(starts[0][i]-starts[1][i])<.05)
})

test('marked bays override lot estimates and occupied cars clear buildings and other cars',()=>{
  const data=new Int16Array([
    7,4,0,0,-40,-40,40,-40,40,40,-40,40,
    10,4,0,0,-5,-10,5,-10,5,10,-5,10,
    10,4,0,1,-5,-10,5,-10,5,10,-5,10
  ])
  const empty=new Parcels(data)
  assert.equal(empty.bays(0,0,22).length,2)
  const used=empty.bays(0,0,22).filter(b=>empty.canPark(b))
  assert.equal(used.length,1)
  const blocked=new Parcels(data,districts(new Int32Array([0,0,49,44,710,60,0,0])))
  assert.equal(blocked.bays(0,0,22).filter(b=>blocked.canPark(b)).length,0)
  assert.throws(()=>new Parcels(data.subarray(0,data.length-1)),/Invalid/)
  const raw=gunzipSync(readFileSync(new URL('../public/data/nyc-parcels.bin',import.meta.url)))
  const city=new Parcels(new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2))
  const bays=city.bays(8599,-1385,23)
  assert.ok(bays.length>10)
  assert.deepEqual(city.bays(8599,-1385,23),bays)
})

test('parked vehicles pitch with the road and share the contact shadow transform',t=>{
  const b=new Batch(course('7',1),mockKit(t))
  b.grade(d=>.07*(d-5080)-b.course.frame(d).y,()=>{
    parkedCar(b,5080,5,.01,b.frame(5080).yaw+.4,0xdcdcd8,false,.65)
  })
  b.finish(true);t.after(()=>b.dispose())
  const [car,shadow]=b.group.children
  assert.deepEqual(car.instanceMatrix.array,shadow.instanceMatrix.array)
  const pose=new T.Matrix4()
  car.getMatrixAt(0,pose)
  const n=new T.Vector3(0,1,0).transformDirection(pose)
  assert.ok(Math.abs(n.y-1/Math.hypot(1,.07))<1e-6)
  assert.ok(car.instanceColor.getX(0)<0)
})

test('the outdoor signal has three round lenses and a single lit aspect facing the approach',t=>{
  const kit=mockKit(t),b=new Batch(course('7',1),kit)
  openSignal(b,5092.2,2.032,true)
  b.finish(true);t.after(()=>b.dispose())
  const lenses=b.group.children.find(o=>o.material.name==='signal-glass')
  assert.equal(lenses.geometry.type,'CircleGeometry')
  assert.equal(lenses.count,3)
  const m=new T.Matrix4(),f=b.frame(5092.2)
  for(let i=0;i<3;i++){
    lenses.getMatrixAt(i,m)
    const normal=new T.Vector3(0,0,1).transformDirection(m)
    assert.ok(normal.x*f.dx+normal.z*f.dz<-.999)
    assert.equal(lenses.instanceColor.getY(i)>1,i===2)
  }
})

test('the close foliage is anchored at the roots and uses only its own atlas cell',()=>{
  const sheet=new T.PlaneGeometry()
  const uv=sheet.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5*uv.getX(i),.5+.5*uv.getY(i))
  for(const compact of [false,true])for(let i=0;i<4;i++){
    const tree=leafCrown(sheet,i,compact)
    tree.computeBoundingBox()
    assert.ok(tree.boundingBox.max.z-tree.boundingBox.min.z>.55)
    assert.equal(tree.boundingBox.min.y,-.5)
    const uv=tree.attributes.uv
    for(let j=0;j<uv.count;j++){
      assert.ok(uv.getX(j)>=0&&uv.getX(j)<=.5)
      assert.ok(uv.getY(j)>=.5&&uv.getY(j)<=1)
    }
    assert.ok(tree.attributes.normal.array.every(Number.isFinite))
    tree.dispose()
  }
  sheet.dispose()
})

test('kerbside cars clear junctions, trees and mapped spaces even on a repeated tile edge',()=>{
  const book=new Parcels(new Int16Array())
  const main={x:0,z:-120,u:0,v:1,length:240,kind:8}
  const cross={x:-60,z:0,u:1,v:0,length:120,kind:9}
  const vehicles=(roads,trees=[])=>{
    const cars=[]
    for(const _ of atCurb(book,roads,0,0,()=>false,cars,trees)){}
    return cars
  }
  const row=vehicles([main,cross])
  assert.ok(row.length>14)
  assert.deepEqual(vehicles([main,{...main},cross]),row)
  for(const p of row){
    if(Math.abs(p.x)===3.01)assert.ok(Math.abs(p.z)>=9)
    else assert.ok(Math.abs(p.x)>=6.86)
    for(const q of row)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>5.1)
  }
  const tree=row[0]
  assert.equal(vehicles([main,cross],[[tree.x,tree.z,1,0]]).length,row.length-1)
  const lot=new Parcels(new Int16Array([10,4,0,3,-5,-10,5,-10,5,10,-5,10]))
  assert.equal(lot.canPark({x:.2,z:3.1,yaw:.5,seed:0},true),false)
})

test('parking settles on a street grade and skips the edge of a sea wall',t=>{
  const b=new Batch(course('7',1),mockKit(t))
  const car={x:2,z:3,yaw:0,color:0x887755,suv:true,variation:.51}
  onStreet(b,{surface:(x,z)=>({x,y:.04*x+.08*z,z})},car,false)
  onStreet(b,{surface:(x,z)=>({x,y:z<2?-3:1,z})},car,false)
  b.finish();t.after(()=>b.dispose())
  const [body,shadow]=b.group.children
  assert.equal(body.count,1)
  assert.deepEqual(body.instanceMatrix.array,shadow.instanceMatrix.array)
  const m=new T.Matrix4()
  body.getMatrixAt(0,m)
  const n=new T.Vector3(0,1,0).transformDirection(m)
  assert.ok(n.distanceTo(new T.Vector3(-.04,1,-.08).normalize())<.001)
  assert.ok(Math.abs(m.elements[13]-.333)<1e-5)
})
