import * as T from 'three'
import type {Course} from '../course.ts'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import type {Road} from './street-corners.ts'
import {avenueLane} from './avenue-lane.ts'
import {halfLength,type roadCar} from './road-fleet.ts'
import {RoadFleet} from './vehicle-pool.ts'

type Strip={a:number;z:number;left:T.Vector3[];right:T.Vector3[]}
const pavement=new WeakMap<Batch,Strip[]>()

// Called inside the pavement's grade scope. Use its exact subdivision
// and centreline, including diverging tracks at platforms and switches.
// A batch owns only these samples. The cars can cross between batches.
export function avenueSurface(b:Batch,a:number,z:number,track:(d:number)=>number[]){
  const n=Math.ceil((z-a)/3.4),left:T.Vector3[]=[],right:T.Vector3[]=[]
  for(let i=0;i<=n;i++){
    const d=a+(z-a)*i/n,rails=track(d)
    const first=rails[0],last=rails.at(-1)!,axis=(first+last)*.5
    // A narrow two-track structure puts the bases of the columns
    // inside the lane divider. Allow for mirrors and the wider EMS box.
    const lane=Math.min(1.954,(first-last)*.5-.49)
    if(Math.abs(axis)>12||lane<1.301)return
    left.push(b.coord(d,axis-lane,.014))
    right.push(b.coord(d,axis+lane,.014))
  }
  let strips=pavement.get(b)
  if(!strips)pavement.set(b,strips=[])
  strips.push({a,z,left,right})
}

export class AvenueTraffic{
  private group=new T.Group()
  private near:RoadFleet
  private far:RoadFleet
  private strips:Strip[]=[]
  private lanes:ReturnType<typeof avenueLane>[]
  private pose=new T.Object3D()
  private focus=0

  constructor(scene:T.Scene,kit:Surfaces,c:Course,roads:Road[]){
    this.group.name='Traffic beneath the elevated lines'
    this.group.userData.noSSR=true
    scene.add(this.group)
    this.near=new RoadFleet(this.group,kit,64)
    this.far=new RoadFleet(this.group,kit,128,true)
    const seed=c.line.code.split('').reduce((n,v)=>31*n+v.charCodeAt(0),0)
    this.lanes=[-1,1].map(flow=>avenueLane(c.length,c.dir,flow,roads,seed))
  }

  stream(batches:Iterable<Batch>){
    this.strips.length=0
    for(const b of batches){
      const sections=pavement.get(b)
      if(sections)this.strips.push(...sections)
    }
    this.strips.sort((a,b)=>a.a-b.a)
  }

  private draw=(d:number,side:number,car:ReturnType<typeof roadCar>,brake:number)=>{
    const {strips,pose}=this
    let i=0
    while(i<strips.length&&strips[i].z<=d)i++
    const road=strips[i]
    if(!road||d<road.a)return
    const margin=halfLength(car.kind)+.2
    if(d<road.a+margin&&(!i||road.a-strips[i-1].z>.001))return
    if(d>road.z-margin&&(!strips[i+1]||strips[i+1].a-road.z>.001))return

    const points=side>0?road.right:road.left
    const t=(d-road.a)/(road.z-road.a)*(points.length-1)
    const j=Math.min(points.length-2,Math.floor(t)),a=points[j],b=points[j+1]
    const x=side*(b.x-a.x),z=side*(b.z-a.z)
    pose.position.lerpVectors(a,b,t-j)
    pose.rotation.set(Math.atan2(side*(b.y-a.y),Math.hypot(x,z)),Math.atan2(-x,-z),0,'YXZ')
    pose.scale.setScalar(.972+car.variation*.046)
    pose.updateMatrix()
    const fleet=Math.abs(d-this.focus)<121?this.near:this.far
    fleet.get(car.kind).add(pose.matrix,car.paint,d*side,brake)
  }

  update(d:number,seconds:number){
    const strips=this.strips
    this.focus=d
    this.group.visible=strips.length>0
    if(!strips.length)return
    for(const lane of this.lanes)lane.each(seconds,strips[0].a,strips.at(-1)!.z,this.draw)
    this.near.finish()
    this.far.finish()
  }
  dispose(){
    this.near.dispose()
    this.far.dispose()
    this.group.removeFromParent()
    this.strips.length=0
  }
}
