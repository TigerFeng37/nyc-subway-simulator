import * as T from 'three'
import type {Batch,Shade} from './geometry.ts'

// Align the wide axis with the horizontal cross-section even on a slope.
const box=new T.BoxGeometry(),o=new T.Object3D()
export function span(b:Batch,key:string,a:T.Vector3,c:T.Vector3,w:number,h:number,color:Shade){
  const dx=c.x-a.x,dy=c.y-a.y,dz=c.z-a.z
  const flat=Math.hypot(dx,dz)
  o.position.addVectors(a,c).multiplyScalar(.5)
  o.scale.set(w,h,Math.hypot(flat,dy))
  o.rotation.set(-Math.atan2(dy,flat),Math.atan2(dx,dz),0,'YXZ')
  o.updateMatrix()
  b.add(box,key,o.matrix,color)
}
