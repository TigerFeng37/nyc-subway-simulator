import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {fixture} from './atlas-station.mjs'
import {physicalNorth} from '../src/nyc-decks.ts'
import {hellGateBridge} from '../src/scene/astoria-hell-gate.ts'
import {pointAt} from '../src/lines.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {astoriaParkway} from '../src/scene/astoria-parkway.ts'
import {
  Parkway,frontageLevel,parkwayFrame,queensTower,wardsTower,roadStart,roadEnd,streetDatum
} from '../src/scene/astoria-alignment.ts'

function near(value,target,margin=.02){
  assert.ok(Math.abs(value-target)<margin,`${value} is outside ${margin} of ${target}`)
}

test('the 31 St crossing and both tower bearings agree on the N and W in both directions',()=>{
  const crossing=parkwayFrame(0)
  for(const route of ['N','W'])for(const dir of [-1,1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='R03')
    const p=pointAt(c.line.path,dir===1?st.d:c.length-st.d)
    const origin=surveyOrigin(c,st.d)
    near(origin.y,streetDatum)
    near(Math.hypot(crossing.x-p.x,crossing.z-p.y),46,.1)
    near(origin.y+crossing.y,5.12)
    near(c.frame(st.d).y-origin.y,8.2)
    for(const [d,azimuth,distance] of [[queensTower,323.44,1077],[wardsTower,325.30,1496]]){
      const q=parkwayFrame(d),east=q.x-p.x,north=p.y-q.z
      near((360+Math.atan2(east,north)*180/Math.PI)%360,azimuth,.06)
      near(Math.hypot(east,north),distance,1)
    }
  }
})

test('the road descends below the avenues, rises on the Queens approach and crests at midspan',()=>{
  const height=d=>parkwayFrame(d).y+streetDatum
  for(const [d,target] of [[-294,9.01],[-33,4.82],[84,8.45],[165,10.1],[434,20.36],[714,30.48]])
    near(height(d),target,.13)
  for(const d of [-261,-84,0])assert.ok(frontageLevel(d)-parkwayFrame(d).y>5.5)
  near(height(queensTower),43.62)
  near(height(wardsTower),43.62)
  near(height((queensTower+wardsTower)/2),47.92)
  near(wardsTower-queensTower,420.624,1.2) // Local Mercator scale
  for(let d=roadStart+.01;d<roadEnd-.01;d+=1.7){
    const a=parkwayFrame(d-.01),p=parkwayFrame(d),b=parkwayFrame(d+.01)
    const horizontal=Math.hypot(b.x-a.x,b.z-a.z)
    near(Math.hypot(p.dx,p.dz),1,1e-8)
    near(Math.atan2(b.y-a.y,horizontal),p.pitch,1e-5)
    near(Math.atan2(a.x-b.x,a.z-b.z),p.yaw,1e-5)
    assert.ok(Math.abs(p.pitch)<.055)
  }
})

test('the model batches both traffic directions and shares poses, lights and the district datum',t=>{
  const kit=mockKit(t),c=course('N',-1),model=astoriaParkway(c,kit)
  const scene=new T.Scene()
  scene.add(model.group)
  model.update(0,0)
  const objects=model.group.children
  const bodies=objects.filter(o=>o.material.name==='astoriaVehicles')
  const shadows=objects.filter(o=>o.material.name==='astoriaShadows')
  const caps=objects.find(o=>o.material.name==='red')
  const cross=parkwayFrame(0)
  const poses=bodies.map(o=>o.instanceMatrix.array.slice())
  const tower=kit.material('astoriaTower'),beads=kit.material('astoriaCable')
  const dayTower=tower.emissiveIntensity,dayCable=beads.color.r
  assert.ok(objects.length<38)
  assert.ok(objects.every(o=>!o.castShadow))
  assert.ok(bodies.reduce((count,o)=>count+o.count,0)>300)
  for(const o of bodies)assert.ok(shadows.some(s=>s.instanceMatrix===o.instanceMatrix))
  const high=[]
  for(let i=0;i<caps.count;i++){
    const m=new T.Matrix4()
    caps.getMatrixAt(i,m)
    if(m.elements[13]>80)high.push(m.elements[13]+streetDatum)
  }
  assert.equal(high.length,4)
  for(const y of high)near(y,105.78)

  model.update(.2,1)
  let east=0,west=0,parked=0
  for(const [j,o] of bodies.entries()){
    const p=poses[j],q=o.instanceMatrix.array
    assert.ok(q.every(Number.isFinite))
    for(let i=12;i<q.length;i+=16){
      const x=p[i]-cross.x,z=p[i+2]-cross.z
      const along=x*cross.dx+z*cross.dz,lateral=z*cross.dx-x*cross.dz
      const step=(q[i]-p[i])*cross.dx+(q[i+2]-p[i+2])*cross.dz
      if(Math.abs(lateral)>29&&step===0)parked++
      if(Math.abs(along)>28||Math.abs(lateral)>11)continue
      assert.ok(Math.sign(step)===Math.sign(lateral))
      if(step<0)east++
      else west++
    }
  }
  assert.ok(east>0&&west>0&&parked>0)
  assert.ok(tower.emissiveIntensity>dayTower&&beads.color.r>dayCable)
  assert.ok(kit.material('astoriaAsphalt',true).emissiveIntensity>0)
  model.update(0,0)
  for(const [i,o] of bodies.entries())assert.deepEqual(o.instanceMatrix.array,poses[i])
  near(tower.emissiveIntensity,dayTower)
  near(beads.color.r,dayCable)
  let released=0
  for(const o of [...bodies,...shadows])o.geometry.addEventListener('dispose',()=>released++)
  model.dispose()
  assert.equal(released,bodies.length+shadows.length)
  assert.equal(model.group.children.length,0)
  assert.equal(scene.children.length,0)
})

