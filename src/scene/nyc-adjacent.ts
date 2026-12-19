// Load the fleet for the other services visible from this corridor.
import type {Scene,Vector3} from 'three'
import type {DepartureTimes} from './boarding.ts'
import {type Course,type Platform} from '../course.ts'
import type {Line} from '../lines.ts'
import {parallelRuns,plazaReturn,type ParallelRun} from '../nyc-passing.ts'
import {serviceLevel} from '../nyc-stacks.ts'
import {coneySite} from '../nyc-coney.ts'
import {ConeyTraffic} from './nyc-coney-traffic.ts'
import {HubTraffic} from './hub-traffic.ts'
import type {Layout} from './hub-plan.ts'
import {AdjacentTrain,FloorTraffic,paintStock} from './nyc-secondary.ts'
export {AdjacentTrain,FloorTraffic} from './nyc-secondary.ts'
import {unionJourney} from '../union.ts'
import {loadStock,type RollingStock,type Train} from '../train/index.ts'

export function selectRun(c:Course,runs:ParallelRun[],d:number){
  let best:ParallelRun|undefined,score=-Infinity
  for(const p of runs){
    const outside=Math.max(p.start-d,d-p.end,0)
    if(outside>346)continue
    const span=Math.min(9500,p.end-p.start)
    // At a divergence, prefer a surviving service over one that terminates
    // on a pocket track, keeping the same train for the length of a trunk.
    let rank=span-.12*outside
    if(outside>60)rank-=14000+outside*33
    if(p.bridge!==undefined&&outside===0)rank+=20000
    if(p.marks.some(m=>m.call&&Math.abs(m.d-d)<m.st.half))rank+=2000
    if(c.line.code==='NYC6'&&p.route==='4')rank+=3
    if(rank>score){score=rank;best=p}
  }
  return best
}

export type PlatformTrains={uptown:string[];downtown:string[];alternate?:PlatformTrains}
const empty=():PlatformTrains=>({uptown:[],downtown:[]})

