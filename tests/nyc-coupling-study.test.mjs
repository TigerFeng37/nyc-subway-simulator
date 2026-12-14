import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Vector3} from 'three'
import {coupledPair,couplingPose} from '../scripts/fleet-study/curve.mjs'
import {carLayout,drawgearProfile,getTrainSpec} from '../src/train/fleet.ts'
import {createR160Guards,createR211Guards} from '../src/train/r160-guards.ts'
import {createSmeeGuards} from '../src/train/smee-guards.ts'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} differs from ${b}`)

// Only the two pivot transforms are needed to exercise the runtime joint.
// The GLB contact surfaces themselves are checked in nyc-guards.test.mjs.
for(const code of ['E','R160A','R160B','A','S','R46','H','Mb','Z','R68A']){
  const f=getTrainSpec(code),layout=Array.from({length:f.count},(_,i)=>carLayout(f,i))
  const {drawbarLength:arm,drawbarHeight:h}=drawgearProfile(f.series)
  for(const car of [0,1])test(f.series+' '+(car?'coach':'cab')+' view at all 49 study angles',t=>{
    const indices=coupledPair(layout,car)
    const first=car?1:f.count<8?0:f.count/2-1
    assert.deepEqual(indices,[first,first+1])
    const pair=indices.map(i=>layout[i])
    const cars=pair.map(({reversed},i)=>{
      const model=new Group(),pivot=new Group()
      const end=(i===0?1:-1)*(reversed?-1:1)
      pivot.name=end<0?'drawgear_front':'drawgear_rear'
      pivot.position.set(0,h,end*(f.length/2-arm))
      model.add(pivot)
      if(reversed)model.rotation.y=Math.PI
      return new Group().add(model)
    })
    const root=new Group().add(...cars)
    const connect=f.series.startsWith('R211')?createR211Guards:
      f.series.startsWith('R160')?createR160Guards:createSmeeGuards
    const guards=connect(cars,pair,f)
    t.after(()=>guards.dispose())
    for(let degrees=-12;degrees<=12;degrees+=.5){
      const pose=couplingPose(f,degrees)
      const {origin,radius}=pose
      near(pose.cars[1].yaw-pose.cars[0].yaw,degrees*Math.PI/180)
      assert.equal(Math.sign(radius),Math.sign(degrees))
      pose.cars.forEach(({x,z,yaw},i)=>{
        cars[i].position.set(x,0,z)
        cars[i].rotation.y=yaw
      })
      guards.update()
      root.updateMatrixWorld()
      for(const [i,body] of cars.entries()){
        const pivot=body.children[0].children[0]
        const side=i===0?-1:1
        near(pivot.getWorldPosition(new Vector3()).distanceTo(new Vector3(0,h,side*arm)),0)
        near(pivot.scale.z,1)
        const sign=Math.sign(pivot.position.z)
        near(pivot.localToWorld(new Vector3(0,0,sign*arm)).distanceTo(new Vector3(0,h,0)),0)
        // The rail centreline goes through both trucks, even when the
        // car centre itself lies inside the curve.
        for(const end of [-1,1]){
          const p=body.localToWorld(new Vector3(0,0,end*f.truckSpacing/2))
          if(degrees)near(Math.hypot(p.x-origin,p.z),Math.abs(radius))
          else near(p.x,0)
        }
      }
    }
  })
}

test('the coupling study clamps turns and excludes the open gangway',()=>{
  const f=getTrainSpec('A')
  for(const side of [-1,1])assert.deepEqual(couplingPose(f,side*30),couplingPose(f,side*12))
  assert.throws(()=>couplingPose(getTrainSpec('G'),0),RangeError)
})
