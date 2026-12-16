import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {close,fixture} from './atlas-station.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {coneyAnchor,coneySite} from '../src/nyc-coney.ts'
import {stockOptions} from '../src/rolling-stock.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {coastData,unpack} from '../src/scene/outdoor-coney-data.ts'
import {aquariumLot,inAquariumLot} from '../src/scene/aquarium-lot.ts'
import {loadTrees} from '../src/scene/streetscape.ts'

// Test the actual boarding side, stair openings and end furniture, including
// the F express. The two inner Stillwell islands run in the opposite sense
// to the outer pair, so identical train directions do not imply equal poses.
for(const route of ['D','N','F','FX','Q'])for(const dir of [1,-1]){
  for(const id of (route==='D'||route==='N'?['D43']:['D43','D42'])){
    test('Coney Island platform views '+id+' '+route+' '+dir,t=>{
      const {course:c,stop:st,nyc,batch,steps,f,plan}=fixture(t,id,route,dir)
      const base=coneyAnchor(c,coneySite(c)),deck=plan.decks[0]
      const live=lookouts(c,st),all=lookouts(c,st,true)
      assert.ok(live.length>0)
      assert.deepEqual(all.slice(0,live.length),live)
      if(id==='D43')assert.ok(live.some(v=>v.name==='Stillwell train shed'))
      if(route==='Q'&&dir===-1){
        assert.equal(live[0].name,id==='D43'?'Wonder Wheel':'The Cyclone')
        if(id==='D42')assert.ok(live.some(v=>v.name==='Atlantic Ocean'))
      }
      for(const {name,x,offset,bearing,tilt,fov,height} of all){
        // Interior views are on the paid walking network. The transfer
        // paths are checked in nyc-stillwell and nyc-aquarium.
        if(height!==undefined){
          const poses=id==='D43'?['North crossover','Ramp to the trains','Transfer hall']:
            ['Ocean windscreen','West 8 Street mezzanine','Brighton escalator']
          assert.ok(poses.includes(name))
          for(const step of [-.095,.095]){
            const d=st.d+offset,next=nyc.walk(d,x,step,step,height)
            close(next.x,x+step,name);close(next.d,d+step,name);close(next.height,height,name)
          }
          continue
        }
        const d=st.d+offset,p=c.frame(d)
        assert.ok(d>plan.a&&d<plan.z&&x>deck.left&&x<deck.right,name)
        for(const step of [-.035,.035]){
          const next=nyc.walk(d,x,step,step,0)
          close(next.x,x+step,name);close(next.d,d+step,name);close(next.height,0,name)
        }
        const eye=batch.coord(d,x,f+1.61)
        close(eye.y,id==='D43'?11.844:route==='Q'?17.244:11.744,name+' NAVD88')
        const vx=Math.sin(bearing*Math.PI/180),vz=-Math.cos(bearing*Math.PI/180)
        const sight=new T.Vector3(vx,Math.tan(tilt*Math.PI/180),vz).normalize()
        const hit=new T.Raycaster(eye,sight,.002,20).intersectObjects([batch.group,steps.group])
          .find(h=>h.object.material.name!=='reflection')
        assert.ok(!hit,name+' blocked by '+hit?.object.material.name)

        // The gallery hides the player's train. On the live platforms any
        // ray looking across the track must first clear the end of the car.
        const toward=(vx*p.dz-vz*p.dx)*Math.sign(x)
        if(toward>0&&live.some(v=>v.name===name)){
          for(const stock of stockOptions(c.line)){
            const half=Math.max(stock.width,stock.thresholdWidth)/2
            const along=(p.dx*vx+p.dz*vz)*(Math.abs(x)-half)/toward
            assert.ok(Math.abs(offset+along)>stock.count*stock.length/2,name+' through '+stock.series)
          }
        }
        const angle=([x,z])=>Math.atan2(x+base.x-eye.x,eye.z-z-base.z)*180/Math.PI
        const error=target=>Math.abs((angle(target)-bearing+540)%360-180)
        if(name==='Wonder Wheel')assert.ok(error(coastData.wheel)<3)
        if(name==='Parachute Jump')assert.ok(error(coastData.jump)<1)
        if(name==='The Cyclone'){
          assert.ok(error(unpack(coastData.cyclone)[0])<fov*.6)
          assert.ok(error(coastData.wheel)<fov*.6)
        }
      }
    })
  }
}

// Separating axes of the actual sedan and utility meshes, in the ground
// plane. Diagonal bays on the eastern side cannot be checked with world AABBs.
function overlaps(a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  const radius=(car,angle)=>Math.abs(Math.cos(angle-car.yaw))*car.w+Math.abs(Math.sin(angle-car.yaw))*car.l
  for(const yaw of [a.yaw,b.yaw])for(const angle of [yaw,yaw+Math.PI/2]){
    if(Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))>radius(a,angle)+radius(b,angle))return false
  }
  return true
}

test('Aquarium parking stays on surveyed pavement, clear of trees, lights and other cars',async t=>{
  const kit=mockKit(t)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1024,height:1024}))
  await loadTrees(kit,true)
  const lot=aquariumLot(course('Q',-1),kit)
  const cars=[],posts=[],matrix=new T.Matrix4()
  let triangles=0
  for(const mesh of lot.group.children){
    const geometry=mesh.geometry
    triangles+=(mesh.count??1)*(geometry.index?.count??geometry.attributes.position.count)/3
    if(!mesh.isInstancedMesh)continue
    geometry.computeBoundingBox()
    const dimensions=geometry.boundingBox.getSize(new T.Vector3())
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix)
      const size=new T.Vector3().setFromMatrixScale(matrix).multiply(dimensions)
      const yaw=Math.atan2(matrix.elements[8],matrix.elements[10])
      if(mesh.material.name==='astoriaVehicles'){
        const detail=geometry.attributes.position.count
        assert.ok(x>1120||z>=17792?detail<250:detail>500,'vehicle detail at '+x+', '+z)
        cars.push({x,y,z,yaw,w:size.x/2,l:size.z/2})
      }
      if(['cityBranch','cityTree'].includes(mesh.material.name)||mesh.material.name==='base'&&size.y>5.2)
        posts.push({x,z,yaw:0,w:.19,l:.19})
    }
  }
  assert.ok(cars.length>150&&posts.length>=20)
  assert.ok(lot.group.children.length<=20&&triangles<100000)
  for(const [i,a] of cars.entries()){
    const label='vehicle at '+a.x+', '+a.z
    close(a.y,a.x<1130?2.38:1.88,label)
    for(const b of [...cars.slice(i+1),...posts])assert.ok(!overlaps(a,b),label+' overlaps '+b.x+', '+b.z)
    for(const w of [-a.w,a.w])for(const l of [-a.l,a.l]){
      const x=a.x+w*Math.cos(a.yaw)+l*Math.sin(a.yaw),z=a.z-w*Math.sin(a.yaw)+l*Math.cos(a.yaw)
      assert.ok(inAquariumLot(x,z),label+' outside lot')
    }
  }
  assert.ok(!inAquariumLot(...coastData.wheel))
  assert.ok(!inAquariumLot(...unpack(coastData.cyclone)[0]))
  lot.update(0,0)
  const light=kit.material('aquarium-lamps'),day=light.color.r
  lot.update(0,1)
  assert.ok(light.color.r>day)
  lot.dispose()
  assert.ok(!kit.has('aquarium-pavement')&&!kit.has('aquarium-lamps')&&!kit.has('aquarium-light-pool'))
  assert.ok(kit.has('cityTree')&&kit.has('astoriaVehicles'))
})
