import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {nycNetwork} from '../src/trip-planner.ts'
import {carLayout,getTrainSpec,stockChoices} from '../src/train/fleet.ts'
import {blendPassage,standingZ,walkAlong} from '../src/scene/aisle.ts'

function train(code,dir){
  const spec=getTrainSpec(code)
  return {
    length:spec.length,openGangway:spec.series==='R211T',
    layout:Array.from({length:spec.count},(_,i)=>carLayout(spec,i,dir))
  }
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)

test('R211T walking keeps the distance traveled past each joint and stops at both desks',()=>{
  for(const dir of [-1,1]){
    const t=train('G',dir),half=t.length/2
    for(let car=0;car<4;car++){
      const step=walkAlong(t,car,half+.13)
      assert.equal(step.car,car+1)
      close(step.z,-half+.13)
      const back=walkAlong(t,step.car,step.z-.21)
      assert.equal(back.car,car)
      close(back.z,half-.08)
    }
    const start=standingZ(t,0,dir,false)
    const end=walkAlong(t,0,start+4*t.length-1)
    assert.equal(end.car,4)
    close(end.z,start-1)
    const home=walkAlong(t,4,end.z-4*t.length+1)
    assert.equal(home.car,0)
    close(home.z,start)
    const rear=walkAlong(t,1,200),front=walkAlong(t,3,-200)
    assert.equal(rear.car,4)
    assert.equal(front.car,0)
    close(rear.z,half-2.92)
    close(front.z,-half+2.9)
    close(walkAlong(t,4,rear.z-.05).z,rear.z-.05)
    close(walkAlong(t,0,front.z+.05).z,front.z+.05)
  }
})

test('closed ends constrain walking to one car and start points use the selected door row',()=>{
  const stock=Object.values(nycNetwork()).map(line=>line.train.code)
  for(const code of new Set([...stock,...Object.values(stockChoices).flat()]))for(const dir of [-1,1]){
    const t=train(code,dir)
    for(const [car,layout] of t.layout.entries()){
      const half=t.length/2
      if(!t.openGangway)for(const sign of [-1,1]){
        const edge=walkAlong(t,car,sign*100)
        assert.equal(edge.car,car)
        assert.ok(Math.abs(edge.z)<=half-1)
        close(walkAlong(t,car,edge.z-sign*.01).z,edge.z-sign*.01)
      }
      for(const side of [-1,1]){
        const row=side<0?layout.left:layout.right
        const z=standingZ(t,car,side,false)
        close(z,Math.min(row.at(-1)+.055,half-(layout.cab&&layout.reversed?2.92:1)))
        close(standingZ(t,car,side,true),(row.at(-1)+row.at(-2))/2+.25)
      }
    }
  }
})

test('eye position and orientation stay continuous while stepping across a canted joint',()=>{
  const t=train('G',1)
  t.cars=[new Group(),new Group()]
  t.cars[0].position.set(50,1.2,120)
  t.cars[1].position.set(50.71,1.47,138.32)
  t.cars[0].rotation.set(.01,.015,.028,'YXZ')
  t.cars[1].rotation.set(-.012,.09,-.008,'YXZ')
  const view=(car,z)=>{
    const camera=new PerspectiveCamera(),root=t.cars[car],eye=new Vector3(.44,2.62,z)
    camera.position.copy(eye).applyQuaternion(root.quaternion).add(root.position)
    camera.quaternion.copy(root.quaternion)
    blendPassage(t,car,eye,camera,new Vector3())
    return camera
  }
  const half=t.length/2
  const a=view(0,half-.000001),b=view(1,-half+.000001)
  assert.ok(a.position.distanceTo(b.position)<.00001)
  assert.ok(a.quaternion.angleTo(b.quaternion)<.00001)
  for(const s of [-1,1]){
    const v=view(0,s*(half-1.1))
    close(v.quaternion.angleTo(t.cars[0].quaternion),0)
  }
})

test('the ride camera, listener and selected car travel together across all four R211T passages',async()=>{
  const {RailWorld}=await import('../src/scene/world.ts')
  const {unionTracks}=await import('../src/union.ts')
  const {Course}=await import('../src/course.ts')
  const {Simulation}=await import('../src/simulation.ts')
  // The G runs the R211T open-gangway trains.
  const line=nycNetwork().NYCG,tracks=unionTracks(line)
  assert.equal(line.train.series,'R211T')
  // Run production positioning and camera logic without a WebGL context.
  for(const dir of [1,-1]){
    const course=new Course(line,dir,tracks)
    const sim=new Simulation(course,{line,start:15,dir},'ride')
    const t=train('G',dir),cars=t.layout.map(()=>new Group())
    let occupied=-1
    const world=Object.assign(Object.create(RailWorld.prototype),{
      course,sim,car:0,mode:'passenger',camera:new PerspectiveCamera(65,16/9),film:{resetAdaptation(){}},
      contacts:cars.map(()=>new Group()),point:new Vector3(),focus:new Vector3(),
      train:{...line.train,...t,cars,passenger:new Vector3(.185,line.train.floor+1.48,0),
        update(){},setInteriorCar(index){occupied=index}}
    })
    world.switchTo('passenger')
    world.look(7,12)
    world.locate()
    const before=world.camera.position.clone()
    for(const sign of [1,-1]){
      const visited=new Set([world.car])
      for(let i=0;i<900;i++){
        const last=world.eyeDistance
        world.walk(sign*.1,0)
        world.locate()
        assert.equal(world.listenerCar,occupied)
        assert.equal(world.car,occupied)
        assert.ok(Math.abs(world.eyeDistance-last)<=.10001)
        assert.ok(world.camera.position.distanceTo(before)<.14)
        before.copy(world.camera.position)
        visited.add(occupied)
      }
      assert.deepEqual([...visited],sign===1?[0,1,2,3,4]:[4,3,2,1,0])
    }
    world.passengerChoice(2,true)
    world.locate()
    before.copy(world.camera.position)
    world.walk(40,.4)
    world.locate()
    close(world.camera.position.distanceTo(before),0)
    assert.equal(occupied,2)
    world.passengerChoice(2,false)
    world.walk(4,0)
    assert.equal(occupied,3)
    world.reset()
    world.locate()
    close(world.point.z,standingZ(t,3,sim.current.side,false))
    world.switchTo('cab')
    world.walk(40,.4)
    assert.equal(occupied,0)
    assert.equal(world.listenerCar,0)
  }
})
