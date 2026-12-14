import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Group,Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {couplingPose,coupledPair,railPath} from '../scripts/fleet-study/curve.mjs'
import {carLayout,carNumber,drawgearProfile,getTrainSpec} from '../src/train/fleet.ts'
import {createSmeeGuards} from '../src/train/smee-guards.ts'
import {bindTrucks} from '../src/train/trucks.ts'
import {nycCab} from '../src/train/nyc-cab.ts'
import {Course} from '../src/course.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'

const loader=new GLTFLoader()
const path=process.env.TRAIN_MODELS||'public/models/trains'
const net=nycNetwork()
// The New York service each class runs on in the simulator.
const services={H:'NYC3',Mb:'NYC6',R46:'NYCN',Z:'NYCD',R68A:'NYCB'}
const codes=['H','Mb','R46','Z','R68A']
const near=(a,b,eps=1e-5)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b)
const aim=(object,eye,point,range)=>new Raycaster(eye,point.clone().sub(eye).normalize(),0,range).intersectObject(object)
async function load(f,kind){
  const b=readFileSync(resolve(path,f.series+'-'+kind+'.glb'))
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
  scene.updateMatrixWorld(true)
  return scene
}

test('Pullman car numbers follow the A–B–B–A equipment order',()=>{
  const f=getTrainSpec('R46')
  const list=Array.from({length:f.count},(_,i)=>carNumber(f,i))
  assert.deepEqual(list,[5482,5483,5485,5484,5486,5487,5489,5488])
  list.forEach((n,i)=>assert.equal(carLayout(f,i).cab,n%2===0))
})

// Probe the glazing and the insert behind it separately. A correct UV quad
// behind an opaque sheet would pass a mesh count or bounding box test.
function checkFront(cab,f){
  const pullman=f.series==='R46',short=f.series.startsWith('R62')
  const half=f.length/2
  const cast=(x,y)=>{
    const o=new Vector3(x,f.floor+y,-half-.12)
    return new Raycaster(o,new Vector3(0,0,1),0,.72).intersectObject(cab)
  }
  const lamps=short?[[.687,.356],[.687,.789]]:pullman?[[.749,.516],[1.083,.516]]:[[.736,.45],[.736,.726]]
  for(const [j,[x,y]] of lamps.entries())for(const sign of [-1,1]){
    const name=j?'lamp_marker':'lamp_head'
    const hits=cast(sign*x,y)
    assert.equal(hits[0]?.object.name,name,f.series+' '+name+' lens exposed')
    assert.ok(hits[0].face.normal.z<-.75,'lens faces out of the car')
  }
  // Adjacent, coplanar Pullman lights and vertically arranged 68s have
  // completely different door reveals. Use paint below the lower glass.
  const leaf=cast(.08,.407)[0],cheek=cast(.511,.407)[0]
  if(pullman)near(leaf.distance-cheek.distance,0,.014)
  else near(leaf.distance-cheek.distance,short?.155:.267,.021)
  const blind=cab.getObjectByName('sign_front_route')
  for(const i of [0,1,2,3]){
    const p=new Vector3().fromBufferAttribute(blind.geometry.attributes.position,i).multiplyScalar(.85)
    blind.localToWorld(p)
    const hits=cast(p.x,p.y-f.floor)
    const pane=hits.find(h=>h.object.material.name==='glass')
    const sheet=hits.find(h=>h.object===blind)
    assert.ok(pane&&sheet&&pane.distance<sheet.distance,'blind behind its glass')
  }
  const eye=new Vector3((f.width/2-.10+.368)/2,f.floor+1.47,-half+1.07)
  for(const x of [-.12,0,.14])for(const rise of [-.13,.04]){
    const look=eye.clone().add(new Vector3(x,rise,-1))
    const hit=aim(cab,eye,look,1.25)[0]
    assert.equal(hit?.object.material.name,'glass',f.series+' windscreen is clear at '+x+' / '+rise)
  }
}

