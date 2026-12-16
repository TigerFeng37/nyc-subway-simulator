import * as T from 'three'
import {clamp,smoothstep} from '../lines.ts'
import {serviceHour,type ServiceHour} from '../nyc-ridership.ts'
import {prefs} from '../preferences.ts'
import type {Simulation} from '../simulation.ts'
import type {Station} from './station.ts'
import type {Train} from '../train/index.ts'
import type {Traffic,ParallelService} from './traffic.ts'
import type {AdjacentTraffic} from './nyc-adjacent.ts'
import type {FerryTraffic} from './nyc-ferry.ts'
import {hallPassengers} from './hub-pedestrians.ts'
import {saloon} from './commuter-car.ts'
import {Boarding} from './commuter-boarding.ts'
import {CommuterModels,loadCommuters} from './commuter-models.ts'
import {passengerPlatforms,walkCycle,type Person,type WaitingRoom} from './commuter-platform.ts'

const sphere=new T.Sphere(new T.Vector3(),1.35)
const vp=new T.Matrix4(),world=new T.Matrix4(),scale=new T.Vector3()
const volume=new T.Frustum()
const relative=new T.Vector3()

export class Commuters{
  readonly models:CommuterModels
  private age=-Infinity
  private hour:ServiceHour={hour:12,weekend:false}
  private low=false
  private far=148
  private camera=new T.Vector3()
  private time=0
  private boarding=new Boarding()
  changeTrain(){this.boarding=new Boarding()}
  constructor(library:Awaited<ReturnType<typeof loadCommuters>>){
    this.models=new CommuterModels(library)
  }
  private paint=(actor:Person,transform:T.Matrix4,opacity=1,cabin=0)=>{
    const pos=sphere.center.setFromMatrixPosition(transform)
    pos.y+=actor.seat?.69:.91
    const r=relative.subVectors(pos,this.camera).lengthSq()
    if(r>this.far*this.far||!volume.intersectsSphere(sphere))return
    const distance=Math.sqrt(r)
    const near=Math.hypot(relative.x,relative.z,Math.max(0,Math.abs(relative.y)-.84))
    const alpha=opacity*smoothstep(.38,.73,near)*(1-smoothstep(this.far-23,this.far,distance))
    if(alpha<.01)return
    const level=distance*(this.low?1.68:1)
    const lod=level<7.7?0:level<20?1:level<50?2:3
    if(actor.scale!==1)transform.scale(scale.setScalar(actor.scale))
    this.models.draw(actor,actor,this.time,transform,lod,alpha,cabin)
  }
  private platform(room:WaitingRoom){
    const demand=room.demand(this.hour)*(this.low?.64:1)
    if(demand<.08)return
    const items=room.places()
    const n=Math.min(items.length,Math.ceil(demand))
    for(let i=0;i<n;i++){
      const p=items[i]
      if(this.boarding.reserved(room,p))continue
      const pose=walkCycle(p,this.time)
      const frame=room.ctx.b.course.frame(pose.d)
      const y=frame.y+room.elevation+.004
      if(Math.abs(this.camera.y-y)>8.4)continue
      world.makeRotationY(frame.yaw+pose.yaw)
        .setPosition(frame.x-frame.dz*p.x,y,frame.z+frame.dx*p.x)
      this.paint(p.person,world,clamp((demand-i-.18)*2,0,1))
    }
  }
  update(sim:Simulation,camera:T.PerspectiveCamera,stations:Iterable<Station>,timestamp=Date.now(),
         train?:Train,counter?:Traffic,adjacent?:AdjacentTraffic,parallel?:ParallelService,ferries?:FerryTraffic){
    const minute=Math.floor(timestamp/60000)
    if(minute!==this.age){
      this.age=minute
      this.hour=serviceHour(timestamp)
    }
    this.low=prefs.quality==='low'
    this.far=this.low?85:148
    this.camera.copy(camera.position)
    this.time=sim.elapsed
    camera.updateMatrixWorld()
    volume.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    this.models.begin()
    const loaded=Array.from(stations)
    if(train){
      const current=loaded.find(s=>s.st===sim.current&&!s.pending)
      const active=current&&passengerPlatforms(current.batch).find(room=>room.boardsHere)
      const count=active&&!sim.cityHall?Math.round(active.demand(this.hour)*(this.low?.64:1)):0
      this.boarding.prepare(sim,train,active,count)
      this.boarding.draw(train,this.paint)
      saloon(train,sim.course.line.train,2391,this.hour,this.camera,this.paint,false,this.low)
    }
    for(const s of loaded){
      if(s.pending||Math.abs(s.st.d-sim.sceneryPosition)>s.st.half+sim.course.halfTrain+this.far+22)continue
      for(const b of [s.batch,s.steps]){
        if(!b.group.visible)continue
        for(const room of passengerPlatforms(b))this.platform(room)
      }
      hallPassengers(s,this.hour,this.time,this.camera,this.far,this.low,this.paint)
      const state=s.nyc?.times?.state
      if(state)for(const line of state.lines.values()){
        if(line===state.main||!line.drawn||!line.batch.group.visible)continue
        for(const room of passengerPlatforms(line.batch))this.platform(room)
      }
    }
    if(counter)saloon(counter.consist,counter.fleet,5017,this.hour,this.camera,this.paint,true,this.low)
    if(parallel)saloon(parallel.consist,parallel.fleet,1873,this.hour,this.camera,this.paint,true,this.low)
    let seed=5103
    adjacent?.eachTrain((t,line)=>saloon(t,line.train,seed+=427,this.hour,this.camera,this.paint,true,this.low))
    ferries?.passengers(this.camera,this.paint)
    this.models.end()
  }
  dispose(){this.models.dispose()}
}
