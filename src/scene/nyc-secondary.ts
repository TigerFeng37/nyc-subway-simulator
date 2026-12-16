import type {Object3D} from 'three'
import {carCentres,type Course,type Platform} from '../course.ts'
import type {Line} from '../lines.ts'
import {routeLabel} from '../nyc-atlas.ts'
import {isExpress} from '../nyc-services.ts'
import {levelRuns,type ParallelRun} from '../nyc-passing.ts'
import {berthPattern,type Berth} from '../nyc-berths.ts'
import type {Trip,Turnback} from '../nyc-turnback.ts'
import {AdjacentSchedule,AdjacentTrack,type Movement} from '../nyc-timetable.ts'
import {unionJourney} from '../union.ts'
import {loadStock,makeTrain,type RollingStock,type Train} from '../train/index.ts'
import type {DepartureTimes,TrainCall} from './boarding.ts'

export class AdjacentTrain{
  readonly schedule:AdjacentSchedule
  readonly line:Line
  readonly train:Train
  readonly run:ParallelRun
  private origin?:number
  private previous?:{close:number;open:number;offset:number}
  private station?:number
  call?:TrainCall
  doors=0
  get cars(){return this.train.cars}
  constructor(scene:Object3D,c:Course,run:ParallelRun,stock:RollingStock,line:Line,schedule?:AdjacentSchedule){
    this.run=run;this.line=line
    this.schedule=schedule??new AdjacentSchedule(new AdjacentTrack(c,run))
    const calls=run.dir>0?line.stops:line.stops.slice().reverse()
    const type=isExpress(run.route)&&run.route!=='F'?'Express':'Local'
    this.train=makeTrain(stock,calls.at(-1)!.name,'42',line.stops,{
      calls,route:routeLabel(run.route),type,direction:run.dir,lowDetail:true
    })
    for(const car of this.cars){car.visible=false;scene.add(car)}
  }
  doorAt(index:number){return this.station===index?this.doors:0}
  stoppedAt(index:number){return this.station===index}
  // Use the same timetable phase as the visible train. Jumping ahead
  // leaves a walking player in exactly the same place on the island.
  nextArrival(id:string,elapsed:number){
    const mark=this.run.marks.find(m=>m.id===id&&m.call)
    if(this.origin===undefined||!mark)return
    const q=this.schedule
    const delta=q.timeAt(q.track.distance(mark.d))-this.origin-elapsed
    return delta-q.headway*Math.floor(delta/q.headway)
  }
  update(d:number,elapsed:number,times?:DepartureTimes){
    const {schedule:q,run}=this,{track}=q
    const here=track.distance(d),phase=q.timeAt(here)
    // Give a player boarding on a shared island time to look across the
    // platform. When approaching, time the first movement through the
    // sightline. The consist then keeps its own clock, even while paused.
    if(this.origin===undefined){
      const at=run.marks.find(m=>m.call&&Math.abs(m.d-d)<m.st.half)
      const last=times?.get(run.route,run.dir)
      if(at&&last?.id===at.id){
        this.origin=q.timeAt(track.distance(at.d))-last.next
        const doors=q.doorTimes(at)
        if(doors&&last.close!==undefined&&elapsed<last.close+40)
          this.previous={close:last.close,open:doors.open,offset:doors.close-last.close}
      }else if(run.level){
        const stop=track.distance(run.marks[0].d)
        this.origin=q.timeAt(stop)+run.level.phase-elapsed
      }else if(run.bridge!==undefined){
        this.origin=(here<0?here/13.6:q.timeAt(here)-9.6)-elapsed
      }else if(run.returning){
        const stop=track.distance(run.marks[0].d)
        this.origin=q.timeAt(stop)-Math.max(14,(stop-here)/12)-elapsed
      }else if(at){
        this.origin=q.timeAt(track.distance(at.d))+4-elapsed
      }else this.origin=phase-elapsed-Math.max(6,Math.min(38,(run.start-d)/9.1))
    }
    // The old train can have a longer initial dwell than a regular
    // scheduled visit. Keep it open until its original closing time,
    // then let it clear the station before sampling the next service.
    const old=this.previous
    if(old&&elapsed<old.close+40){
      const state=q.state(Math.max(old.open+.001,elapsed+old.offset))
      state.closeIn=Math.max(0,old.close-elapsed)
      this.place(state,elapsed,here)
      return
    }
    this.previous=undefined
    const absolute=elapsed+this.origin
    const t=absolute-q.headway*Math.round((absolute-phase)/q.headway)
    this.place(q.state(t),elapsed,here)
  }
  place(state:Movement,elapsed:number,here:number,before=220,after=369){
    const {schedule:q,train,run}=this,{track}=q
    this.doors=0;this.station=undefined;this.call=undefined
    if(state.s<here-before-115||state.s>here+after+115||state.s< -113||state.s>track.length+113){
      for(const car of this.cars)car.visible=false
      return
    }
    const f=this.line.train
    const centers=carCentres(f,state.s,u=>track.coach(u,f))
    const reverse=q.reverse
    if(reverse)centers.reverse()
    let visible=false
    for(const [i,car] of this.cars.entries()){
      const u=centers[i]
      car.visible=u>0&&u<track.length&&u>here-before&&u<here+after
      // Longitudinally the projected floor extends to the dark portal.
      // Cull after the rear of the car clears that plane.
      if(car.visible&&run.level&&!run.marks[0].st.outside){
        const p=track.chain(u),{bounds}=run.level
        car.visible=bounds?p>bounds[0]-52&&p<bounds[1]+52:Math.abs(p-run.marks[0].d)<run.marks[0].st.half+52
      }
      if(!car.visible)continue
      const pose=track.coach(u,f)
      car.position.set(pose.x,pose.y,pose.z)
      car.rotation.set(reverse?-pose.pitch:pose.pitch,pose.yaw+(reverse?Math.PI:0),0,'YXZ')
      train.placeTrucks?.(i,u,v=>track.position(v),reverse?-1:1)
      visible=true
    }
    if(!visible)return
    this.doors=state.doors
    this.station=state.standing?state.stop?.st.index:undefined
    if(state.standing&&state.stop?.call&&state.speed===0&&state.doors===1){
      this.call={train,id:state.stop.id,route:run.route,dir:run.dir,side:state.side,dwell:state.closeIn}
    }
    const next=state.stop?.st.stop.name??(run.dir>0?this.line.stops.at(-1)!:this.line.stops[0]).name
    train.update(state.speed*3.6,0,state.side<0?state.doors:0,state.side>0?state.doors:0,
      elapsed,next,state.standing,64)
  }
  dispose(){this.train.dispose()}
}

