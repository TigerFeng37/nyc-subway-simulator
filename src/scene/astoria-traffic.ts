import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {random} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {frontageLevel,parkwayFrame} from './astoria-alignment.ts'
import type {Kind} from './road-fleet.ts'
import {updateVehicleLights} from './vehicle-lights.ts'
import {VehiclePool} from './vehicle-pool.ts'

type Car={
  kind:Kind; lane:number; speed:number; phase:number; start:number; run:number
  width:number; height:number; length:number; paint:number; bayAngle?:number
}
const palette=[
  0xf5f4ee,0xc6c9c9,0x2a3034,0x606c75,0xececea,0x272b2b,0x326186,0x5f2630,0x7f8794,
  0x536366,0x4f585d,0xe6e0d7,0x7b161d,0x39444b,0x223852,0xf3a31a,0x959993,0x353239
]

function fleet(){
  const rand=random(63027),traffic:Car[]=[]
  const lane=(x:number,start:number,end:number,speed:number,gap:number)=>{
    const run=end-start,n=Math.floor(run/gap),phase=rand()*run/n
    for(let j=0;j<n;j++){
      const select=rand()
      const truck=select<.054&&speed!==0&&Math.abs(x)>4
      const kind:Kind=truck?select<.017&&gap>18?'tanker':'truck':select<.38?'suv':'sedan'
      const paint=truck&&rand()<.76?0xeff2f3:palette[Math.floor(rand()*palette.length)]
      traffic.push({
        kind,
        start,run,speed,paint:!speed&&paint===0xf3a31a?0x8a7459:paint,lane:x+(rand()-.5)*.212,
        phase:phase+(j+rand()*.357)*run/n,
        width:.973+.053*rand(),height:.966+.079*rand(),length:.961+.079*rand()
      })
    }
  }
  for(const s of [-1,1]){
    const speed=s>0?6.11:-7.13,gap=s>0?14.3:19.8
    for(let j=0;j<3;j++)
      lane(s*(2.33+3.49*j),-279,446,speed*(1.15-j*.13),gap*(.94+.092*j))
    lane(s*20.93,-279,446,speed*.77,gap*1.25)
    lane(s*24.31,-346,276,s*8.62,26)
    lane(s*27.68,-346,276,s*6.34,23)
    for(const [a,z] of [[-175,-106],[-67,-19],[22,79],[103,162],[186,254]])
      lane(s*32.916,a,z,0,8.65)
  }
  for(let j=0;j<10;j++){
    const start=76.3+j*3.08
    if(j>0&&j<8&&j!==3)traffic.push({
      kind:'truck',start,run:1,speed:0,phase:0,lane:-58.6,paint:0xeaeae1,
      width:.95,height:.932,length:.989,bayAngle:-Math.PI*.5-.271
    })
    if(j===1||j===4||j===8)traffic.push({
      kind:j===4?'suv':'sedan',start,run:1,speed:0,phase:0,lane:-44.37,
      paint:palette[j+1],width:.97,height:1,length:.967,bayAngle:Math.PI*.5
    })
  }
  return traffic
}

const mergeShift=(d:number)=>8.14*smoothstep(105,171,d)

export function movingTraffic(group:T.Group,kit:Surfaces){
  const cars=fleet()
  // Conservative bounds remain valid at every phase, including a wrap
  // between the two approaches. Reuse them for both instanced passes.
  const bounds=new T.Sphere().setFromPoints([-354,-160,0,180,360,565,750].map(d=>{
    const p=parkwayFrame(d)
    return new T.Vector3(p.x,p.y,p.z)
  }))
  bounds.radius+=50
  // Past the nearby blocks the coachwork loses its small fittings.
  // Both tiers retain the footprint, paint, glazing and lens positions.
  const styles=Array.from(new Set(cars.map(car=>car.kind)),kind=>{
    const subset=cars.filter(car=>car.kind===kind)
    const pool=(far=false)=>{
      const tier=new VehiclePool(group,kit,kind,subset.length,bounds,far)
      tier.mesh.name='Astoria • '+tier.mesh.name
      return tier
    }
    return {subset,near:pool(),far:kind==='sedan'||kind==='suv'?pool(true):undefined}
  })
  const pose=new T.Object3D()
  return {
    update(seconds:number,night:number){
      updateVehicleLights(kit,seconds,night)
      for(const {near,far,subset} of styles){
        for(const car of subset){
          const dir=Math.sign(car.lane),x=Math.abs(car.lane)
          const t=car.phase+car.speed*seconds
          let d=car.start+(t-Math.floor(t/car.run)*car.run)
          // Keep dense queues near the crossing and wider gaps where
          // free-flowing traffic reaches the viaduct.
          if(x<23)d+=Math.sign(d)*Math.max(0,Math.abs(d)-163)**2/273
          const p=parkwayFrame(d),merge=x>19&&x<23
          const offset=merge?car.lane-dir*mergeShift(d):car.lane
          const street=x>19&&(!merge||d<144)
          const y=street?frontageLevel(d):p.y
          const pitch=street?Math.atan(frontageLevel(d+.5)-frontageLevel(d-.5)):p.pitch
          const steer=merge?dir*Math.atan(mergeShift(d+.5)-mergeShift(d-.5)):0
          const yaw=p.yaw+(dir<0?Math.PI:0)+steer
          pose.position.set(p.x-p.dz*offset,y+(car.bayAngle===undefined?.007:.096),p.z+p.dx*offset)
          if(car.bayAngle!==undefined){
            pose.rotation.set(pitch,p.yaw,0,'YXZ')
            pose.rotateY(car.bayAngle)
          }else pose.rotation.set(dir*pitch,yaw,0,'YXZ')
          pose.scale.set(car.width,car.height,car.length)
          pose.updateMatrix()
          const pool=far&&Math.abs(d)>131?far:near
          const braking=x<23&&Math.abs(d)>163&&d*dir<0
          const signal=merge&&d>84&&d<171?-dir:0
          pool.add(pose.matrix,car.paint,dir*d,braking?1:0,signal,!car.speed)
        }
        near.finish();far?.finish()
      }
    },
    dispose(){
      for(const {near,far} of styles){near.dispose();far?.dispose()}
    }
  }
}