type Model={stock:RollingStock;own:boolean}
export class AdjacentTraffic{
  private runs:ParallelRun[]
  private c:Course
  private scene:Scene
  private player:RollingStock
  private loader:typeof loadStock
  private times?:DepartureTimes
  private loading?:ParallelRun
  private active?:AdjacentTrain
  private returning?:AdjacentTrain
  private floor?:FloorTraffic
  private coney?:ConeyTraffic
  private hub?:HubTraffic
  private model?:Model
  private closed=false
  private failed=new Set<ParallelRun>()
  get cars(){
    const cars:Train['cars']=[]
    this.eachTrain(train=>cars.push(...train.cars))
    return cars
  }
  eachService(visit:(t:AdjacentTrain)=>void){
    if(this.active)visit(this.active)
    if(this.returning)visit(this.returning)
    if(this.floor)for(const t of this.floor.trains)visit(t)
    if(this.coney)for(const t of this.coney.trains.values())visit(t)
    this.hub?.each(visit)
  }
  eachTrain(visit:(train:Train,line:Line)=>void){
    this.eachService(t=>visit(t.train,t.line))
  }
  constructor(scene:Scene,c:Course,player:RollingStock,loader=loadStock,times?:DepartureTimes){
    this.loader=loader
    this.times=times
    this.scene=scene;this.c=c;this.player=player
    this.runs=parallelRuns(c)
  }
  doorAt(index:number){return this.active?.doorAt(index)??0}
  returnDoor(index:number){return this.returning?.doorAt(index)??0}
  // Clock faces need the routes on the platform they're installed on.
  // A train on the player's other deck may share its direction, route,
  // or neither. Preserve an explicitly empty track between trains.
  arrivals(st:Platform,player:boolean,counter:boolean,back:string){
    const id=st.nyc?.id,paired=serviceLevel(this.c,st)
    const directional=id==='R09'||id==='718'||id==='B08'||id==='621'
    const terminal=st.nyc?.id==='D43'
    if(!paired&&!directional&&!terminal)return
    const alternate=empty(),main:PlatformTrains={...empty(),alternate}
    const add=(level:PlatformTrains,dir:number,route:string)=>{
      const entries=dir<0?level.uptown:level.downtown
      if(!entries.includes(route))entries.push(route)
    }
    if(player)add(main,this.c.dir,this.c.line.code.slice(3))
    if(counter)add(directional?alternate:main,-this.c.dir,back)
    if(this.active?.stoppedAt(st.index))add(main,this.active.run.dir,this.active.run.route)
    if(this.returning?.stoppedAt(st.index))add(alternate,this.returning.run.dir,this.returning.run.route)
    if(this.floor?.st===st)for(const t of this.floor.trains){
      if(t.stoppedAt(st.index))add(alternate,t.run.dir,t.run.route)
    }
    if(this.coney)for(const t of this.coney.trains.values()){
      if(t.stoppedAt(st.index))add(terminal?main:alternate,t.run.dir,t.run.route)
    }
    return main
  }
  updateDetail(eye:Vector3){
    this.eachTrain(train=>train.updateDetail(eye))
  }
  private district(d:number,elapsed:number){
    const site=coneySite(this.c)
    if(!site)return
    const distance=Math.abs(site.st.d-d)
    if(distance<1280&&!this.coney&&!this.closed){
      this.coney=new ConeyTraffic(this.scene,this.c,site,this.player,d,elapsed,this.loader)
    }else if(distance>1420&&this.coney){
      this.coney.dispose();this.coney=undefined
    }
    return this.coney
  }
  async prepare(d:number,elapsed=0){
    const run=selectRun(this.c,this.runs,d)
    await Promise.all([run&&this.activate(run),this.district(d,elapsed)?.ready])
  }
  private async activate(run:ParallelRun){
    if(this.closed||this.loading===run||this.failed.has(run))return
    this.loading=run
    const {line}=unionJourney(run.route,run.dir,false,true)
    let model:Model|undefined
    try{
      if(this.player.spec.series===line.train.series){
        // Share the meshes without changing the player's band or car count.
        model={stock:paintStock(this.player,line),own:false}
      }else if(this.model&&this.active?.run.route===run.route)model=this.model
      else model={stock:await this.loader(line.train),own:true}
      if(this.closed||this.loading!==run){
        if(model!==this.model&&model.own)model.stock.dispose()
        return
      }
      const train=new AdjacentTrain(this.scene,this.c,run,model.stock,line)
      const back=plazaReturn(run)
      const second=back?new AdjacentTrain(this.scene,this.c,back,model.stock,unionJourney(back.route,back.dir,false,true).line):undefined
      this.active?.dispose()
      this.returning?.dispose()
      if(this.model?.own&&model!==this.model)this.model.stock.dispose()
      this.model=model
      this.active=train
      this.returning=second
    }catch(error){
      if(model?.own&&model!==this.model)model.stock.dispose()
      this.failed.add(run)
      console.warn('Adjacent service unavailable',run.route,error)
    }finally{if(this.loading===run)this.loading=undefined}
  }
  update(d:number,elapsed:number,walk?:Platform,height=0,layout?:Layout){
    if(layout!==this.hub?.layout){
      this.hub?.dispose()
      this.hub=layout?new HubTraffic(layout,this.player,this.loader):undefined
    }
    this.hub?.update(elapsed,this.times)
    this.district(d,elapsed)?.update(d,elapsed)
    // A projected line owns its own rolling stock on both decks. Avoid
    // drawing the legacy alternate floor on top of the same train.
    const next=!layout&&walk&&walk.nyc?.id!=='D42'&&serviceLevel(this.c,walk)?walk:undefined
    if(next!==this.floor?.st){
      this.floor?.dispose()
      this.floor=next?new FloorTraffic(this.scene,this.c,next,this.player,this.loader):undefined
    }
    this.floor?.update(d,elapsed,height,this.times)
    const run=this.active?.run
    if(!run||d<run.start-82||d>run.end+82){
      const next=selectRun(this.c,this.runs,d)
      if(next&&next!==run&&next!==this.loading)void this.activate(next)
    }
    if(run&&this.active?.run===run&&(d<run.start-590||d>run.end+590)){
      this.active?.dispose();this.active=undefined
      this.returning?.dispose();this.returning=undefined
      if(this.model?.own)this.model.stock.dispose()
      this.model=undefined
    }
    this.active?.update(d,elapsed,this.times)
    this.returning?.update(d,elapsed,this.times)
  }
  dispose(){
    this.closed=true
    this.coney?.dispose();this.coney=undefined
    this.hub?.dispose();this.hub=undefined
    this.floor?.dispose();this.floor=undefined
    this.active?.dispose()
    this.returning?.dispose();this.returning=undefined
    if(this.model?.own)this.model.stock.dispose()
    this.active=undefined;this.model=undefined
  }
}