function checkShortRoof(model,f){
  // Both intermediate and driving ends are rounded on this stock. The
  // roll begins just under two metres above the passenger floor.
  const down=new Vector3(0,-1,0)
  const roof=(x,z)=>{
    const eye=new Vector3(x,f.height+.05,z)
    const hit=new Raycaster(eye,down,0,.64).intersectObject(model)[0]
    assert.ok(hit,'unbroken roof at '+x+' / '+z)
    return hit.point.y
  }
  for(const end of [-1,1]){
    const z=end*(f.length/2-.54)
    near(roof(0,z),f.height,.003)
    for(const s of [-1,1]){
      near(roof(s*.50,z),f.height-.047,.014)
      near(roof(s*1.00,z),f.height-.23,.015)
      near(roof(s*1.24,z),f.height-.42,.015)
      near(roof(s*1.31,z),f.floor+1.99,.022)
      near(roof(s*1.31,0),f.floor+1.99,.022)
      const cap=end*(f.length/2-.305)
      assert.ok(roof(0,cap)-roof(s*1.1,cap)>.225,'rounded end casting')
    }
  }
}

function checkCrown(cab,f){
  const half=f.length/2
  const crown=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,f.height+.10,z-half),new Vector3(0,-1,0),0,.66)
    return ray.intersectObject(cab)[0]?.point.y
  }
  const face=(x,y)=>{
    const ray=new Raycaster(new Vector3(x,f.floor+y,-half-.1),new Vector3(0,0,1),0,.6)
    return ray.intersectObject(cab)[0]?.point.z+half
  }
  // Sample both the arch across the car and the longitudinal roll
  // into the windscreen. A flat lid with filleted corners fails both.
  const peak=crown(0,.6)
  near(peak,f.height,.003)
  assert.ok(crown(0,.26)<peak-.14&&crown(0,.37)>peak-.10)
  for(const side of [-1,1]){
    const drop=x=>peak-crown(side*x,.52)
    assert.ok(drop(.5)>.020&&drop(.5)<.060)
    assert.ok(drop(1)>.160&&drop(1)<.222)
    assert.ok(drop(1.32)>.36&&drop(1.32)<.425)
    // Probe below the lowest safety cable on the route-sign side.
    const jamb=face(side*.59,.035)
    assert.ok(face(side*1.25,.035)-jamb>.064,'swept quarter panel')
    assert.ok(face(side*1.40,.035)-jamb>.085,'rolled corner')
    // The corners of the shade boxes have to stay behind the end skin.
    const origin=new Vector3(side*1.2899,f.floor+2.014,-half-.1)
    const post=new Raycaster(origin,new Vector3(0,0,1),0,.65).intersectObject(cab)[0]
    assert.equal(post?.object.material.name,'steel','cab visor behind casting')
    const step=face(side*.53,-.094)
    assert.ok(step-face(0,-.094)>.050,'bowed anti-climber')
    assert.ok(jamb-step>.044,'step projects beyond the apron')
    assert.ok(face(side*.53,-.056)-step>.017,'open gutter between the ribs')
  }
  near(face(0,-.094),.047,.001)
}

function checkDesk(cab,f){
  const eye=new Vector3((f.width/2-.10+.368)/2,f.floor+1.47,-f.length/2+1.07)
  const combined=f.series==='R46'
  const power=cab.getObjectByName(combined?'cab_controller':'cab_power')
  const brake=cab.getObjectByName('cab_brake'),needle=cab.getObjectByName('cab_air')
  assert.equal(!!brake,!combined)
  assert.equal(!!cab.getObjectByName(combined?'cab_power':'cab_controller'),false)
  const dial=cab.getObjectByName('cab_velocity')
  const stock=dial.material
  const controls=nycCab(cab,f)
  const map=dial.material.map
  try{
    assert.equal(map.flipY,false)
    const initial=map.version
    for(const notch of [5,-9,0]){
      controls.update(48,notch,0,0,'14 St',false,65)
      assert.equal(map.version,initial+1,'only repaint speedometer for a new speed')
      assert.equal(Math.abs(power.rotation.y)>.1,combined?notch!==0:notch>0)
      if(brake)assert.equal(Math.abs(brake.rotation.y)>.1,notch<0)
      assert.equal(Math.abs(needle.quaternion.w)<.9,notch<0)
      cab.updateMatrixWorld(true)
      for(const key of ['cab_screen','cab_velocity']){
        const panel=cab.getObjectByName(key)
        for(let i=0;i<4;i++){
          const point=new Vector3().fromBufferAttribute(panel.geometry.attributes.position,i)
          panel.localToWorld(point.multiplyScalar(.94))
          const hit=aim(cab,eye,point,1.6)[0]
          assert.equal(hit?.object.name,key,f.series+' notch '+notch+' obstructs '+key+' corner '+i)
        }
      }
    }
  }finally{controls.dispose()}
  assert.equal(dial.material,stock)
}

