// Paid concourse walkers. The same cross sections and collision cuts
// that define the player's floor reserve complete pedestrian aisles.
// A whole lane shares a mean speed and its users are separated by a
// minimum time headway, so no one catches or cuts through the next rider.
import {Matrix4,type Vector3} from 'three'
import {clamp,smoothstep} from '../lines.ts'
import {section} from '../union.ts'
import {entriesAt,type ServiceHour} from '../nyc-ridership.ts'
import {person,type Person} from './commuter-platform.ts'
import {local,position,avenue,street,type Layout,type Room,type Axis} from './hub-plan.ts'
import {galleryCirculation} from './union-gallery-layout.ts'
import type {Station} from './station.ts'
import {PI,random,type Batch} from './geometry.ts'

type Walker={person:Person;start:number;priority:number}
export type Aisle={
  b:Batch;axis:Axis;a:number;z:number;x:number
  grade?:(d:number)=>number
}
type Lane=Aisle&{people:Walker[];speed:number}
type Route={
  b:Batch;axis:Axis;a:number;z:number;lanes:number[];spacing?:number
  grade?:(d:number)=>number
}
type Flow={id:string;lanes:Lane[];frame:Layout['frame'];floor?:number}
type Span=[number,number]
const halls=new WeakMap<Batch,Flow>()
const width=.587

// Project the aisle onto the two axes of each upright obstruction.
// Cutting with both slabs keeps diagonal posts and angled handrails
// accurate even where Broadway, Seventh and 41 Street meet.
function interval(line:Aisle,block:Room,pad:number):Span|undefined{
  const {axis,x}=line
  const b=block.axis
  if(Math.abs(axis.h-b.h)>.034)return
  const q=local(b,position(axis,0,x))
  const along=axis.s*b.s+axis.c*b.c,across=axis.s*b.c-axis.c*b.s
  let lo=line.a,hi=line.z
  for(const [slope,offset,l,h] of [[along,q.d,block.a,block.z],[across,q.x,block.l,block.r]]){
    if(Math.abs(slope)<.00001){
      if(offset<l-pad||offset>h+pad)return
    }else{
      const p=(l-pad-offset)/slope,q=(h+pad-offset)/slope
      lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))
      if(hi<=lo)return
    }
  }
  return [lo,hi]
}

function fit(flow:Flow,barriers:Room[],aisles:Route[]){
  const rng=random(Number(flow.id.replace(/\D/g,''))+754092)
  const occupied:Room[]=[]
  for(const {b,axis,a,z,lanes,grade,spacing=14.8} of aisles){
    for(const [i,x] of lanes.entries()){
      const line={b,axis,a,z,x,grade}
      const cuts:Span[]=[]
      // The 41 St inclined passage has no pillars or cross traffic.
      if(!grade)for(const blocks of [barriers,occupied]){
        for(const block of blocks){
          const hit=interval(line,block,width)
          if(hit)cuts.push(hit)
        }
      }
      cuts.push([z,z])
      cuts.sort((a,b)=>a[0]-b[0])
      let d=a
      for(const [u,v] of cuts){
        const len=u-d
        if(len>9.7){
          const count=Math.max(1,Math.round(len/spacing))
          const speed=(i%2===0?-1:1)*(1.062+.418*rng())
          const step=len/count
          const people:Walker[]=[]
          const phase=rng()
          for(let j=0;j<count;j++){
            const start=(j+phase+.59*(rng()-.5))*step
            const priority=(j+.16+rng()*.67)/count
            people.push({start,priority,person:person(rng,Math.floor(rng()*16),0,true)})
          }
          // Thin an aisle throughout its length at off-peak hours.
          // Do not simply queue the active people at one end.
          for(let j=count-1;j>0;j--){
            const k=Math.floor((j+1)*rng())
            const swap=people[j].priority
            people[j].priority=people[k].priority
            people[k].priority=swap
          }
          flow.lanes.push({...line,a:d,z:u,speed,people})
          occupied.push({axis,a:d,z:u,l:x-.493,r:x+.493})
        }
        d=Math.max(d,v)
      }
    }
  }
}

