// Trains reached through a transfer passage belong to their own course.
// Their station and trains share the same transformed frame as the stairs.
import type {Dir} from '../lines.ts'
import type {DepartureTimes} from './boarding.ts'
import {section,trackOffsets,unionJourney} from '../union.ts'
import {timetable,type ParallelRun} from '../nyc-passing.ts'
import type {Service} from '../nyc-services.ts'
import {Turnback,type Trip} from '../nyc-turnback.ts'
import {berthPattern,type Berth} from '../nyc-berths.ts'
import {loadStock,type RollingStock} from '../train/index.ts'
import type {Layout,Line} from './hub-plan.ts'
import {AdjacentTrain,BerthTraffic,SecondaryLibrary} from './nyc-secondary.ts'

// Physical road order from the southbound cab. Keep relay roads, closed
// tracks and peak-only center roads unoccupied in the daytime pattern.
const trunks:Record<string,(Service|null)[]>={
  '127':['1','2','3','1'],'631':['6','4','5','6'],
  '635':['6','4','5','6'],R20:['R','Q','N','W'],L03:['L','L'],
  R17:['R','Q','N','W'],D17:['F','D','B','M'],
  D16:['F','B','D','M'],'724':['7','7'],
  D21:['F','B','D','M'],'637':['6','4','5','6'],
  '723':['7','7'],'725':['7','7'],
  R16:['R','Q','Q','N'],A27:['C','A','A','E'],
  '235':['2','4','5','3'],R31:['R','D','N','R'],D24:['B','Q'],
  '229':['2','3'],'418':['4','5'],A38:['A','C'],M22:['J'],
  A51:['C','A','A','C'],J27:['J',null,'Z'],L22:['L','L'],
  L02:['L','L'],D19:['F','M'],'132':['1','2','3','1'],
  '415':['4',null,'4'],'222':['2','5'],
  D11:['B',null,'D'],'414':['4',null,'4'],
  A09:['A','C','C','A'],'112':['1','1'],
  F09:['E','F'],G22:['G','G'],'719':['7','7'],
  R33:['R','D','N','R'],F23:['F','FX','FX','G'],
  F11:['E','F'],'630':['6','6'],R11:['N','R'],'629':['6','6'],
  A24:['C','A','D','B'],'125':['1','2','3','1'],
  B16:['D',null,'D'],N04:['N',null,null,'N'],
  G14:['M','E','F','R'],'710':['7',null,'7'],
  L01:['L','L'],A31:['C','A','A','E'],
  R28:['R','R'],'232':['2'],'423':['4','5'],
  M21:['J',null,null,'Z'],'640':['6','4','5','6'],
  R23:['R',null,null,'W'],Q01:['Q','N'],M20:['J','Z',null],'639':['6','4','5','6'],
  R25:['R','W'],A36:['A','C'],E01:['E','E'],'228':['2','3'],'138':['1','1'],
  M18:['J','Z','M'],F15:['F','F'],
  S04:['SF','SF'],'239':['2','4','5','3'],S01:['SF'],A45:['C','A','A','C'],
  L10:['L','L'],G29:['G','G'],M08:['M','M'],L17:['L','L'],
  R27:['R','W','R'],'142':['1','1'],R29:['R','R'],A41:['F','A','C','F']
}

// Trains that turn on the passenger tracks. Other terminals, including
// C at 168 Street and 6 at City Hall, change tracks beyond the station.
const reversals:Record<string,Service>={G22:'G',L01:'L',E01:'E',R27:'W','142':'1',S01:'SF'}

