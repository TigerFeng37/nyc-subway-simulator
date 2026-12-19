// Shared paid area for five different track grids. The player keeps
// their original train and course while walking. Only a service choice
// changes the active timetable. A secondary platform uses the same
// signs, geometry, access and furniture as it does on its own route.
import type {Platform} from '../course.ts'
import {section} from '../union.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import {attach,serviceClocks,draw,satellite,prepare,release,type Build} from './hub-model.ts'
import {approaches} from './atlas-stacked.ts'
import {westOpen,westPortal} from './shuttle-plan.ts'
import {railsAt} from './way.ts'
import {mezzanineLinks} from './times-links.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {arcade} from './times-arcade.ts'
import {broadwaySquare,eighthAvenue,lowerSquare,upperSquare} from './times-hall.ts'
import {avenue,broadway,street,upper,lower as low,west as rampStart,east as rampEnd,passageHeight,
  courseAxis,grid,local,position,registered,services,timesStation,toShuttle,
  type Layout,type Line,type Point,type Stop} from './times-plan.ts'
import {choice,transfer,walk} from './times-walk.ts'
import {updatePassage} from './times-signs.ts'

type Job=()=>void
function register(id:Stop,st:Platform,batch:Batch,drawn=false):Line{
  const line=attach(id,st,batch,courseAxis(st,batch.course,id),drawn)
  registered.set(batch,line)
  if(id==='902')westOpen.add(batch)
  return line
}

function track(line:Line){
  const ctx=line.ctx[0]
  if(line.id!=='902')return approaches(ctx)
  const {b,plan:{rails,a,z}}=ctx
  for(const [i,x] of rails.entries()){
    if(i)railsAt(b,a+westPortal.u+48.5,a,false,false,false,()=>x,-1,false,'service')
    railsAt(b,i?a:a-1.612,z+133,false,false,false,()=>x,i?-1:1)
  }
}

