// Motion of a neighboring service. GTFS times are stop-to-stop, so use
// the available running time after dwell to set cruising speed. Distance
// along an outer curve is longer than the player's chainage.
import {clamp,mix,type Dir} from './lines.ts'
import {truckChord,type Course,type Frame} from './course.ts'
import {parallelPosition,timetable,type ParallelMark,type ParallelRun} from './nyc-passing.ts'
import type {TrainSpec} from './train/fleet.ts'

export class AdjacentTrack{
  readonly length:number
  readonly run:ParallelRun
  private c:Course
  private step:number
  private knots?:Float64Array
  private u:Float64Array
  private start:number
  private end:number
  constructor(c:Course,run:ParallelRun){
    this.run=run;this.c=c
    this.start=run.start+.01;this.end=run.end-.01
    const span=this.end-this.start
    const count=Math.ceil(span/1.75)
    this.step=span/count
    if(run.path){
      // At a terminal fan the innermost track can be substantially
      // shorter than the outer one. Resolve the change of curvature
      // at each end of the bend, keeping the inverse within 2 mm.
      const path=run.path,d=[this.start],s=[0]
      const span=(a:Frame,b:Frame)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
      const sample=(a:number,p:Frame,b:number,q:Frame)=>{
        const len=span(p,q)
        if(b-a>.008){
          const m=(a+b)*.5,mid=path(m)
          if(Math.max(Math.abs(span(p,mid)-len*.5),Math.abs(span(mid,q)-len*.5))>.0015){
            sample(a,p,m,mid);sample(m,mid,b,q)
            return
          }
        }
        d.push(b);s.push(s.at(-1)!+len)
      }
      let a=this.start,p=path(a)
      for(let i=1;i<=count;i++){
        const b=this.start+this.step*i,q=path(b)
        sample(a,p,b,q);a=b;p=q
      }
      this.knots=new Float64Array(d)
      this.u=new Float64Array(s)
      this.length=s.at(-1)!
      return
    }
    const u=this.u=new Float64Array(count+1)
    let p=parallelPosition(c,run,this.start)
    for(let i=1;i<=count;i++){
      const q=parallelPosition(c,run,this.start+i*this.step)
      u[i]=u[i-1]+Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)
      p=q
    }
    this.length=u[count]
  }
  distance(d:number){
    if(d<=this.start)return d-this.start
    if(d>=this.end)return d-this.end+this.length
    if(this.knots)return interpolate(this.knots,this.u,d)
    const t=(d-this.start)/this.step,i=Math.min(this.u.length-2,Math.floor(t))
    return mix(this.u[i],this.u[i+1],t-i)
  }
  chain(s:number){
    if(this.knots)return interpolate(this.u,this.knots,s)
    const u=this.u
    let i=0,j=u.length-1
    while(j-i>1){
      const mid=(i+j)>>1
      if(u[mid]<=s)i=mid
      else j=mid
    }
    return this.start+this.step*(i+(s-u[i])/(u[i+1]-u[i]))
  }
  position(s:number){
    const p=parallelPosition(this.c,this.run,clamp(this.chain(s),this.start,this.end))
    // Extrapolate a truck position as a car clears a hidden branch end.
    const extra=s-clamp(s,0,this.length)
    if(extra){p.x+=extra*p.dx;p.z+=extra*p.dz;p.y+=extra*Math.tan(p.pitch)}
    return p
  }
  coach(s:number,spec:TrainSpec){
    const h=spec.truckSpacing/2
    return truckChord(this.position(s-h),this.position(s+h))
  }
}

function interpolate(axis:Float64Array,values:Float64Array,v:number){
  let i=0,j=axis.length-1
  while(j-i>1){
    const mid=(i+j)>>1
    if(axis[mid]<=v)i=mid
    else j=mid
  }
  return mix(values[i],values[j],(v-axis[i])/(axis[j]-axis[i]))
}

