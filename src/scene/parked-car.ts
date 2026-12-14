import * as T from 'three'
import type {Batch} from './geometry.ts'
import type {CityGround} from './city-ground.ts'
import {finishColor,type Kind} from './road-fleet.ts'
import {vehicleShape} from './vehicle-pool.ts'
import {groundColor,parkedPatch,vehicleMaterials} from './vehicle-lights.ts'

const pose=new T.Object3D()
export function parkedCar(b:Batch,d:number,x:number,y:number,yaw:number,color:number,style:boolean|Kind,variation:number,far=false){
  const pitch=Math.atan((b.frame(d+2).y-b.frame(d-2).y)*.25)
  pose.position.copy(b.coord(d,x,y))
  pose.rotation.set(pitch,b.frame(d).yaw,0,'YXZ')
  pose.rotateY(yaw-b.frame(d).yaw)
  place(b,color,style,variation,far)
}
function place(b:Batch,color:number,style:boolean|Kind,variation:number,far:boolean){
  const kind=typeof style==='boolean'?style?'suv':'sedan':style
  // Preserve room for the mirrors in short marked and parallel bays.
  pose.scale.set(.938+.043*variation,.95+.072*variation,.929+.081*variation)
  pose.updateMatrix()
  park(b,pose.matrix,kind,color,far)
}

export function park(b:Batch,matrix:T.Matrix4,kind:Kind,color:number,far=false){
  const {vehicles,shade}=vehicleMaterials(b.kit)
  const paint=new T.Color(finishColor(kind,color))
  paint.r=-Math.max(.00001,paint.r)
  b.add(vehicleShape(kind,far),vehicles.name,matrix,paint)
  b.add(parkedPatch(kind),shade.name,matrix,groundColor(kind,false))
}

export type Parked={x:number;z:number;yaw:number;color:number;suv:boolean;variation:number;kind?:Kind}
export function onStreet(b:Batch,ground:CityGround,vehicle:Parked,far:boolean){
  const {x,z,yaw,color,suv,variation}=vehicle
  const u=Math.sin(yaw),v=Math.cos(yaw)
  const p=ground.surface(x,z),a=ground.surface(x+2*u,z+2*v),q=ground.surface(x-2*u,z-2*v)
  const l=ground.surface(x-v,z+u),r=ground.surface(x+v,z-u)
  // Skip a collapsing shoreline or the edge of a retaining wall.
  if(Math.min(a.y,q.y,r.y,l.y)<-1.24||Math.abs(a.y-q.y)>.56||Math.abs(r.y-l.y)>.31||
    Math.abs(p.y-(a.y+q.y)*.5)>.113||Math.abs(Math.hypot(a.x-q.x,a.z-q.z)-4)>.351)return
  pose.position.set(p.x,p.y+.013,p.z)
  pose.rotation.set(-Math.atan((a.y-q.y)*.25),Math.atan2(a.x-q.x,a.z-q.z),Math.atan((r.y-l.y)*.5),'YXZ')
  place(b,color,vehicle.kind??suv,variation,far)
}
