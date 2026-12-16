// The three large elevated stations. Distances run toward Pelham Bay,
// with the origin halfway between the two staggered platform centers.
import type {Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {smoothstep} from '../lines.ts'
import {avenue,roomFrame,type Line,type Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {cuts} from './paid-wells.ts'
import {landingCut} from './hub-paid.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {moss} from './pelham-el-plan.ts'

export const circle=338.75*.0254,bay=29.5*.3048
export const lane=1.097-atlasGround('604')
export const doubleStairs=[-21.17,-2.13],landing=1.013
type House={
  start:number;end:number;left:number;right:number;drop:number;street:number;exit:string
  stairs:[d:number,k:number][];gate:number;lift:number;x:number
}
export const big:Record<string,House>={
  '608':{start:-52.833,end:31.475,left:-7.91,right:7.91,drop:4.497,street:circle,exit:'Hugh J Grant Circle',
    stairs:[[-23.92,-1],[-3.42,1],[20.548,1]],gate:6.949,lift:8.473,x:4.014},
  '604':{start:-21.461,end:31.547,left:-9.434,right:9.434,drop:14.8*.3048,street:lane,
    exit:'Westchester Av & Lane Av',stairs:[[-13.616,-1],[12.978,1]],gate:24.017,lift:.066,x:7.793},
  '601':{start:22.739,end:95.127,left:-8.844,right:9.911,drop:176*.0254,street:bay,
    exit:'Westchester Av & Bruckner Blvd',stairs:[[31.711,-1],[46.357,1]],gate:82.119,lift:74.027,x:0}
}

export function cars(id:string){
  const {lift,street,drop,x}=big[id]
  const list=(id==='601'?[0]:[-1,1]).map(s=>({
    d:lift,x:x*s,s,code:s===0?'EL122':id==='608'?s>0?'EL521':'EL522':s>0?'EL513':'EL514',
    base:id==='608'?street:drop,cap:0,third:id==='608',k:id==='601'?-1:1
  }))
  // Lift doors at these street landings open onto small sidewalks beside
  // the accessible fare aisle. The adjacent street stairs are scenic.
  if(id!=='608')list.push(id==='601'?
    {d:80.571,x:7.653,s:0,code:'EL121',base:street,cap:drop,third:false,k:1}:
    {d:18.451,x:-12.539,s:0,code:'EL512',base:street,cap:drop,third:false,k:1})
  return list
}

function motor(ctx:BayContext,line:Line,d:number,k:number,v:number){
  const {b,north,labels,deck,id,f}=ctx
  const {drop,street}=big[id],through=id==='608'
  const rise=through?street:drop,code=through?'ES111':'ES121'
  const {origin,x}=concourse(ctx,0)
  const low={...ctx,f:f-rise,y:f-rise+2.691}
  const q=accessBay(b,origin,x(v),low.f,low.y,north,labels,moss,false,deck.uptown,true,true)
  const name=through?'Manhattan':'Trains'
  q.escalator(d,k,code,rise,0,1.782,undefined,false,name,through?17.902:10.155)
  const o:Opening={...q.openings[0],opening:'down'}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:-rise})
  guard(ctx,o)
  header(ctx,o,wayfinding(b,'No Entry','',code),true)
  header(low,o,wayfinding(b,name,'6',code),false)
  for(const u of [o.l,o.r]){
    b.sweep('column',o.a,o.z,[[u,low.f],[u,low.f+.353],[u,f-.122]],0xd8d6c9)
    for(const y of [low.f+.317,low.f+1.145,f-.19])
      b.sweep('steel',o.a,o.z,[[u+.019,y],[u+.019,y+.081]],moss)
  }
  const at=o.ascent!>0?o.z:o.a
  b.box('paint',at,x(v),f-rise/2,1.76,rise-.1,.114,moss)
}

const lower=new WeakMap<Batch,Opening[]>()
export function belowHoles(ctx:BayContext){return lower.get(ctx.b)??[]}

function eitherSide(ctx:BayContext,line:Line){
  const {b,north,f,labels}=ctx,{drop,street}=big['608']
  const {origin,x}=concourse(ctx,0)
  const upper={...ctx,f:f-drop,y:f-drop+2.713}
  const lowerFloor={...ctx,f:f-street,y:f-street+3.335}
  const wells:Opening[]=[]
  for(const d of doubleStairs)for(const s of [-1,1]){
    const k=d< -12?-1:1
    const q=accessBay(b,origin,x(s*landing),upper.f,upper.y,north,labels,0x425378,false,false,true,true)
    q.stair(d,k,1.943,'',street-drop,0,true)
    const o=q.openings[0]
    wells.push(o)
    header(upper,o,gateArrow(b,'Hugh J Grant Circle',0,true),true)
    header(lowerFloor,o,wayfinding(b,'All trains','6'),false)
    line.flights.push({ctx,o,from:-drop,to:-street,axis:line.axis})
  }
  lower.set(b,wells)
}

