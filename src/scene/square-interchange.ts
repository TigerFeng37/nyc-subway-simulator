// Continuous walks in the full route set. The three-stop showcase keeps
// its compact scene boundary and the original transfer landing prompts.
import type {Platform} from '../course.ts'
import type {Station} from './station.ts'
import {Batch} from './geometry.ts'
import {attach,draw,prepare,release,satellite,serviceClocks,type Build} from './hub-model.ts'
import {hubWalk,hubChoice,hubTransfer} from './hub-walk.ts'
import {stationLifts} from './paid-wells.ts'
import {position,local,type Point} from './hub-plan.ts'
import {flatGrid} from './hub-corridor.ts'
import {registerHubAisles} from './hub-pedestrians.ts'
import {squareLines,squareStop,squareAxis,pivot,services,broadway,high,northHall,landing,
  type Stop,type Plan} from './square-plan.ts'
import {canarsieHalls} from './square-canarsie.ts'
import {broadwayHalls} from './square-broadway.ts'
import {eye,inLexington,lexingtonHalls} from './square-lexington.ts'
import {updateEscalator} from './union-stairs.ts'
import {towerFrame} from './square-zeckendorf.ts'

function register(id:Stop,st:Platform,batch:Batch,drawn=false){
  const line=attach(id,st,batch,squareAxis(st,batch.course,id),drawn)
  squareLines.set(batch,line)
  return line
}

export function squareInterchange(station:Station,jobs:(()=>void)[],build:Build){
  const {st,batch,steps}=station,id=st.nyc!.id
  if(!squareStop(id)||!batch.course.line.nyc||!steps)return
  const main=register(id,st,batch,true)
  const {view,frame}=flatGrid(main)
  const state:Plan={main,lines:new Map([[id,main]]),frame:(q,d)=>towerFrame(q,d)??frame(q,d),rooms:[],blocks:[]}
  const point=eye(state,view),aux:Batch[]=[]
  for(const key of Object.keys(services) as Stop[])if(key!==id){
    jobs.push(()=>satellite(state,station,key,build,services[key],(st,b)=>register(key,st,b),key==='635'?pivot:undefined))
    // The overtrack gallery and its portal rectangles are built on the
    // same curve as the IRT roof, after the two running walls.
    if(key==='635')for(let i=0;i<3;i++)jobs.push(()=>prepare(state.lines.get(key)!))
  }
  function make(title:string,build:(b:Batch)=>void){
    const b=new Batch(batch.course,batch.kit,'Union Square / '+title)
    aux.push(b)
    jobs.push(()=>{build(b);steps.group.add(b.finish().group)})
    return b
  }
  const upper=make('Broadway mezzanine',b=>broadwayHalls(state,b))
  const lower=make('14 Street and Canarsie',b=>canarsieHalls(state,b))
  let link:ReturnType<typeof lexingtonHalls>
  const east=make('15 Street passage',b=>{link=lexingtonHalls(state,b)})
  // Cars must remain visible as they pass between the independently
  // culled platform and mezzanine batches, including the high L shaft.
  make('Elevators',b=>stationLifts(state,b))
  function reset(){
    for(const line of state.lines.values())line.batch.group.visible=line===main
    upper.group.visible=id==='R20'
    lower.group.visible=id!=='635'
    east.group.visible=id==='635'
  }
  function visible(p:Point){
    const lex=inLexington(state,p)&&p.h>=-.01
    const r=local(broadway(),p)
    const atTips=p.h<=.01&&p.v<24&&p.v> -8&&Math.abs(r.x)<26
    const onR=Math.abs(r.x)<19.2&&p.h>=landing-.001
    const onL=p.h<=landing+.001||p.v<6&&p.u< -31&&p.u> -64
    for(const line of state.lines.values()){
      const near=line.id==='635'?lex:line.id==='R20'?onR||atTips:onL||atTips
      const show=near||(line.id==='635'?p.u> -69&&p.h>-.01:line.id==='R20'?
        p.u< -62&&p.h>0:p.h<.01&&p.v<38)
      line.batch.group.visible=show
      if(line===main||line.drawn||!show)continue
      if(near)draw(line)
      else prepare(line)
    }
    upper.group.visible=onR||p.u< -58&&p.h>=-.01
    lower.group.visible=onL||p.v<43||atTips
    east.group.visible=p.h>=-.01&&(p.u> -122||onR)
  }
  jobs.push(()=>registerHubAisles(state,[
    {b:upper,axis:broadway(northHall),a:-1.112,z:66.174,
      lanes:[-1.988,-.633,.633,1.988,-8.982,8.982],spacing:12.818},
    {b:upper,axis:broadway(high),a:-78.983,z:-23.038,
      lanes:[-1.98,-.646,.646,1.98,-8.917,8.917],spacing:11.634},
    {b:east,axis:link.axis,a:2.652,z:link.z-2.67,lanes:[-.731,.731],spacing:10.128}
  ]),reset)
  return {
    state,point,reset,
    view(d:number,x:number,h:number){
      visible(position(main.axis,d,x,h))
      return point(d,x,h+1.61)
    },
    walk(d:number,x:number,h:number,forward:number,across:number,dt:number){
      visible(position(main.axis,d,x,h))
      return hubWalk(state,d,x,h,forward,across,dt)
    },
    transfer:(d:number,x:number,h:number)=>hubTransfer(state,d,x,h),
    choice:(d:number,x:number,h:number)=>hubChoice(state,d,x,h),
    update:(elapsed:number)=>{serviceClocks(state,elapsed);if(east.group.visible)updateEscalator(east,elapsed)},
    dispose(){release(state,aux)}
  }
}