export function paintStock(stock:RollingStock,line:Line){
  if(stock.spec===line.train)return stock
  const painted=Object.create(stock) as RollingStock
  Object.defineProperty(painted,'spec',{value:line.train})
  return painted
}

// One load per class in a district, including the two directions of a
// train. Do not own the player's models. A late decode must be released
// even if the user changes station or exits during the request.
export class SecondaryLibrary{
  private pending=new Map<string,Promise<RollingStock>>()
  private owned:RollingStock[]=[]
  private loader:typeof loadStock
  private closed=false
  constructor(player:RollingStock,loader=loadStock){
    this.loader=loader
    this.pending.set(player.spec.series,Promise.resolve(player))
  }
  async get(line:Line){
    const {series}=line.train
    if(this.closed)return
    if(!this.pending.has(series))this.pending.set(series,this.loader(line.train).then(model=>{
      if(this.closed)model.dispose()
      else this.owned.push(model)
      return model
    }))
    const stock=await this.pending.get(series)!
    if(!this.closed)return paintStock(stock,line)
  }
  dispose(){
    this.closed=true
    for(const f of this.owned)f.dispose()
    this.owned.length=0;this.pending.clear()
  }
}

export class BerthTraffic{
  readonly trains=new Map<Trip,AdjacentTrain>()
  readonly cycle:Turnback
  private scene:Object3D
  private c:Course
  private line:Line
  private stock:RollingStock
  private started=false
  constructor(scene:Object3D,c:Course,cycle:Turnback,stock:RollingStock,line:Line){
    this.scene=scene;this.c=c;this.cycle=cycle;this.stock=stock;this.line=line
  }
  update(elapsed:number){
    if(!this.started){
      this.cycle.setPhase(elapsed,32)
      this.started=true
    }
    const seen=new Set<Trip>()
    this.cycle.sample(elapsed,({trip,state})=>{
      let t=this.trains.get(trip)
      const {schedule}=trip
      if(!t){
        t=new AdjacentTrain(this.scene,this.c,schedule.track.run,this.stock,this.line,schedule)
        this.trains.set(trip,t)
      }
      t.place(state,elapsed,schedule.track.distance(0))
      seen.add(trip)
    })
    for(const [trip,t] of this.trains)if(!seen.has(trip)){
      t.dispose()
      this.trains.delete(trip)
    }
  }
  dispose(){
    for(const t of this.trains.values())t.dispose()
    this.trains.clear()
  }
}

// A second service floor is only visible when walking the connection.
// Share each set of meshes between directions, releasing even an in-flight
// load if the player changes station while the models are being decoded.
export class FloorTraffic{
  readonly trains:AdjacentTrain[]=[]
  private berths?:BerthTraffic
  readonly st:Platform
  readonly ready:Promise<void>
  private library:SecondaryLibrary
  private closed=false
  private seen=false
  constructor(scene:Object3D,c:Course,st:Platform,player:RollingStock,loader=loadStock){
    this.st=st
    const runs=levelRuns(c,st)
    this.library=new SecondaryLibrary(player,loader)
    const terminal=st.nyc?.id==='G05'
    const berths:Berth[]=terminal?runs.map(({marks:[m],level,returning})=>({
      x:level!.x,y:level!.y,index:m.index,d:m.d,side:returning?1:-1
    })):[]
    const load=async(run:ParallelRun)=>{
      const {line}=unionJourney(run.route,run.dir,false,true)
      try{
        const source=await this.library.get(line)
        if(!source||this.closed)return
        if(terminal){
          const cycle=berthPattern(c,st,run.route,berths)
          this.berths=new BerthTraffic(scene,c,cycle,source,line)
        }else this.trains.push(new AdjacentTrain(scene,c,run,source,line))
      }catch(error){console.warn('Secondary platform train unavailable',run.route,error)}
    }
    this.ready=Promise.all((terminal?runs.slice(0,1):runs).map(load)).then(()=>{})
  }
  update(d:number,elapsed:number,height:number,times?:DepartureTimes){
    if(!this.st.outside&&Math.abs(height)<.035){
      if(this.seen)for(const train of this.trains)for(const car of train.cars)car.visible=false
      this.seen=false
      return
    }
    this.seen=true
    if(this.berths){
      this.berths.update(elapsed)
      this.trains.length=0
      this.trains.push(...this.berths.trains.values())
      return
    }
    for(const train of this.trains)train.update(d,elapsed,times)
  }
  dispose(){
    this.closed=true
    if(this.berths)this.berths.dispose()
    else for(const t of this.trains)t.dispose()
    this.library.dispose()
    this.trains.length=0
  }
}
