import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
import {streetTiles} from '../src/city.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {trackOffsets} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {CityGround} from '../src/scene/city-ground.ts'
import {StructureLight} from '../src/scene/structure-light.ts'
import {curbSurvey,mouths} from '../src/scene/curbs.ts'
import {roadsAt,streetScene} from '../src/scene/nyc-open.ts'
import {trafficMast,updateStreetSignals} from '../src/scene/street-signals.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function instances(groups,key){
  const matrices=[]
  for(const batch of groups)for(const mesh of batch.group.children){
    if(mesh.material.name!==key)continue
    for(let i=0;i<mesh.count;i++){
      const m=new Matrix4()
      mesh.getMatrixAt(i,m)
      matrices.push(m)
    }
  }
  return matrices
}

test('78 St signals and arrows follow both offset openings, and 68 St has one incoming stop',async t=>{
  const kit=mockKit(t)
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(new URL('../public'+url,import.meta.url))))
  const tiles=await streetTiles('/data/nyc12.bin')
  for(const dir of [1,-1]){
    const c=course('7',dir)
    curbSurvey(c,tiles)
    const row=roadsAt(c).find(r=>r.name==='78 St'&&Math.abs((dir>0?r.d:c.length-r.d)-5106)<3)
    const b=new Batch(c,kit)
    streetScene(b,row.d-18,row.d+18,false)
    b.finish(true)
    assert.equal(row.flow,-dir)
    assert.equal(instances([b],'street-stop').length,0)
    assert.equal(instances([b],'street-signal').length,3)
    assert.equal(instances([b],'cross-street-Roosevelt Av').length,2)
    assert.equal(instances([b],'cross-street-78 St').length,2)
    for(const arm of mouths(c,row,10.67)){
      const k=arm.side,d=arm.d+k*(arm.half+1.24),p=c.frame(d)
      const rails=trackOffsets(c,d),axis=(rails[0]+rails.at(-1))*.5
      const expected=b.coord(d,axis+k*11.38,streetHeight(c,d)+(streetHeight(c,d)<-7.97?3.08:4.06))
      const right=dir*k<0
      const arrows=instances([b],right?'street-one-way-right':'street-one-way-left')
      assert.equal(arrows.length,1)
      assert.ok(new Vector3().setFromMatrixPosition(arrows[0]).distanceTo(expected)<.02)
      const arrow=new Vector3(right?1:-1,0,0).transformDirection(arrows[0])
      assert.ok(-dir*(p.dx*arrow.z-p.dz*arrow.x)>.99)
    }
    b.dispose()
    const stop=roadsAt(c).find(r=>r.name==='68 St'&&Math.abs((dir>0?r.d:c.length-r.d)-5910)<3)
    const road=new Batch(c,kit)
    streetScene(road,stop.d-17,stop.d+17,false)
    road.finish(true)
    const signs=instances([road],'street-stop')
    assert.equal(signs.length,1)
    assert.equal(instances([road],'street-signal').length,0)
    const p=c.frame(stop.d),normal=new Vector3(0,0,1).transformDirection(signs[0])
    assert.ok(-dir*(p.dx*normal.z-p.dz*normal.x)>.99)
    road.dispose()
  }
})

for(const dir of [1,-1])test('Jackson Heights approach lamps stay fixed at the district boundary, direction '+dir,t=>{
  const kit=mockKit(t),c=course('7',dir)
  kit.structureLight=new StructureLight()
  const ground=new CityGround(kit,c,[])
  t.after(()=>ground.dispose())
  const placements=cuts=>{
    const sections=cuts.slice(1).map((z,i)=>{
      const a=cuts[i],b=new Batch(c,kit)
      streetScene(b,dir>0?a:c.length-z,dir>0?z:c.length-a,false)
      t.after(()=>b.dispose())
      return b.finish(true)
    })
    return instances(sections,'street-fixtures').map(m=>m.toArray().join(',')).sort()
  }
  const whole=placements([5050,5430])
  assert.ok(whole.length>0)
  assert.deepEqual(placements([5050,5140,5275,5340,5430]),whole)
  assert.equal(placements([5340,5430]).length,0,'the station owns the pavement here')
})

test('crossing heads, hydrants and parking plates stay put when the 7 is streamed in smaller sections',t=>{
  const kit=mockKit(t),c=course('7',1)
  const build=(a,z)=>{
    const b=new Batch(c,kit)
    streetScene(b,a,z,false)
    t.after(()=>b.dispose())
    return b.finish(true)
  }
  const whole=[build(5050,5430)]
  const parts=[build(5050,5140),build(5140,5275),build(5275,5340),build(5340,5430)]
  const keys=['street-fixtures','street-light-pool','street-no-parking','street-no-standing','street-meter',
    'street-one-way-left','street-one-way-right','street-signal','cross-street-75 St']
  for(const key of keys){
    const poses=group=>instances(group,key).map(m=>m.toArray().join(',')).sort()
    assert.ok(poses(whole).length>0,key)
    assert.deepEqual(poses(whole),poses(parts),key)
  }
  assert.equal(instances(parts,'cross-street-75 St').length,2)
  assert.ok(instances(parts,'street-fixtures').length>instances(parts,'street-light-pool').length)
})

test('a shared signal clock provides walk, flashing hand, amber and all-red in both directions',t=>{
  const kit=mockKit(t),b=new Batch(course('7',1),kit)
  for(const k of [-1,1])trafficMast(b,5338+k*10,11*k,k,k*Math.PI/2,0,k>0)
  b.finish(true)
  t.after(()=>b.dispose())
  const [along,across]=[0,36].map(phase=>kit.material('street-led-'+phase).map)
  assert.equal(along.source,across.source)
  assert.equal(instances([b],'street-led-0').length,4)
  assert.equal(instances([b],'street-led-36').length,4)
  const states=seconds=>{
    updateStreetSignals(kit,seconds)
    return [along,across].map(m=>['walk','hand','blank','amber','red'][Math.round(4-5*m.offset.y)])
  }
  assert.deepEqual(states(0),['walk','red'])
  assert.deepEqual(states(22),['hand','red'])
  assert.deepEqual(states(22.5),['blank','red'])
  assert.deepEqual(states(31),['amber','red'])
  assert.deepEqual(states(34),['red','red'])
  assert.deepEqual(states(36),['red','walk'])
  assert.deepEqual(states(67),['red','amber'])
  assert.deepEqual(states(71),['red','red'])
  assert.deepEqual(states(72),states(0))
})