function gearContact(car,item,end,arm,x){
  const sign=item.reversed?-end:end
  const node=car.getObjectByName(sign<0?'drawgear_front':'drawgear_rear')
  near(node.scale.z,1,.00012)
  return node.localToWorld(new Vector3(item.reversed?-x:x,0,sign*arm))
}

function checkJoint(f,layout,cab,coach,which){
  const indices=coupledPair(layout,which)
  const pair=indices.map(i=>layout[i])
  const short=f.series.startsWith('R62')
  const cars=pair.map(({cab:driving,reversed})=>{
    const model=(driving?cab:coach).clone()
    if(reversed)model.rotation.y=Math.PI
    return new Group().add(model)
  })
  const root=new Group().add(...cars)
  const gate=cars[0].getObjectByName('irt_gate_'+(pair[0].reversed?'R_1':'L_2'))
  const prototype=gate?.geometry
  const guard=createSmeeGuards(cars,pair,f)
  const cable=cars[0].getObjectByName('smee_side_guards')
  assert.equal(!!cable,!short)
  assert.equal(!!gate,short)
  if(short)assert.notEqual(gate.geometry,prototype)
  const pins=pair.map((l,i)=>l.cab&&cars[i].getObjectByName('guard_stowed')).filter(Boolean)
  function place(angle){
    couplingPose(f,angle).cars.forEach(({x,z,yaw},i)=>{
      cars[i].position.set(x,0,z)
      cars[i].rotation.y=yaw
    })
    guard.update()
    root.updateMatrixWorld(true)
  }
  try{
    place(0)
    for(const pin of pins)assert.equal(pin.visible,false,'stowed loops replaced on coupled ends')
    for(const angle of [-12,0,12]){
      place(angle)
      for(const x of [0,.09]){
        const a=gearContact(cars[0],pair[0],1,.524,x)
        const b=gearContact(cars[1],pair[1],-1,.524,x)
        near(a.distanceTo(b),0)
      }
      if(short){
        for(const [i,car] of cars.entries())for(const key of ['L','R']){
          const index=(i===0)===pair[i].reversed?'1':'2'
          const mesh=car.getObjectByName('irt_gate_'+key+'_'+index)
          const pos=mesh.geometry.attributes.position,vertex=new Vector3()
          let reach=-Infinity
          for(let n=0;n<pos.count;n++){
            mesh.localToWorld(vertex.fromBufferAttribute(pos,n))
            reach=Math.max(reach,(i?-1:1)*vertex.z)
          }
          near(reach,-.001,.0001)
          const version=pos.version
          guard.update()
          assert.equal(pos.version,version)
        }
      }else{
        assert.ok(cable.visible)
        const pos=cable.geometry.attributes.position
        // Both rings of every open span should meet the pin centres. A
        // foreshortened inside run can disappear behind one of the posts.
        const size=pos.count/6
        const center=(n,t)=>{
          const v=new Vector3()
          for(let j=0;j<6;j++)v.add(new Vector3().fromBufferAttribute(pos,n*size+t*(size-6)+j))
          return cable.localToWorld(v.divideScalar(6))
        }
        for(let n=0;n<6;n++){
          const a=center(n,0),b=center(n,1)
          if(angle&&a.distanceTo(b)<1e-5)continue
          assert.ok(center(n,.5).y<(a.y+b.y)/2,'sag on the outer runs')
          const front=pair[0].cab&&pair[0].reversed,pullman=f.series==='R46'
          const setback=front?(pullman?(n%3===2?.231684:.219934):(n%3===2?.239598:.221268)):.059
          near(cars[0].worldToLocal(a).z,f.length/2-setback)
          near(cars[1].worldToLocal(b).z,-f.length/2+setback)
        }
      }
    }
    cars[1].visible=false
    guard.update()
    for(const pin of pins)assert.equal(pin.visible,true)
    if(short){
      const src=prototype.attributes.position,pos=gate.geometry.attributes.position
      for(let n=0;n<pos.count;n++)near(pos.getZ(n),src.getZ(n))
    }else assert.ok(!cable.visible)
  }finally{guard.dispose()}
  if(short)assert.equal(gate.geometry,prototype,'prototype restored')
}

