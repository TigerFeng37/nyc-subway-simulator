import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,Scene,Vector3} from 'three'
import {Course} from '../src/course.ts'
import {ParallelService} from '../src/scene/traffic.ts'
import {carLayout} from '../src/train/fleet.ts'
import {trackOffsets,unionJourney,unionTracks} from '../src/union.ts'

function stock(spec){
  const model=new Group()
  for(const name of ['body','door_L1_a','door_L1_b','door_R1_a','door_R1_b']){
    const part=new Group()
    part.name=name
    model.add(part)
  }
  return {spec,cab:model,coach:model,distant:new Map()}
}

// Walk the other downtown track in 10 cm increments. Its arc length is
// different from the player's even while both run alongside the same deck.
function truck(c,st,s){
  const sample=d=>c.place(d,trackOffsets(c,d)[st.side<0?1:0])
  const step=Math.sign(s)*.1
  let remaining=Math.abs(s),d=st.d,p=sample(d)
  while(remaining>0){
    const q=sample(d+step),length=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)
    if(remaining<=length)return sample(d+step*remaining/length)
    remaining-=length;d+=step;p=q
  }
  return p
}

for(const route of ['4','6'])test('635 downtown service alongside the '+route,t=>{
  const {line}=unionJourney(route,1,true),c=new Course(line,1,unionTracks(line))
  const st=c.stations.find(s=>s.stop.code==='635')
  const peer=route==='4'?'6':'4',f=unionJourney(peer,1,true).line.train
  const scene=new Scene(),service=new ParallelService(scene,c,stock(f))
  t.after(()=>{
    service.dispose()
    assert.equal(scene.children.length,0)
  })
  assert.equal(service.cars.length,10)

  function doors(open){
    assert.equal(service.doors,open)
    for(const [i,car] of service.cars.entries()){
      const {reversed}=carLayout(f,i,1)
      for(const side of ['L','R'])for(const leaf of ['a','b']){
        const onRight=(side==='R')!==reversed
        const expected=open&&onRight===(peer==='4')?f.doorWidth*(leaf==='a'?-.5:.5):0
        assert.equal(car.getObjectByName('door_'+side+'1_'+leaf).position.z,expected)
      }
    }
  }
  function boarding(time){
    service.update(st.d,time)
    doors(1)
    for(const [i,car] of service.cars.entries()){
      assert.ok(car.visible&&car.parent)
      const center=((f.count-1)/2-i)*f.length
      for(const z of [-f.truckSpacing/2,f.truckSpacing/2]){
        const p=truck(c,st,center-z)
        const error=car.localToWorld(new Vector3(0,0,z)).distanceTo(new Vector3(p.x,p.y,p.z))
        assert.ok(error<.015,peer+' car '+(i+1)+' truck error '+error+' m')
      }
    }
  }
  boarding(0)
  const head=service.cars[0],start=head.position.clone(),forward=new Vector3(0,0,-1).applyQuaternion(head.quaternion)
  service.update(st.d,25)
  doors(0)
  assert.ok(head.visible&&head.position.clone().sub(start).dot(forward)>0)
  service.update(st.d,70)
  assert.ok(service.cars.every(car=>!car.visible))
  assert.equal(service.doors,0)
  boarding(140)
})
