// The five shallow Dual Contracts locals have separate sidewalk
// entrances and control areas on each side. The cut in the platform
// wall, closed end of the fence and positions of both stair returns
// use the same outward-facing axis.
import type {Crossing} from './paid-station.ts'
import {avenue,position,roomFrame,type Layout,type Line} from './hub-plan.ts'
import {box,side,strip,run,skin,corners} from './hub-room.ts'
import {type Batch,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {pelhamGate,streetFlight} from './pelham-fares.ts'
import {streetCar} from './pelham-car.ts'
import {porcelain} from './bmt-ceramic.ts'
import {helpPoint} from './nyc-furniture.ts'

type Entry={center:number;stairs:[number,number];depth:number;count:number;rise?:number;car?:string;closed?:boolean}
type Local={exit:string;band:number;manhattan:Entry;pelham:Entry}
const locals:Record<string,Local>={
  '618':{exit:'Brook Av & E 138 St',band:0x4c714d,
    manhattan:{center:1.905,stairs:[-18.02,21.83],depth:6.434,count:4},
    pelham:{center:-.145,stairs:[-9.95,9.66],depth:8.331,count:3}},
  '617':{exit:'Cypress Av & E 138 St',band:0x517564,
    manhattan:{center:65.79,stairs:[56.59,74.99],depth:6.621,count:3,closed:true},
    pelham:{center:38.211,stairs:[14.69,57.62],depth:5.813,count:3}},
  '616':{exit:'E 143 St & Southern Blvd',band:0xac553b,
    manhattan:{center:-63.215,stairs:[-79.83,-49.74],depth:7.353,count:3,closed:true},
    pelham:{center:-56.87,stairs:[-77.05,-36.69],depth:5.799,count:3}},
  '615':{exit:'E 149 St & Southern Blvd',band:0x7b3034,
    manhattan:{center:23.78,stairs:[9.24,38.32],depth:8.513,count:4,rise:4.9784,car:'EL516'},
    pelham:{center:-.34,stairs:[-16.31,15.63],depth:9.075,count:4,rise:4.8895,car:'EL515'}},
  '614':{exit:'Longwood Av & Southern Blvd',band:0x587061,
    manhattan:{center:30.815,stairs:[16.99,44.64],depth:8.889,count:3},
    pelham:{center:33.915,stairs:[18.6,49.23],depth:6.125,count:3}}
}
const height=3.513,steel=0x4e554f

export function pelhamControls(line:Line,ctx:BayContext){
  const {deck,id}=ctx,up=deck.uptown,s=up?1:-1
  const rear=position(line.axis,deck.d,deck.inward>0?deck.right:deck.left)
  const station=locals[id],entry=up?station.pelham:station.manhattan
  const a=roomFrame(rear.u,entry.center,0,s*HALF)
  const half=entry.car?11.43:9.144
  return {...entry,s,axis:a,half,offset:entry.center-rear.v,
    gate:entry.car?3.873:3.094,exit:station.exit,band:station.band}
}

type Control=ReturnType<typeof pelhamControls>
function access(ctx:BayContext,line:Line){
  const q=pelhamControls(line,ctx)
  ctx.fare(q.offset,q.exit,q.half*2,q.car,true)
}

function returns(state:Layout,b:Batch,q:Control,k:number){
  const {axis,s,depth,rise=4.416,exit,half,center,stairs}=q
  const w=1.971
  const edge=depth-w/2-.333,dir=-s*k
  const p=position(axis,edge,k*half),angle=dir<0?Math.PI:0
  const span=Math.abs(stairs[dir<0?0:1]-center)
  // Extend the return behind the barrier where the sidewalks are
  // further apart, e.g. towards Jackson Avenue at Cypress.
  const passage=Math.max(0,span-half-.274*Math.round(rise/.172))
  const out=roomFrame(p.u,p.v,0,angle)
  if(passage>.001){
    const annex=box(out,0,passage,-w/2,w/2)
    skin(state,b,corners(annex),0)
    skin(state,b,corners(annex),height,[],true)
    for(const t of [-1,1])side(state,b,annex,t,height,[],q.band)
    run(state,b,out,()=>strip(b,0,passage,0,height-.133))
  }
  const foot=position(out,passage,0)
  streetFlight(state,b,foot.u,foot.v,0,angle,w,rise,exit)
  return [edge-w/2,edge+w/2] as [number,number]
}

function shop(state:Layout,b:Batch,q:Control){
  const x=q.half-1.523,d=q.gate-1.221
  state.blocks.push(box(q.axis,d-.114,q.gate+.119,x-1.452,x+1.452))
  // The old shuttered newsstand recesses have been bricked in and
  // tiled over. Retain the header and the narrow steel counter.
  b.box('base',d+.543,x,1.369,2.954,2.738,1.118,steel)
  b.box(porcelain(b),d-.053,x,1.372,2.861,2.663,.091,0xe1dfcf)
  b.box('column',d-.128,x,2.444,2.849,.183,.06,q.band)
  b.box('steel',d-.126,x,.926,2.99,.107,.264,0x87887d)
  for(const k of [-1,1])b.box('steel',d-.083,x+1.423*k,1.329,.074,2.658,.076,steel)
}

function hall(state:Layout,b:Batch,ctx:BayContext){
  const q=pelhamControls(state.main,ctx)
  const {axis,half,gate,count,exit,car,depth,band}=q
  const back=box(axis,0,depth,-half,half)
  const c=position(axis,gate,half-1.756)
  const cab=roomFrame(c.u,c.v,0,q.s*HALF)
  const shaft=car?[box(cab,0,2.49,-1.261,1.261)]:[]
  skin(state,b,corners(back),0)
  skin(state,b,corners(back),height,shaft,true)
  state.rooms.push(box(axis,-.814,gate,-half,half))
  for(const k of [-1,1])side(state,b,back,k,height,[returns(state,b,q,k)],band)
  side(state,b,back,2,height,[],band)
  // The car is recessed alongside the bank, leaving the clear path
  // from the boarding edge to the lift threshold inside the fence.
  const inset=car?3.187:0
  const org=position(axis,0,-inset*.5)
  const bank=roomFrame(org.u,org.v,0,q.s*HALF)
  pelhamGate(state,b,bank,{gate,width:2*half-inset,count,exit,
    agent:true,machine:q.s<0,lift:!!car})
  if(car)streetCar(state,b,cab,q.rise!,car,exit,'6')
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=(half-.311)*k
      b.box('column',.079,x,height*.5,.087,height,.215,steel)
      for(const s of [-1,1])b.box('steel',.081+s*.083,x,height*.5,.366,height,.042,steel)
      state.blocks.push(box(axis,-.118,.218,x-.192,x+.192))
    }
    const cap=2*half-inset
    b.box('column',gate,-inset/2,3.168,cap,.68,.211,steel)
    b.box('steel',gate,-inset/2,2.833,cap,.082,.302,steel)
    const first=half-2.007
    for(const x of [-first,-3.27,0,3.27,first])strip(b,.177,car&&x===first?gate:depth,x,height-.11)
    const x=1.203-half
    helpPoint(b,gate-.806,x,0,-1)
    state.blocks.push(box(axis,gate-.977,gate-.624,x-.18,x+.18))
    if(q.closed)shop(state,b,q)
    for(const k of [-1,1]){
      const x=k*5.329
      b.box('column',depth*.5,x,height-.12,.163,.233,depth,steel)
      b.box('column',depth*.5,x,height-.229,.324,.046,depth,steel)
    }
    const sign=ctx.deck.panels.clock
    if(sign){
      const x=4.816
      b.box('rubber',gate,x,2.475,1.913,.457,.262,0x151b1d)
      b.face(sign,gate-.144,x,2.475,1.836,.412,0)
    }
  })
  const a=roomFrame(axis.u+q.s*.987,axis.v,0)
  const length=half-1.351
  return {axis:a,a:-length,z:length,lanes:[0],spacing:8.11}
}

function halls(state:Layout,b:Batch){
  return state.main.ctx.map(ctx=>hall(state,b,ctx))
}

export const pelhamLocals:Crossing[]=Object.keys(locals).map(id=>({
  tracks:{[id]:{service:'6',grid:avenue(0)}},
  access,parts:[{name:locals[id].exit,make:halls}]
}))