export function timesInterchange(station:Station,jobs:Job[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!timesStation(id)||!steps)return
  const main=register(id,st,batch,true)
  const {view,frame,yaw}=grid(main)
  const state:Layout={main,lines:new Map([[id,main]]),frame,rooms:[],blocks:[]}
  const aux:Batch[]=[]
  const add=(name:string,job:(state:Layout,b:Batch)=>void)=>{
    const b=new Batch(batch.course,batch.kit,'Times Square / '+name)
    aux.push(b)
    jobs.push(()=>{
      job(state,b)
      steps.group.add(b.finish().group)
    })
    return b
  }
  for(const key of Object.keys(services) as Stop[])if(key!==id)
    jobs.push(()=>satellite(state,station,key,build,services[key],(st,b)=>register(key,st,b),
      key==='902'?(st,c)=>st.d+c.dir*westPortal.u:undefined))
  const links=add('Mezzanine stairs',mezzanineLinks)
  const west=add('Port Authority',eighthAvenue)
  const east=add('Seventh Avenue',upperSquare)
  const middle=add('Broadway',broadwaySquare)
  const lower=add('Flushing mezzanine',lowerSquare)
  const tunnel=add('41 Street passage',arcade)

  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    links.group.visible=id==='127'||id==='725'
    west.group.visible=id==='A27'
    east.group.visible=id==='127'||id==='725'||id==='902'
    middle.group.visible=id==='R16'
    lower.group.visible=id==='725'||id==='127'
    tunnel.group.visible=false
  }
  function visible(p:Point,enter:boolean){
    const onS=toShuttle(p)
    for(const line of state.lines.values()){

      const q=local(line.axis,p)
      const range=Math.min(...line.ctx.map(({deck})=>Math.hypot(
        Math.max(0,deck.a-q.d,q.d-deck.z),q.x-(deck.left+deck.right)*.5)))
      const s=line.id==='902'
      const own=range<18&&Math.abs(q.height)<.5
      const mezzanine=p.h>.03||p.h< -.03&&p.h> -8.56
      const transfer=line.id==='725'
      const show=s?onS||p.v>51&&p.u> -14&&p.u<82&&p.h>3.7:
        own||transfer&&range<23||mezzanine&&range<(transfer?56:44)&&(!onS||p.u<53)
      line.batch.group.visible=show
      if(line===main||line.drawn)continue
      if(s?onS||enter&&p.v>58&&p.u>5&&p.u<89&&p.h>3.56:
        own||enter&&range<22&&Math.abs(q.height)<5.45)draw(line,track)
      else if(enter&&show)prepare(line)
    }
    const inWell=Math.abs(p.u)>16.4&&Math.abs(p.u)<44.791&&Math.abs(p.v)<7.46
    links.group.visible=Math.abs(p.u)<94&&Math.abs(p.v)<75&&p.h> -7.9
    west.group.visible=p.u< -188
    east.group.visible=p.u> -86&&p.u<128&&p.h> -8.98
    middle.group.visible=p.u> -16&&p.u<132&&p.h> -2.4
    lower.group.visible=p.u> -145&&p.u<52&&(p.h<.754||inWell)
    tunnel.group.visible=p.u< -58&&p.u> -296
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:tunnel,axis:street(0),a:rampStart,z:rampEnd,lanes:[-1.796,1.796,-.587,.587],grade:passageHeight,spacing:11.34},
    {b:west,axis:avenue(upper),a:-76.7,z:247.89,lanes:[-273.318,-269.743,-272.106,-270.943],spacing:22.43},
    {b:east,axis:avenue(upper),a:-19.69,z:86.24,lanes:[-1.847,1.847,-.634,.634],spacing:10.86},
    {b:east,axis:street(upper),a:4.541,z:37.49,lanes:[-79.102,-76.94,-80.498,-75.556],spacing:9.77},
    {b:east,axis:street(upper),a:5.817,z:37.092,lanes:[-66.708,-65.534,-70.981,-72.196],spacing:8.47},
    {b:east,axis:street(upper),a:4.327,z:57.104,lanes:[-2.941,2.943]},
    {b:lower,axis:street(low),a:-81.57,z:42.311,lanes:[-2.94,2.94],spacing:12.69},
    {b:lower,axis:avenue(low),a:-41.87,z:41.12,lanes:[-.732,.732]},
    {b:middle,axis:broadway(upper),a:16.787,z:66.87,lanes:[-.826,.826,-4.42,4.42],spacing:12.04},
    {b:middle,axis:broadway(upper),a:58.25,z:105.215,lanes:[-8.638,8.638],spacing:11.962}
  ]),reset)
  function point(d:number,x:number,height:number){
    const p=position(main.axis,d,x,height)
    if(toShuttle(p)){
      const s=state.lines.get('902')
      if(s){
        const q=local(s.axis,p)
        const ref=s.batch.course.frame(s.st.d+s.batch.course.dir*westPortal.u)
        const eye=s.batch.course.place(q.d,q.x,section(s.st).site.floor+q.height)
        eye.yaw+=yaw-ref.yaw
        return eye
      }
    }
    return view(d,x,height)
  }
  return {
    state,point,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h),Math.abs(h)>.1||id==='902')
      return point(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      const p=position(main.axis,d,x,h)
      // Movement can be driven by key repeat or by the camera-independent
      // survey. Materialise the same obstacles in either case.
      visible(p,Math.abs(h)>.1||id==='902')
      return walk(state,d,x,h,forward,across,dt)
    },
    transfer:(d:number,x:number,h:number)=>transfer(state,d,x,h),
    choice:(d:number,x:number,h:number)=>choice(state,d,x,h),
    update(elapsed:number){
      if(tunnel.group.visible)updatePassage(tunnel,elapsed)
      serviceClocks(state,elapsed)
    },
    dispose(){
      release(state,aux)
    }
  }
}
export type TimesInterchange=NonNullable<ReturnType<typeof timesInterchange>>
