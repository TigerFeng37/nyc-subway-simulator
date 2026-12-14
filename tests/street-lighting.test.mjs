import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {streetTiles} from '../src/city.ts'
import {streetHeight,citySpans} from '../src/nyc-land.ts'
import {trackOffsets} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {curbSurvey} from '../src/scene/curbs.ts'
import {streetScene,openTrack} from '../src/scene/nyc-open.ts'
import {streetLight,updateStreetFixtures} from '../src/scene/street-fixtures.ts'
import {prepareShopSigns,shopDetails} from '../src/scene/nyc-shop-signs.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {StreetLighting} from '../src/scene/street-lighting.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function scene(t){
  const kit=mockKit(t)
  kit.structureLight=new StructureLight()
  kit.set('cityLamp',new T.MeshBasicMaterial())
  return kit
}
function fixtures(kit,group){
  return kit.structureLight.fixtures.patches.get(group)?.lamps??[]
}

test('a sloping block lights both sides of the pole from the fitted lenses, with no flat overlays',t=>{
  const kit=scene(t)
  updateStreetFixtures(kit,1)
  const b=new Batch({frame:d=>({x:0,y:10,z:-d,yaw:0,dx:0,dz:-1})},kit)
  b.grade(d=>d*.1,()=>{
    streetLight(b,10,9,.16,1,5.9)
    streetLight(b,21,-9,.16,-1,8.65)
  })
  b.finish(true)
  const lamps=fixtures(kit,b.group)
  const faces=b.group.children.find(o=>o.material.name==='cityLamp')
  assert.equal(faces.count,4)
  assert.equal(kit.has('street-light-pool'),false)
  for(const [i,source] of lamps.entries()){
    const m=new T.Matrix4()
    faces.getMatrixAt(i,m)
    const lens=new T.Vector3().setFromMatrixPosition(m)
    assert.ok(lens.distanceTo(source.point)<.04)
    assert.ok(Math.abs(lens.y-10+lens.z*.1-.16-source.height)<.08)
    assert.ok(source.radius>source.height*2)
    assert.equal(source.span,0)
    assert.equal(Math.abs(source.point.x)>9,i%2===1)
  }
  assert.equal(lamps[1].height,lamps[3].height)
  b.dispose()
  assert.equal(fixtures(kit,b.group).length,0)
})

test('both shop meshes use the opening and trade colour, shutters stay dark',t=>{
  const kit=scene(t)
  const door=new T.Vector3(-91,.24,12)
  for(const compact of [true,false]){
    if(!compact){
      kit.set('nyc-bay',new T.MeshStandardMaterial())
      prepareShopSigns(kit,1)
    }
    const b=new Batch({},kit)
    for(const id of [3,7,23,20,24,0])shopDetails(b,id,door,.83,8,3)
    const lights=fixtures(kit,b.group)
    assert.equal(lights.length,3)
    assert.equal(new Set(lights.map(q=>q.color)).size,3)
    for(const light of lights){
      assert.ok(light.span>6&&light.span<8)
      assert.equal(light.yaw,.83)
      assert.equal(light.point.x,door.x)
      assert.equal(light.point.z,door.z)
      assert.ok(light.point.y>door.y+1&&light.point.y<door.y+2)
    }
    assert.equal(door.y,.24)
    assert.equal(kit.has('nyc-shop-light'),false)
    b.dispose()
  }
})

