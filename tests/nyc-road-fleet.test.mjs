import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {models,roadCar,streetSeed,warning} from '../src/scene/road-fleet.ts'
import {vehicleShape,VehiclePool} from '../src/scene/vehicle-pool.ts'
import {panel} from '../src/scene/vehicle-parts.ts'
import {Batch} from '../src/scene/geometry.ts'
import {park} from '../src/scene/parked-car.ts'
import {avenueLane} from '../src/scene/avenue-lane.ts'
import {AvenueTraffic} from '../src/scene/avenue-traffic.ts'
import {roadsAt,streetScene} from '../src/scene/nyc-open.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {trackOffsets} from '../src/union.ts'
import {cycle,signalPhase} from '../src/scene/street-signals.ts'
import {signalized} from '../src/scene/street-corners.ts'

function close(x,y,tolerance=.001){
  assert.ok(Math.abs(x-y)<tolerance,x+' expected near '+y)
}

test('fleet silhouettes share a road datum, wheelbase, lamp orientation and measured roof height',()=>{
  for(const [kind,m] of Object.entries(models)){
    assert.ok(m.axle<m.rake&&m.axle-m.radius> -m.end&&m.rear+m.radius<m.end&&m.front<m.rake&&m.rake<m.crown&&m.crown<m.back,kind)
    for(const distant of [false,true]){
      const g=vehicleShape(kind,distant)
      assert.equal(g,vehicleShape(kind,distant))
      const {position,panel:finish,drive}=g.attributes
      for(const attr of Object.values(g.attributes)){
        assert.equal(attr.count,position.count)
        assert.ok(attr.array.every(Number.isFinite),kind)
      }
      assert.ok(g.index.array.every(i=>i<position.count))
      const faces=new Set(finish.array),axles=new Set()
      let highest=0
      for(let i=0;i<finish.count;i++){
        const piece=finish.getX(i),z=position.getZ(i)
        if(piece===panel.head)assert.ok(z<0,kind)
        if(piece===panel.tail)assert.ok(z>0,kind)
        if(piece===panel.wheel||piece===panel.steelWheel){
          axles.add(Number((z+(g.attributes.uv.getX(i)<.5?1:-1)*m.radius).toFixed(3)))
        }
        if(piece===panel.paint)highest=Math.max(highest,position.getY(i))
        assert.equal(drive.getW(i),warning(kind))
      }
      assert.ok(faces.has(panel.head)&&faces.has(panel.tail)&&faces.has(panel.glass),kind)
      assert.equal(faces.has(panel.beaconA)&&faces.has(panel.beaconB),!!warning(kind),kind)
      assert.ok(axles.has(m.axle)&&axles.has(m.rear),kind)
      close(highest,m.roof,distant?.022:.011)
      g.computeBoundingBox()
      close(g.boundingBox.min.y,0)
      close(g.boundingBox.min.z,-m.end,.18)
      close(g.boundingBox.max.z,m.end,.14)
      if(['hatch','sedan','suv','van'].includes(kind)){
        if(distant)assert.ok(g.index.count/3<100)
        else assert.ok(faces.has(panel.indicator)&&faces.has(panel.brake)&&faces.has(panel.daytime))
      }
    }
  }
  close(models.sedan.rear-models.sedan.axle,2.825)
  close(models.suv.rear-models.suv.axle,2.70)
  assert.ok(models.hatch.end<models.sedan.end&&models.sedan.roof<models.suv.roof)
})

test('street sampling is stable and keeps active response vehicles uncommon and oversized trucks out of short bays',()=>{
  const service=['patrol','ambulance','coned','verizon','mta']
  assert.deepEqual(service.map(warning),[1,2,3,3,3])
  for(const road of ['local','curb','avenue','highway']){
    const counts=new Map()
    for(let i=0;i<12000;i++){
      const seed=streetSeed(i*13.83,8.27)
      const car=roadCar(seed,road)
      if(i%997===0)assert.deepEqual(car,roadCar(seed,road))
      assert.ok(car.variation>=0&&car.variation<1)
      const {kind}=car
      counts.set(kind,(counts.get(kind)??0)+1)
      if(road==='local')assert.ok(models[kind].end*2<=5.12)
    }
    const active=service.reduce((v,k)=>v+(counts.get(k)??0),0)
    assert.ok(active>0&&active<800,road+' '+active)
    for(const kind of ['hatch','sedan','suv','van'])assert.ok(counts.get(kind)>200)
    if(road!=='local')for(const kind of service)assert.ok(counts.has(kind),road+' '+kind)
  }
})