test('the HANAC wing faces the parkway and its center rises above both end roofs',t=>{
  const kit=mockKit(t),model=astoriaParkway(course('W',1),kit)
  const wall=model.group.children.find(o=>o.material.name==='astoriaDouris')
  assert.ok(wall?.isInstancedMesh)
  const faces=[]
  for(let i=0;i<wall.count;i++){
    const m=new T.Matrix4()
    wall.getMatrixAt(i,m)
    const normal=new T.Vector3(0,0,1).transformDirection(m)
    if(normal.x<.66||normal.z>-.72)continue
    const foot=new T.Vector3(0,-.5,0).applyMatrix4(m)
    const top=new T.Vector3(0,.5,0).applyMatrix4(m)
    near(foot.y+streetDatum,9.4)
    faces.push(top.y+streetDatum)
  }
  assert.equal(faces.length,3)
  near(faces[0],49.6);near(faces[1],52.4);near(faces[2],49.6)
  model.update(0,0)
  assert.equal(wall.material.emissiveIntensity,0)
  model.update(0,1)
  assert.ok(wall.material.emissiveIntensity>.5)
  model.dispose()
})

test('Astoria traffic keeps its paint and shadow through changes in detail and daylight',t=>{
  const kit=mockKit(t),model=astoriaParkway(course('W',1),kit)
  const vehicles=model.group.children.filter(o=>o.material.name==='astoriaVehicles')
  const shadows=model.group.children.filter(o=>o.material.name==='astoriaShadows')
  const stencils=model.group.children.find(o=>o.material.name==='astoriaStencils')
  assert.ok(stencils?.count>20)
  const dims=new T.Vector3(),m=new T.Matrix4()
  const counts=vehicles.map(o=>o.geometry.index.count/3)
  assert.ok(Math.min(...counts)<100&&Math.max(...counts)>500)
  const scene=new T.Scene(),light=new T.DirectionalLight()
  scene.add(light,model.group)
  let inventory,nearCount
  const active=new Set()
  for(const seconds of [0,9.2,44,199,1277,.1,0]){
    model.update(seconds,0)
    const colors=[],seen=new Set()
    let detail=0,unlit=0
    for(const o of vehicles){
      const s=shadows.find(s=>s.instanceMatrix===o.instanceMatrix)
      assert.equal(o.count,s.count)
      if(!o.name.includes('distant'))detail+=o.count
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,m)
        dims.setFromMatrixScale(m)
        assert.ok(dims.x>.9&&dims.y>.9&&dims.z>.9)
        const r=o.instanceColor.getX(i)
        const type=o.name.replace(' distant','')
        assert.equal(s.instanceColor.getX(i),r<0?0:1)
        if(r<0)unlit++
        const key=type+' '+r+' '+o.instanceColor.getY(i)+' '+o.instanceColor.getZ(i)
        colors.push(key)
        seen.add(m.elements.slice(12,15).join(','))
      }
    }
    active.add(detail)
    if(!nearCount)nearCount=detail
    if(seconds===0)assert.equal(detail,nearCount)
    assert.ok(unlit>35)
    assert.equal(seen.size,colors.length)
    colors.sort()
    if(inventory)assert.deepEqual(colors,inventory)
    else inventory=colors
  }
  assert.ok(active.size>1)
  const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
  const shade=shadows[0].material
  shade.onBeforeCompile(shader)
  const sun=shader.uniforms.trafficSun.value
  light.position.set(-1,1,0);light.intensity=4
  shade.onBeforeRender(null,scene)
  near(sun.x,-Math.SQRT1_2);near(sun.w,1)
  light.position.set(1,.25,0);light.intensity=0
  shade.onBeforeRender(null,scene)
  assert.ok(sun.x>0);near(sun.w,0)
  model.dispose()
})

