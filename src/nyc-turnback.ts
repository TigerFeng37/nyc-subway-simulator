// A terminal movement uses the same berth until the consist changes ends.
// Keep each inbound/outbound pair on one clock. The same stock can be on
// the outgoing road while the following inbound is already in sight.
import type {Course} from './course.ts'
import type {Dir} from './lines.ts'
import {timetable,type ParallelRun} from './nyc-passing.ts'
import {AdjacentSchedule,AdjacentTrack,type Movement} from './nyc-timetable.ts'

export type Trip={schedule:AdjacentSchedule;arrival:number;start:number;end:number}
export type Working={trip:Trip;state:Movement}
export class Turnback{
  readonly interval:number
  readonly dwell:number
  readonly visits:Trip[]=[]
  private shift:number
  constructor(course:Course,make:(berth:boolean,dir:Dir)=>ParallelRun,change=24){
    for(const berth of [false,true])for(const dir of [1,-1] as const){
      const run=make(berth,dir)
      const schedule=new AdjacentSchedule(new AdjacentTrack(course,run))
      const stop=run.marks.find(m=>m.id===run.layover!.id)!
      const arrival=schedule.timeAt(schedule.track.distance(stop.d))
      // Give the leading or trailing car time to clear a distant portal.
      this.visits.push({schedule,arrival,start:dir>0?-arrival-12:change,
        end:dir>0?change:schedule.duration-arrival+12})
    }
    const run=this.visits[0].schedule.track.run
    this.interval=timetable[run.route].headway
    this.dwell=run.layover!.seconds
    this.shift=0
  }
  // Set the initial visual phase just once when the district loads.
  // Thereafter neither speed nor position depends on the player.
  setPhase(elapsed:number,sinceArrival:number){
    this.shift=sinceArrival-elapsed
  }
  sample(elapsed:number,receive:(work:Working)=>void){
    const now=elapsed+this.shift
    const last=Math.floor(now/this.interval)
    for(let n=last-1;n<=last+1;n++){
      const t=now-n*this.interval
      const base=(n&1)*2
      for(let j=base;j<base+2;j++){
        const trip=this.visits[j]
        if(t<trip.start||t>=trip.end)continue
        receive({trip,state:trip.schedule.state(trip.arrival+t)})
      }
    }
  }
}
