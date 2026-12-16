// 3 Av has two separate control areas on the platform level. There is
// no active crossover or surviving connection to the Third Avenue El.
import {atlasGround} from '../nyc-atlas.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,position,roomFrame,type Layout,type Line} from './hub-plan.ts'
import {box,side,strip,run,skin,corners} from './hub-room.ts'
import {type Batch,HALF} from './geometry.ts'
import {pelhamGate,streetFlight} from './pelham-fares.ts'
import {streetCar,cabDepth} from './pelham-car.ts'
import {booth} from './atlas-stack-gates.ts'
import {pickets} from './verdi-gates.ts'
import {gateArrow} from './union-signs.ts'

const exit='3 Av & E 149 St',band=0x802c2b,green=0x497061
const gate=4.776,height=3.312,inset=3.498,clear=inset/2
export function hub149(line:Line,ctx:BayContext){
  const {deck}=ctx,up=deck.uptown,s=up?1:-1
  const rear=position(line.axis,deck.d,deck.inward>0?deck.right:deck.left)
  const center=up?2.411:3.124
  const v=up?-12.56:-9.17,half=center-v+clear
  const limit=up?20.99:16.01,at=limit-Math.abs(rear.u)-cabDepth/2
  const axis=roomFrame(rear.u,center,0,s*HALF)
  const x=s*(half-clear),c=position(axis,at,x)
  const car=up?'EL129':'EL130',cab=roomFrame(c.u,c.v,0,s*HALF)
  return {s,axis,half,offset:center-rear.v,at,gate,cab,car,x,
    depth:at+cabDepth+.49,rise:atlasGround('221')-ctx.f}
}
type Hub=ReturnType<typeof hub149>
function access(ctx:BayContext,line:Line){
  const {half,offset,car}=hub149(line,ctx)
  ctx.fare(offset,exit,2*half,car,true)
}

// The old Bx55 transfer bank was gated off after paper transfers
// ended. Keep the desk, unlit aluminium units and welded fence.
function bus(state:Layout,b:Batch,q:Hub){
  const {half,s,axis}=q
  const x=-s*(half-1.061),d=gate-.328
  booth({...state.main.ctx[0],b},d,x,s,0,'Closed')
  state.blocks.push(box(axis,d-1.051,gate,-s*half,x+s*2.993))
  for(let j=0;j<=2;j++){
    const u=x+s*(1.163+j*.759)
    b.box('steel',d,u,.491,.231,.982,1.132,0x747877)
    b.box('rubber',d,u,.955,.238,.107,1.162,0x363334)
    if(j<2)for(let k=0;k<3;k++){
      const t=k*Math.PI*2/3
      b.rod('chrome',b.coord(d,u+s*.129,.744),
        b.coord(d+.324*Math.sin(t),u+s*.642,.46+.291*Math.cos(t)),.023,0x787876)
    }
  }
  const end=x+s*2.997
  pickets(b,d-.813,Math.min(x,end),Math.max(x,end),0,2.481)
  b.box('steel',d-.841,(x+end)/2,1.351,2.997,.156,.046,0x81433a)
}

function hall(state:Layout,b:Batch,ctx:BayContext){
  const q=hub149(state.main,ctx)
  const {s,axis,half,at,cab,car,depth,rise}=q
  const room=box(axis,0,depth,-half,half)
  const shaft=box(cab,0,cabDepth,-1.285,1.285)
  skin(state,b,corners(room),0)
  skin(state,b,corners(room),height,[shaft],true)
  state.rooms.push(box(axis,-.795,gate,-half,half),box(axis,gate-.824,at,q.x-clear,q.x+clear))
  const mouth=position(axis,0,-s*clear)
  const center=roomFrame(mouth.u,mouth.v,0,s*HALF)
  pelhamGate(state,b,center,{gate,width:2*half-inset,count:s>0?5:6,exit,
    agent:true,machine:true,lift:true,route:'25'})
  streetCar(state,b,cab,rise,car,exit,'25')
  // Three stair mouths remain visible behind each fare line.
  const stair=2.026,edge=depth-1.531
  for(const k of [-1,1]){
    const p=position(axis,edge,k*half)
    side(state,b,room,k,height,[[edge-stair/2,edge+stair/2]],band)
    streetFlight(state,b,p.u,p.v,0,s*k>0?Math.PI:0,stair,rise,exit)
  }
  const p=position(axis,depth,-s*6.174)
  side(state,b,room,2,height,[[-s*6.174-stair/2,-s*6.174+stair/2]],band)
  streetFlight(state,b,p.u,p.v,0,s*HALF,stair,rise,exit)
  run(state,b,axis,()=>{
    bus(state,b,q)
    const fence=s*(half-inset)
    b.box('steel',(gate+at)/2,fence,1.287,.09,2.574,at-gate,green)
    b.box('glass',(gate+at)/2,fence,1.577,.113,1.402,at-gate,0x719091)
    for(const a of [gate,at])b.box('column',a,fence,1.644,.166,3.288,.157,green)
    for(const k of [-1,1]){
      const x=k*(half-.143)
      b.box('column',0,x,height/2,.203,height,.244,band)
      state.blocks.push(box(axis,-.137,.129,x-.128,x+.128))
    }
    for(let i=-3;i<=3;i++){
      const x=half*i/3.45
      strip(b,.142,i*s===3?at-.079:depth,x,height-.118)
      b.box('column',1.908,x,3.107,.153,.342,3.816,0xebe6cf)
    }
    b.box('column',.111,0,3.329,2*half,.718,.333,band)
    b.box('steel',.111,0,2.971,2*half,.073,.436,band)
    b.box('column',gate,-s*clear,3.051,2*half-inset,.522,.282,green)
    b.box('steel',gate,-s*clear,2.798,2*half-inset,.074,.347,green)
    const board=gateArrow(b,'Elevator to street',0,true)
    b.box('rubber',gate,q.x,2.497,2.635,.47,.131,0x101514)
    b.face(board,gate-.072,q.x,2.497,2.593,.434,0)
    for(const k of [-1,1])b.box('column',gate,q.x+k*.998,2.987,.042,.555,.054,green)
    if(ctx.deck.panels.clock){
      const x=s*3.023
      b.box('rubber',gate,x,2.416,2.497,.499,.141,0x141818)
      b.face(ctx.deck.panels.clock,gate-.079,x,2.416,2.401,.466,0)
    }
  })
  const a=roomFrame(axis.u+s*.931,axis.v,0)
  return {axis:a,a:-half+1.264,z:half-1.264,lanes:[0,s*1.219],spacing:10.616}
}

export const melrose:Crossing={
  tracks:{'221':{service:'2',grid:avenue(0)}},access,
  parts:[{name:exit,make:(state,b)=>state.main.ctx.map(ctx=>hall(state,b,ctx))}]
}
