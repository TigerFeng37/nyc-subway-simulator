import {isExpress} from '../nyc-services.ts'
import {timetable} from '../nyc-passing.ts'
import {routeLabel} from '../nyc-atlas.ts'
import * as T from 'three'
import {carCentres,truckChord,type Course,type Platform} from '../course.ts'
import {clamp,position,segment,mix,type Vehicle} from '../lines.ts'
import {counterPlace,counterVisible,counterStops,counterMark,counterEdge,counterService} from '../nyc-counter.ts'
import {makeTrain,type RollingStock,type Train} from '../train/index.ts'
import {trackOffsets,unionJourney} from '../union.ts'
import {gapAt,isTube} from './way.ts'
import type {DepartureTimes,TrainCall} from './boarding.ts'

// The offset track covers a different distance around bends and as the
// tracks spread around an island. Keep the timetable in course coordinates
// and measure car pitches and truck spacing along the actual return track.
const step=2 // Match the course's rail sampling interval.
class OffsetTrack {
  private readonly c:Course
  private readonly margin:number
  private readonly metres:Float64Array
  private readonly offset?:(d:number)=>number
  constructor(c:Course,offset?:(d:number)=>number){
    this.c=c
    this.offset=offset
    // Include the headlight target beyond either terminus and keep samples
    // aligned with the course grid.
    this.margin=Math.ceil((c.halfTrain+60)/step)*step
    this.metres=new Float64Array(Math.ceil((c.length+2*this.margin)/step)+1)
    let a=this.point(-this.margin)
    for(let i=1;i<this.metres.length;i++){
      const b=this.point(i*step-this.margin)
      this.metres[i]=this.metres[i-1]+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)
      a=b
    }
  }
  point(d:number){
    if(!this.offset&&this.c.stations[0].nyc)return counterPlace(this.c,d)
    return this.c.place(d,this.offset?this.offset(d):gapAt(this.c,d))
  }
  coach(s:number){
    const span=this.c.line.train.truckSpacing/2
    return truckChord(this.point(this.courseAt(s-span)),this.point(this.courseAt(s+span)))
  }
  distance(d:number){
    const k=(d+this.margin)/step,i=Math.floor(k)
    return mix(this.metres[i],this.metres[i+1],k-i)
  }
  courseAt(s:number){
    const m=this.metres
    let i=0,j=m.length-1
    while(j-i>1){
      const mid=(i+j)>>1
      if(m[mid]<=s)i=mid
      else j=mid
    }
    return (i+(s-m[i])/(m[j]-m[i]))*step-this.margin
  }
}

