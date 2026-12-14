import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {streetBlade,stopPlate,parkingPlate} from '../src/scene/street-signs.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('the 24 × 9 inch blade is readable on both sides and retained until both batches unload',t=>{
  const kit=mockKit(t),c=course('7',1),a=new Batch(c,kit),b=new Batch(c,kit)
  streetBlade(a,5106,11,4,.2,'78  St')
  streetBlade(b,5106,-11,4,.2,'78 St')
  a.finish();b.finish()
  const key='cross-street-78 St'
  const mesh=a.group.children.find(m=>m.material.name===key)
  assert.equal(mesh.count,1)
  assert.equal(mesh.material,b.group.children.find(m=>m.material.name===key).material)
  const m=new Matrix4()
  mesh.getMatrixAt(0,m)
  const scale=new Vector3().setFromMatrixScale(m)
  assert.ok(Math.abs(scale.x-24*.0254)<.00001&&Math.abs(scale.y-9*.0254)<.00001)
  const start=new Vector3().setFromMatrixPosition(m).distanceTo(a.coord(5106,11,4))
  assert.ok(start>.046&&start<.051,'attached at the end of the bracket')
  const {position,normal,uv}=mesh.geometry.attributes
  for(let i=0;i<position.count;i++){
    const z=normal.getZ(i),x=position.getX(i)
    if(Math.abs(z)>.5)assert.ok(Math.abs(uv.getX(i)-(z>0?x:1-x)*7/8)<1e-6)
    else assert.ok(uv.getX(i)>7/8)
  }
  let released=0
  mesh.material.map.addEventListener('dispose',()=>released++)
  a.dispose();assert.equal(released,0)
  b.dispose();assert.equal(released,1)
  assert.ok(!kit.has(key))
})

test('NYC street types are raised on short blades and written out below long names',t=>{
  const kit=mockKit(t),b=new Batch(course('7',1),kit)
  t.after(()=>b.dispose())
  const lines=[]
  const pen=new Proxy({fillText:(text,x,y)=>lines.push([text,y/24])},{
    get:(obj,key)=>obj[key]??(()=>{})
  })
  document.createElement=()=>({getContext:()=>pen})
  streetBlade(b,5100,11,3,0,'78 St')
  streetBlade(b,5100,11,4,0,'5 Ave')
  streetBlade(b,5100,11,5,0,'Roosevelt Av')
  assert.deepEqual(lines,[['78',7.5],['St',4.5],['5',7.5],['Av',4.5],['Roosevelt',4.9],['Avenue',8.2]])
})

test('STOP has an octagonal outline and curb rules use metal backs facing away from the driver',t=>{
  const kit=mockKit(t),b=new Batch(course('7',-1),kit)
  stopPlate(b,5100,11,2.8,Math.PI/2)
  const rules=['meter','no-parking','no-standing']
  for(const [i,rule] of rules.entries())parkingPlate(b,5110+i*15,11,2.5,-Math.PI/2,rule)
  b.finish();t.after(()=>b.dispose())
  for(const name of ['stop',...rules]){
    const mesh=b.group.children.find(m=>m.material.name==='street-'+name)
    const {position,normal,uv}=mesh.geometry.attributes,outline=new Set()
    for(let i=0;i<position.count;i++){
      if(normal.getZ(i)>.5){
        outline.add([position.getX(i),position.getY(i)].join(','))
        assert.ok(uv.getX(i)<=7/8)
        assert.ok(position.getZ(i)>.12)
      }else assert.ok(uv.getX(i)>7/8)
    }
    if(name==='stop')assert.equal(outline.size,8)
    const m=new Matrix4()
    mesh.getMatrixAt(0,m)
    const scale=new Vector3().setFromMatrixScale(m)
    const [width,height]=name==='stop'?[30,30]:[18,name==='meter'?18:12]
    assert.ok(Math.abs(scale.x-width*.0254)<.00001&&Math.abs(scale.y-height*.0254)<.00001)
    const normalWorld=new Vector3(0,0,1).transformDirection(m)
    const p=b.frame(name==='stop'?5100:5110+rules.indexOf(name)*15)
    assert.ok((p.dx*normalWorld.z-p.dz*normalWorld.x)*(name==='stop'?1:-1)>.999)
  }
})