test('Hell Gate keeps the surveyed crown, truss spacing and bearings from both stations',t=>{
  const c=course('N',-1),b=new Parkway(c,mockKit(t))
  hellGateBridge(b)
  b.finish()
  const steel=b.group.children.find(o=>o.isInstancedMesh)
  const wall=b.group.children.find(o=>!o.isInstancedMesh)
  assert.equal(b.group.children.length,2)
  assert.equal(steel.material.name,'base')
  assert.equal(wall.material.name,'cement')
  assert.ok(steel.count*12+wall.geometry.index.count/3<11000)
  const top=new T.Box3().setFromObject(steel).max.y+streetDatum
  near(top,92.59,.05)

  const m=new T.Matrix4(),size=new T.Vector3(),ribs=[]
  let center,portals=0
  for(let i=0;i<steel.count;i++){
    steel.getMatrixAt(i,m)
    size.setFromMatrixScale(m)
    const p=new T.Vector3().setFromMatrixPosition(m)
    if(size.x>310&&size.z>28){
      center=p
      near(p.y+size.y/2+streetDatum,44.82,.15)
    }
    if(Math.abs(size.x-1.63)<.01)ribs.push(p)
    if(Math.abs(size.x-6.33)<.01){
      near(p.y+size.y/2+streetDatum,73.2)
      portals++
    }
  }
  assert.equal(portals,8)
  assert.equal(ribs.length,46)
  const crown=ribs.filter(p=>p.y+streetDatum>91.3)
  assert.equal(crown.length,2)
  near(crown[0].distanceTo(crown[1]),18.34)
  near((crown[0].x+crown[1].x)/2,center.x)
  near((crown[0].z+crown[1].z)/2,center.z)
  for(const [id,meters,azimuth] of [['R03',1412.4,345.62],['R01',1185.7,314.83]]){
    const st=c.scenery.find(s=>s.nyc.id===id)
    const p=pointAt(c.line.path,c.length-st.d),east=center.x-p.x,north=p.y-center.z
    near(Math.hypot(east,north),meters,.1)
    near(360+Math.atan2(east,north)*180/Math.PI,azimuth)
  }
  let disposed=false
  wall.geometry.addEventListener('dispose',()=>disposed=true)
  b.dispose()
  assert.ok(disposed)
})

for(const route of ['N','W'])for(const dir of [-1,1])
  test(route+' '+dir+' has a clear Hell Gate crossing at the south end of Ditmars',t=>{
    const {course:c,stop,batch,plan,nyc}=fixture(t,'R01',route,dir)
    const d=stop.d-44.5*physicalNorth(c,'R01'),p=c.frame(d)
    assert.ok(p.x<c.frame(stop.d).x&&p.z>c.frame(stop.d).z)
    const concrete=batch.group.children.filter(o=>o.material.name==='cement')
    const b=new Parkway(c,batch.kit)
    hellGateBridge(b)
    b.finish()
    b.group.position.copy(surveyOrigin(c,c.scenery.find(s=>s.nyc.id==='R03').d))
    b.group.updateMatrixWorld(true)
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,12)
    for(const rail of plan.rails){
      for(const x of [rail-1.7,rail,rail+1.7])for(const u of [-7,0,7]){
        ray.ray.origin.copy(batch.coord(d+u,x,4.5))
        const hit=ray.intersectObjects(concrete)[0]
        assert.ok(hit&&hit.distance>6.25&&hit.distance<7.3)
        assert.equal(ray.intersectObject(b.group).length,0)
      }
      ray.ray.origin.copy(batch.coord(2*stop.d-d,rail,4.5))
      assert.equal(ray.intersectObjects(concrete).length,0)
    }
    const deck=nyc.decks[0],mid=(deck.left+deck.right)/2
    for(const x of [deck.left+.53,deck.right-.53]){
      const pose=nyc.walk(d-10,x,20,0,0)
      near(pose.d,d+10)
      near(pose.x,x)
    }
    // The retaining walls meet the two ends of the local overpass.
    for(const x of [mid-25,mid+25]){
      ray.ray.origin.copy(batch.coord(d-15,x,6.2))
      ray.ray.direction.set(p.dx,0,p.dz)
      const hit=ray.intersectObject(b.group)[0]
      near(hit?.distance,5.82,.5)
    }
    b.dispose()
  })