const accel=.84,brake=.96
type Leg={from:number;to:number;start:number;end:number;speed:number;ta:number;tb:number;stop?:ParallelMark;dwell?:ParallelMark}
export type Movement={s:number;speed:number;stop?:ParallelMark;doors:number;standing:boolean;side:Dir;closeIn:number}

function timing(a:ParallelMark,b:ParallelMark,run:ParallelRun){
  const times=timetable[run.route].times
  const seconds=times[a.id+'/'+b.id]??times[b.id+'/'+a.id]
  return seconds??0
}
export class AdjacentSchedule{
  readonly track:AdjacentTrack
  readonly duration:number
  readonly headway:number
  private legs:Leg[]=[]
  readonly reverse:boolean
  doorTimes(mark:ParallelMark){
    const leg=this.legs.find(l=>l.dwell===mark)
    if(leg)return {open:leg.start+2.9,close:leg.end-2.9}
  }
  constructor(track:AdjacentTrack){
    this.track=track
    const {run,length}=track
    this.reverse=run.bridge!==undefined||!!run.returning
    this.headway=timetable[run.route].headway
    const stops=run.marks.filter(s=>s.call)
    const maximum=run.limit??(run.bridge!==undefined?13.6:17.7)
    let t=0,s=0,previous:ParallelMark|undefined,wait=0
    for(const stop of [...stops,undefined]){
      const target=stop?(this.reverse?length-track.distance(stop.d):track.distance(stop.d)):length
      const delta=target-s
      if(delta>.001){
        const k=(previous?.5/accel:0)+(stop?.5/brake:0)
        const limit=k?Math.min(maximum,Math.sqrt(delta/k)):maximum
        const scheduled=previous&&stop?timing(previous,stop,run)-wait:0
        const duration=Math.max(delta/limit+k*limit,Math.min(scheduled,delta/8.1+8.1*k))
        const speed=k?2*delta/(duration+Math.sqrt(Math.max(0,duration*duration-4*delta*k))):limit
        const ta=previous?speed/accel:0,tb=stop?speed/brake:0
        this.legs.push({from:s,to:target,start:t,end:t+duration,speed,ta,tb,stop})
        t+=duration
      }
      if(stop){
        wait=stop.id===run.layover?.id?run.layover.seconds:
          stop.id==='635'?25:stop.st.layout==='island'?24:19
        this.legs.push({from:target,to:target,start:t,end:t+wait,speed:0,ta:0,tb:0,stop,dwell:stop})
        t+=wait
      }
      previous=stop;s=target
    }
    this.duration=t
  }
  timeAt(s:number){
    const p=clamp(this.reverse?this.track.length-s:s,0,this.track.length)
    const l=this.legs.find(v=>v.to>=p)??this.legs.at(-1)!
    const x=p-l.from,y=l.to-p
    if(l.dwell)return l.start
    if(x<l.speed*l.ta/2)return l.start+Math.sqrt(2*x/accel)
    if(y<l.speed*l.tb/2)return l.end-Math.sqrt(2*y/brake)
    return l.start+x/l.speed+l.ta/2
  }
  state(t:number):Movement{
    const leg=this.legs.find(l=>l.end>t)??this.legs.at(-1)!
    const a=t-leg.start,z=leg.end-t
    let x=leg.from,v=leg.speed
    if(!leg.dwell){
      if(a<leg.ta&&leg.ta){v=accel*a;x+=a*v*.5}
      else if(z<leg.tb&&leg.tb){v=brake*z;x=leg.to-z*v*.5}
      else x+=(a-leg.ta/2)*v
    }
    const doors=leg.dwell?clamp((Math.min(a,z)-1)/1.9,0,1):0
    return {s:this.reverse?this.track.length-x:x,speed:v,doors,side:leg.stop?.side??1,
      stop:leg.stop,standing:!!leg.dwell,closeIn:leg.dwell?Math.max(0,z-2.9):0}
  }
}
