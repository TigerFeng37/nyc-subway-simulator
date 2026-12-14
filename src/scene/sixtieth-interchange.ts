// The three rail levels are independent station models. Two have the
// same GTFS id, so the projected IRT floors are keyed by service while
// preserving the original stop and each assignment of routes to tracks.
import type {Platform} from '../course.ts'
import type {Station} from './station.ts'
import {Batch} from './geometry.ts'
import {attach,draw,prepare,release,satellite,serviceClocks,type Build} from './hub-model.ts'
import {hubWalk,hubChoice,hubTransfer} from './hub-walk.ts'
import {position,avenue,type Point} from './hub-plan.ts'
import {flatGrid} from './hub-corridor.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {levels,axisOf,services,middle,local,turn,bridge,type Stop,type Plan} from './sixtieth-plan.ts'
import {expressHall,localHalls,turnHalls} from './sixtieth-lobby.ts'

function register(id:Stop,st:Platform,batch:Batch,drawn=false){
  const line=attach(id,st,batch,axisOf(st,batch.course),drawn)
  levels.set(batch,line)
  return line
}

export function sixtiethInterchange(station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if((id!=='629'&&id!=='R11')||!batch.course.line.nyc||!steps)return
  const key=id==='R11'?id:st.nyc!.level==='lower'?'629-4':'629-6'
  const main=register(id,st,batch,true)
  const {frame,view}=flatGrid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  const aux:Batch[]=[]
  for(const code of Object.keys(services) as (keyof typeof services)[])if(code!==key){
    const source=code==='R11'?undefined:{id:'629',dir:id==='629'?batch.course.dir:1 as const}
    jobs.push(()=>satellite(state,station,code,build,services[code],(st,b)=>register(code,st,b),undefined,source))
  }
  function add(title:string,job:(state:Plan,b:Batch)=>void){
    const b=new Batch(batch.course,batch.kit,'60 Street / '+title)
    aux.push(b)
    jobs.push(()=>{job(state,b);steps.group.add(b.finish().group)})
    return b
  }
  const mid=add('Transfer mezzanine',expressHall)
  const wings=add('Local stair approaches',turnHalls)
  const gates=add('Lexington and Third Avenue controls',localHalls)
  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    mid.group.visible=key!=='629-6'
    gates.group.visible=key!=='629-4'
    wings.group.visible=key!=='629-4'
  }
  function visible(p:Point){
    // The two through machines run from the lowest room to the highest.
    // Keep those treads when the player is in the upper fare hall.
    const east=p.u>71
    const atWest=p.u<36
    for(const line of state.lines.values()){
      const show=line.axis.h===bridge?!atWest||p.v>7&&p.v<42&&p.h>=middle-.01:!east
      line.batch.group.visible=show
      if(!show||line===main||line.drawn)continue
      if(Math.abs(line.axis.h-p.h)<7.75||atWest&&p.h<local+.02)draw(line)
      else prepare(line)
    }
    mid.group.visible=!east
    wings.group.visible=!east&&p.h>=bridge-.01
    gates.group.visible=p.h>=turn-.02||east||atWest&&p.h>=bridge-.01
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:mid,axis:avenue(middle),a:-13.732,z:41.374,lanes:[-1.916,-.657,.657,1.916],spacing:9.327}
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
    update:(elapsed:number)=>serviceClocks(state,elapsed),
    dispose(){release(state,aux)}
  }
}
