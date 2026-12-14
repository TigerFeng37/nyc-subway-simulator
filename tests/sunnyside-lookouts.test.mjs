import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks,trackOffsets} from '../src/union.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {stockOptions} from '../src/rolling-stock.ts'
import {fixture,close} from './atlas-station.mjs'
import {mockKit} from './nyc-render-helpers.mjs'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {StationViews,surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {queensBoulevard,isCityView} from '../src/scene/queens-boulevard.ts'

for(const dir of [1,-1])for(const [id,height] of [['714',38.207],['716',27.107]]){
  test('Sunnyside skyline from the western end of '+id+' on the 7, '+dir,t=>{
    const {course:c,stop,batch,steps,nyc,f}=fixture(t,id,'7',dir)
    const base=surveyOrigin(c,stop.d),views=lookouts(c,stop)
    assert.deepEqual(lookouts(c,stop,true),views)
    assert.ok(views.length>=2)
    for(const {name,x,offset,bearing,tilt,fov} of views){
      const d=stop.d+offset,eye=batch.coord(d,x,f+1.61)
      close(eye.y,height,name+' NAVD88')
      for(const h of [-.05,.05]){
        const next=nyc.walk(d,x,h,h,0)
        close(next.d,d+h,name);close(next.x,x+h,name);close(next.height,0,name)
      }
      const az=bearing*Math.PI/180
      const ray=new T.Vector3(Math.sin(az),Math.tan(tilt*Math.PI/180),-Math.cos(az)).normalize()
      assert.ok(ray.x<-.93)
      const hit=new T.Raycaster(eye,ray,.002,14).intersectObjects([batch.group,steps.group])[0]
      assert.ok(!hit,name+' blocked by '+hit?.object.material.name)
      for(const train of stockOptions(c.line))assert.ok(offset*dir>train.count*train.length/2,name+' through '+train.series)
      // The footprint centre of the Empire State Building is approximately
      // 4.55 km west of Rawson and 5.62 km west of Bliss.
      const dx=357.5+base.x-eye.x,dz=-1501.25+base.z-eye.z
      const target=360+Math.atan2(dx,-dz)*180/Math.PI
      assert.ok(Math.abs(Math.hypot(dx,dz)-(id==='716'?4550:5620))<20)
      assert.ok(Math.abs(target-bearing)<(name==='Empire State Building'?.6:.78*fov))
    }
  })
}

// Project each car back onto the curved and graded course. A simple fixed
// offset in plan view would miss errors near the ends of the viaduct.
function traffic(site,c,stop){
  const matrix=new T.Matrix4(),p=c.frame(stop.d),lanes=new Map()
  let moving=0,parked=0
  for(const mesh of site.group.children){
    if(mesh.material.name!=='astoriaVehicles')continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix)
      let d=stop.d+(x-p.x)*p.dx+(z-p.z)*p.dz
      for(let j=0;j<3;j++){
        const q=c.frame(d)
        d+=(x-q.x)*q.dx+(z-q.z)*q.dz
      }
      const q=c.frame(d),tracks=trackOffsets(c,d,c.nearestScenery(d))
      const v=(z-q.z)*q.dx-(x-q.x)*q.dz-(tracks[0]+tracks.at(-1))/2
      const k=Math.round(v)
      assert.ok(Math.abs(y-q.y-streetHeight(c,d))<.03)
      if(Math.abs(k)===8)parked++
      else{
        assert.ok(Math.abs(v)>12&&Math.abs(v)<18.5)
        // A model's negative Z axis must face in the direction of traffic.
        assert.ok(-(q.dx*matrix.elements[8]+q.dz*matrix.elements[10])*Math.sign(k)>.95)
        moving++
      }
      if(!lanes.has(k))lanes.set(k,[])
      lanes.get(k).push(d)
    }
  }
  assert.deepEqual([...lanes.keys()].sort((a,b)=>a-b),[-18,-15,-12,-8,8,12,15,18])
  for(const centres of lanes.values()){
    centres.sort((a,b)=>a-b)
    for(let i=1;i<centres.length;i++)assert.ok(centres[i]-centres[i-1]>6.5,'overlap at '+centres[i])
  }
  assert.ok(moving>=50&&parked>=50)
  return lanes
}

for(const dir of [1,-1])test('Queens Boulevard and the CityView bubbles on 7X, '+dir,t=>{
  const {line}=unionJourney('7X',dir,false),c=new Course(line,dir,unionTracks(line))
  const lowery=c.scenery.find(st=>st.nyc?.id==='715')
  const kit=mockKit(t),sites=new StationViews(new T.Scene(),c,kit)
  assert.ok(lowery&&isCityView(4816.5,-1196)&&!isCityView(4876,-1160.75))
  assert.equal(sites.owner(4816.5,-1196),lowery.d)
  const site=queensBoulevard(c,kit)
  const crowns=site.group.children.filter(o=>!o.isInstancedMesh&&o.material.name==='base')
    .map(o=>new T.Box3().setFromObject(o).max.y).sort((a,b)=>a-b)
  assert.equal(crowns.length,2)
  assert.ok(Math.abs(crowns[0]-38.1)<.1&&Math.abs(crowns[1]-38.4)<.1)
  site.update(0,1)
  const initial=traffic(site,c,lowery)
  for(const seconds of [11,26,41,60,72,3617]){
    site.update(seconds,0)
    const later=traffic(site,c,lowery)
    assert.deepEqual(initial.get(8),later.get(8))
    if(seconds===26)assert.notDeepEqual(initial.get(12),later.get(12))
  }
  site.dispose();sites.dispose()
  assert.equal(site.group.children.length,0)
})