// Both truck frames sit square to the rails even with carbody cant. A
// wheelset is parented to the frame, so dropping a solid radius from its
// centre must put the left and right treads on the swept rails.
function checkTrucks(f,layout,cab,coach){
  const examples=[layout[0],layout[1],layout.findLast(c=>c.reversed)]
  if(f.series==='R46')examples.push(layout[2])
  const cars=examples.map(({cab:driving,reversed})=>{
    const model=(driving?cab:coach).clone()
    if(reversed)model.rotation.y=Math.PI
    return new Group().add(model)
  })
  const place=bindTrucks(cars,examples)
  const wheelbase=82*.0254,r=17*.0254
  for(const angle of [12,-12,0])for(const way of [1,-1]){
    const {origin,radius}=couplingPose(f,angle)
    const swept=railPath(origin,radius)
    const rail=d=>({...swept(d),y:d*.025})
    const distance=3.817
    for(const [i,car] of cars.entries()){
      const sign=way*(examples[i].reversed?-1:1)
      const at=rail(distance)
      car.position.set(at.x,at.y+.002,at.z)
      car.rotation.set(.026*way,(radius?-distance/radius:0)+(way<0?Math.PI:0),.034,'YXZ')
      place(i,distance,rail,way)
      car.updateMatrixWorld(true)
      for(const end of [-1,1]){
        const truck=car.getObjectByName(end<0?'truck_front':'truck_rear')
        const heading=new Vector3(0,0,-1).transformDirection(truck.matrixWorld)
        const n=distance-sign*end*f.truckSpacing/2
        const yaw=radius?-n/radius:0
        near(heading.x,-sign*Math.sin(yaw)/Math.hypot(1,.025),1e-5)
        near(heading.z,-sign*Math.cos(yaw)/Math.hypot(1,.025),1e-5)
        for(const j of [0,1]){
          const axle=truck.getObjectByName('wheelset_'+((end<0?1:3)+j))
          assert.equal(axle.parent,truck)
          near(axle.position.z,(j-.5)*wheelbase)
          near(axle.position.y,r)
          near(axle.rotation.x,(-sign*distance/r)%(2*Math.PI))
          const point=rail(n-sign*axle.position.z)
          const contact=truck.localToWorld(new Vector3(0,0,axle.position.z))
          assert.ok(contact.distanceTo(point)<.0004,'axle below 0.4 mm off the two sampled rail heights')
          for(const side of [-1,1]){
            const rim=truck.localToWorld(new Vector3(side*f.gauge/2,0,axle.position.z))
            near(rim.y,point.y,.00002)
            if(radius)near(Math.abs(radius)-Math.hypot(rim.x-origin,rim.z),sign*side*f.gauge/2*Math.sign(radius),.00014)
          }
        }
      }
    }
  }
}