test('pooled headlights, braking, blinkers, wheel angle and contact patch share the same vehicle',t=>{
  const group=new T.Group(),kit=mockKit(t),m=new T.Matrix4().makeRotationY(.83).setPosition(1,2,3)
  const pool=new VehiclePool(group,kit,'patrol',4)
  pool.add(m,0xffffff,models.patrol.radius*2,1,-1)
  pool.finish()
  const {mesh,contact,drive}=pool
  assert.equal(mesh.instanceMatrix,contact.instanceMatrix)
  assert.equal(mesh.geometry.attributes.drive,contact.geometry.attributes.drive)
  assert.deepEqual(Array.from(drive.array.slice(0,4)),[2,1,-1,1])
  assert.equal(mesh.count,1)
  assert.equal(contact.instanceColor.getX(0),1)
  assert.ok(mesh.instanceColor.getX(0)>0)
  pool.finish()
  assert.ok(!mesh.visible&&!contact.visible)
  pool.dispose()
  assert.equal(group.children.length,0)
  const batch=new Batch(course('7',1),kit)
  park(batch,m,'mta',0xffffff)
  batch.finish()
  const [truck,shade]=batch.group.children
  assert.equal(truck.geometry.attributes.drive.getW(0),3)
  assert.equal(shade.geometry.attributes.drive.getW(0),3)
  assert.ok(truck.instanceColor.getX(0)<0)
  assert.equal(shade.instanceColor.getX(0),0)
  batch.dispose()
})

test('waves clear close signal pairs, brake before the line, and restart from rest',()=>{
  for(const route of ['4','6','7']){
    const c=course(route,1),roads=roadsAt(c)
    const signals=roads.filter(signalized)
    for(const side of [-1,1]){
      const lane=avenueLane(c.length,c.dir,side,roads,2026)
      assert.ok(lane.stops.length>0)
      for(const {at,brake,go} of lane.stops){
        close(lane.motion(go-.001).along,at)
        assert.equal(lane.motion(go-.001).brake,1)
        assert.equal(lane.motion(go+.001).brake,0)
        close(lane.motion(go+.001).along,at)
        assert.ok(lane.motion(go+1).along>at)
        assert.ok(lane.motion(brake).along<at)
      }
      for(let t=0;t<cycle;t+=.25){
        let prev
        lane.each(t,0,c.length,(d,k)=>{
          assert.equal(side,k)
          if(prev!==undefined)assert.ok((prev-d)*k>7,route+' overlap at '+d)
          prev=d
          const red=signals.find(row=>Math.abs(row.d-d)<row.width*.5&&(t+signalPhase(row.d))%cycle>=34)
          assert.equal(red,undefined,route+' '+red?.name+' at '+t)
        })
      }
    }
  }
})

test('Roosevelt Avenue traffic follows the pavement and reverses the course without reversing the lane',t=>{
  const kit=mockKit(t)
  function runs(dir){
    const c=course('7',dir),scene=new T.Scene()
    const traffic=new AvenueTraffic(scene,kit,c,roadsAt(c))
    const distance=d=>dir>0?d:c.length-d
    const batches=[]
    for(let a=4920;a<5280;a+=60){
      const b=new Batch(c,kit)
      const ends=[distance(a),distance(a+60)].sort((a,b)=>a-b)
      streetScene(b,...ends,false)
      batches.push(b.finish())
    }
    traffic.stream(batches)
    function sample(seconds){
      const focus=distance(5100),p=c.frame(focus),matrix=new T.Matrix4()
      traffic.update(focus,seconds)
      const poses=[]
      scene.traverseVisible(o=>{
        if(o.material?.name!=='astoriaVehicles')return
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,matrix)
          const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix)
          let d=focus+(x-p.x)*p.dx+(z-p.z)*p.dz
          for(let j=0;j<3;j++){
            const q=c.frame(d)
            d+=(x-q.x)*q.dx+(z-q.z)*q.dz
          }
          const q=c.frame(d),rails=trackOffsets(c,d)
          const lane=(z-q.z)*q.dx-(x-q.x)*q.dz-(rails[0]+rails.at(-1))/2
          close(y,q.y+streetHeight(c,d)+.014,.035)
          assert.ok(Math.abs(lane)>1.26&&Math.abs(lane)<2.02)
          assert.ok(-(q.dx*matrix.elements[8]+q.dz*matrix.elements[10])*Math.sign(lane)>.95)
          poses.push([o.geometry.name,Math.round(distance(d)*2),o.geometry.attributes.drive.getY(i)])
        }
      })
      return poses.sort((a,b)=>a[1]-b[1])
    }
    const first=sample(0),later=sample(28)
    assert.ok(first.length>0&&later.length>0)
    assert.notDeepEqual(later,first)
    assert.deepEqual(sample(0),first)
    traffic.stream([])
    assert.deepEqual(sample(28),[])
    for(const batch of batches)batch.dispose()
    traffic.dispose()
    assert.equal(scene.children.length,0)
    return [first,later]
  }
  assert.deepEqual(runs(1),runs(-1))
})
