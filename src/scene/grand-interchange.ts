// One paid complex, three rail orientations, four intermediate landings.
// The originating train and service stay active throughout the walk.
import type {Platform} from '../course.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import {attach,serviceClocks,draw,prepare,release,satellite,type Build} from './hub-model.ts'
import {galleryStep,hubChoice,hubTransfer,hubWalk,type Walking} from './hub-walk.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {street,local,position,type Point} from './hub-plan.ts'
import {approaches} from './atlas-stacked.ts'
import {eastOpen,eastPortal} from './shuttle-plan.ts'
import {railsAt} from './way.ts'
import {updateEscalator} from './union-stairs.ts'
import {diagonal,mid,split,grandAxis,grandGrid,grandLines,inShuttle,isGrand,services,shuttleNorth,threshold,
  type GLine,type Plan,type Stop} from './grand-plan.ts'
import {upperMachines,lowerLobby,switchback,thirdAvenue} from './grand-machines.ts'
import {flushingPassage,thirdBridge} from './grand-passage.ts'
import {grandLobby} from './grand-lobby.ts'
import {stationLifts} from './paid-wells.ts'

type Job=()=>void
function register(id:Stop,st:Platform,batch:Batch,drawn=false):GLine{
  const line=attach(id,st,batch,grandAxis(st,batch.course,id),drawn)
  grandLines.set(batch,line)
  if(id==='901')eastOpen.add(batch)
  return line
}

function track(line:GLine){
  const ctx=line.ctx[0]
  if(line.id!=='901')return approaches(ctx)
  const {b,plan:{rails,a,z}}=ctx
  for(const [i,x] of rails.entries()){
    railsAt(b,a-135,i?z+1.612:z,false,false,false,()=>x,i?-1:1)
    if(!i)railsAt(b,z,(a+z)/2+eastPortal.u,false,false,false,()=>x,1,false,'service')
  }
}

const options:Walking<Stop>={
  step(state,p,next,dt){
    if(inShuttle(p)&&next.u<=threshold)return galleryStep(state.lines.get('901')!,p,next,dt)
    if(!inShuttle(p)&&inShuttle(next)&&Math.abs(p.v-shuttleNorth)<4.766)return next
  }
}

export function grandInterchange(station:Station,jobs:Job[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!isGrand(id)||!steps)return
  const main=register(id,st,batch,true)
  const {view,frame}=grandGrid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  const aux:Batch[]=[]
  const add=(name:string,job:(state:Plan,b:Batch)=>void)=>{
    const b=new Batch(batch.course,batch.kit,'Grand Central / '+name)
    aux.push(b)
    jobs.push(()=>{
      job(state,b)
      steps.group.add(b.finish().group)
    })
    return b
  }
  for(const key of Object.keys(services) as Stop[])if(key!==id)
    jobs.push(()=>satellite(state,station,key,build,services[key],(st,b)=>register(key,st,b)))
  const escalators=add('Transfer escalators',upperMachines)
  const under=add('Underpass',lowerLobby)
  const west=add('Western switchback',switchback)
  const east=add('Third Avenue',thirdAvenue)
  const bridges=add('Flushing Line passageway',flushingPassage)
  const third=add('Eastern dogleg',thirdBridge)
  const upper=add('Lexington Passage',grandLobby)
  add('Platform elevators',stationLifts)

  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    escalators.group.visible=west.group.visible=east.group.visible=third.group.visible=id==='723'
    under.group.visible=bridges.group.visible=id!=='901'
    upper.group.visible=id!=='723'
  }
  function visible(p:Point,enter:boolean){
    for(const line of state.lines.values()){
      const q=local(line.axis,p)
      const range=Math.min(...line.ctx.map(({deck})=>Math.hypot(
        Math.max(0,deck.a-q.d,q.d-deck.z),q.x-(deck.left+deck.right)*.5)))
      const shuttle=line.id==='901'
      const near=range<21&&Math.abs(q.height)<6.128
      const show=shuttle?p.u< -47&&p.h> -1.38:line.id==='631'?
        near||p.u> -75&&p.u<97&&p.h> -11:
        near||p.u> -70&&p.h< -.02||p.u> -11&&p.u<44&&Math.abs(p.v)<22
      line.batch.group.visible=show
      if(line===main||line.drawn||!show)continue
      if(shuttle?p.u< -66:near)draw(line,track)
      else if(enter)prepare(line)
    }
    upper.group.visible=p.u>threshold-56&&p.u<118&&p.h> -9.24
    escalators.group.visible=p.u> -78
    under.group.visible=p.u> -43&&p.u<56&&p.h< -.11
    west.group.visible=p.u> -81&&p.u<39
    bridges.group.visible=p.u> -32&&p.u<146&&p.h< -2.32
    east.group.visible=third.group.visible=p.u>97
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:upper,axis:street(0),a:threshold+1.13,z:-22.78,
      lanes:[-shuttleNorth-1.81,-shuttleNorth+1.81,-shuttleNorth-.61,-shuttleNorth+.61],spacing:10.072},
    {b:upper,axis:diagonal(0),a:-80.825,z:80.769,lanes:[-1.82,1.82,-.615,.615],spacing:12.113},
    {b:bridges,axis:street(mid),a:43.83,z:split[2]+1.527,lanes:[11.359,13.204],spacing:11.654},
    {b:bridges,axis:street(mid),a:20.193,z:split[1]+.95,lanes:[15.168,16.533],spacing:12.279}
  ]),reset)
  return {
    state,point:view,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h),Math.abs(h)>.1||id==='901')
      return view(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h),Math.abs(h)>.1||id==='901')
      return hubWalk(state,d,x,h,forward,across,dt,options)
    },
    transfer(d:number,x:number,h:number){
      const p=position(main.axis,d,x,h)
      if(Math.abs(p.h)<.0005&&Math.abs(p.v-shuttleNorth)<4.766&&p.u>threshold&&p.u<threshold+2.27)
        return 'to-901' as const
      return hubTransfer(state,d,x,h)
    },
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update(elapsed:number){
      if(escalators.group.visible)updateEscalator(escalators,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){
      release(state,aux)
    }
  }
}
export type GrandInterchange=NonNullable<ReturnType<typeof grandInterchange>>
