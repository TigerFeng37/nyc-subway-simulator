import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Group,Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {Course} from '../src/course.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'
import {carLayout,getTrainSpec} from '../src/train/fleet.ts'
import {createR160Guards,createR211Guards} from '../src/train/r160-guards.ts'

const cabPins=[[1.477,.12],[1.477,.72],[1.43002,1.32]]
const coachPins=[[1.41855,.15587],[1.41870,.69099],[1.38160,1.22818]]
const r211CabPins=[[1.419378,.143715],[1.437623,.673976],[1.404385,1.193685]]
const r211CoachPins=[[1.487372,.158742],[1.509294,.704855],[1.463983,1.249576]]

// Average the six vertices of a cross-section so the attachment check
// is independent of cable diameter, twist and the tilt of the end ring.
function center(mesh,cable,t){
  const pos=mesh.geometry.attributes.position
  const size=pos.count/8 // six spans, then one vertical keeper on each side
  const start=cable*size+t*(size-6)
  const result=new Vector3()
  for(let i=0;i<6;i++)result.add(new Vector3().fromBufferAttribute(pos,start+i))
  return result.divideScalar(6)
}

for(const code of ['M','R160A','R160B','A','S']){
  test(code+' guards span both body ends and reversed cab pairs through bends and grades',t=>{
    const f=getTrainSpec(code),train=new Group()
    const cars=Array.from({length:f.count},()=>new Group())
    const layout=cars.map((_,i)=>carLayout(f,i))
    const r211=f.series.startsWith('R211')
    const guards=(r211?createR211Guards:createR160Guards)(cars,layout,f)
    t.after(()=>guards.dispose())
    const mesh=i=>cars[i].getObjectByName(r211?'r211_side_guards':'r160_side_guards')
    assert.equal(mesh(cars.length-1),undefined)
    train.add(...cars)
    guards.update()
    assert.equal(mesh(0).visible,false,'unplaced cars')

    for(const angle of [0,.12,-.085,.24]){
      cars.forEach((car,i)=>{
        car.rotation.set(angle*i*.1,angle*i,angle*i*.03,'YXZ')
        if(!i)return
        car.position.copy(cars[i-1].position)
        for(const c of [cars[i-1],car])car.position.add(new Vector3(0,0,f.length/2).applyQuaternion(c.quaternion))
      })
      guards.update()
      for(let i=0;i<cars.length-1;i++){
        const m=mesh(i)
        assert.ok(m.visible)
        const cab=layout[i].cab&&layout[i].reversed
        const mounts=r211?(cab?r211CabPins:r211CoachPins):cab?cabPins:coachPins
        const z=f.length/2-(r211?(cab?.512007:.385):.570)
        for(let n=0;n<6;n++){
          const [x,y]=mounts[n%3],u=n<3?-x:x
          const a=center(m,n,0),b=center(m,n,1)
          assert.ok(a.distanceTo(new Vector3(u,f.floor+y,z))<2e-6)
          const next=new Vector3(u,f.floor+y,-z).applyMatrix4(cars[i+1].matrix)
          assert.ok(b.clone().applyMatrix4(cars[i].matrix).distanceTo(next)<2e-6)
          assert.ok(center(m,n,.5).y<(a.y+b.y)/2,'sags below the eye line')
          if(!angle)assert.ok(Math.abs(a.distanceTo(b)-(r211?(cab?1.024014:.770):1.14))<2e-6,'span on straight track')
        }
        for(const side of [0,1])for(const end of [0,1]){
          const clamp=center(m,6+side,end)
          assert.ok(clamp.distanceTo(center(m,3*side+end,.5))<2e-6,'keeper follows cable midpoint')
        }
      }
    }
    const p=mesh(0).geometry.attributes.position,version=p.version
    guards.update()
    assert.equal(p.version,version,'stationary buffers stay on the GPU')
    cars[1].visible=false
    guards.update()
    assert.ok(!mesh(0).visible&&!mesh(1).visible&&mesh(2).visible)
    cars[1].visible=true
    cars[1].removeFromParent()
    guards.update()
    assert.ok(!mesh(0).visible&&!mesh(1).visible)
    train.add(cars[1])
    guards.update()
    assert.ok(mesh(0).visible&&mesh(1).visible)
    // A deliberately folded fixture, well beyond any playable bend.
    cars[1].rotation.set(0,.90,0)
    cars[1].position.set(0,0,f.length/2).add(new Vector3(0,0,f.length/2).applyQuaternion(cars[1].quaternion))
    guards.update()
    assert.ok(center(mesh(0),3,0).distanceTo(center(mesh(0),3,1))<1e-6)
    assert.ok(center(mesh(0),0,0).distanceTo(center(mesh(0),0,1))>.4)
    let disposed=0
    mesh(0).material.addEventListener('dispose',()=>disposed++)
    for(let i=0;i<cars.length-1;i++)mesh(i).geometry.addEventListener('dispose',()=>disposed++)
    guards.dispose()
    guards.dispose()
    assert.equal(disposed,cars.length)
    assert.ok(cars.every(car=>!car.children.length))
  })
}

