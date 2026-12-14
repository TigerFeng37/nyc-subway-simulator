import {Euler,Quaternion,type Group} from 'three'

type Rail=(distance:number)=>{x:number,y:number,z:number}
export type PlaceTrucks=(index:number,centre:number,rail:Rail,direction?:1|-1)=>void

/** Locate each truck on the chord under its two wheelsets. The car root
 * is already on the longer chord through both bolsters. The model inside
 * that root is turned around for trailing cabs and some R46 coaches.
 * Rail coordinates increase against the traffic train's forward direction.
 */
export function bindTrucks(cars:Group[],layout:readonly {reversed:boolean}[]):PlaceTrucks{
  const rigs=cars.map((car,i)=>{
    const model=car.children[0]
    const trucks=['truck_front','truck_rear'].flatMap((name,j)=>{
      // Older cached bodies carry integral, unrigged wheelsets.
      const truck=model.getObjectByName(name)
      if(!truck)return []
      const axles=[1,2].map(k=>truck.getObjectByName('wheelset_'+(2*j+k))!)
      // Save these at rest. A previous curve can move the truck laterally
      // and vertically with respect to the swaying body.
      return [{truck,axles,z:truck.position.z,half:axles[1].position.z,radius:axles[0].position.y}]
    })
    return {car,model,trucks,sign:layout[i].reversed?-1:1}
  })
  const inverse=new Quaternion(),angles=new Euler(0,0,0,'YXZ')
  return (index,centre,rail,direction=1)=>{
    const {car,model,trucks,sign}=rigs[index],forward=sign*direction
    inverse.multiplyQuaternions(car.quaternion,model.quaternion).invert()
    for(const {truck,axles,z,half,radius} of trucks){
      const at=centre-z*forward
      const a=rail(at-half*forward),b=rail(at+half*forward)
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
      const run=Math.hypot(dx,dz)
      if(run<1e-6)continue
      truck.position.set((a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5)
        .sub(car.position).applyQuaternion(inverse)
      angles.set(Math.atan2(dy,run),Math.atan2(-dx,-dz),0,'YXZ')
      truck.quaternion.setFromEuler(angles).premultiply(inverse)
      // Absolute distance keeps wheels stationary while paused and avoids
      // drift across a seek or a change of simulation speed.
      const angle=(-forward*centre/radius)%(2*Math.PI)
      for(const axle of axles)axle.rotation.x=angle
    }
  }
}
