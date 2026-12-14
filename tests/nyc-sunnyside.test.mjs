import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {OBB} from 'three/examples/jsm/math/OBB.js'
import yard from '../src/data/nyc-sunnyside.json' with {type:'json'}
import {sunnyside} from '../src/scene/sunnyside.ts'
import {YardLight} from '../src/scene/yard-light.ts'
import {piers,section,yardFloor,level} from '../src/scene/sunnyside-ground.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('through route is continuous, and both rows of viaduct columns land between rails',()=>{
  const through=yard.through.map(index=>yard.tracks[index])
  for(const [i,row] of through.entries()){
    if(i)assert.deepEqual(row.slice(1,3),through[i-1].slice(-2))
    for(let j=3;j<row.length;j+=2)assert.notDeepEqual(row.slice(j-2,j),row.slice(j,j+2))
  }
  for(const k of [0,1]){
    const rails=section(.63+(2*k-1)*10.83)
    for(const [j,pair] of piers.entries()){
      if(j)assert.ok(pair[k]-piers[j-1][k]>12)
      for(const track of rails)assert.ok(Math.abs(pair[k]-track)>3.65)
    }
  }
  assert.ok(Math.abs(yardFloor(4850,-1480,12)-level(4850)+.47)<1e-6)
  assert.equal(yardFloor(4610,-2560,19),19)
})

test('Sunnyside stock stays on the grade and clears parked car bodies and gantry legs',t=>{
  const kit=mockKit(t),model=sunnyside(course('7',1),kit)
  t.after(()=>model.dispose())
  const moving=model.group.getObjectByName('Sunnyside through train')
  const stored=model.group.children.find(m=>m!==moving&&m.material.name==='yard-steel')
  assert.ok(stored.count>=60)
  assert.equal(moving.geometry,stored.geometry)
  const m=new Matrix4(),objects=[]
  for(const mesh of model.group.children){
    if(!mesh.isInstancedMesh||mesh===moving||mesh===stored)continue
    mesh.geometry.computeBoundingBox()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const part=new OBB().fromBox3(mesh.geometry.boundingBox).applyMatrix4(m)
      if(part.center.y<level(part.center.x)+5.1)objects.push(part)
    }
  }
  function check(mesh,index){
    mesh.getMatrixAt(index,m)
    assert.ok(Math.abs(m.elements[13]-level(m.elements[12]))<.002)
    const body=new OBB(new Vector3(0,2.2,0),new Vector3(1.61,2,12.72)).applyMatrix4(m)
    for(const part of objects)if(body.center.distanceToSquared(part.center)<225)
      assert.ok(!part.intersectsOBB(body),'clearance at '+body.center.toArray().join(', '))
    return body
  }
  for(let i=0;i<stored.count;i++)objects.push(check(stored,i))
  model.update(157,0)
  assert.equal(moving.count,8)
  const posed=moving.instanceMatrix.array.slice()
  model.update(157,1)
  assert.deepEqual(moving.instanceMatrix.array,posed)
  for(let sec=0;sec<190;sec+=.13){
    model.update(sec,0)
    if(moving.count)check(moving,0)
  }
})

test('the yard repaints light only on a change of district or sun, and unloads its resources',t=>{
  const kit=mockKit(t),model=sunnyside(course('7',-1),kit)
  globalThis.Path2D=class {moveTo(){} lineTo(){} closePath(){}}
  const moving=model.group.getObjectByName('Sunnyside through train')
  const bed=model.group.children.find(mesh=>mesh.material.name==='sunnyside-ballast')
  const sun={x:0,y:1,z:0,direct:1}
  let freed=0
  for(const resource of [moving,bed.geometry,bed.material])resource.addEventListener('dispose',()=>freed++)
  const light=new YardLight()
  light.update(0,sun)
  const version=light.map.version
  light.update(.15,{...sun})
  assert.equal(light.map.version,version)
  assert.equal(light.night.value,.15)
  light.update(1,{...sun,direct:0})
  assert.equal(light.map.version,version+1)
  light.update(1,{...sun,direct:0},new Map([[1,{footprints:[]}]]))
  assert.equal(light.map.version,version+2)
  light.map.dispose()
  model.dispose()
  assert.equal(freed,3)
  assert.equal(model.group.children.length,0)
})
