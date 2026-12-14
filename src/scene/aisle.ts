import type {Object3D,Vector3} from 'three'
import type {Train} from '../train/index.ts'
import {clamp,smoothstep} from '../lines.ts'

type Aisle=Pick<Train,'layout'|'length'|'openGangway'>

// The last doorway may abut the operator's partition on a reversed cab.
// Clamp the starting position as well as the actual step, so walking away
// from a wall never requires first undoing an invisible movement offset.
export function standingZ(t:Aisle,car:number,side:number,windowView:boolean){
  const row=side<0?t.layout[car].left:t.layout[car].right
  const z=windowView?(row.at(-1)!+row.at(-2)!)/2+.25:row.at(-1)!+.055
  return walkAlong(t,car,z).z
}

// Z increases towards the back of the train. Preserve the unspent part of
// a step when crossing the pitch plane, including on the rotated rear cab.
export function walkAlong(t:Aisle,car:number,z:number){
  const half=t.length/2
  if(t.openGangway){
    // A full-length R211T has two separate open units. The cabs face
    // each other at the middle coupling even on a step across many cars.
    let next=car
    const shift=Math.floor((z+half)/t.length)
    const end=clamp(car+shift,0,t.layout.length-1)
    while(next!==end){
      const {cab,reversed}=t.layout[next]
      if(cab&&reversed===(shift>0))break
      next+=Math.sign(shift)
    }
    z-=(next-car)*t.length
    car=next
  }
  const {cab,reversed}=t.layout[car]
  const front=cab&&!reversed?2.9:t.openGangway&&car>0?0:1
  const rear=cab&&reversed?2.92:t.openGangway&&car<t.layout.length-1?0:1
  return {car,z:clamp(z,-half+front,half-rear)}
}

// Adjacent bodies can have different yaw, pitch, roll and suspension travel.
// Blend their predictions of the same eye position through the passage.
// Both frames contribute equally at the seam, whichever car owns the eye.
export function blendPassage(t:Pick<Train,'length'|'cars'>,car:number,eye:Vector3,camera:Object3D,scratch:Vector3){
  const direction=Math.sign(eye.z)
  const near=t.length/2-Math.abs(eye.z)
  const adjacent=t.cars[car+direction]
  if(near>=1||!adjacent)return
  const weight=smoothstep(-1,1,-near)
  scratch.copy(eye)
  scratch.z-=direction*t.length
  scratch.applyQuaternion(adjacent.quaternion).add(adjacent.position)
  camera.position.lerp(scratch,weight)
  camera.quaternion.slerp(adjacent.quaternion,weight)
}