export function registerHubAisles(state:Layout,routes:Route[]){
  // The same crowd seed from every platform of a transfer complex.
  // Several floors can share the same station record. The local and
  // express scene keys at Lexington are not public GTFS identifiers.
  const id=[...state.lines.values()].map(line=>line.st.nyc!.id).sort()[0]
  const flow:Flow={id,frame:state.frame,lanes:[]}
  fit(flow,state.blocks,routes)
  halls.set(state.main.batch,flow)
}

const shared=new Set(['635','Q03','Q04','Q05','B06','110','111','112','231','A05','A06'])
function sharedAisles(station:Station){
  const {st,batch:b}=station
  const id=st.nyc?.id
  if(!id||!shared.has(id))return
  const g=galleryCirculation(b)
  if(!g||!g.rise)return
  const axis=avenue(g.rise),cross=street(g.rise)
  const blocks=[...g.posts,...g.edges,...g.portals,...(g.flights??g.shafts??[])].map(q=>({...q,axis}))
  const flow:Flow={id,frame:(_,d)=>b.course.frame(d),floor:section(st).site.floor,lanes:[]}
  const order=[...g.rooms].sort((a,z)=>Math.max(z.z-z.a,z.r-z.l)-Math.max(a.z-a.a,a.r-a.l))
  const routes:Route[]=[]
  for(const q of order){
    const transverse=q.r-q.l>q.z-q.a
    const l=transverse?-q.z:q.l,r=transverse?-q.a:q.r
    const a=(transverse?q.l:q.a)+.997,z=(transverse?q.r:q.z)-.997
    const n=Math.min(4,Math.floor((r-l-.635)/1.124))
    if(!n||z-a<9.7)continue
    const lanes=Array.from({length:n},(_,i)=>l+(r-l)*(i+.5)/n)
    routes.push({b,axis:transverse?cross:axis,a,z,lanes,spacing:id==='635'?8.282:16.39})
  }
  fit(flow,blocks,routes)
  halls.set(b,flow)
  return flow
}

export function hallFlow(station:Station){
  return halls.get(station.batch)??sharedAisles(station)
}

// A walker's clock is in metres and is independent of rendered frame
// rate. Scale the stride by the same factor as the skeleton so the
// planted foot stays put. Bodies stay upright on the inclined passage.
export function pose(flow:Flow,lane:Lane,walker:Walker,time:number){
  const {a,z,axis,speed}=lane
  const {person:p}=walker
  const len=z-a
  const run=walker.start+speed*time
  const s=run-len*Math.floor(run/len)
  const d=a+s,phase=p.seed*73+d*.329
  let x=lane.x+.073*Math.sin(phase)
  let dir=Math.atan2(axis.s,axis.c)
  let grade=lane.grade?.(d)??0
  let q
  if(flow.floor!==undefined){
    const v=position(axis,d,x)
    q=flow.frame(axis,v.v)
    x=v.u
    grade+=axis.h+flow.floor
  }else{
    q=flow.frame(axis,d)
    dir=0
  }
  p.stride=Math.sign(speed)*run/(1.28*p.scale)
  p.pace=1
  const yaw=q.yaw-dir+(speed>0?PI:0)-Math.atan(.024*Math.cos(phase))
  return {x:q.x-q.dz*x,y:q.y+grade+.004,z:q.z+q.dx*x,yaw,d,
    opacity:smoothstep(.024,Math.min(3.38,len*.187),Math.min(s,len-s))}
}

type Paint=(person:Person,matrix:Matrix4,alpha:number)=>void
const world=new Matrix4()
export function hallPassengers(station:Station,clock:ServiceHour,time:number,eye:Vector3,far:number,low:boolean,paint:Paint){
  const flow=hallFlow(station)
  if(!flow)return
  const volume=entriesAt(flow.id,clock)
  const density=Math.min(1,Math.pow(volume/12850,.65))*(low?.583:1)
  const limit=far*far
  for(const lane of flow.lanes){
    if(!lane.b.group.visible)continue
    for(const w of lane.people){
      const level=clamp((density-w.priority)*lane.people.length*2+.49,0,1)
      if(level<.01)continue
      const q=pose(flow,lane,w,time)
      if(Math.abs(q.y-eye.y)>7.2||q.opacity<.01)continue
      if((q.x-eye.x)**2+(q.z-eye.z)**2>limit)continue
      world.makeRotationY(q.yaw).setPosition(q.x,q.y,q.z)
      paint(w.person,world,q.opacity*level)
    }
  }
}