test('day and dusk, stream changes and camera motion reuse one light table per world',()=>{
  const lights=new StreetLighting(),owner=new T.Group(),eye=new T.Vector3(1230,3,-72)
  const {streetPower,streetTable,streetOrigin}=lights.uniforms
  const source={point:eye.clone(),power:60,color:0xffddaa,height:6,yaw:.21,span:0,radius:16}
  lights.add(owner,source)
  lights.update(eye,0,false)
  assert.equal(streetTable.value,null)
  lights.update(eye,.2,false)
  const table=streetTable.value,version=table.version,origin=streetOrigin.value.clone()
  assert.ok(streetPower.value.y>0)
  assert.equal(streetPower.value.x,0)
  eye.z+=3
  lights.update(eye,1,true)
  assert.deepEqual(streetPower.value.toArray(),[1,1,0])
  assert.equal(table.version,version)
  assert.ok(table.image.data.every(Number.isFinite))
  lights.update(eye,1,false)
  assert.deepEqual(streetPower.value.toArray(),[1,1,1])
  eye.z+=30
  lights.update(eye,1,false)
  assert.notEqual(streetOrigin.value.y,origin.y)
  assert.equal(table.version,version+1)
  lights.column(owner,eye.clone(),.2)
  lights.update(eye,1,false)
  assert.equal(table.version,version+2)
  lights.remove(owner)
  lights.update(eye,1,false)
  assert.equal(streetPower.value.length(),0)
  assert.equal(streetTable.value,table)
  let disposed=0
  table.addEventListener('dispose',()=>disposed++)
  lights.dispose()
  assert.equal(disposed,1)
  assert.equal(streetTable.value,null)
})

test('78 St gets both offset approaches, 77 St a single row and 75 St its own station fittings in either direction',async t=>{
  const kit=scene(t)
  kit.set('cityGround',new T.MeshStandardMaterial())
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(new URL('../public'+url,import.meta.url))))
  const tiles=await streetTiles('/data/nyc12.bin')
  let outbound
  for(const dir of [1,-1]){
    const c=course('7',dir),to=d=>dir>0?d:c.length-d
    curbSurvey(c,tiles)
    const collect=cuts=>{
      const result=[]
      for(let i=1;i<cuts.length;i++){
        const a=to(cuts[i-1]),z=to(cuts[i])
        const b=new Batch(c,kit)
        streetScene(b,Math.min(a,z),Math.max(a,z),false)
        for(const lamp of fixtures(kit,b.group)){
          if(lamp.color!==0xf1f6ff)continue
          const p=lamp.point
          let d=(a+z)/2
          for(let j=0;j<6;j++){
            const frame=c.frame(d)
            d+=frame.dx*(p.x-frame.x)+frame.dz*(p.z-frame.z)
          }
          const marks=trackOffsets(c,d),frame=c.frame(d)
          const x=(p.z-frame.z)*frame.dx-(p.x-frame.x)*frame.dz
          assert.ok(Math.min(Math.abs(marks[0]-x),Math.abs(marks.at(-1)-x))<.025)
          assert.ok(Math.abs(p.y-frame.y+1.103)<.01)
          assert.ok(Math.abs(p.y-frame.y-streetHeight(c,d)-lamp.height)<.03)
          const lateral=dir*(x-(marks[0]+marks.at(-1))*.5)
          result.push([+to(d).toFixed(3),+lateral.toFixed(3)])
        }
        b.dispose()
      }
      return result.sort(([a,x],[b,y])=>a-b||x-y)
    }
    const whole=collect([5078,5355])
    for(const [s,n] of [[5093,2],[5106,2],[5182,2],[5259,2],[5338,4]])
      assert.equal(whole.filter(([d])=>Math.abs(d-s)<(s===5338?8:3)).length,n,'survey mark '+s)
    assert.deepEqual(collect([5078,5093,5099,5105,5173,5183,5270,5314,5341,5355]),whole)
    if(outbound)assert.deepEqual(whole,outbound)
    else outbound=whole
  }
})

test('columns remain registered only while their approach is loaded, with no fittings over the water',t=>{
  const kit=scene(t),c=course('7',1)
  kit.set('avenueAsphalt',new T.MeshStandardMaterial())
  const b=new Batch(c,kit)
  openTrack(b,5080,5125)
  const {patches}=kit.structureLight.fixtures
  assert.ok(patches.get(b.group).posts.length>=2)
  b.dispose()
  assert.equal(patches.size,0)
  const water=course('J',1)
  const crossing=citySpans(water).find(r=>r.kind==='williamsburg')
  const bridge=new Batch(water,kit)
  const middle=(crossing.shore+crossing.farShore)/2
  streetScene(bridge,middle-30,middle+30,false)
  const underwater=fixtures(kit,bridge.group).filter(l=>[0xf1f6ff,0xfff1d9].includes(l.color))
  assert.equal(underwater.length,0)
  bridge.dispose()
})
