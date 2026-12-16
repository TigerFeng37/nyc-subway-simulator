// Transfer complexes whose tracks are on independent survey grids. The
// templates describe real station floors, never extra stops on a route.
import type {Platform} from '../course.ts'
import type {Dir} from '../lines.ts'
import type {Service} from '../nyc-services.ts'
import {physicalNorth} from '../nyc-decks.ts'
import {section} from '../union.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Axis,type Line,type Layout,type Point,local,position} from './hub-plan.ts'
import {attach,draw,prepare,serviceClocks,release,satellite,type Build} from './hub-model.ts'
import {hubChoice,hubWalk,hubTransfer,type Walking} from './hub-walk.ts'
import {curveGrid,followCourse} from './hub-curve.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {updateEscalator} from './union-stairs.ts'

type Track={service:Service;grid:Axis;id?:string;dir?:Dir;origin?:number;curved?:boolean}
type Aisle=Omit<Parameters<typeof registerHubAisles>[1][number],'b'>
type Part={
  name:string;make:(q:Layout,b:Batch)=>Aisle[]|void;show?:(p:Point)=>boolean
  update?:(b:Batch,elapsed:number)=>void
}
export type Crossing={
  tracks:Record<string,Track>
  access:(ctx:BayContext,line:Line)=>void
  parts:Part[]
  level?:(st:Platform,dir:Dir)=>string
  walking?:Walking
  // Mixed indoor and outdoor complexes share the originating route's
  // lighting until the passenger reaches the exterior transfer.
  daylight?:Layout['daylight']
  exposed?:(line:Line,p:Point)=>boolean|undefined
  roads?:(line:Line)=>void
}

const entries=new WeakMap<Batch,{line:Line;plan:Crossing}>()

export function paidAccess(ctx:BayContext){
  const q=entries.get(ctx.b)
  if(!q)return false
  q.line.ctx.push(ctx)
  q.plan.access(ctx,q.line)
  return true
}

// North and east are always expressed in the fixed pedestrian grid.
// The course is reversed as a whole, including its off-center local track.
function register(plan:Crossing,key:string,st:Platform,batch:Batch,drawn=false){
  const {grid,origin=0}=plan.tracks[key]
  const {rails,a,z}=section(st)
  const north=physicalNorth(batch.course,st.nyc!.id)
  const axis={...grid,s:grid.s*north,c:grid.c*north,
    d:(a+z)/2+north*origin,x:(rails[0]+rails.at(-1)!)/2}
  const rail=plan.tracks[key].curved?followCourse(axis,batch.course,a,z):axis
  const line=attach(key,st,batch,rail,drawn)
  entries.set(batch,{line,plan})
  return line
}

export function paidStation(plan:Crossing,station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station
  if(!steps||!batch.course.line.nyc)return
  const id=plan.level?.(st,batch.course.dir)??st.nyc!.id
  const main=register(plan,id,st,batch,true)
  const {frame,view}=curveGrid(main)
  const state:Layout={main,lines:new Map([[id,main]]),rooms:[],blocks:[],frame,daylight:plan.daylight}
  const aisles:Parameters<typeof registerHubAisles>[1]=[]
  for(const [key,spec] of Object.entries(plan.tracks))if(key!==id){
    jobs.push(()=>satellite(state,station,key,build,spec.service,
      (s,b)=>register(plan,key,s,b),
      spec.curved?(s,c)=>(section(s).a+section(s).z)/2-c.dir*(spec.origin??0):undefined,
      {id:spec.id??key,dir:spec.dir??1}))
  }
  const rooms=plan.parts.map(part=>{
    const b=new Batch(batch.course,batch.kit,st.stop.name+' / '+part.name)
    jobs.push(()=>{
      const routes=part.make(state,b)
      for(const q of routes??[])aisles.push({...q,b})
      steps.group.add(b.finish().group)
    })
    return b
  })
  function showRooms(p:Point){
    rooms.forEach((b,i)=>{b.group.visible=plan.parts[i].show?.(p)??true})
  }
  function reset(){
    if(plan.exposed)return visible(position(main.axis,st.d,0))
    for(const line of state.lines.values())line.batch.group.visible=line===main
    showRooms(position(main.axis,st.d,0))
  }
  jobs.push(()=>registerHubAisles(state,aisles),reset)
  function visible(p:Point){
    for(const line of state.lines.values()){
      const outside=plan.exposed?.(line,p)
      if(outside!==undefined){
        line.batch.group.visible=outside
        if(outside&&!line.drawn)draw(line,plan.roads)
        continue
      }
      if(line===main)continue
      const q=local(line.axis,p)
      const d=Math.abs(q.d-line.axis.d)-line.st.half
      const x=Math.abs(q.x-line.axis.x)
      const near=x<20&&d<5&&Math.abs(q.height)<5.33
      // Through a shaft the platform below and the return on the next
      // floor must both be visible. Stage its walls before the last step.
      const visible=near||d<22&&x<58&&Math.abs(q.height)<1.53||d<25&&x<31&&line.flights.some(f=>
        p.h>=Math.min(f.from,f.to)-.1&&p.h<=Math.max(f.from,f.to)+.1)
      line.batch.group.visible=visible
      if(!visible||line.drawn)continue
      if(near)draw(line,plan.roads)
      else prepare(line)
    }
    showRooms(p)
  }
  const floor=section(st).site.floor
  function point(d:number,x:number,height:number){
    const q=view(d,x,height)
    // The lateral and vertical deflection of a curved platform decreases
    // into the level hall. Preserve the native eye line along both edges.
    const distance=Math.max(Math.abs(height-1.61),Math.abs(x-main.axis.x)-15,
      Math.abs(d-main.axis.d)-st.half)
    if(distance>3.43)return q
    const t=Math.max(0,distance/3.43),w=1-t*t*(3-2*t)
    const real=batch.course.place(d,x,height+floor)
    q.x+=w*(real.x-q.x);q.z+=w*(real.z-q.z);q.y+=w*(real.y-q.y)
    q.yaw+=w*Math.atan2(Math.sin(real.yaw-q.yaw),Math.cos(real.yaw-q.yaw))
    q.dx=-Math.sin(q.yaw);q.dz=-Math.cos(q.yaw)
    return q
  }
  return {
    state,point,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h))
      return point(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h))
      return hubWalk(state,d,x,h,forward,across,dt,plan.walking)
    },
    transfer:(d:number,x:number,h:number)=>hubTransfer(state,d,x,h),
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update(elapsed:number){
      for(const [i,b] of rooms.entries())if(b.group.visible){
        updateEscalator(b,elapsed)
        plan.parts[i].update?.(b,elapsed)
      }
      for(const line of state.lines.values())if(line!==main&&line.batch.group.visible)
        updateEscalator(line.batch,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){release(state,rooms)}
  }
}
