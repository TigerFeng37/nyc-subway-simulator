// Several Lower Manhattan interchanges use the same street/avenue
// convention. Their station coordinates, access and sightlines stay
// local to each plan. All rendered platforms retain their actual service.
import type {Course,Platform} from '../course.ts'
import type {Connection} from '../nyc-selection.ts'
import type {Service} from '../nyc-services.ts'
import {section} from '../union.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import type {BayContext} from './nyc-bay.ts'
import {updateEscalator} from './union-stairs.ts'
import {attach,serviceClocks,draw,prepare,release,satellite,type Build} from './hub-model.ts'
import {hubChoice,hubTransfer,hubWalk,type Walking} from './hub-walk.ts'
import {local,position,type Axis,type Layout,type Line,type Point} from './hub-plan.ts'
import {flatGrid} from './hub-corridor.ts'
import {curveGrid,followCourse} from './hub-curve.ts'
import {registerHubAisles} from './hub-pedestrians.ts'

export type Layer={
  label:string
  build:(state:Layout,b:Batch)=>void
  visible?:(p:Point)=>boolean
  motor?:boolean
}
export type District={
  name:string
  services:Record<string,Service>
  axis:(id:string,c:Course,st:Platform)=>Axis
  access:(line:Line,ctx:BayContext)=>void
  wall?:(line:Line,ctx:BayContext,x:number,s:number,a:number,z:number)=>boolean
  keepClear?:(line:Line,ctx:BayContext,offset:number)=>boolean
  openEnd?:(ctx:BayContext,offset:number)=>boolean
  frames?:(main:Line)=>ReturnType<typeof flatGrid>
  curved?:readonly string[]
  layers:Layer[]
  aisles?:(state:Layout,parts:Batch[])=>Parameters<typeof registerHubAisles>[1]
  transfer?:(state:Layout,p:Point)=>Connection|undefined
  walk?:Walking
  visible?:(line:Line,p:Point,near:boolean)=>boolean
  rails?:(line:Line)=>void
}

const lines=new WeakMap<Batch,{line:Line;plan:District}>()

export function downtownAccess(ctx:BayContext){
  const current=lines.get(ctx.b)
  if(!current)return false
  current.line.ctx.push(ctx)
  current.plan.access(current.line,ctx)
  return true
}

export function downtownWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const current=lines.get(ctx.b)
  return current?.plan.wall?.(current.line,ctx,x,s,a,z)
}
export function downtownDoor(ctx:BayContext,d:number){
  const current=lines.get(ctx.b)
  return current?.plan.keepClear?.(current.line,ctx,(d-ctx.deck.d)*ctx.north)
}
export function downtownOpen(ctx:BayContext,d:number){
  const current=lines.get(ctx.b)
  return current?.plan.openEnd?.(ctx,(d-ctx.deck.d)*ctx.north)
}

type Job=()=>void
export function downtownInterchange(station:Station,jobs:Job[],build:Build,plans:District[]){
  const {st,batch,steps}=station,id=st.nyc!.id
  const plan=plans.find(q=>Object.hasOwn(q.services,id))
  if(!plan||!steps)return
  const {services,layers,transfer,walk,rails}=plan
  // Coordinates describe each line facing GTFS north. The reverse
  // course and its deck offsets project onto the same standing areas.
  function register(id:string,st:Platform,batch:Batch,drawn=false){
    const c=batch.course,{a,z,rails}=section(st)
    const axis=plan!.axis(id,c,st),k=-c.dir
    const grid={...axis,s:axis.s*k,c:axis.c*k,d:(a+z)/2,x:(Math.min(...rails)+Math.max(...rails))/2}
    const line=attach(id,st,batch,plan!.curved?.includes(id)?followCourse(grid,c,a,z):grid,drawn)
    lines.set(batch,{line,plan:plan!})
    return line
  }
  const main=register(id,st,batch,true)
  const {view,frame}=(plan.frames??(plan.curved?curveGrid:flatGrid))(main)
  const state:Layout={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  for(const [key,service] of Object.entries(services))if(key!==id)
    jobs.push(()=>satellite(state,station,key,build,service,(st,b)=>register(key,st,b),
      plan.curved?.includes(key)?st=>{const {a,z}=section(st);return (a+z)/2}:undefined))
  const aux=layers.map(({label,build})=>{
    const b=new Batch(batch.course,batch.kit,plan.name+' / '+label)
    jobs.push(()=>{
      build(state,b)
      steps.group.add(b.finish().group)
    })
    return b
  })
  function visible(p:Point,reset=false){
    for(const line of state.lines.values()){
      const {d,x,height}=local(line.axis,p)
      const range=Math.min(...line.ctx.map(({deck})=>Math.hypot(
        Math.max(0,deck.a-d,d-deck.z),x-(deck.left+deck.right)*.5)))
      const near=range<25.11&&Math.abs(height)<12.94
      const show=plan!.visible?.(line,p,near)??(range<65&&Math.abs(height)<14)
      line.batch.group.visible=reset?line===main:show
      if(reset||line===main||line.drawn||!show)continue
      if(near)draw(line,rails)
      else prepare(line)
    }
    for(const [i,q] of layers.entries())aux[i].group.visible=q.visible?.(p)??true
  }
  function reset(){visible(position(main.axis,main.axis.d,main.axis.x),true)}
  jobs.push(()=>{
    if(plan.aisles)registerHubAisles(state,plan.aisles(state,aux))
    reset()
  })
  return {
    state,point:view,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h))
      return view(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h))
      return hubWalk(state,d,x,h,forward,across,dt,walk)
    },
    transfer(d:number,x:number,h:number){
      return transfer?.(state,position(main.axis,d,x,h))??hubTransfer(state,d,x,h)
    },
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update(elapsed:number){
      for(const [i,q] of layers.entries())if(q.motor&&aux[i].group.visible)updateEscalator(aux[i],elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){release(state,aux)}
  }
}
