import type {Course,Platform} from '../course.ts'
import {doorCentres} from '../train/fleet.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {timetable} from '../nyc-passing.ts'
import {type Service} from '../nyc-services.ts'
import {platformDemand,type ServiceHour} from '../nyc-ridership.ts'
import {clamp} from '../lines.ts'
import {HALF,PI,random,type Batch} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import type {Appearance} from './commuter-models.ts'
import type {Motion} from './commuter-rig.ts'

export type Door={d:number;car:number;key:number;z:number;edge:number;side:number}
export type Person=Appearance & Motion & {scale:number}
export type Placement={person:Person;d:number;x:number;yaw:number;door?:Door;to?:number}
type Seat={d:number;x:number;s:number}
type Eye={d:number;x:number;yaw:number}

const platforms=new WeakMap<Batch,WaitingRoom[]>()
const seats=new WeakMap<Batch,Seat[]>()
export function registerSeats(batch:Batch,d:number,x:number,s:number){
  const rows=seats.get(batch)??[]
  rows.push({d,x,s})
  seats.set(batch,rows)
}
export function registerPlatform(ctx:BayContext,eye?:Eye){
  const list=platforms.get(ctx.b)??[]
  list.push(new WaitingRoom(ctx,eye))
  platforms.set(ctx.b,list)
}
export const passengerPlatforms=(batch:Batch)=>platforms.get(batch)??[]

export const person=(rng:()=>number,model:number,seat=0,moving=false):Person=>({
  seed:rng(),model,seat,phone:!moving&&rng()<(seat?.54:.34),bag:!seat&&rng()<.25,
  scale:seat?1:.965+.07*rng(),gaze:(rng()-.5)*(seat?.38:.72),
  stride:0,pace:0,coat:Math.floor(16*rng()),pants:Math.floor(6*rng()),hair:Math.floor(6*rng())
})

export function passengerDoors(c:Course,st:Platform){
  const f=c.line.train,side=st.side
  return c.carCentres(st.d).flatMap((center,car)=>{
    const base=c.coach(center)
    return doorCentres(f,car,side,c.dir).map((z,index)=>{
      // Project a rigid door onto the rail. Door leaves are parallel to
      // the truck chord even on the curved Union Square platform.
      const x=base.x-base.dx*z-base.dz*side*f.thresholdWidth/2
      const y=base.z-base.dz*z+base.dx*side*f.thresholdWidth/2
      const p=c.frame(center-z)
      const d=center-z+(x-p.x)*p.dx+(y-p.z)*p.dz
      return {d,car,key:car*10+index,z,edge:side*st.edge,side}
    })
  })
}

function hash(value:string){
  let h=2166136261
  for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619)
  return h
}
function overlaps(r:Rect,a:number,z:number,l:number,h:number){
  return a<r.z&&z>r.a&&l<r.r&&h>r.l
}
function shuffle<T>(a:T[],rng:()=>number){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor((i+1)*rng())
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}

