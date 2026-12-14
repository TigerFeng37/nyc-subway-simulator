// Lower Manhattan has two public routes out from the IND island. The
// concourses end on opposite sides of Nassau, one flight above or below
// one another. Keep them in one model while preserving the active train.
import type {Platform} from '../course.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import {attach,serviceClocks,draw,prepare,release,satellite,type Build} from './hub-model.ts'
import {hubChoice,hubTransfer,hubWalk,type Walking} from './hub-walk.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {local,position,type Point} from './hub-plan.ts'
import {updateEscalator} from './union-stairs.ts'
import {axisFor,broad,cross,loft,william,fultonLines,grid,isFulton,lex,services,type FLine,type Plan,type Stop} from './fulton-plan.ts'
import {inWell,transitCenter} from './fulton-center.ts'
import {east,west,williamTransfer,lexNorth} from './fulton-halls.ts'
import {deyChoice,deyWest,fultonGate} from './dey-street.ts'
import {lightPavilion,pavilion} from './fulton-sky.ts'
import {nassauSouth} from './fulton-nassau.ts'
import {vertical} from './fulton-vertical.ts'

function register(id:Stop,st:Platform,batch:Batch,drawn=false):FLine{
  const line=attach(id,st,batch,axisFor(st,batch.course,id),drawn)
  fultonLines.set(batch,line)
  return line
}
const options:Walking<Stop>={
  clear(_state,p){if(inWell(p))return false}
}

// Through openings in the back wall, rather than fictitious stairs on
// the Nassau platforms. The choices on both sides follow the actual
// passage. The remaining platform changes are at their stair landings.
function sideConnection(state:Plan,p:Point){
  for(const line of state.lines.values()){
    if(!line.id.startsWith('M22')&&line.id!=='418'||Math.abs(p.h-line.axis.h)>.001)continue
    const {x}=local(line.axis,p)
    for(const {deck:q} of line.ctx){
      const inward=(x-(q.inward>0?q.right:q.left))*q.inward
      if(inward< -2.46||inward>2.38)continue
      if(line.id==='418'){
        if(Math.abs(p.v)<4.15||p.v< -40&&p.v> -61){
          if(inward<-.12)return 'to-418' as const
          if(p.v> -4.2||p.v< -54)return 'to-A38' as const
          return p.v< -47?'to-M22' as const:'to-229' as const
        }
      }else if(Math.abs(p.v)<4.35){
        if(inward<-.12)return 'to-M22' as const
        if(Math.abs(p.v)<1.72)return 'to-A38' as const
        return p.h>broad/2?'to-229' as const:'to-418' as const
      }
    }
  }
}

export function fultonInterchange(station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!isFulton(id)||!steps)return
  const main=register(id,st,batch,true)
  const {view,frame}=grid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  const aux:Batch[]=[]
  const add=(name:string,job:(state:Plan,b:Batch)=>void)=>{
    const b=new Batch(batch.course,batch.kit,'Fulton St / '+name)
    aux.push(b)
    jobs.push(()=>{
      job(state,b)
      steps.group.add(b.finish().group)
    })
    return b
  }
  for(const key of Object.keys(services) as Stop[])if(key!==id)
    jobs.push(()=>satellite(state,station,key,build,services[key],(st,b)=>register(key,st,b),
      undefined,key==='M22-alt'?{id:'M22',dir:id==='M22'&&batch.course.dir<0?1:-1}:undefined))
  const machines=add('Transfer landings',vertical)
  const western=add('West IND passage',west)
  const eastern=add('East IND passage',east)
  const john=add('John St',nassauSouth)
  const will=add('William St',williamTransfer)
  const irt=add('Broadway underpass',lexNorth)
  const center=add('Broadway transit concourse',transitCenter)

  const dey=add('Dey Street',deyWest)
  const roof=add('Fulton Center pavilion',pavilion)

  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    machines.group.visible=true
    western.group.visible=id==='418'||id==='A38'||id==='M22'&&!main.axis.h
    eastern.group.visible=id==='229'||id==='A38'||id==='M22'&&!!main.axis.h
    john.group.visible=id==='M22'&&!!main.axis.h
    will.group.visible=id==='229'
    dey.group.visible=false
    roof.group.visible=irt.group.visible=center.group.visible=id==='418'
  }
  function visible(p:Point){
    for(const line of state.lines.values()){
      const q=local(line.axis,p)
      const range=Math.min(...line.ctx.map(({deck})=>Math.hypot(
        Math.max(0,deck.a-q.d,q.d-deck.z),q.x-(deck.left+deck.right)*.5)))
      const near=range<25&&Math.abs(q.height)<6.32
      const show=near||(line.id==='A38'?p.h<.1||p.u> -74&&p.u<133&&Math.abs(p.v)<37:
        line.id==='418'?p.u< -66&&p.h> -1:
        line.id==='229'?p.u>79&&p.h> -1:
        Math.abs(q.height)<4.76&&Math.abs(p.v)<9&&Math.abs(p.u)<64)
      line.batch.group.visible=show
      if(line===main||line.drawn||!show)continue
      if(near)draw(line)
      else prepare(line)
    }
    western.group.visible=p.u<39&&p.h<lex+.1
    eastern.group.visible=p.u> -30
    john.group.visible=p.h>broad-1.07&&p.u> -46&&p.u<45
    will.group.visible=p.u>33
    dey.group.visible=p.u< -69&&p.v< -18&&p.h<6.4
    roof.group.visible=p.u< -57&&p.h> -2
    irt.group.visible=center.group.visible=p.u< -12
    machines.group.visible=true
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:western,axis:cross(0),a:-162.471,z:-9.814,lanes:[-2.32,2.32,-3.495,3.495],spacing:14.914},
    {b:eastern,axis:cross(0),a:9.751,z:81.196,lanes:[-2.944,2.944,-4.198,4.198],spacing:14.723},
    {b:will,axis:cross(loft),a:95.821,z:124.441,lanes:[-1.734,1.734],spacing:10.721},
    {b:will,axis:william(loft),a:-71.181,z:27.337,lanes:[-2.543,2.543],spacing:18.17},
    {b:center,axis:cross(0),a:-127.386,z:-75.119,lanes:[9.937,12.664,27.603,31.81,38.117,41.773,59.418],spacing:17.42},
    {b:center,axis:cross(lex),a:-126.392,z:-76.934,lanes:[14.228,22.517,46.122,53.448],spacing:18.738}
  ]),reset)
  return {
    state,point:view,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h))
      return view(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h))
      return hubWalk(state,d,x,h,forward,across,dt,options)
    },
    transfer(d:number,x:number,h:number){
      const p=position(main.axis,d,x,h)
      return deyChoice(fultonGate,p,true)??sideConnection(state,p)??hubTransfer(state,d,x,h)
    },
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update(elapsed:number){
      if(roof.group.visible)lightPavilion(roof,elapsed)
      updateEscalator(machines,elapsed)
      if(john.group.visible)updateEscalator(john,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){
      release(state,aux)
    }
  }
}
