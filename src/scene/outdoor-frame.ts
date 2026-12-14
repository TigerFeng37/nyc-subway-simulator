// A local horizontal frame for structures with their own independent axis,
// e.g. a station house, a street crossing or a second rail service.
import {BoxGeometry,PlaneGeometry,Matrix4,Vector3} from 'three'
import {type Batch,fitPanel,type Shade} from './geometry.ts'

const unit=new BoxGeometry(),face=new PlaneGeometry()
const up=new Vector3(0,1,0)
type Vector=Vector3

// Keep the top flange horizontal across the width even on a grade.
export function member(b:Batch,key:string,a:Vector,z:Vector,w:number,t:number,c:Shade){
  const ez=z.clone().sub(a),length=ez.length()
  if(length<.002||w<.002||t<.002)return
  ez.normalize()
  const ex=up.clone().cross(ez).normalize()
  if(ex.lengthSq()<.1)ex.set(1,0,0)
  const ey=ez.clone().cross(ex)
  const matrix=new Matrix4().makeBasis(ex,ey,ez).scale(new Vector3(w,t,length))
  b.add(unit,key,matrix.setPosition(a.clone().lerp(z,.5)),c)
}

export function billboard(b:Batch,key:string,p:Vector,n:Vector,w:number,h:number){
  const ez=n.clone().normalize(),ex=up.clone().cross(ez).normalize(),ey=ez.clone().cross(ex)
  const matrix=new Matrix4().makeBasis(ex,ey,ez).scale(new Vector3(w,h,1))
  b.add(face,key,matrix.setPosition(p),0xffffff)
}

export function axis(b:Batch,origin:Vector,end:Vector){
  const u=end.clone().sub(origin).setY(0),run=u.length()
  u.normalize()
  const v=up.clone().cross(u)
  const at=(along:number,x:number,y:number)=>origin.clone().addScaledVector(u,along)
    .addScaledVector(v,x).addScaledVector(up,y)
  const box=(key:string,d:number,x:number,y:number,w:number,h:number,length:number,c:Shade)=>{
    member(b,key,at(d-length/2,x,y),at(d+length/2,x,y),w,h,c)
  }
  const sign=(key:string,d:number,x:number,y:number,w:number,h:number,k:number,side=false)=>{
    billboard(b,fitPanel(b,key,w,h),at(d,x,y),(side?v:u).clone().multiplyScalar(k),w,h)
  }
  return {b,origin,u,v,run,at,box,sign}
}
export type Axis=ReturnType<typeof axis>