// Satellite courses retain their own direction and station offsets.
// At Port Authority one platform is displaced by an entire block. Each
// train must have its own stopping mark, including on the express road.
export function hubRuns(line:Line):ParallelRun[]{
  const {st,batch}=line
  const id=st.nyc!.id
  const services=id==='629'&&st.nyc!.level==='lower'?['4' as const,'5' as const]:trunks[id]
  if(!services)return []
  const {rails,decks,a,z,site}=section(st)
  const phases=rails.length<=2?[6,-17]:[6,-25,-9,-47]
  const reverse=(batch.course.dir<0)!==(id==='M18'&&batch.course.line.code==='NYCM')
  return rails.flatMap<ParallelRun>((x,index)=>{
    const road=reverse?rails.length-1-index:index
    const route=services[road]
    if(!route)return []
    // East of Essex St the M uses the Jamaica line in reverse service
    // order. The center track carries the outbound J/Z. At Canal Street
    // the third track is abandoned, so the second is outbound as well.
    const heading=road<(id==='M18'||id==='M20'?1:rails.length/2)?1:-1
    const k=rails.length===1?1:reverse?-heading:heading
    const dir=(id==='M18'&&route==='M'?-heading:rails.length===1?batch.course.dir:heading) as Dir
    const choices=decks.filter(b=>{
      const edge=b.opposite&&!st.nyc!.uptown?site.upEdge??st.edge:st.edge
      return Math.abs(b.left-x-edge)<.018||Math.abs(b.right-x+edge)<.018
    })
    const far=id==='R27'&&route==='W'?batch.course.dir>0:k<0
    const deck=choices.find(b=>b.opposite===far)??choices[0]
    const side=deck?(deck.left>x?k:-k) as Dir:1
    const d=deck?.d??st.d
    const elevated=st.outside
    const end=elevated?220:82
    const path=elevated?(d:number)=>{
      const u=trackOffsets(batch.course,d,st)[index]??x
      return batch.course.place(d,u)
    }:undefined
    return [{route,dir,returning:k<0,start:a-end,end:z+end,path,
      marks:[{id,st,index,d,side,call:!!deck}],level:{x,y:0,phase:phases[index],bounds:[a,z]}}]
  })
}

// The 42 Street Shuttle runs two separate back-and-forth services. At
// Grand Central the open end points west, at Times Square it points east.
// Preserve each physical track when the crew changes ends.
export function shuttlePattern(line:Line,index:number,elapsed:number){
  const {id,st,batch:{course:c}}=line
  const k=id==='901'?-1:1
  const x=section(st).rails[index]
  const path=(u:number)=>{
    const q=c.place(st.d+u*k,x)
    return k>0?q:{...q,dx:-q.dx,dz:-q.dz,yaw:q.yaw+Math.PI,pitch:-q.pitch}
  }
  const {headway,times}=timetable.S
  const seconds=headway/2-times['902/901']
  const cycle=new Turnback(c,(_,movement)=>{
    const dir=-movement*k as Dir
    const side=index?dir:-dir as Dir
    return {route:'S',dir,returning:movement>0,start:-49.9,end:180,path,
      marks:[{id,st,index,d:0,call:true,side}],limit:10.1,layover:{id,seconds}}
  })
  cycle.setPhase(elapsed,seconds-22-(index?headway/2:0))
  return cycle
}