// Snapshot the opposite-direction service spacing once at boarding. Traffic
// proceeds on the same local simulation clock as the player, including pause
// and fast-forward. Only the nearest visible consist gets a 3D model.
type PathRun={at:number;v:number;target:number;dwell:number;calls:number[];id:string;elapsed:number;alreadyOpen?:boolean}
export class Traffic {
  private c:Course
  private track:OffsetTrack
  private other:Train
  private stock:RollingStock
  private trains:PathRun[]=[]
  private stops:Platform[]
  private dispatch=Infinity
  private beam=new T.SpotLight(0xfff3d8,0,96,.42,.8,1.42)
  private previous=0
  private scene:T.Scene
  private trajectory?:PathRun
  private prediction?:{st:Platform;at:number;arrival?:number}
  private disposed=false
  get cars(){return this.other.cars}
  get consist(){return this.other}
  get fleet(){return this.stock.spec}
  get light(){return this.beam}
  distance=Infinity
  constructor(scene:T.Scene,c:Course,stock:RollingStock,start:number,vehicles:Vehicle[]=[],now=0,elapsed=0,times?:DepartureTimes){
    this.scene=scene;this.c=c;this.stock=stock
    this.previous=elapsed
    this.track=new OffsetTrack(c)
    const stops=this.stops=counterStops(c)
    const travel=(i:number)=>stops===c.stations?c.travelIndex(i):stops.findIndex(st=>st.nyc?.id===c.line.stops[i]?.code)
    const line=c.line
    const tt=vehicles.filter(v=>v.line===line.code&&v.dir!==c.dir&&v.from!==v.destinationIndex&&
      (!line.nyc||'NYC'+counterService(c)===line.code))
    for(const v of tt){
      const from=travel(v.from),to=v.to===null?from:travel(v.to)
      if(to>from||from===0||!stops[from]||!stops[to])continue
      const chainage=position(v,line,Math.min(16,Math.max(0,(Date.now()-now)*.001)))
      const stop=stops[from]
      const progress=v.to===null?0:(chainage-stop.stop.d)/(stops[to].stop.d-stop.stop.d)
      const s=mix(this.stopAt(from),this.stopAt(to),progress)
      const calls=v.stopIndices?.map(travel).filter(i=>i>=0&&i<from).sort((a,b)=>b-a)??[]
      const target=calls[0]??from-1
      const speed=v.to===null?0:Math.min(c.line.max*.245,Math.sqrt(1.35*Math.max(0,s-this.stopAt(target))))
      this.trains.push({at:s,v:speed,target,dwell:v.to===null?11:0,calls,id:v.id,elapsed:0})
    }
    // A self-contained free run has its own counter service, including at
    // night when there are no trains on the real-world map.
    if(!this.trains.length){
      for(let s=Math.min(c.length,start+775);s<=c.length;s+=2550){
        const target=segment(stops,s,z=>counterMark(c,z))
        this.trains.push({at:s,v:s===c.length?0:12,target,dwell:s===c.length?8:0,calls:[],id:'local'+s,elapsed:0})
      }
      // Keep a service running when the player stays at a station long
      // enough for the trains present at load time to have gone through.
      if(c.line.nyc)this.dispatch=timetable[counterService(c)].headway
    }
    // After a reversal the original train is now on the opposing track.
    // Retain its open doors and its departure instead of spawning a
    // fresh train on top of the one we have just left.
    const old=times?.get(counterService(c),-c.dir)
    if(old?.close!==undefined&&elapsed<old.close+32){
      const i=stops.findIndex(s=>s.nyc?.id===old.id&&Math.abs(s.d-start)<s.half)
      if(i>=0){
        const at=this.stopAt(i)
        this.trains=this.trains.filter(r=>Math.abs(r.at-at)>c.halfTrain*2+20)
        const run:PathRun={at,v:0,target:i-1,dwell:Math.max(0,old.close+2.9-elapsed),
          calls:[],id:'previous',elapsed:0,alreadyOpen:true}
        for(let t=old.close+2.9;t<elapsed;t+=.2)this.move(run,Math.min(.2,elapsed-t))
        this.trains.push(run)
      }
    }
    this.other=this.buildTrain()
    scene.add(this.beam,this.beam.target)
  }
  private buildTrain(){
    const line=this.c.line, reverse=this.stops.slice().reverse().map(s=>s.stop)
    const route=line.nyc?counterService(this.c):line.code
    const run={calls:reverse,route:line.code.startsWith('NYC')?routeLabel(route):undefined,
      type:isExpress(route)&&route!=='NYCF'&&route!=='F'?'Express':'Local',lowDetail:true,direction:-this.c.dir}
    const train=makeTrain(this.stock,reverse.at(-1)!.name,'34',line.stops,run)
    for(const car of train.cars){car.visible=false;this.scene.add(car)}
    return train
  }
  updateDetail(eye:T.Vector3){this.other.updateDetail(eye)}
  private stopAt(index:number){
    return counterMark(this.c,this.stops[index])
  }
  // The dwell animation belongs to the physical platform, including
  // the opposite island at its own longitudinal stopping position.
  // Along-track distance from d to the nearest running consist, or Infinity.
  passingGap(d:number){
    let gap=Infinity
    for(const run of this.trains)if(run.v>.5)gap=Math.min(gap,Math.abs(run.at-d))
    return gap
  }
  stoppedAt(index:number){
    const run=this.trajectory
    const st=index>=0?this.c.stations[index]:this.stops.find(s=>s.index===index)
    return !!(run&&st&&run.dwell>0&&this.stops.includes(st)&&counterVisible(this.c,st.d)&&
      Math.abs(run.at-counterMark(this.c,st))<=.1)
  }
  doorAt(index:number){
    const run=this.trajectory
    if(!run||!this.stoppedAt(index))return 0
    return clamp(Math.min(run.dwell-1,run.alreadyOpen?1.9:21-run.dwell)/1.9,0,1)
  }
  callAt(st:Platform):TrainCall|undefined{
    const run=this.trajectory
    if(!st.nyc||!run||run.v!==0||this.doorAt(st.index)!==1)return
    return {train:this.other,id:st.nyc.id,route:counterService(this.c),dir:this.c.dir===1?-1:1,
      side:counterEdge(this.c,st),dwell:run.dwell-2.9}
  }
  // Predict with the same rolling and dwell steps as update(). Never
  // move the actual train while inspecting a departure on the other edge.
  nextArrival(st:Platform){
    const p=this.prediction
    if(!p||p.st!==st||this.previous-p.at>=1||this.previous>=p.at+(p.arrival??Infinity)){
      this.prediction={st,at:this.previous,arrival:this.predict(st)}
    }
    const forecast=this.prediction!
    if(forecast.arrival!==undefined)return forecast.arrival-(this.previous-forecast.at)
  }
  private predict(st:Platform){
    const index=this.stops.indexOf(st)
    if(index<0||!counterVisible(this.c,st.d))return
    const next=this.trains.filter(r=>r.target>=index).sort((a,b)=>a.at-b.at)[0]
    if(!next)return
    const run={...next}
    for(let t=.2;t<3600;t+=.2){
      this.move(run,.2)
      if(run.target<index)return run.dwell>0&&Math.abs(run.at-this.stopAt(index))<.1?t:undefined
    }
  }
  private move(run:PathRun,dt:number){
    if(run.target<0||run.dwell>0){
      run.dwell-=dt
      return
    }
    const dist=run.at-this.stopAt(run.target)
    const desired=Math.min(Math.sqrt(Math.max(0,dist)*1.47),this.c.suggested(run.at)/3.6)
    const a=clamp((desired-run.v)*2,-1.04,.82)
    run.v=Math.max(0,run.v+a*dt)
    run.at-=run.v*dt
    if(dist<.5){
      run.at=this.stopAt(run.target)
      run.v=0;run.dwell=22;run.alreadyOpen=false
      run.target=run.calls.find(i=>i<run.target)??run.target-1
    }
  }
  private step(dt:number,reserved:boolean){
    const c=this.c
    for(const run of this.trains)this.move(run,dt)
    this.trains=this.trains.filter(t=>t.target>=0||t.dwell>0)
    // A downtown 6 returning through City Hall owns the next uptown slot.
    if(!reserved&&(this.dispatch-=dt)<=0&&this.trains.every(t=>t.at<c.length-780)){
      this.trains.push({at:this.stopAt(this.stops.length-1),v:0,target:this.stops.length-2,
        dwell:22,calls:[],id:'local'+this.previous,elapsed:0})
      this.dispatch=timetable[counterService(c)].headway
    }
  }
  update(d:number,elapsed:number,reserved=false){
    if(this.disposed)return
    const c=this.c
    let dt=Math.max(0,elapsed-this.previous)
    this.previous=elapsed
    while(dt>.0001){const chunk=Math.min(.2,dt);this.step(chunk,reserved);dt-=chunk}
    const cars=this.other.cars
    if(this.trajectory&&this.trajectory.at<d-c.halfTrain*2-45)this.trajectory=undefined
    if(!this.trajectory||!this.trains.includes(this.trajectory)){
      this.trajectory=this.trains.filter(t=>t.at>d-c.halfTrain*2-45).sort((a,b)=>Math.abs(a.at-d)-Math.abs(b.at-d))[0]
    }
    const run=this.trajectory
    this.beam.intensity=0;this.distance=Infinity
    if(!run||Math.abs(run.at-d)>480){
      for(const car of cars)car.visible=false
      return
    }
    const track=this.track
    const centres=carCentres(c.line.train,track.distance(run.at),s=>track.coach(s)).reverse()
    const head=centres[0]-this.other.length/2
    let seen=false
    for(let i=0;i<cars.length;i++){
      const car=cars[i],s=centres[i],center=track.courseAt(s)
      const station=c.nearest(center)
      const separate=!counterVisible(c,center)||c.tunnel(center)&&isTube(c,center)&&(station.layout==='stacked'||Math.abs(station.d-center)>station.half+this.other.length*.5+1)
      car.visible=!separate&&center<d+355+c.halfTrain&&center>d-180
      if(!car.visible)continue
      seen=true
      // Local -Z points towards the lower course distance on this track.
      const p=track.coach(s)
      car.position.set(p.x,p.y,p.z)
      car.rotation.set(-p.pitch,p.yaw+Math.PI,0,'YXZ')
      this.other.placeTrucks?.(i,s,u=>track.point(track.courseAt(u)),-1)
    }
    if(!seen)return
    this.distance=Math.abs(run.at-d)
    const nearest=this.stops===c.stations?c.nearest(run.at):this.stops.reduce((a,b)=>
      Math.abs(run.at-counterMark(c,b))<Math.abs(run.at-counterMark(c,a))?b:a)
    // Reversing direction also reverses the boarding edge in world space.
    // The door command therefore retains the same side in the car frame.
    const side=counterEdge(c,nearest),door=this.doorAt(nearest.index)
    this.other.update(run.v*3.6,0,side<0?door:0,side>0?door:0,elapsed,nearest.stop.name,run.dwell>0,c.limit(run.at))
    if(cars[0].visible){
      const p=track.point(track.courseAt(head-.4)),q=track.point(track.courseAt(head-35))
      this.beam.position.set(p.x,p.y+this.other.floor+.37,p.z)
      this.beam.target.position.set(q.x,q.y+.7,q.z)
      this.beam.intensity=c.tunnel(track.courseAt(head))?96:5
    }
  }
  dispose(){
    this.disposed=true
    this.other.dispose();this.beam.removeFromParent();this.beam.target.removeFromParent()
  }
}