export class WaitingRoom{
  readonly id:string
  readonly elevation:number
  readonly level:number
  readonly ctx:BayContext
  readonly boardsHere:boolean
  private eye?:Eye
  private occupants:Placement[]=[]
  private seed:number
  private headway:number
  private count:number
  private built=false
  constructor(ctx:BayContext,eye?:Eye){
    const {b,deck,id,f,station,plan}=ctx
    this.ctx=ctx;this.id=id
    this.eye=eye
    this.boardsHere=!!eye&&!station.st.nyc!.passing
    const middle=deck.d
    // Capture the temporary vertical translation of Station.steps while
    // the second storey is being built.
    this.level=b.frame(middle).y-b.course.frame(middle).y
    this.elevation=f+this.level
    const plaza=id==='718'||id==='R09'
    const key=plaza?'718':id
    this.seed=hash(key+'/'+(deck.level??0)+'/'+(deck.slot??(deck.uptown?1:0)))
    const stop=atlasStops[id]
    this.headway=plaza?312:timetable[stop.routes[0] as Service]?.headway??360
    this.count=plan.decks.length*Math.max(1,stop.decks.length)
  }
  demand(clock:ServiceHour){
    // The six islands at St George do not see six simultaneous trains.
    const factor=this.id==='S31'?this.boardsHere?3.6:.42:1
    return factor*platformDemand(this.id,clock,this.headway,this.count)
  }
  places(){
    if(!this.built){this.layout();this.built=true}
    return this.occupants
  }
  private layout(){
    const {b,deck,station,north,openings,blocks}=this.ctx
    const {left,right,a,z}=deck,width=right-left
    const eye=this.eye
    const rng=random(this.seed)
    const barriers=blocks.filter(o=>o.l<right+.4&&o.r>left-.4)
    const stairs=openings.filter(o=>o.l<right+.6&&o.r>left-.6)
    const taken:Rect[]=[]
    const clear=(from:number,to:number,l:number,r:number)=>{
      if(eye&&to>eye.d-1.35&&from<eye.d+5.3){
        const sight=eye.x-Math.tan(eye.yaw)*Math.max(0,Math.min((from+to)*.5-eye.d,4))
        if(l<sight+1.2&&r>sight-1.2)return false
      }
      return !stairs.some(t=>overlaps(t,from-1.13,to+1.13,l-.21,r+.21))&&
        !barriers.some(t=>overlaps(t,from,to,l,r))&&!taken.some(t=>overlaps(t,from,to,l,r))
    }
    // Keep the shoulders and hands behind the tactile strip. Use the
    // real platform widths, including tapered short and side platforms.
    const lo=left+(deck.island||deck.inward>0?1.065:.65)
    const hi=right-(deck.island||deck.inward<0?1.065:.65)
    const good=(d:number,x:number)=>x>=lo&&x<=hi&&d>a+3.6&&d<z-3.6
    const recent:number[]=[]
    const make=(seat=0,moving=false)=>{
      let model=Math.floor(rng()*16)
      while(recent.includes(model))model=(model+1)%16
      if(recent.length===9)recent.shift()
      recent.push(model)
      return person(rng,model,seat,moving)
    }
    const sitting:Placement[]=[],boarding:Placement[]=[],walking:Placement[]=[],waiting:Placement[]=[]
    for(const seat of shuffle([...(seats.get(b)??[])],rng)){
      const {d,x,s}=seat
      if(!good(d,x)||x-s*.72<left+.75||x-s*.72>right-.75)continue
      const offsets=shuffle([-.956,0,.956],rng)
      for(const offset of offsets.slice(0,2)){
        const center=d+offset*north
        const legs=x-s*.679
        if(!clear(center-.3,center+.3,legs-.197,legs+.197))continue
        sitting.push({person:make(.458),d:center,x:x-s*.072,yaw:-s*HALF})
        taken.push({a:center-.35,z:center+.35,l:Math.min(x,legs)-.26,r:Math.max(x,legs)+.26})
      }
    }
    if(this.boardsHere){
      // Reserve a clear diagonal approach to the jamb, followed by a
      // square crossing of the gap. There is no waiting on the warning mat.
      const doors=shuffle(passengerDoors(b.course,station.st),rng)
      for(const door of doors){
        const {d,side,edge}=door
        if(Math.abs((side>0?left:right)-edge)>.12)continue
        const sign=rng()<.5?-1:1
        for(const offset of [sign*1.12,-sign*1.12,sign*.48]){
          const u=d+offset,x=edge+side*(1.12+.56*rng())
          if(!good(u,x))continue
          const a=Math.min(u,d)-.46,z=Math.max(u,d)+.46
          const l=Math.min(x,edge)-.42,r=Math.max(x,edge)+.42
          if(!clear(a,z,l,r))continue
          const p=make()
          p.bag=false;p.phone=false
          boarding.push({person:p,d:u,x,yaw:-side*HALF-side*offset*.33,door})
          taken.push({a,z,l,r})
          break
        }
        if(boarding.length>=12)break
      }
    }
    // A complete passing lane is reserved before the remaining waiting
    // points. Walking passengers cannot cross a shaft or another queue.
    for(let i=0;i<72&&walking.length<6;i++){
      const len=9+rng()*19
      const u=a+4+rng()*(z-a-8-len),v=u+len
      const x=lo+rng()*(hi-lo)
      if(!good(u,x)||!good(v,x)||!clear(u-.36,v+.36,x-.46,x+.46))continue
      const reverse=rng()<.5
      walking.push({person:make(0,true),d:reverse?v:u,to:reverse?u:v,x,yaw:reverse?0:PI})
      taken.push({a:u-.36,z:v+.36,l:x-.41,r:x+.41})
    }
    for(let i=0;i<450&&waiting.length<64;i++){
      const d=deck.d+(rng()-.5)*(z-a-7)*north
      const s=deck.island?(rng()>.5?1:-1):deck.inward
      const reach=Math.min(hi-lo,deck.island?width*.38:1.96)
      const x=s>0?lo+reach*rng():hi-reach*rng()
      if(!good(d,x)||!clear(d-.47,d+.47,x-.47,x+.47))continue
      waiting.push({person:make(),d,x,yaw:-s*HALF+(rng()-.5)*1.85})
      taken.push({a:d-.39,z:d+.39,l:x-.39,r:x+.39})
    }
    // Preserve the lowest-numbered individuals as demand changes.
    const order=[boarding,waiting,walking,waiting,sitting,waiting,boarding,waiting,waiting]
    while(order.some(row=>row.length))for(const row of order){
      const item=row.shift()
      if(item)this.occupants.push(item)
    }
  }
}

export function walkCycle(p:Placement,time:number){
  if(p.to===undefined)return {d:p.d,yaw:p.yaw}
  const {seed}=p.person,len=Math.abs(p.to-p.d),s=Math.sign(p.to-p.d)
  const speed=.99+.43*seed,duration=len/speed+.7
  const period=duration+6+seed*14,phase=time+period*seed*2.71
  const back=Math.floor(phase/period)%2
  const t=phase%period,end=duration-t
  const progress=clamp(Math.min(t,end)/.70,0,1)
  const d=t<.70?t*t/.70*.5*speed:end<.70?len-Math.max(end,0)**2/.70*.5*speed:(t-.35)*speed
  p.person.stride=d/1.28
  p.person.pace=progress
  const turn=clamp((t-period+1.17)/.96,0,1)
  return {d:back?p.to-s*d:p.d+s*d,yaw:p.yaw+PI*(back?1-turn:turn)}
}