class PlatformTraffic{
  readonly line:Line
  readonly ready:Promise<void>
  readonly through:AdjacentTrain[]=[]
  readonly shuttle=new Map<Trip,AdjacentTrain>()
  private terminal?:BerthTraffic
  private cycles:Turnback[]=[]
  private shuttleStock?:RollingStock
  private closed=false
  constructor(line:Line,library:SecondaryLibrary,elapsed:number){
    this.line=line
    const {batch,id}=line
    const load=async(run:ParallelRun)=>{
      const {line:service}=unionJourney(run.route,run.dir,false,true)
      const stock=await library.get(service)
      if(!this.closed&&stock)this.through.push(new AdjacentTrain(batch.group,batch.course,run,stock,service))
    }
    const prepare=async()=>{
      if(id==='901'||id==='902'){
        const stock=await library.get(batch.course.line)
        if(this.closed||!stock)return
        this.shuttleStock=stock
        this.cycles=[0,1].map(i=>shuttlePattern(line,i,elapsed))
        return
      }
      const runs=hubRuns(line)
      const terminal=reversals[line.st.nyc!.id]
      const berths:Berth[]=runs.filter(r=>r.route===terminal).map(({marks:[m],level,returning})=>({
        index:m.index,x:level!.x,y:level!.y,d:m.d,side:(returning?-m.side:m.side) as Dir
      }))
      const reversing=async()=>{
        if(!berths.length)return
        const {line:service}=unionJourney(terminal,1,false,true)
        const stock=await library.get(service)
        if(this.closed||!stock)return
        const cycle=berthPattern(batch.course,line.st,terminal,berths)
        this.terminal=new BerthTraffic(batch.group,batch.course,cycle,stock,service)
      }
      await Promise.all([reversing(),...runs.filter(r=>r.route!==terminal).map(load)])
    }
    this.ready=prepare().catch(e=>console.warn('Interchange train unavailable',id,e))
  }
  each(visit:(t:AdjacentTrain)=>void){
    if(!this.line.batch.group.visible)return
    for(const t of this.through)visit(t)
    if(this.terminal)for(const t of this.terminal.trains.values())visit(t)
    for(const t of this.shuttle.values())visit(t)
  }
  update(elapsed:number,times?:DepartureTimes){
    const {line}=this,{st,batch}=line
    if(!line.drawn||!batch.group.visible)return
    this.terminal?.update(elapsed)
    if(this.shuttleStock){
      const seen=new Set<Trip>()
      const stock=this.shuttleStock
      for(const cycle of this.cycles)cycle.sample(elapsed,({trip,state})=>{
        let t=this.shuttle.get(trip)
        const {schedule}=trip
        if(!t){
          t=new AdjacentTrain(batch.group,batch.course,schedule.track.run,stock,batch.course.line,schedule)
          this.shuttle.set(trip,t)
        }
        t.place(state,elapsed,schedule.track.distance(0))
        seen.add(trip)
      })
      for(const [trip,t] of this.shuttle)if(!seen.has(trip)){
        t.dispose()
        this.shuttle.delete(trip)
      }
    }
    for(const t of this.through)t.update(t.run.marks[0].d,elapsed,times)
    const calls=line.calls??={near:false,far:false,trains:{uptown:[],downtown:[]}}
    calls.near=calls.far=false
    if(line.id==='635')calls.local=calls.express=0
    calls.trains.uptown.length=calls.trains.downtown.length=0
    this.each(t=>{
      if(!t.stoppedAt(st.index))return
      const {run}=t
      const data=run.dir<0?calls.trains.uptown:calls.trains.downtown
      data.push(run.route)
      if(line.id==='635'){
        if(run.marks[0].index===0)calls.local=t.doors
        if(run.marks[0].index===1)calls.express=t.doors
      }
      if(run.marks[0].index===0)calls.near=true
      else calls.far=true
    })
  }
  dispose(){
    this.closed=true
    this.terminal?.dispose()
    for(const t of this.through)t.dispose()
    for(const t of this.shuttle.values())t.dispose()
    this.through.length=0
    this.shuttle.clear()
    this.line.calls=undefined
  }
}

export class HubTraffic{
  readonly layout:Layout
  private library:SecondaryLibrary
  private platforms=new Map<Line,PlatformTraffic>()
  constructor(layout:Layout,player:RollingStock,loader=loadStock){
    this.layout=layout
    this.library=new SecondaryLibrary(player,loader)
  }
  get ready(){return Promise.all([...this.platforms.values()].map(p=>p.ready))}
  each(visit:(t:AdjacentTrain)=>void){
    for(const p of this.platforms.values())p.each(visit)
  }
  update(elapsed:number,times?:DepartureTimes){
    for(const line of this.layout.lines.values()){
      if(line===this.layout.main||!line.batch.group.visible||!line.drawn)continue
      let p=this.platforms.get(line)
      if(!p)this.platforms.set(line,p=new PlatformTraffic(line,this.library,elapsed))
      p.update(elapsed,times)
    }
  }
  dispose(){
    for(const p of this.platforms.values())p.dispose()
    this.platforms.clear()
    this.library.dispose()
  }
}
