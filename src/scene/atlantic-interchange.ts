// One coordinate frame for Atlantic Terminal, Atlantic Avenue and
// Pacific Street. Keep the player's line active while loading the other
// two platforms from the passageway visible through their stairwells.
import type {Platform} from '../course.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import {attach,serviceClocks,draw,prepare,release,satellite,type Build} from './hub-model.ts'
import {hubChoice,hubTransfer,hubWalk} from './hub-walk.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {street,local,position,type Point} from './hub-plan.ts'
import {flatGrid} from './hub-corridor.ts'
import {updateEscalator} from './union-stairs.ts'
import {atlanticAxis,atlanticLines,brightonAxis,fourthAxis,isAtlantic,lower,pacific,services,
  type ALine,type Plan,type Stop} from './atlantic-plan.ts'
import {fourthHall,mainHall,railroad} from './atlantic-main.ts'
import {brightonHall} from './atlantic-brighton.ts'
import {arenaHall} from './atlantic-arena.ts'

function register(id:Stop,st:Platform,batch:Batch,drawn=false):ALine{
  const line=attach(id,st,batch,atlanticAxis(st,batch.course,id),drawn)
  atlanticLines.set(batch,line)
  return line
}

export function atlanticInterchange(station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!isAtlantic(id)||!steps)return
  const main=register(id,st,batch,true)
  const {view,frame}=flatGrid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  const aux:Batch[]=[]
  const add=(name:string,job:(state:Plan,b:Batch)=>void)=>{
    const b=new Batch(batch.course,batch.kit,'Atlantic Avenue / '+name)
    aux.push(b)
    jobs.push(()=>{
      job(state,b)
      steps.group.add(b.finish().group)
    })
    return b
  }
  for(const key of Object.keys(services) as Stop[])if(key!==id)
    jobs.push(()=>satellite(state,station,key,build,services[key],(st,b)=>register(key,st,b)))
  const west=add('Pacific Street',fourthHall)
  const center=add('Control house and IRT underpass',mainHall)
  let transfer:ReturnType<typeof railroad>
  const cross=add('Atlantic Terminal passage',(q,b)=>{transfer=railroad(q,b)})
  const east=add('Brighton Line',brightonHall)
  const plaza=add('Barclays Center',arenaHall)

  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    west.group.visible=id==='R31'
    center.group.visible=id==='235'
    east.group.visible=id==='D24'
    cross.group.visible=plaza.group.visible=id!=='R31'
  }
  function visible(p:Point){
    for(const line of state.lines.values()){
      const q=local(line.axis,p)
      const near=Math.abs(q.x-line.axis.x)<18.82&&Math.abs(q.d-line.axis.d)<104.967&&Math.abs(q.height)<5.1
      const show=near||(line.id==='R31'?p.u< -37:line.id==='235'?
        p.u> -57&&p.u<53&&p.v> -108&&p.h>=lower-.001:p.u>27&&p.v<48)
      line.batch.group.visible=show
      if(line===main||line.drawn||!show)continue
      if(near)draw(line)
      else prepare(line)
    }
    center.group.visible=p.u> -81&&p.u<68&&p.v> -96
    cross.group.visible=p.v> -72&&p.u> -41
    west.group.visible=p.u<17&&p.v> -50||p.u< -39
    east.group.visible=p.u>5||p.v< -91
    plaza.group.visible=p.u> -20&&p.v< -16||id==='235'&&p.u<17
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:west,axis:fourthAxis(pacific),a:20.47,z:86.77,
      lanes:[-.713,.713,-2.094,2.094],spacing:12.57},
    {b:cross,axis:transfer.axis,a:2.483,z:transfer.z-2.426,lanes:[-.732,.732,-2.273,2.273],spacing:9.827},
    {b:center,axis:street(lower),a:-23.348,z:21.77,lanes:[-13.94,-15.37,-16.926,1.628,3.137],spacing:10.6},
    {b:east,axis:brightonAxis(lower),a:-28.572,z:28.688,lanes:[-4.236,-5.472],spacing:13.613}
  ]),reset)
  return {
    state,point:view,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h))
      return view(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h))
      return hubWalk(state,d,x,h,forward,across,dt)
    },
    transfer:(d:number,x:number,h:number)=>hubTransfer(state,d,x,h),
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update(elapsed:number){
      for(const b of [east,plaza])if(b.group.visible)updateEscalator(b,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){release(state,aux)}
  }
}
export type AtlanticInterchange=NonNullable<ReturnType<typeof atlanticInterchange>>