function access(ctx:BayContext,line:Line){
  const {id,b,deck}=ctx,{drop,exit,stairs,x:v}=big[id]
  const s=deck.uptown?1:-1,{x,rect}=concourse(ctx,0)
  const title=gateArrow(b,exit,0,true)
  const lower=id==='601'?wayfinding(b,'Manhattan','6'):routeHeader(ctx,'Pelham Bay Park','Manhattan','6')
  for(const [d,k] of stairs){
    concourseStair(ctx,drop,d,k,x(s*v),id==='604'?1.797:1.982,title,lower,moss)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  }
  for(const car of cars(id)){
    if(car.cap||car.s&&car.s!==s)continue
    const {d,x:v}=car,r=rect(d-1.333,d+1.333,v-1.301,v+1.301)
    ctx.openings.push({...r,opening:'both'})
    ctx.blocks.push(r)
  }
  if(id==='608'&&s<0){
    eitherSide(ctx,line)
    motor(ctx,line,-41.728,-1,-v)
  }
  if(id==='601'){
    const staff=rect(-79.824,-68.703,-.918,.918)
    ctx.openings.push({...staff,opening:'up'})
    ctx.blocks.push(staff)
    motor(ctx,line,61.258,1,0)
  }
}

function lifts(state:Layout,b:Batch){
  const {id}=state.main,{drop}=big[id]
  for(const {d,x,s,k,code,third,base,cap} of cars(id)){
    const axis=roomFrame(x,d+k*1.245,-base,k===1?Math.PI:0)
    const labels=third?['Hugh J Grant Circle','Crossunder',s>0?'Pelham Bay Park 6':'Manhattan 6']:undefined
    installLift(state,b,{axis,code,width:2.137,depth:2.49,door:1.182,
      rise:base-cap,through:true,startUp:true,glazed:true,
      intermediate:third?[{height:base-drop,through:true}]:undefined,labels})
    for(const h of new Set([base,drop,cap])){
      if(!h)continue
      state.blocks.push(box(avenue(-h),d-1.283,d+1.283,x-1.272,x+1.272))
    }
    if(cap)state.rooms.push(box(avenue(-base),d+1.121,d+5.665,x-1.937,x+1.937))
  }
}

function control(state:Layout,b:Batch){
  const {main}=state,{id}=main
  const {drop,street,start,end,left,right,gate}=big[id]
  const hall=avenue(-drop)
  cuts(state,-drop)
  state.rooms.push(box(hall,start+.144,end-.144,left+.143,right-.143))
  lifts(state,b)
  if(id==='608'){
    const ground=avenue(-street)
    cuts(state,-street)
    state.rooms.push(box(ground,-49.5,15.534,-7.632,7.632))
    for(const q of main.flights){
      if(q.o.motor)state.blocks.push({...q.o,axis:{...main.axis,h:-drop}})
      if(q.axis){
        landingCut(state,main,q)
        landingCut(state,main,{...q,from:q.to,to:q.from})
      }
    }
    for(const s of [-1,1]){
      state.blocks.push(box(ground,-24.443,-2.363,s*(gate-.761),s*8.344))
      for(const d of [-50.38,-29.716,-6.361,5.682,18.361,30.385])
        state.blocks.push(box(ground,d-.319,d+.319,s*6.561-.346,s*6.561+.346))
    }
    state.blocks.push(box(ground,-23.091,-20.552,3.404,6.288),
      box(ground,-49.581,-38.291,-1.556,7.706))
    return [
      {axis:hall,a:start+1.57,z:end-1.471,lanes:[-6.176,6.176],spacing:15.12},
      {axis:ground,a:-18.904,z:5.616,lanes:[-4.588],spacing:12.05}
    ]
  }
  state.blocks.push(box(hall,gate-.741,end,left,right))
  if(id==='604'){
    state.rooms.push(box(hall,12.533,22.731,-14.116,-8.712))
    state.blocks.push(box(hall,19.486,22.152,4.147,6.638))
    return [{axis:hall,a:start+2.193,z:gate-2.114,lanes:[-1.347,1.347],spacing:11.443}]
  }
  state.blocks.push(box(hall,76.934,79.418,-6.271,-3.765),
    box(hall,48.937,63.122,-8.854,-5.728))
  return [{axis:hall,a:start+2.173,z:76.017,lanes:[-3.184,3.184],spacing:12.742}]
}

export const pelhamLifts:Crossing[]=Object.entries(big).map(([id,{exit,drop}])=>({
  tracks:{[id]:{service:'6',grid:avenue(0)}},access,parts:[{name:exit,make:control}],
  daylight(p){return {outside:(id==='608'?.356:.519)+
    (id==='608'?.644:.481)*smoothstep(-drop,-1.172,p.h),sky:1}}
}))
