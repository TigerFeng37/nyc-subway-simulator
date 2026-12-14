import * as T from 'three'
import type {Course} from '../course.ts'
import {streetHeight} from '../nyc-land.ts'
import {trackOffsets} from '../union.ts'
import {Batch,random} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {roadsAt} from './nyc-open.ts'
import {cityView} from './cityview-club.ts'
import {boulevardCrossings,boulevardLimits,queensLanes,queensCurb,travelCenter,type BoulevardCrossing} from './queens-lanes.ts'
import {stopLine} from './queens-markings.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {RoadFleet} from './vehicle-pool.ts'

export {isCityView} from './cityview-club.ts'

// A short queue follows each green. Plan the stops once, in survey order.
// The phase and clearance interval match trafficMast in street-signals.
const cycle=72,ramp=4
function lane(b:Batch,side:number,lane:number,traffic:RoadFleet,near:RoadFleet,crossings:BoulevardCrossing[]){
  const c=b.course,limits=boulevardLimits(c)!
  const start=side>0?limits.a:limits.z,length=limits.z-limits.a
  const speed=11.03-lane*.74
  const seed=12389+4931*side*c.dir+311*lane,rng=random(seed)
  const phase=(34*rng()+lane*13)%cycle,stops:{stop:number;brake:number;leave:number}[]=[]
  let delay=0
  for(const row of crossings){
    const along=side*(row.d-start)
    if(along<30||along>length-10||!row.signal)continue
    const arrival=along/speed+delay
    const light=(arrival+phase+Math.round(row.mark/80)*6)%cycle
    if(light<25)continue
    // The path tracks the car centre. Keep even the longest van's
    // front bumper behind the painted bar on the surveyed approach.
    const stop=along-row.half-stopLine-3.86,brake=stop/speed+delay-ramp/2
    const leave=Math.max(brake+ramp,arrival+cycle-light)
    stops.push({stop,brake,leave})
    delay=leave+ramp/2-stop/speed
  }
  // Sample the same street grade as the pavement and curb batches. Avoid
  // doing several hundred fresh course lookups on each render.
  const n=Math.ceil(length/3.2),step=length/n
  const path=Array.from({length:n+1},(_,i)=>{
    const d=start+side*i*step,rails=trackOffsets(c,d,c.nearestScenery(d))
    const axis=(rails[0]+rails.at(-1)!)/2
    return b.coord(d,axis+side*travelCenter(lane),streetHeight(c,d)+.017)
  })
  const pose=new T.Object3D(),direction=new T.Vector3()
  const duration=length/speed+delay+6
  const waves=Math.ceil(duration/cycle)+1
  const groups=Array.from({length:waves+1},(_,i)=>{
    let gap=0
    return Array.from({length:4+Math.floor(rng()*3)},(_,j)=>{
      const {paint,kind}=roadCar(streetSeed(seed+i,j),'avenue')
      const style=kind==='taxi'||kind==='van'||kind==='suv'?kind:'sedan'
      const behind=gap
      gap+=7.5+2*rng()
      return {pool:traffic.get(style),close:near.get(style),paint,behind}
    })
  })
  return (seconds:number)=>{
    const launch=Math.floor((seconds-phase)/cycle)
    for(let i=0;i<waves;i++){
      const k=launch-i,t=seconds-phase-cycle*k
      if(t>duration)continue
      let s=t*speed,brake=0
      for(const signal of stops){
        if(t<signal.brake)break
        const u=t-signal.leave
        if(u>=ramp){s=signal.stop+speed*(u-ramp/2);continue}
        const v=Math.min(0,t-signal.brake-ramp)
        s=signal.stop+speed*(Math.max(0,u)**2-v*v)/(2*ramp)
        brake=u<0?1:0
        break
      }
      for(const {pool,close,paint,behind} of groups[(k%groups.length+groups.length)%groups.length]){
        const along=s-behind
        if(along<0||along>=length)continue
        const a=Math.floor(along/step)
        const p=path[a],q=path[a+1]
        direction.subVectors(q,p)
        pose.position.lerpVectors(p,q,along/step-a)
        pose.rotation.set(Math.atan2(direction.y,step),Math.atan2(-direction.x,-direction.z),0,'YXZ')
        pose.updateMatrix()
        const d=start+along*side,st=c.nearestScenery(d)
        const detail=st.nyc?.id==='714'&&(d-st.d)*c.dir>79&&(d-st.d)*c.dir<157
        const group=detail?close:pool
        group.add(pose.matrix,paint,along,brake)
      }
    }
  }
}

export function queensBoulevard(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'Queens Boulevard • Sunnyside')
  cityView(b)
  // Keep the lane markings and the roadway under distant traffic continuous
  // beyond the streamed pavement, including when looking back from a train.
  const {a,z}=boulevardLimits(c)!,roads=roadsAt(c).filter(r=>r.d>a-10&&r.d<z+10)
  const ways=[-c.dir,c.dir].map(side=>({side,crossings:boulevardCrossings(c,roads,side)}))
  const axis=(d:number)=>{
    const rails=trackOffsets(c,d,c.nearestScenery(d))
    return (rails[0]+rails.at(-1)!)/2
  }
  b.grade(d=>streetHeight(c,d),()=>{
    b.sweep(kit.has('asphalt')?'asphalt':'bed',a,z,[[-queensCurb,-.031],[queensCurb,-.031]],0xbcb8b1,1,3.24,axis)
    for(const {side,crossings} of ways)queensLanes(b,trafficPaint(kit),a,z,side,axis,crossings)
  })
  const fleet=new RoadFleet(b.group,kit,352,true),near=new RoadFleet(b.group,kit,96)
  const streams=ways.flatMap(({side,crossings})=>[0,1,2].map(i=>lane(b,side,i,fleet,near,crossings)))
  b.finish()
  return {group:b.group,update(seconds:number){
    for(const draw of streams)draw(seconds)
    fleet.finish();near.finish()
  },dispose(){fleet.dispose();near.dispose();b.dispose()}}
}
