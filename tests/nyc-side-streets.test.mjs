import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {prefs} from '../src/preferences.ts'
import {Batch} from '../src/scene/geometry.ts'
import {crossStreet,parkingStripes} from '../src/scene/nyc-side-streets.ts'
import {roadStripe,asphaltMap} from '../src/scene/nyc-asphalt.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b)
const width=10.67
function setup(t,quality,dir=1){
  const previous=prefs.quality,kit=mockKit(t)
  const mark=d=>dir>0?d:240-d
  const course={dir,length:240,frame:d=>({x:0,y:mark(d)*.045,z:-mark(d),dx:0,dz:-dir,yaw:dir>0?0:Math.PI})}
  const b=new Batch(course,kit)
  t.after(()=>{b.dispose();prefs.quality=previous})
  prefs.quality=quality
  kit.set('asphalt',new T.MeshStandardMaterial())
  if(quality!=='low')asphaltMap(kit,kit.keep(new T.Texture()))
  return b
}

function road(b,dir=1,skew=.62){
  crossStreet(b,{d:dir>0?115:125,half:5,skew,side:dir},
    {width:9,lanes:2},width,()=>0,'bed')
  b.finish(true)
  return b.group.children.find(m=>m.material.name==='asphalt')?.geometry
}

test('a skew street lands on the same two curbs in either direction and follows the grade',t=>{
  const arrays=[1,-1].map(dir=>{
    const g=road(setup(t,'high',dir),dir)
    const {position:p,normal}=g.attributes
    assert.ok(g.index.count>20)
    const vertices=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      near(y,-z*.045-.124)
      near(Math.abs(-z-115-.62*(x-width-2))/Math.hypot(1,.62),4.5)
      assert.ok(normal.getY(i)>.995)
      vertices.push([x,y,z])
    }
    near(p.getX(0),width+4.88)
    near(p.getX(p.count-1),width+50)
    return vertices.sort((a,b)=>a[0]-b[0]||a[2]-b[2])
  })
  assert.deepEqual(...arrays)
})

test('Auto shortens the road, Low and extreme skew retain the district surface',t=>{
  const g=road(setup(t,'auto'))
  const p=g.attributes.position
  near(p.getX(p.count-1),width+32)
  assert.equal(road(setup(t,'low')),undefined)
  assert.equal(road(setup(t,'high'),1,.89),undefined)
})

test('crosswalk and parking paint are graded sheets without raised boxes or vertical sides',t=>{
  const b=setup(t,'high')
  roadStripe(b,115,6,.61,2.17,0xdcd9c9,()=>.4)
  parkingStripes(b,141,13,()=>.4,.354,54)
  b.finish()
  assert.equal(b.group.children.length,1)
  const mesh=b.group.children[0]
  assert.equal(mesh.material.name,'road-marking')
  assert.equal(mesh.isInstancedMesh,undefined)
  const {position:p}=mesh.geometry.attributes
  assert.equal(p.count,18)
  for(let i=0;i<p.count;i++)near(p.getY(i)+p.getZ(i)*.045,i<6?.006:-.13)
})
