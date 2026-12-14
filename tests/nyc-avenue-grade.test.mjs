import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {streetTiles} from '../src/city.ts'
import {pointAt} from '../src/lines.ts'
import {CityGround} from '../src/scene/city-ground.ts'
import {loadParcels} from '../src/scene/city-parcels.ts'
import {curbSurvey} from '../src/scene/curbs.ts'
import {Batch} from '../src/scene/geometry.ts'
import {loadDistricts} from '../src/scene/nyc-districts.ts'
import {streetScene} from '../src/scene/nyc-open.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('elevated street edges meet the district grade without covering curbside cars',async t=>{
  const kit=mockKit(t)
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(new URL('../public'+url,import.meta.url))))
  const [tiles,{blocks}]=await Promise.all([streetTiles(),loadDistricts(),loadParcels(kit)])
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  const point=ray.ray.origin,matrix=new Matrix4()
  for(const [route,at] of [['7',5140],['J',14420]])for(const dir of [1,-1]){
    const c=course(route,dir),d=dir===1?at:c.length-at
    const q=pointAt(c.line.path,at)
    curbSurvey(c,tiles)
    const ground=new CityGround(kit,c,tiles,blocks),near=new Batch(c,kit)
    const label=route+' direction '+dir
    try{
      ground.update(q.x,q.y,d,[])
      streetScene(near,d-79,d+79,false)
      near.finish(true)
      const strip=near.group.children.find(m=>m.material.name==='cityGround')
      assert.ok(strip,label)
      const {position}=strip.geometry.attributes
      assert.ok(position.count>30)
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i)
        point.y+=5
        const hit=ray.intersectObject(ground.mesh,false)[0]
        assert.ok(hit,label)
        const gap=hit.distance-5
        assert.ok(gap>0&&gap<.16,label+' grade mismatch '+gap)
      }
      const parked=ground.mesh.getObjectByName('Parked cars on local streets')
      let count=0
      for(const vehicles of parked.children){
        if(vehicles.geometry.type==='PlaneGeometry')continue
        for(let i=0;i<vehicles.count;i++){
          vehicles.getMatrixAt(i,matrix)
          for(const side of [-1,1])for(const end of [-2.4,2.4]){
            point.set(side,0,end).applyMatrix4(matrix)
            point.y+=5
            assert.equal(ray.intersectObject(strip,false).length,0,label+' car straddles street edge')
          }
          count++
        }
      }
      assert.ok(count>10,label+' nearby parked cars')
    }finally{near.dispose();ground.dispose()}
  }
})
