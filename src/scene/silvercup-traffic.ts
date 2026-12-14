// Baked lane spacing keeps the small vehicles in separate streams as
// the two inbound ramps narrow to one lane each at their western end.
import * as T from 'three'
import type {Road} from './silvercup-approach.ts'
import {random} from './geometry.ts'
import {models} from './road-fleet.ts'
import {vehicleShape} from './vehicle-pool.ts'
import {groundPatch,groundColor,vehicleMaterials} from './vehicle-lights.ts'
import type {Surfaces} from './materials.ts'

type Car={road:Road;offset:number;side:number;speed:number;paint:number;van:boolean}

export function traffic(kit:Surfaces,roads:Road[]){
  const rng=random(42022),group=new T.Group(),pose=new T.Object3D()
  const cars:Car[]=[]
  const paints=[0xbcbaba,0x272528,0xf0b115,0x6b7479,0x6d382b,0xf4f2ee,0xd4d8d9,0x2a3e4d]
  const lane=(road:Road,side:number,speed:number,gap:number)=>{
    const n=Math.floor(road.length/gap)
    for(let j=0;j<n;j++){
      const van=rng()<.154
      const paint=van?0xe3e1da:paints[Math.floor(rng()*paints.length)]
      cars.push({road,offset:(j+rng()*.56)/n*road.length,side,speed,van,paint})
    }
  }
  const [inbound,outbound,arterial,thomson]=roads
  // A separate track generator plants columns on the last hundred metres
  // of the lower deck. Hide the loop boundary beneath the old steelwork.
  const rows=arterial.rows.filter(({p})=>p.z<=96)
  const lower={rows,length:arterial.step*(rows.length-1),step:arterial.step}
  lane(inbound,0,12.2,36)
  lane(thomson,0,10.9,39)
  lane(outbound,1.83,-11.58,49)
  lane(outbound,-1.82,-10.47,59)
  lane(lower,-2.43,-11.23,53)
  lane(lower,-6.62,-12.17,57)
  lane(lower,2.44,12.4,47)
  lane(lower,6.55,11.49,59)

  const bounds=new T.Sphere(new T.Vector3(0,26,-85),349)
  function instances(name:string,geometry:T.BufferGeometry,material:T.Material,count:number){
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.name=name;mesh.boundingSphere=bounds
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(mesh)
    return mesh
  }
  const {vehicles,shade:contact}=vehicleMaterials(kit)
  const shade=instances('Road contact shadows',groundPatch(),contact,cars.length)
  let offset=0
  const fleets=[false,true].map(van=>{
    const fleet=cars.filter(car=>car.van===van)
    const kind=van?'van':'sedan'
    const body=instances(van?'Vans':'Sedans',vehicleShape(kind).clone(),vehicles,fleet.length)
    const drive=new T.InstancedBufferAttribute(new Float32Array(fleet.length*4),4)
    body.geometry.setAttribute('drive',drive.setUsage(T.DynamicDrawUsage))
    body.receiveShadow=true
    const base=groundColor(kind,true)
    fleet.forEach(({paint},i)=>{
      body.setColorAt(i,new T.Color(paint))
      shade.setColorAt(offset++,base)
    })
    return {fleet,body,drive,radius:models[kind].radius}
  })
  const direction=new T.Vector3()
  group.name='Queensboro upper roadway • traffic'
  function update(seconds:number){
    let id=0
    for(const {fleet,body,drive,radius} of fleets){
      for(const [i,car] of fleet.entries()){
        const {road,side,speed}=car,{rows,length,step}=road
        const d=T.MathUtils.euclideanModulo(seconds*speed+car.offset,length)/step
        const k=Math.min(rows.length-2,Math.floor(d)),a=rows[k],b=rows[k+1]
        pose.position.lerpVectors(a.p,b.p,d-k)
        direction.lerpVectors(a.normal,b.normal,d-k).normalize()
        pose.position.addScaledVector(direction,side)
        direction.subVectors(b.p,a.p).normalize().multiplyScalar(Math.sign(speed))
        pose.rotation.set(Math.asin(direction.y),Math.atan2(-direction.x,-direction.z),0,'YXZ')
        pose.updateMatrix()
        body.setMatrixAt(i,pose.matrix)
        drive.setX(i,(seconds*Math.abs(speed)+car.offset)/radius%(2*Math.PI))
        shade.setMatrixAt(id++,pose.matrix)
      }
      body.instanceMatrix.needsUpdate=drive.needsUpdate=true
    }
    shade.instanceMatrix.needsUpdate=true
  }
  return {group,update,dispose(){
    for(const mesh of group.children)if(mesh instanceof T.InstancedMesh){
      mesh.geometry.dispose();mesh.dispose()
    }
    group.clear();group.removeFromParent()
  }}
}
