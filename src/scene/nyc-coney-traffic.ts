import type {Object3D} from 'three'
import type {Course} from '../course.ts'
import {coneyLines,coneyPattern} from '../nyc-coney-traffic.ts'
import {partner,type Coney,type ConeyLine} from '../nyc-coney.ts'
import type {Trip,Turnback} from '../nyc-turnback.ts'
import {unionJourney} from '../union.ts'
import type {Line} from '../lines.ts'
import {loadStock,type RollingStock} from '../train/index.ts'
import {AdjacentTrain,SecondaryLibrary} from './nyc-secondary.ts'

type Service={pattern:Turnback;stock:RollingStock;line:Line;along:boolean}

export class ConeyTraffic{
  readonly site:Coney
  readonly ready:Promise<void>
  readonly trains=new Map<Trip,AdjacentTrain>()
  private services:Service[]=[]
  private library:SecondaryLibrary
  private scene:Object3D
  private c:Course
  private closed=false
  constructor(scene:Object3D,c:Course,site:Coney,player:RollingStock,d:number,elapsed:number,loader=loadStock){
    this.scene=scene;this.site=site;this.c=c
    this.library=new SecondaryLibrary(player,loader)
    const start=async(route:ConeyLine)=>{
      if(route===site.line)return
      const {line}=unionJourney(route,1,false,true)
      try{
        const stock=await this.library.get(line)
        if(!stock||this.closed)return
        const pattern=coneyPattern(c,site,route,d,elapsed)
        this.services.push({pattern,stock,line,along:partner(site.line)===route})
      }catch(error){console.warn('Stillwell train unavailable',route,error)}
    }
    this.ready=Promise.all(coneyLines.map(start)).then(()=>{})
  }
  update(d:number,elapsed:number){
    const {c,site}=this
    const here=(site.st.d-d)*c.dir
    const visible=new Set<Trip>()
    for(const {pattern,stock,line,along} of this.services){
      if(!along&&here>460)continue
      pattern.sample(elapsed,({trip,state})=>{
        const {schedule}=trip,{track}=schedule
        const focus=track.distance(along?here:-here)
        if(state.s<focus-485||state.s>focus+485)return
        let consist=this.trains.get(trip)
        if(!consist){
          consist=new AdjacentTrain(this.scene,c,track.run,stock,line,schedule)
          this.trains.set(trip,consist)
        }
        // The far end of the yard is a fixed survey. The alongside
        // approach is streamed with the player's track in either sense.
        const behind=c.dir>0?360:258,ahead=c.dir>0?258:360
        consist.place(state,elapsed,focus,along?behind:360,along?ahead:360)
        visible.add(trip)
      })
    }
    for(const [trip,t] of this.trains)if(!visible.has(trip)){
      t.dispose()
      this.trains.delete(trip)
    }
  }
  dispose(){
    this.closed=true
    for(const train of this.trains.values())train.dispose()
    this.trains.clear()
    this.services.length=0
    this.library.dispose()
  }
}
