import * as T from 'three'
import type {Surfaces} from './materials.ts'
import {body} from './astoria-coachwork.ts'
import {models,warning,finishColor,type Kind} from './road-fleet.ts'
import {groundColor,groundPatch,vehicleMaterials} from './vehicle-lights.ts'

// A design is generated lazily; scenery batches can instance the same
// immutable mesh indefinitely. Moving pools own the extra driver data.
const stock=new Map<string,T.BufferGeometry>()
export function vehicleShape(kind:Kind,far=false){
  const key=kind+(far?' distant':'')
  let shape=stock.get(key)
  if(!shape)stock.set(key,shape=body(kind,far))
  return shape
}
const identity=new T.Matrix4()
export class VehiclePool{
  readonly mesh:T.InstancedMesh
  readonly contact:T.InstancedMesh
  readonly drive:T.InstancedBufferAttribute
  readonly kind:Kind
  private shadow:T.Color
  private paint=new T.Color()
  private size=0
  constructor(group:T.Group,kit:Surfaces,kind:Kind,capacity:number,bounds?:T.Sphere,far=false){
    this.kind=kind
    const {vehicles,shade}=vehicleMaterials(kit)
    const geometry=vehicleShape(kind,far).clone()
    const mesh=this.mesh=new T.InstancedMesh(geometry,vehicles,capacity)
    const contact=this.contact=new T.InstancedMesh(groundPatch(),shade,capacity)
    const drive=this.drive=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
    drive.setUsage(T.DynamicDrawUsage)
    this.shadow=groundColor(kind,true)
    contact.instanceMatrix=mesh.instanceMatrix
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name=kind+(far?' distant':'')+' traffic'
    contact.name='Road contact shadows'
    mesh.receiveShadow=true
    for(const o of [mesh,contact]){
      o.geometry.setAttribute('drive',drive)
      o.count=0
      if(bounds)o.boundingSphere=bounds
      else o.frustumCulled=false
      // Initialise before the first compile, even if no cars are in range.
      o.setColorAt(0,this.paint)
      o.instanceColor!.setUsage(T.DynamicDrawUsage)
      group.add(o)
    }
  }
  // Distance travelled is signed along the vehicle's own forward axis.
  // Keeping the wheel angle local avoids sliding during stops or pauses.
  add(matrix:T.Matrix4,color:number,metres:number,brake=0,signal=0,parked=false){
    const i=this.size++,kind=this.kind
    this.paint.setHex(finishColor(kind,color))
    if(parked)this.paint.r=-Math.max(.00001,this.paint.r)
    this.shadow.r=parked?0:1
    this.mesh.setMatrixAt(i,matrix)
    this.mesh.setColorAt(i,this.paint)
    this.contact.setColorAt(i,this.shadow)
    const spin=(metres/models[kind].radius)%(2*Math.PI)
    this.drive.setXYZW(i,spin,brake,signal,warning(kind))
  }
  finish(){
    const {mesh,contact,size}=this
    for(let i=size;i<mesh.count;i++)mesh.setMatrixAt(i,identity)
    mesh.visible=contact.visible=size>0
    mesh.count=contact.count=size
    if(size){
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor!.needsUpdate=contact.instanceColor!.needsUpdate=true
      this.drive.needsUpdate=true
    }
    this.size=0
  }
  dispose(){
    for(const o of [this.mesh,this.contact]){
      o.removeFromParent()
      o.geometry.dispose()
      o.dispose()
    }
  }
}

// Sparse fleets such as the elevated avenues only allocate a pool for a
// design when it first enters the streamed section.
export class RoadFleet{
  private pools=new Map<Kind,VehiclePool>()
  private group:T.Group
  private kit:Surfaces
  private capacity:number
  private far:boolean
  constructor(group:T.Group,kit:Surfaces,capacity:number,far=false){
    this.group=group;this.kit=kit;this.capacity=capacity;this.far=far
  }
  get(kind:Kind){
    let pool=this.pools.get(kind)
    if(!pool){
      pool=new VehiclePool(this.group,this.kit,kind,this.capacity,undefined,this.far)
      this.pools.set(kind,pool)
    }
    return pool
  }
  finish(){for(const pool of this.pools.values())pool.finish()}
  dispose(){
    for(const pool of this.pools.values())pool.dispose()
    this.pools.clear()
  }
}