// Sample actual course chords in each direction, including changes in
// grade. Isolate the two pivots so checking a long train stays inexpensive.
function checkTrack(f,layout,cab,coach){
  const route=services[f.code]
  for(const dir of [-1,1]){
    const course=new Course({...net[route],train:f},dir,unionTracks(net[route]))
    const cars=layout.map(({cab:driving,reversed})=>{
      const model=new Group(),source=driving?cab:coach
      for(const k of ['drawgear_front','drawgear_rear'])model.add(source.getObjectByName(k).clone())
      if(reversed)model.rotation.y=Math.PI
      return new Group().add(model)
    })
    const root=new Group().add(...cars)
    const guard=createSmeeGuards(cars,layout,f)
    try{
      for(const fraction of [.15,.28,.47,.67,.92]){
        const d=course.length*fraction
        const stations=course.carCentres(d)
        near(stations[f.count/2-1]+stations[f.count/2],2*d)
        stations.forEach((s,i)=>{
          const p=course.coach(s)
          cars[i].position.set(p.x,p.y,p.z)
          cars[i].rotation.set(p.pitch,p.yaw,0,'YXZ')
        })
        guard.update()
        root.updateMatrixWorld(true)
        for(let i=1;i<cars.length;i++){
          const a=gearContact(cars[i-1],layout[i-1],1,.524,.08)
          const b=gearContact(cars[i],layout[i],-1,.524,.08)
          near(a.distanceTo(b),0)
        }
      }
    }finally{guard.dispose()}
  }
}

for(const code of codes){
  const f=getTrainSpec(code),short=f.series.startsWith('R62')
  test(f.series+' cab fittings, both ends and running geometry',async t=>{
    const ctx=new Proxy({},{get:()=>()=>ctx})
    globalThis.document={createElement:()=>({getContext:()=>ctx})}
    t.after(()=>{delete globalThis.document})
    const [cab,coach]=await Promise.all(['cab','coach'].map(k=>load(f,k)))
    const axis=(short?30.375:30.125)*.0254
    near(drawgearProfile(f.series).drawbarHeight,axis)
    for(const model of [cab,coach]){
      for(const end of [-1,1]){
        const pivot=model.getObjectByName(end<0?'drawgear_front':'drawgear_rear')
        near(pivot.position.y,axis)
        near(pivot.position.z,end*(f.length/2-.524))
        const eye=new Vector3(0,axis,end*(f.length/2+.1))
        near(new Raycaster(eye,new Vector3(0,0,-end),0,.2).intersectObject(pivot)[0].distance,.1)
      }
      for(const inward of [false,true]){
        const key=inward?'sign_side_destination_in':'sign_side_destination'
        const faces=model.children.filter(o=>o.name.replace(/\d+$/,'')===key)
        assert.equal(faces.length,2)
        for(const face of faces){
          const n=new Vector3().fromBufferAttribute(face.geometry.attributes.normal,0)
          assert.equal(n.x*face.position.x>0,!inward)
          const eye=face.position.clone().addScaledVector(n,.30)
          const hit=aim(model,eye,face.position,.32).find(h=>h.object.material.name!=='glass')
          assert.equal(hit?.object.name,face.name)
        }
      }
    }
    const layout=Array.from({length:f.count},(_,i)=>carLayout(f,i))
    await t.test('leading face and sightlines',()=>checkFront(cab,f))
    if(short)await t.test('low eaves and continuous barrel roof at every end',()=>{
      checkShortRoof(cab,f)
      checkShortRoof(coach,f)
    })
    else await t.test('arched roof, swept cab and bowed step',()=>checkCrown(cab,f))
    await t.test('operating controls and readable instruments',()=>checkDesk(cab,f))
    await t.test('coupled cab ends',()=>checkJoint(f,layout,cab,coach,0))
    await t.test('coupled coaches',()=>checkJoint(f,layout,cab,coach,1))
    await t.test('truck pivots, grade and wheel rotation on both tracks',()=>checkTrucks(f,layout,cab,coach))
    await t.test('both course directions',()=>checkTrack(f,layout,cab,coach))
  })
}
