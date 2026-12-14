// A single walkable volume from the IND platforms through the entrance
// hall, three moving stairs, Jamaica gallery, the L and its crossover.
import {canarsieLevel,isJunction,junctionCodes,type JunctionID} from '../nyc-broadway-junction.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import {draw,prepare,release,satellite,serviceClocks,type Build} from './hub-model.ts'
import {flatGrid} from './hub-corridor.ts'
import {daylightRamp} from './hub-light.ts'
import {position,type Point} from './hub-plan.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {hubChoice,hubTransfer,hubWalk} from './hub-walk.ts'
import {updateEscalator} from './union-stairs.ts'
import {escalators,escRun,escStart,fulton,jamaica,register,type Plan} from './broadway-junction-plan.ts'
import {lowerLobby,machines} from './broadway-junction-lobby.ts'
import {canarsieBridge,jamaicaHall} from './broadway-junction-upper.ts'
import {canarsieFork,forkChoice} from './broadway-junction-fork.ts'
import {satelliteRoads} from './broadway-junction-roads.ts'
import {eastNewYorkYard} from './broadway-junction-yard.ts'

export function junctionInterchange(station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!isJunction(id)||!steps)return
  const main=register(st,batch,id,true)
  const {view,frame}=flatGrid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[],
    daylight:p=>daylightRamp(p.h,-1.015,4.237)}
  const aux:Batch[]=[]
  const add=(name:string,job:(state:Plan,b:Batch)=>void)=>{
    const b=new Batch(batch.course,batch.kit,'Broadway Junction / '+name)
    aux.push(b)
    jobs.push(()=>{job(state,b);steps.group.add(b.finish().group)})
    return b
  }
  for(const key of Object.keys(junctionCodes) as JunctionID[])if(key!==id){
    jobs.push(()=>satellite(state,station,key,build,junctionCodes[key],(s,b)=>register(s,b,key),s=>s.d))
  }
  const ind=add('Van Sinderen Avenue',lowerLobby)
  const bank=add('ES330, ES331 and ES347',machines)
  const hall=add('Jamaica mezzanine',jamaicaHall)
  const barn=add('Canarsie overpass',canarsieBridge)
  const arms=add('Canarsie fork',canarsieFork)
  const yard=add('East New York Yard',eastNewYorkYard)

  function visible(p:Point,walking:boolean){
    const out=p.h> -3.19
    for(const q of state.lines.values()){
      const above=q.id!=='A51'
      const show=above?out:p.h<4.02
      q.batch.group.visible=show
      if(q.drawn)continue
      if(show)draw(q,satelliteRoads)
      else if(walking&&(above?p.h> -6.11:p.h<11.5))prepare(q)
    }
    ind.group.visible=true
    yard.group.visible=p.h>1.76
    bank.group.visible=hall.group.visible=barn.group.visible=arms.group.visible=out
  }
  function reset(){
    visible(position(main.axis,st.d,0),false)
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:ind,axis:fulton(),a:31.08,z:65.781,lanes:[-1.38,1.38,-3.121,3.117],spacing:9.814},
    {b:hall,axis:jamaica(),a:26.022,z:86.985,lanes:[-.76,.76,-2.131,2.131],spacing:12.065},
    {b:bank,axis:escalators(canarsieLevel),a:escStart+escRun+1.12,z:66.43,
      lanes:[-2.148,2.148,-.75,.75],spacing:9.417}
  ]),reset)
  return {
    state,point:view,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h),true)
      return view(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h),true)
      return hubWalk(state,d,x,h,forward,across,dt)
    },
    choice:(d:number,x:number,h:number)=>forkChoice(state,d,x,h)??hubChoice(state,d,x,h),
    transfer:(d:number,x:number,h:number)=>hubTransfer(state,d,x,h),
    update(elapsed:number){
      if(bank.group.visible)updateEscalator(bank,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){release(state,aux)}
  }
}
