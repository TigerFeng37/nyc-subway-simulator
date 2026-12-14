import {Matrix4,Vector3} from 'three'
import {clamp,smoothstep} from '../lines.ts'
import type {Simulation} from '../simulation.ts'
import type {Train} from '../train/index.ts'
import type {Door,Person,Placement,WaitingRoom} from './commuter-platform.ts'
import type {PlaceActor} from './commuter-car.ts'

type Rider={person:Person;door:Door}
type Call={at:number;index:number;paths:Map<number,Crossing>;close:number}
const HALF=Math.PI*.5
const transform=new Matrix4(),local=new Matrix4()
const turn=(a:number,b:number,k:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
const angle=(a:Vector3,b:Vector3)=>Math.atan2(b.x-a.x,b.z-a.z)

// Positions in the coach's frame. Anchor the last part of the path to
// the car, so a rider stays between the open leaves even on a curve.
export class Crossing{
  readonly door:Door
  readonly landing:Matrix4
  readonly rider:Rider
  readonly exiting:boolean
  readonly distance:number
  readonly delay:number
  readonly duration:number
  readonly commit:number
  private path:Vector3[]
  private arcs:number[]
  private speed:number
  private edge:number
  private initial:number
  private final:number
  private width:number
  private point=new Vector3()
  constructor(room:WaitingRoom,p:Placement,train:Train,aboard?:Rider){
    const door=this.door=p.door!,{side,z,car}=door
    const {person}=this.rider=aboard??{person:p.person,door}
    this.exiting=!!aboard
    const node=train.cars[car],entry=this.rider.door
    const frame=room.ctx.b.course.place(p.d,p.x,room.elevation+.004)
    this.landing=new Matrix4().makeRotationY(frame.yaw+p.yaw).setPosition(frame.x,frame.y,frame.z)
    const landing=new Vector3(frame.x,frame.y,frame.z).sub(node.position)
      .applyQuaternion(node.quaternion.clone().invert())
    const floor=train.floor+.007,w=this.width=train.width*.5
    const queue=new Vector3(side*(w+.56),landing.y,z)
    const threshold=new Vector3(side*w,floor,z)
    const inside=new Vector3(entry.side*(w-.681),floor,entry.z)
    const path=this.path=[landing,queue,threshold]
    // A Division trailer cars have staggered doors. Cross the aisle
    // before walking through the opposing aperture on an exit.
    if(side!==entry.side){
      path.push(new Vector3(side*.34,floor,z),new Vector3(-side*.34,floor,entry.z))
    }
    path.push(inside)
    const facing=-entry.side*HALF+(person.seed-.5)*.83
    const platform=p.yaw+frame.yaw-node.rotation.y
    this.initial=aboard?facing:platform
    this.final=aboard?platform:facing
    if(aboard)path.reverse()
    const arcs=this.arcs=[0]
    for(let i=1;i<path.length;i++)arcs.push(arcs[i-1]+path[i].distanceTo(path[i-1]))
    this.edge=arcs[path.indexOf(threshold)]
    this.distance=arcs.at(-1)!
    this.delay=.09+(aboard?.85:1.19)*person.seed
    this.speed=1.08+.42*person.seed
    this.duration=this.distance/this.speed+.34
    // When the operator starts the closing announcement, finish a
    // crossing already in reach of the sill. Other riders stop short.
    this.commit=this.delay+.17+(this.edge-.66)/this.speed
  }
  pose(time:number,close=Infinity){
    const cancel=close<this.commit
    let t=time-this.delay
    const reverse=cancel&&time>close
    if(reverse)t=Math.max(0,2*close-time-this.delay)
    const left=this.duration-t
    const accel=clamp(Math.min(t,left)/.34,0,1)
    const d=t<.34?this.speed*Math.max(0,t)**2/.68:
      left<.34?this.distance-this.speed*Math.max(left,0)**2/.68:(t-.17)*this.speed
    const a=this.arcs,path=this.path
    let i=1
    while(i<a.length-1&&d>a[i])i++
    const span=Math.max(.00001,a[i]-a[i-1])
    this.point.lerpVectors(path[i-1],path[i],clamp((d-a[i-1])/span,0,1))
    let yaw=angle(path[i-1],path[i])
    if(i>1&&d<a[i-1]+.17)yaw=turn(angle(path[i-2],path[i-1]),yaw,.5+.5*(d-a[i-1])/.17)
    if(i+1<a.length&&d>a[i]-.17)yaw=turn(yaw,angle(path[i],path[i+1]),.5-.5*(a[i]-d)/.17)
    yaw=turn(this.initial,yaw,smoothstep(-.09,.41,t))
    yaw=turn(yaw,this.final,smoothstep(-.23,.25,-left))
    this.rider.person.pace=accel
    this.rider.person.stride=d/1.28
    const cabin=smoothstep(-.26,.26,(this.exiting?-1:1)*(d-this.edge))
    return {point:this.point,yaw,cabin,cancel,done:cancel?reverse&&t<=0:t>=this.duration+.25,
      threshold:Math.abs(this.point.x-this.width*this.door.side)<.28}
  }
  draw(time:number,close:number,train:Train,paint:PlaceActor){
    const {point,yaw,cabin}=this.pose(time,close)
    const node=train.cars[this.door.car]
    transform.makeRotationFromQuaternion(node.quaternion).setPosition(node.position)
    local.makeRotationY(yaw).setPosition(point)
    paint(this.rider.person,transform.multiply(local),1,cabin)
  }
}

/** Passenger choices stay tied to the same vestibule along a run.
 * No controller input or motion of the train depends on this scene. */
export class Boarding{
  private riders=new Map<number,Rider>()
  private call?:Call
  private previous?:Call
  private time=-1
  get count(){return this.riders.size}
  private settle(){
    const call=this.call!
    for(const [key,path] of call.paths){
      const cancelled=call.close<path.commit
      if(path.exiting===cancelled)this.riders.set(key,path.rider)
      else this.riders.delete(key)
      path.rider.person.pace=0
    }
    this.previous=call
    this.call=undefined
  }
  prepare(sim:Simulation,train:Train,room:WaitingRoom|undefined,count:number){
    if(sim.elapsed<this.time){
      this.call=undefined;this.previous=undefined;this.riders.clear()
    }
    this.time=sim.elapsed
    const current=sim.current.index
    if(this.call){
      if(sim.phase==='closing'&&current===this.call.index)
        this.call.close=Math.min(this.call.close,sim.elapsed-sim.stage-this.call.at)
      if(current!==this.call.index||sim.phase==='closed'||sim.phase==='driving')this.settle()
    }
    if(!room||this.call||this.previous?.index===current||!sim.stopped||
       sim.phase!=='open'||sim.doors<.99||Math.abs(sim.position-sim.current.d)>.01)return
    const paths=new Map<number,Crossing>()
    const items=room.places()
    for(let i=0;i<items.length;i++){
      const p=items[i]
      if(!p.door)continue
      const key=p.door.key,rider=this.riders.get(key)
      if(!rider&&(i>=count||sim.current.index===sim.final.index))continue
      paths.set(key,new Crossing(room,p,train,rider))
    }
    // Only keep the local crossing paths and the absolute alighting poses.
    // The station batch may be unloaded while this train is still in sight.
    this.call={at:sim.elapsed-sim.stage,index:current,paths,close:Infinity}
  }
  // An approaching train may already carry a person at this doorway.
  // Leave that passenger's waiting point free until they step off.
  reserved(room:WaitingRoom,p:Placement){
    if(!p.door)return false
    const index=room.ctx.station.st.index
    if(this.call?.index===index)return this.call.paths.has(p.door.key)
    if(this.previous?.index===index)return this.previous.paths.has(p.door.key)
    return this.riders.has(p.door.key)
  }
  draw(train:Train,paint:PlaceActor){
    const call=this.call
    for(const [key,rider] of this.riders){
      if(call?.paths.has(key))continue
      const {door,person}=rider,node=train.cars[door.car]
      transform.makeRotationFromQuaternion(node.quaternion).setPosition(node.position)
      local.makeRotationY(-door.side*HALF+(person.seed-.5)*.83)
        .setPosition(door.side*(train.width*.5-.681),train.floor+.007,door.z)
      paint(person,transform.multiply(local),1,1)
    }
    if(call)for(const path of call.paths.values())path.draw(this.time-call.at,call.close,train,paint)
    const previous=this.previous
    if(previous)for(const path of previous.paths.values()){
      if(path.exiting!==(previous.close<path.commit)){
        // The painter applies the person's scale in place.
        paint(path.rider.person,transform.copy(path.landing))
      }
    }
  }
}