// The downtown 635 island has two independent boarding faces. Measure the
// second train along its own rail, anchored to the same stopping cross-section
// as the two banks of hatches. These are scenic movements on a local clock.
export function parallelLine(c:Course){
  if(c.dir!==1||!c.stations.some(st=>st.nyc?.id==='635'))return
  return unionJourney(c.line.code.startsWith('NYC6')?'4':'6',1,true).line
}

export class ParallelService {
  private readonly track:OffsetTrack
  private readonly train:Train
  private readonly mark:number
  private readonly d:number
  private readonly local:boolean
  private readonly spec
  private readonly next:string
  private arrival?:number
  doors=0
  get cars(){return this.train.cars}
  get consist(){return this.train}
  get fleet(){return this.spec}
  constructor(scene:T.Scene,c:Course,stock:RollingStock){
    const line=parallelLine(c)!
    this.local=line.code==='NYC6'
    this.spec=stock.spec
    this.d=c.stations.find(st=>st.nyc?.id==='635')!.d
    this.track=new OffsetTrack(c,d=>trackOffsets(c,d)[this.local?0:1]??-3.86)
    this.mark=this.track.distance(this.d)
    this.next=line.stops[2].name
    this.train=makeTrain(stock,this.next,'42',line.stops,
      {calls:line.stops,route:routeLabel(line.code),type:this.local?'Local':'Express',direction:1,lowDetail:true})
    for(const car of this.cars){car.visible=false;scene.add(car)}
  }
  update(d:number,elapsed:number){
    if(this.arrival===undefined){
      if(d<this.d-310)return
      this.arrival=elapsed+(d<this.d-10?(this.d-d)/7.4:-4)
    }
    const t=(elapsed-this.arrival+54)%140-54
    const stopped=t>=0&&t<=25
    // Integrate constant acceleration from rest up to 10 m/s. Reverse
    // the same profile before arrival to bring every car to the mark.
    const dt=Math.max(0,-t,t-25),v=Math.min(10,.86*dt)
    const s=(t<0?-1:1)*v*(dt-v/(2*.86))
    this.doors=clamp(Math.min(t-1,24-t)/1.9,0,1)
    if(Math.abs(s)>355||Math.abs(d-this.d)>385){
      for(const car of this.cars)car.visible=false
      this.doors=0
      return
    }
    const centres=carCentres(this.spec,this.mark+s,u=>this.track.coach(u))
    for(const [i,car] of this.cars.entries()){
      const q=this.track.coach(centres[i])
      car.visible=true
      car.position.set(q.x,q.y,q.z)
      car.rotation.set(q.pitch,q.yaw,0,'YXZ')
      this.train.placeTrucks?.(i,centres[i],u=>this.track.point(this.track.courseAt(u)))
    }
    this.train.update(v*3.6,0,this.local?this.doors:0,this.local?0:this.doors,elapsed,
      t>25?this.next:'14 St–Union Sq',stopped)
  }
  updateDetail(eye:T.Vector3){this.train.updateDetail(eye)}
  dispose(){this.train.dispose()}
}
