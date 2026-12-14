import * as T from 'three'
import {mix} from '../lines.ts'
import {random,type Batch} from './geometry.ts'
import {vehicleShape} from './vehicle-pool.ts'
import {vehicleMaterials} from './vehicle-lights.ts'
import {accent} from './shore-finish.ts'

type Origin={x:number;y:number;z:number}
type Road={start:[number,number];end:[number,number];high:number;clearance:number;opening:number;side:number}
const roads:Road[]=[
  {start:[12941,9906],end:[13260,10711],high:174,clearance:7.925,opening:31.09,side:12.6},
  {start:[14268,15493],end:[14436,16320],high:355,clearance:15.85,opening:60.96,side:14.1}
]
// The two roads west of the IND. Bearings simplified from OpenStreetMap
// ways 38595564/5 and 38789487/46139805/1218659789. See Bridges.md.
// Interpolate the approaches to the Coast Pilot's centre clearances.
function crossing(b:Batch,origin:Origin,road:Road,deck:T.BoxGeometry){
  const {start,end,high,clearance,opening,side}=road
  const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz)
  const yaw=Math.atan2(dx,dz),a=dx/length,z=dz/length
  const gap=opening+3.61,top=clearance+2.36
  const height=(d:number)=>{
    const k=Math.max(0,Math.abs(d-high)-gap*.5)/(d<high?high-gap*.5:length-high-gap*.5)
    return origin.y+mix(top,3.3,k*k*(1.67-.67*k))
  }
  const point=(d:number,x:number,y:number)=>new T.Vector3(origin.x+start[0]+a*d+z*x,height(d)+y,origin.z+start[1]+z*d-a*x)
  const box=(d:number,x:number,y:number,w:number,h:number,l:number,color:number,key='base')=>{
    const pt=point(d,x,y)
    b.block(key,pt.x,pt.y,pt.z,w,h,l,color,yaw)
  }
  const obj=new T.Object3D()
  const left=high-gap*.5,right=high+gap*.5
  const n=Math.round(left/33),m=Math.round((length-right)/33)
  let last=0
  for(let i=0;i<=n+m+1;i++){
    const d=i<=n?i/n*left:right+(i-n-1)/m*(length-right)
    const half=(height(d)-origin.y-2.7)*.5
    box(d,0,-2.47,side*1.95,1.5,3.21,0x928b82)
    for(const s of [-1,1]){
      box(d,s*side*.576,-2.78-half,3.2,2*half+1.6,2.66,0xbab6ae)
      box(d,s*side*.576,-2.7-half*2,4.62,2.63,4.57,0x645e53)
      if(i%2===1){
        box(d,s*(side-.47),5.41,.214,10.86,.214,0x424a4d)
        box(d,s*(side-1.67),10.75,2.71,.22,.3,0x394041)
        const pt=point(d,s*(side-3),10.529)
        accent(b,pt.x,pt.y,pt.z,0xffbc79,1.22)
      }
    }
    if(i){
      const dist=d-last,dy=height(d)-height(last),mid=.5*(d+last)
      const sheet=(x:number,y:number,w:number,h:number,c:number)=>{
        obj.position.copy(point(mid,x,y))
        obj.position.y=(height(d)+height(last))*.5+y
        obj.rotation.set(-Math.atan2(dy,dist),yaw,0,'YXZ')
        obj.scale.set(w,h,Math.hypot(dist,dy)+.13)
        obj.updateMatrix()
        b.add(deck,'base',obj.matrix,c)
      }
      sheet(0,-.37,2*side,.74,0x9b9992)
      sheet(0,-1.45,1.922*side,1.81,0x685d53)
      for(const s of [-1,1])sheet(s*(side-.14),.41,.47,.91,0xbeb6a4)
      if(i===n+1){
        const at=point(mid,side,-1.65)
        accent(b,at.x,at.y,at.z,0x51d69c,1.86)
      }
    }
    last=d
  }
  return {length,point,height,yaw}
}

// The two crossings sit several blocks from the train. Use the shared
// silhouettes and lenses, omitting the pavement pass at this range.
export function bayCrossings(b:Batch,origin:Origin){
  const deck=new T.BoxGeometry()
  const spans=roads.map(road=>crossing(b,origin,road,deck))
  const rng=random(5311),matrix=new T.Object3D()
  const shared=vehicleMaterials(b.kit).vehicles
  const material=shared.clone()
  material.onBeforeCompile=shared.onBeforeCompile
  material.customProgramCacheKey=shared.customProgramCacheKey
  const colors=[0x3b4d64,0x242326,0x928b82,0xefeeed,0x2c2c30,0x913a23]
  const cars=Array.from({length:108},(_,i)=>{
    const road=spans[i%2],side=i%4<2?1:-1
    return {road,side,lane:-side*(2.16+Math.floor(rng()*2)*3.6),
      offset:(Math.floor(i/4)+rng()*.71)/27*road.length,rate:side*(i%2?17.4:14.2),
      paint:colors[Math.floor(rng()*colors.length)],van:rng()<.204}
  })
  const lanes=[false,true].map(van=>{
    const list=cars.filter(car=>car.van===van)
    const traffic=new T.InstancedMesh(vehicleShape(van?'van':'sedan',true).clone(),material,list.length)
    traffic.name=van?'Cross Bay Boulevard vans':'Cross Bay Boulevard traffic'
    traffic.instanceMatrix.setUsage(T.DynamicDrawUsage)
    traffic.frustumCulled=false
    list.forEach(({paint},i)=>traffic.setColorAt(i,new T.Color(paint)))
    b.group.add(traffic)
    return {traffic,list}
  })
  return {
    update(time:number){
      for(const {traffic,list} of lanes){
        for(const [i,{road,side,lane,offset,rate}] of list.entries()){
          const d=T.MathUtils.euclideanModulo(offset+time*rate,road.length)
          matrix.position.copy(road.point(d,lane,.012))
          const pitch=Math.atan((road.height(d+2)-road.height(d-2))*.25)
          matrix.rotation.set(side*pitch,road.yaw+(side===1?Math.PI:0),0,'YXZ')
          matrix.updateMatrix()
          traffic.setMatrixAt(i,matrix.matrix)
        }
        traffic.instanceMatrix.needsUpdate=true
      }
    },
    dispose(){
      for(const {traffic} of lanes){
        traffic.removeFromParent()
        traffic.dispose()
        traffic.geometry.dispose()
      }
      material.dispose()
      deck.dispose()
    }
  }
}
