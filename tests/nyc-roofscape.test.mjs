import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Roofscape,roofCells} from '../src/scene/city-roofscape.ts'
import {house,pitchedHouse} from '../src/scene/nyc-houses.ts'
import {Batch} from '../src/scene/geometry.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('the outer skyline keeps the tallest substantial roof in each larger cell',()=>{
  const raw=new Int16Array([10,51,0,68,36, 15,100,0,240,42, 168,106,0,82,52])
  assert.throws(()=>roofCells(raw.subarray(1)),/Invalid/)
  const cells=roofCells(raw)
  const a=cells.get(0)
  assert.deepEqual([a[0],a[7],a[14]],[15,168,10])
  assert.deepEqual([a[6],a[13],a[20]],[2,1,0])
  assert.deepEqual([a[1],a[4],a[5]],[0,42,24])
  const sun={value:new T.Vector3(0,1,0)},uniforms={sun,daylight:{value:1},direct:{value:1},night:{value:0}}
  const sky=new Roofscape(cells,{mesh:{material:{uniforms}}})
  const [mesh]=sky.group.children
  assert.equal(mesh.material.uniforms.sun,sun)
  assert.equal(mesh.geometry.index.count,18)
  for(const [east,count] of [[0,3],[-5200,2],[-10000,1],[-20000,0],[0,3]]){
    sky.update(east,100)
    assert.equal(mesh.visible?mesh.geometry.instanceCount:0,count)
  }
  let released=0
  for(const obj of [mesh.geometry,mesh.material])obj.addEventListener('dispose',()=>released++)
  sky.dispose()
  assert.equal(released,2)
  assert.equal(sky.group.children.length,0)
})

test('the citywide survey is sorted into three progressively smaller drawing ranges',()=>{
  const bytes=gunzipSync(readFileSync(new URL('../public/data/nyc-roofscape.bin',import.meta.url)))
  const raw=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)
  const cells=roofCells(raw)
  const totals=[0,0,0]
  for(const points of cells.values()){
    let previous=2
    for(let i=0;i<points.length;i+=7){
      const tier=points[i+6]
      assert.ok(points[i+4]>0&&points[i+5]>0)
      assert.ok(tier>=0&&tier<=previous)
      totals[tier]++
      previous=tier
    }
  }
  assert.equal(totals.reduce((a,b)=>a+b),raw.length/5)
  assert.ok(totals[0]>45000&&totals[0]>totals[1]&&totals[1]>totals[2])
})

test('residential gables retain lot dimensions, street-facing doors and solid stoops',t=>{
  const s={x:0,z:24,base:2.6,w:9.2,l:12.3,h:8.1,kind:'B',storeys:2,yaw:0,seed:451}
  assert.ok(pitchedHouse(s))
  for(const changes of [{kind:'C'},{storeys:3},{h:17},{l:32},{seed:450}]){
    assert.ok(!pitchedHouse({...s,...changes}))
  }
  const kit=mockKit(t)
  for(const side of [-1,1]){
    const b=new Batch(course('7',1),kit)
    house(b,s,0,side,true)
    b.finish();t.after(()=>b.dispose())
    const shell=b.group.children.find(o=>o.material.name==='nyc-house')
    assert.equal(shell.count,1)
    const m=new T.Matrix4()
    shell.getMatrixAt(0,m)
    const top=new T.Vector3(0,1,0).applyMatrix4(m)
    assert.ok(Math.abs(top.y-s.base-s.h)<1e-5)
    assert.ok(m.elements[10]*side<0)
    const trims=b.group.children.find(o=>o.material.name==='base')
    const treads=[]
    for(let i=0;i<trims.count;i++){
      trims.getMatrixAt(i,m)
      if(Math.abs(m.elements[0])<1.79||Math.abs(m.elements[0])>1.81||m.elements[5]<1.55)continue
      treads.push(m.elements[13]+m.elements[5]/2)
      assert.ok((m.elements[14]-24)*side< -s.l/2)
    }
    assert.ok(Math.min(...treads)<s.base-1&&Math.max(...treads)>s.base)
  }
})
