import * as T from 'three'
import type {Course} from '../course.ts'
import {williamsburgRoad} from '../nyc-east-river.ts'
import type {Span} from '../nyc-land.ts'
import type {Surfaces} from './materials.ts'
import {PI,random} from './geometry.ts'
import {liftRoad} from './nyc-bridge-lift.ts'
import {approachFrame,approachLength} from './nyc-bridge-approach.ts'
import {both} from './nyc-bridge-steel.ts'
import {suspension} from './nyc-bridge-suspension.ts'
import {roadCar,streetSeed,type Kind} from './road-fleet.ts'
import {RoadFleet} from './vehicle-pool.ts'

type Car={start:number;run:number;offset:number;rate:number;lane:number;y:number;paint:number;kind:Kind;variation:number}

export class RoadTraffic{
  private c:Course
  private span:Span
  private cars:Car[]=[]
  private near:RoadFleet
  private far:RoadFleet
  private item=new T.Object3D()
  private road?:(d:number)=>number
  mesh=new T.Group()

  constructor(c:Course,p:Span,kit:Surfaces){
    this.c=c
    this.span=p
    const rng=random(9076),cars=this.cars
    const q=suspension(c,p),lift=p.kind==='broadway'
    if(lift)this.road=d=>liftRoad(c,p,d)
    if(p.kind==='williamsburg'){
      const sign=c.dir*(c.line.code==='NYCM'?-1:1)
      this.road=d=>williamsburgRoad(sign*(d-q.d))
    }
    const lane=(x:number,y:number,dir:number,speed:number,spacing:number)=>{
      const extra=lift?0:approachLength
      const run=p.to-p.from+2*extra
      const start=p.from-extra
      const n=Math.floor(run/spacing),origin=rng()*run/n
      for(let i=0;i<n;i++){
        const offset=origin+(i+rng()*.38)*run/n
        const style=roadCar(streetSeed(offset+x,y+start),'highway')
        cars.push({start,run,offset,lane:x,y,rate:speed*dir,...style})
      }
    }
    if(lift){
      for(const s of both)for(let j=0;j<2;j++)lane(-3.86+s*(1.77+j*3.216),-7.781,s,8.85+j*1.19,29.48)
    }else if(q.man){
      for(let i=-1;i<=1;i++)lane(q.x+i*3.643,.07,-c.dir,11.62-1.03*i,28.81)
      for(const k of both)for(const j of both)lane(q.x+k*10.92+j*1.744,5.931,k,13.778+.82*j,38.315)
    }else for(const s of both)for(const [j,lateral] of [6.331,9.36,12.985,16.238].entries())
      lane(q.x+s*lateral,-.112,s,14.17-1.44*j,32.84+j*2.361)
    this.mesh.name='Bridge road traffic'
    this.near=new RoadFleet(this.mesh,kit,cars.length)
    this.far=new RoadFleet(this.mesh,kit,cars.length,true)
  }
  update(time:number,d:number){
    const {c,item,span:p}=this
    for(const car of this.cars){
      const {run,start,rate,kind}=car
      const pos=start+T.MathUtils.euclideanModulo(car.offset+rate*time,run)
      // Beyond the portal, traffic follows the street rather than the train.
      const delta=pos-d
      if(delta< -c.halfTrain-94||delta>c.halfTrain+281)continue
      const beyond=pos<p.from||pos>p.to
      const {x,z,y,yaw,pitch}=beyond?approachFrame(c,p,pos,car.lane,car.y):c.place(pos,car.lane,this.road?this.road(pos):car.y)
      const slope=!beyond&&this.road?(this.road(pos+1)-this.road(pos-1))*.5:0
      const sign=Math.sign(rate)
      item.rotation.set((pitch+slope)*sign,sign===1?yaw:yaw+PI,0,'YXZ')
      item.position.set(x,y,z)
      item.scale.setScalar(.978+.044*car.variation)
      item.updateMatrix()
      const pool=Math.abs(delta)<c.halfTrain+37?this.near:this.far
      pool.get(kind).add(item.matrix,car.paint,sign*pos)
    }
    this.near.finish()
    this.far.finish()
  }
  dispose(){
    this.mesh.removeFromParent()
    this.near.dispose()
    this.far.dispose()
  }
}