function checkR211Pins(scene,end,driving){
  const chrome=scene.getObjectByName('body').children.find(m=>m.material.name==='chrome')
  const z=end*(scene.userData.length/2-(driving?.512007:.385))
  for(const side of [-1,1])for(const [x,y] of driving?r211CabPins:r211CoachPins){
    const p=new Vector3(side*x,scene.userData.floor+y,z)
    if(driving){
      // A cab cable passes through an eye. Probe the inside edges of the loop.
      for(const sign of [-1,1]){
        const hit=new Raycaster(p,new Vector3(0,0,sign),0,.02).intersectObject(chrome)[0]
        assert.ok(hit&&Math.abs(hit.distance-.010)<.001,'cab guard centred in chrome eye')
      }
    }else{
      // The coach cable meets a solid 12 mm radius ferrule. Sample near
      // its rim to catch a lateral offset as well as an incorrect setback.
      for(const [dx,dy] of [[.01,0],[-.01,0],[0,.01],[0,-.01]]){
        const origin=p.clone().add(new Vector3(dx,dy,end*.03))
        const hit=new Raycaster(origin,new Vector3(0,0,-end),0,.04).intersectObject(chrome)[0]
        assert.ok(hit&&Math.abs(hit.distance-.03)<1e-5,'coach guard flush with chrome ferrule')
      }
    }
  }
}

for(const [series,arm,positions] of [
  ['R160',.740,[['NYCM',1,25270],['NYCM',1,25329],['NYCM',-1,4364],
    ['NYCF',1,43327],['NYCF',-1,151],['NYCE',1,18583],['NYCE',-1,6373]]],
  ['R211A',.529,[['NYCA',1,19748],['NYCA',-1,28673],['NYCC',1,15946],['NYCC',-1,14014],['NYCC',-1,10575]]],
  ['R211S',.529,[['NYCSIR',1,2754],['NYCSIR',-1,17366]]]
])test(series+' drawgear contacts stay together through real curves in both directions',async t=>{
  const net=nycNetwork()
  const loader=new GLTFLoader()
  const parts=await Promise.all(['cab','coach'].map(async role=>{
    const bytes=readFileSync(new URL('../public/models/trains/'+series+'-'+role+'.glb',import.meta.url))
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    scene.updateMatrixWorld()
    const model=new Group()
    for(const end of [-1,1]){
      const gear=scene.getObjectByName(end<0?'drawgear_front':'drawgear_rear')
      assert.ok(Math.abs(gear.position.z-end*(scene.userData.length/2-arm))<1e-6,'pivot in draft pocket')
      const hit=new Raycaster(new Vector3(0,.643,end*(scene.userData.length/2+.1)),
        new Vector3(0,0,-end),0,.2).intersectObject(gear)[0]
      assert.ok(Math.abs(hit.distance-.1)<1e-5,'head meets the pitch plane')
      model.add(gear.clone())
      const driving=role==='cab'&&end<0
      if(series!=='R160'){
        checkR211Pins(scene,end,driving)
        continue
      }
      for(const [x,y] of driving?cabPins:coachPins){
        const p=new Vector3(x+.05,scene.userData.floor+y,end*(scene.userData.length/2-.570))
        const pin=new Raycaster(p,new Vector3(-1,0,0),0,.1).intersectObject(scene)[0]
        assert.equal(pin.object.material.name,'steel')
        assert.ok(Math.abs(.05-pin.distance-(driving?.011:.009))<.0015,'cable reaches its pin')
      }
    }
    return model
  }))
  // The tightest New York curve per service and direction (radii 62-113 m),
  // reverse curves on the M, A and C and a grade transition on the
  // five-car Staten Island Railway train.
  for(const [line,dir,d] of positions){
    const course=new Course(net[line],dir,unionTracks(net[line])),f=course.line.train
    const centres=course.carCentres(d),middle=(f.count-1)/2
    assert.ok(Math.abs(centres[Math.floor(middle)]+centres[Math.ceil(middle)]-2*d)<1e-8)
    const layout=centres.map((_,i)=>carLayout(f,i,dir))
    const cars=centres.map((s,i)=>{
      const p=course.coach(s),model=parts[layout[i].cab?0:1].clone()
      if(layout[i].reversed)model.rotation.y=Math.PI
      const car=new Group().add(model)
      car.position.set(p.x,p.y,p.z)
      car.rotation.set(p.pitch,p.yaw,0,'YXZ')
      return car
    })
    const train=new Group().add(...cars)
    const r211=f.series.startsWith('R211')
    const guards=(r211?createR211Guards:createR160Guards)(cars,layout,f)
    t.after(()=>guards.dispose())
    guards.update()
    train.updateMatrixWorld()
    const contact=(i,end,x)=>{
      const side=layout[i].reversed?-end:end
      const gear=cars[i].getObjectByName(side<0?'drawgear_front':'drawgear_rear')
      assert.ok(Math.abs(gear.scale.z-1)<.0001,'drawbar length stays fixed')
      return gear.localToWorld(new Vector3(side*x,0,side*arm))
    }
    for(let i=0;i<f.count-1;i++){
      const cable=cars[i].getObjectByName(r211?'r211_side_guards':'r160_side_guards')
      assert.ok(cable.visible)
      for(const n of [0,3])assert.ok(center(cable,n,0).distanceTo(center(cable,n,1))>(r211?.18:.65))
      for(const x of [0,.18])
        assert.ok(contact(i,1,x).distanceTo(contact(i+1,-1,-x))<1e-6,'contact faces coincide')
    }
  }
})
