import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {Axis,Layout,Line} from './hub-plan.ts'
import {local} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {run,box} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {installLift} from './hub-lift.ts'
import {stationLifts} from './paid-wells.ts'
import {deepAccess} from './atlas-deep.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {liftWall} from './atlas-deep-lobby.ts'
import {porcelain} from './bmt-ceramic.ts'
import {shaft} from './fort-george-lifts.ts'
import {cross} from './broadway-local-plan.ts'
import {walking} from './broadway-local-control.ts'
import {queensBank,vending} from './queens-fares.ts'
import {trim} from './ind-west-street.ts'
import {ridgeGlass} from './ind-ridge-glass.ts'
import {headHouse,valleyDoor} from './ind-ridge-house.ts'
import {passage,southHall,southCorners} from './ind-ridge-passages.ts'
import {landings,type Ridge} from './ind-ridge-plan.ts'

function access(ctx:BayContext,line:Line){
  const q=landings(ctx.id as Ridge)
  deepAccess(ctx,line)
  const plan=deepPlan(ctx.b)!
  for(const o of plan.flights)if(!line.flights.some(f=>f.o===o))
    line.flights.push({ctx,o,from:q.grid.h,to:q.mezz.h})
  for(const o of plan.upper)if(!line.flights.some(f=>f.o===o))
    line.flights.push({ctx,o,from:q.mezz.h,to:q.south.h})
  if(plan.lobby&&ctx.deck.uptown){
    const {offset,height}=plan.lobby
    const axis=cross(q.grid,offset,q.edge,1)
    const o={a:.128,z:7.608,l:-1.709,r:1.709,rise:height,ramp:true,opening:'up' as const,ascent:1}
    line.flights.push({ctx,axis,o,from:axis.h,to:q.ramp.h})
  }
}

const wall=3.164
function elevatorWall(state:Layout,b:Batch,id:Ridge,axis:Axis,upper:boolean){
  const {face,center,pitch}=landings(id)
  state.blocks.push(box(axis,center-1.5*pitch,center+1.5*pitch,face+.014,face+.481))
  if(upper)run(state,b,axis,()=>{
    liftWall({...state.main.ctx[0],b,north:1},center,face,1,0,pitch,wall,true,upper)
  })
}

function elevators(state:Layout,b:Batch,id:Ridge){
  const {main}=state,plan=deepPlan(main.batch)!
  const {mezz,house,face,pitch,center,rise,bank,park}=landings(id)
  const axis={...main.axis,h:mezz.h}
  for(const {a,z,l,r} of plan.landings)state.rooms.push(box(axis,a-.211,z+.211,l-.211,r+.211))
  for(const post of plan.posts)state.blocks.push({...post,axis})
  for(const [j,n] of bank.entries()){
    const car=cross(mezz,center+(j-1)*pitch,face,1)
    installLift(state,b,{code:'EL'+n,axis:car,rise,width:3.061,depth:3.078,door:1.858,startUp:j===2,
      labels:[park?'Bennett Avenue & Trains':'Overlook Terrace & Trains','Fort Washington Avenue']})
    run(state,b,car,()=>shaft(b,pitch,rise,false,0))
  }
  elevatorWall(state,b,id,mezz,false)
  elevatorWall(state,b,id,house,true)
  stationLifts(state,b)
}

function fare(state:Layout,b:Batch,id:Ridge){
  const {a,z,edge,extension,face,pitch,center,mezz,park}=landings(id)
  const width=extension-edge,mid=(extension+edge)/2
  run(state,b,mezz,()=>{
    b.box('cement',center,mid,wall+.085,width,.174,z-a,0x989384)
    for(const d of [a,z]){
      b.box(porcelain(b),d,mid,wall/2,width,wall,.121,0xf1eee3)
      b.box('paint',d,mid,2.084,width,.182,.158,trim)
      b.box('steel',d,mid,.145,width,.29,.159,0x424244)
    }
    for(let d=a+.451;d<z;d+=1.524){
      b.box('column',d,mid,wall-.062,width,.124,.101,0x5b5549)
      b.box('lamp',d,edge+1.51,wall-.183,1.512,.079,.128,0xfff8e0)
    }
  })
  const sign=park?'Fort Washington Av & Bennett Av':'Fort Washington Av & Overlook Ter'
  queensBank(state,b,cross(mezz,center,edge+3.206,1),0,(a-z)/2,(z-a)/2,1,sign,'A',wall,3,'Station Agent',0)
  const w=1.5*pitch
  paidHall(state,b,box(mezz,a,z,extension,face),wall,[],[],
    [[-1,a,z],[1,center-w,center+w],[2,extension,park?18.809:face]],
    [extension+1.342,face-1.773],trim)
  vending(state,b,mezz,a+1.648,extension+.424,1,1)
}

function station(id:Ridge):Crossing{
  const {line,house,tube,span,park,grid,mezz,southern,lower}=landings(id)
  return {
    tracks:{[id]:line},access,walking,
    parts:[
      {name:'IND │ operating elevators',make:(s,b)=>elevators(s,b,id)},
      {name:'IND │ north control',make:(s,b)=>{
        fare(s,b,id)
        if(!park)ridgeGlass(s,b,mezz)
        if(!park)return [{axis:mezz,a:-56.813,z:54.814,lanes:[-.851,.851],spacing:13.69}]
        return [{axis:mezz,a:24.171,z:39.167,lanes:[-.859,.859],spacing:7.18}]
      },show:p=>p.h<mezz.h+5},
      {name:'IND │ public passage',make:(s,b)=>{
        passage(s,b,id)
        return [{axis:tube,a:1.731,z:span-7.864,lanes:[-.658,.658],spacing:18.286,
          grade:(d:number)=>(lower.h-tube.h)*d/(span-5.926)}]
      },show:p=>p.h<mezz.h+5},
      {name:'IND │ hilltop entrance',make:(s,b)=>headHouse(s,b,id),
        show:p=>p.h>house.h-5},
      {name:'IND │ valley entrance',make:(s,b)=>valleyDoor(s,b,id),
        show:p=>p.h<mezz.h+4&&local(tube,p).d>2},
      {name:'IND │ escalator landing',make:(s,b)=>{if(!park)southHall(s,b)},show:p=>!park&&local(grid,p).d< -39},
      {name:'IND │ 181 Street stairs',make:(s,b)=>{if(!park)southCorners(s,b)},
        show:p=>!park&&local(grid,p).d< -105&&p.h>southern.h-4.952}
    ],
    exposed:(_,p)=>p.h<mezz.h+6.4||!park&&local(grid,p).d< -55&&p.h<southern.h-1,
    daylight:p=>{
      const {x,d}=local(grid,p),u=local(tube,p).d
      if(d< -96&&!park)return {outside:smoothstep(southern.h-4,southern.h,p.h),sky:smoothstep(southern.h-5,southern.h-1,p.h)}
      if(x>27)return {outside:smoothstep(span-8.76,span+.96,u),sky:smoothstep(span-13,span-4,u)}
      const lit=p.h>house.h-2
      return {outside:lit?smoothstep(park?21.25:19.216,park?14.2:9.157,park?d:x):0,sky:lit?1:0}
    }
  }
}
export const ridge190=station('A05')
export const ridge181=station('A06')
