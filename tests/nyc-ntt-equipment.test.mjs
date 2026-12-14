import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Group,Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {Course} from '../src/course.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'
import {getTrainSpec} from '../src/train/fleet.ts'
import {bindTrucks} from '../src/train/trucks.ts'

const models=process.env.TRAIN_MODELS||'public/models/trains'
const net=nycNetwork()
const loader=new GLTFLoader()

function checkTags(scene){
  const {floor,width,length,variant,code}=scene.userData
  const irt=length<16,first=irt?3:0,newest=code.startsWith('R211')
  const tags=scene.getObjectByName('ntt_placards')
  const {index,attributes:{position,uv}}=tags.geometry
  const samples=new Map()
  for(let i=0;i<index.count;i+=6){
    const j=index.getX(i)
    const centre=new Vector3().fromBufferAttribute(position,j)
      .lerp(new Vector3().fromBufferAttribute(position,index.getX(i+2)),.5)
      .applyMatrix4(tags.matrixWorld)
    if(centre.y>floor-.23)continue
    const u=uv.getX(j)*3,v=uv.getY(j)*2,tile=Math.floor(u)+3*Math.floor(v)
    if(newest){
      assert.equal(tile,5,'R211 fittings share the last cell')
      const label=v<1.5?'cover':u<2.5?'warning':v<1.75?'inverter':'grille'
      samples.set(label,centre)
    }else{
      assert.ok(tile===first||tile===first+1,'underfloor legend on equipment sheet')
      samples.set(tile,centre)
    }
  }
  if(newest){
    assert.equal(samples.size,4,'all four R211 equipment labels')
    const cover=samples.get('cover')
    assert.ok(cover.x<0)
    assert.equal(cover.z>0,variant==='cab','different positions on the cab and coach')
    assert.equal(samples.get('inverter').x<0,variant==='coach'||code==='R211T')
  }else{
    assert.equal(samples.has(first),!irt||variant==='cab','switch cover on the correct car')
    assert.ok(samples.has(first+1),'auxiliary unit or voltage label')
  }
  for(const point of samples.values()){
    const side=Math.sign(point.x)
    const eye=new Vector3(side*(width/2+.1),point.y,point.z)
    const hits=new Raycaster(eye,new Vector3(-side,0,0),0,.58).intersectObject(scene)
    assert.equal(hits[0]?.object.name,'ntt_placards','front of label exposed')
    const gap=hits.find(hit=>hit.object!==tags)?.distance-hits[0].distance
    assert.ok(gap>.0005&&gap<.006,'label attached to cover')
  }
}

// The tightest curve per class on a New York service it runs on, from a
// sweep of both directions (radii 62-113 m). Project truck and cabinet
// vertices onto the car axis to include both the brake arm swing and the
// shortened chord on either side of the car.
const bends=[
  ['NYC2','Y',1,28727.15],['NYC4','N',1,17227.15],['NYC7','T',-1,6513.15],
  ['NYCL','I',-1,10325.19],['NYCE','E',-1,6373.19],['NYCM','R160A',-1,4363.19],
  ['NYCF','R160B',1,43327.19],['NYCC','R179',-1,14013.19],
  ['NYCC','C',-1,14013.1],['NYCSIR','S',1,2753.1],['NYCG','G',-1,6561.1]
]
function checkSwing(scene,course,d,reversed){
  const {floor}=scene.userData
  const half=course.line.train.truckSpacing/2
  let extent=0
  scene.getObjectByName('body').traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const z=Math.abs(p.getZ(i))
      // Exclude the fixed bearer over each pivot and the shallow sill
      // rails. Only the deeper cabinets share the brake arms' height.
      if(z<half-1&&p.getY(i)<floor-.35)extent=Math.max(extent,z)
    }
  })
  assert.ok(extent>half-2.2,'full underfloor equipment span')
  if(reversed)scene.rotation.y=Math.PI
  const car=new Group().add(scene),pose=course.coach(d)
  car.position.set(pose.x,pose.y+.004,pose.z)
  car.rotation.set(pose.pitch+.0006,pose.yaw,-.036*Math.sign(course.curvature(d)),'YXZ')
  bindTrucks([car],[{reversed}])(0,d,s=>course.frame(s))
  scene.updateMatrixWorld(true)
  const inverse=scene.matrixWorld.clone().invert(),point=new Vector3()
  for(const name of ['truck_front','truck_rear']){
    let gap=Infinity
    scene.getObjectByName(name).traverse(o=>{
      if(!o.isMesh)return
      const transform=inverse.clone().multiply(o.matrixWorld)
      const p=o.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(transform)
        gap=Math.min(gap,Math.abs(point.z)-extent)
      }
    })
    assert.ok(Number.isFinite(gap)&&gap>.023,name+' clearance '+gap+' m')
  }
}

for(const [line,key,dir,d] of bends){
  const train=getTrainSpec(key)
  test(train.series+' underframe plates and truck swing',async()=>{
    const course=new Course({...net[line],train},dir,unionTracks(net[line]))
    for(const variant of ['cab','coach']){
      const b=readFileSync(resolve(models,train.series+'-'+variant+'.glb'))
      const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
      scene.updateMatrixWorld(true)
      checkTags(scene)
      checkSwing(scene,course,d,variant==='coach')
    }
  })
}
