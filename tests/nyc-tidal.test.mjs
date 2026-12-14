import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {pointAt} from '../src/lines.ts'
import {citySpans,waterLevel} from '../src/nyc-land.ts'
import {tideField} from '../src/scene/tidal-mask.ts'
import {Marsh} from '../src/scene/tidal-marsh.ts'
import {airport,arrival} from '../src/scene/bay-airport.ts'
import {bayCrossings} from '../src/scene/bay-crossings.ts'
import {Batch} from '../src/scene/geometry.ts'
import {CityGround} from '../src/scene/city-ground.ts'
import {districts} from '../src/scene/nyc-districts.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const origin={x:233,y:-1.93,z:2104}
function unpack(name){
  const data=gunzipSync(readFileSync(new URL('../public/data/nyc-'+name+'.bin',import.meta.url)))
  return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
}
test('tidal field preserves a dry island and separates habitat shadows from the water mask',t=>{
  const ring=(x,z,r)=>[x-r,z-r,x-r,z+r,x+r,z+r,x+r,z-r].map(n=>10*n)
  const area=[[ring(12500,8040,72),ring(12500,8040,16)]]
  const kit=mockKit(t),water=new T.ShaderMaterial({uniforms:{phase:{value:27}}})
  const land=new Marsh(kit,water,area,origin)
  const x=12500+origin.x,z=8040+origin.z
  assert.equal(land.water.uniforms.phase,water.uniforms.phase)
  assert.equal(land.water.uniforms.tideField.value,land.field)
  assert.equal(land.field.image.data,tideField(kit,area))
  assert.equal(land.dry(x,z),true)
  assert.equal(land.dry(x+9,z),true)
  assert.equal(land.dry(x+15,z),false)
  assert.equal(land.dry(x-27,z),false)
  assert.equal(land.dry(x,z+80),true)
  assert.equal(land.dry(x+5100,z),false)
  land.shade(x,z,.5);land.shade(x,z,.25)
  assert.equal(land.dry(x,z),true)
  assert.equal(land.field.image.data.indexOf(128)%2,1)
  let freed=0
  for(const object of [land.field,land.water,land.ground])object.addEventListener('dispose',()=>freed++)
  land.dispose();water.dispose()
  assert.equal(freed,3)
})
test('Jamaica Bay homes and airport hangars have complete, positive footprint records',()=>{
  const buildings=new Int16Array(unpack('tidal'))
  assert.equal(buildings.length%7,0)
  assert.ok(buildings.length>3200*7)
  let hangars=0
  for(let i=0;i<buildings.length;i+=7){
    const x=buildings[i]/4+14000,z=buildings[i+1]/4+12000
    assert.ok(x>11090&&x<17801&&z>7549&&z<16901)
    assert.ok(buildings[i+2]>0&&buildings[i+3]>0&&buildings[i+5]>0)
    if(x>14900&&z<9500&&buildings[i+2]*buildings[i+3]>160000)hangars++
  }
  assert.ok(hangars>4)
})
test('the bay district meets the homes and stays below water and the causeway in both directions',t=>{
  const db=districts(new Int32Array(unpack('buildings')),unpack('districts'))
  const kit=mockKit(t),sea=waterLevel('northChannel')
  for(const dir of [1,-1]){
    const c=course('A',dir),g=new CityGround(kit,c,[],db.blocks)
    const update=d=>{
      const q=pointAt(c.line.path,dir===1?d:c.length-d)
      g.update(q.x,q.y,d,[])
      return q
    }
    const near=dir===1?39654:c.length-39654
    update(near)
    assert.ok(g.surface(13635.5,8956).y>1)
    for(const p of citySpans(c)){
      for(let d=p.from;d<p.to;d+=46.2){
        const q=update(d)
        const h=g.surface(q.x,q.y).y
        assert.ok(h<c.frame(d).y-.56,p.kind+' rail '+dir+' at '+d)
        if(d>p.shore+15&&d<p.farShore-15)assert.ok(h<sea,p.kind+' water '+dir+' at '+d)
      }
    }
    g.dispose()
  }
})
test('road and air traffic follow simulation seconds and release their geometry',t=>{
  const kit=mockKit(t),b=new Batch(course('A',1),kit)
  const traffic=bayCrossings(b,origin),flight=airport(b,origin)
  b.finish()
  const road=b.group.getObjectByName('Cross Bay Boulevard traffic')
  const plane=flight.group.getObjectByName('Jamaica Bay arrival')
  assert.ok(plane.geometry.attributes.position.array.every(Number.isFinite))
  const pose=time=>{
    traffic.update(time);flight.update(time);flight.group.updateMatrixWorld()
    return [road.instanceMatrix.array.slice(),flight.group.matrixWorld.toArray()]
  }
  const a=pose(157),v=flight.group.position
  assert.ok(Math.abs(v.x-origin.x-13681)<4&&Math.abs(v.z-origin.z-9079)<4)
  assert.ok(v.y>60&&v.y<83)
  assert.notDeepEqual(a,pose(153))
  assert.deepEqual(a,pose(157))
  assert.deepEqual(arrival(42),arrival(298))
  for(const mark of [174,177,180,227,237]){
    const l=arrival(mark-.0001),r=arrival(mark+.0001)
    assert.ok(Math.hypot(l.height-r.height,l.along-r.along,l.side-r.side)<.015)
  }
  assert.ok(Math.abs(arrival(180).height-3.98)<.001)
  let freed=0
  for(const object of [road,road.geometry,road.material,plane.geometry,plane.material])object.addEventListener('dispose',()=>freed++)
  flight.dispose();traffic.dispose();b.dispose()
  assert.equal(freed,5)
})
