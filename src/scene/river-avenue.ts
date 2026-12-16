// 161 Street. The River Avenue transfer and Walton Avenue fare control
// are separate below ground. Above ground the extra IRT exit serves
// game traffic and has no paid path to the Concourse Line.
import {bronx} from '../nyc-mixed-stations.ts'
import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Line,position,roomFrame} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {mixed,track,panel} from './mixed-station.ts'
import {cuts,wells,stationLifts} from './paid-wells.ts'
import {installLift} from './hub-lift.ts'
import {axis} from './outdoor-frame.ts'
import {brokenTablet} from './river-slide.ts'
import {girders,lobby} from './paid-halls.ts'
import {box,run,at} from './hub-room.ts'
import {linkHall} from './hub-paid.ts'
import {gateArrow,plate,transferFace} from './union-signs.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {yankeeAccess,yankeeEscalators,yankeeRooms,riverDrop,jeromeRise,esFoot,esCentre,
  woodlawnLift,brooklynLift,well} from './outdoor-yankee.ts'

const irt=track(bronx,'414','4'),ind=track(bronx,'D11','D')
const high=irt.grid.h-riverDrop,low=high-jeromeRise,ceil=2.676
const amber=0xce8937,ivory=0xf4e8c9,green=0x27604f
export const concourse={...ind.grid,h:low},river={...irt.grid,h:low},jerome={...irt.grid,h:high}

function stairs(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(ctx.id==='414'){
    const begin=ctx.openings.length
    yankeeAccess(ctx)
    for(const o of ctx.openings.slice(begin)){
      line.flights.push({ctx,o,from:line.axis.h,to:high,lift:o.rise?undefined:up?'EL132':'EL133'})
    }
    return
  }
  const title=up?'Bedford Park & Norwood':'Manhattan & Brooklyn'
  const main=wells(ctx,line,low,ceil,title,'BD','to-414')
  for(const [d,k] of [[-64.07,1],[-40.614,-1],[-10.32,-1],[4.213,1]])main.stairs(d,k,2.165)
  main.ride(-20.283,1,up?'EL135':'EL134',0,2.273,2.354)
  const part=wells(ctx,line,low,ceil,title,'BD',undefined,'Walton Av')
  part.stairs(62.123,-1,2.143)
  part.stairs(82.523,1,2.143)
}

function mezzanines(state:Layout,b:Batch){
  const line=state.lines.get('D11')!,q=concourse
  const west=box(q,-78.42,14.205,-12.911,12.911)
  const east=box(q,52.135,93.876,-12.24,12.24)
  const side=(d:number)=>({holes:cuts(state,low,(l,t)=>{
    const o=t.o
    const p=position(l.axis,(o.a+o.z)/2,(o.l+o.r)/2)
    return (p.u>46)===(d>0)
  }).holes})
  lobby(state,b,line,west,ceil,{...side(-1),band:amber,lights:[-11.483,-6.829,-1.61,1.61,6.829,11.483],
    warm:true,breaks:[-56.207,-27.74,.262],open:[
      {k:1,d:-30.274,w:12.311,lanes:5,exit:'161 St & River Av'},
      {k:-1,d:-27.74,w:3.52}
    ]})
  lobby(state,b,line,east,ceil,{...side(1),band:amber,lights:[-10.56,-5.021,-1.78,1.78,5.021,10.56],
    warm:true,breaks:[72.16],open:[{k:2,d:0,w:11.59,lanes:4,exit:'161 St & Walton Av'}]})
  for(const room of [west,east]){
    girders(state,b,line,room,ceil,amber,[-5.781,-2.692,2.692,5.781],room.a+4.816,6.096,4)
  }
  run(state,b,q,()=>{
    // The ochre band at platform level expands into a field of gold
    // tiles around the stair mouths, with a dark horizontal border.
    const tiles=plate(b,'river-gold',512,512,(p,w,h)=>{
      p.fillStyle='#7c5d31';p.fillRect(0,0,w,h)
      for(let i=0;i<12;i++)for(let j=0;j<12;j++){
        p.fillStyle='hsl(41 71% '+(56+Math.sin(i*j*74+j)*2.6)+'%)'
        p.fillRect(i*w/12,j*h/12,w/12-1.5,h/12-1.4)
      }
    })
    const split=-51.742
    brokenTablet(axis(b,b.coord(split,west.r,0),b.coord(split,west.r-1,0)),tiles)
    state.blocks.push(box(q,split-4.159,split+4.159,west.r-.274,west.r))
    // The repainted concrete coffers between the two western stair
    // banks run across the tracks. Holes resume at the next bent.
    for(let i=9;i<19;i++){
      const d=west.a+4.816+1.524*i
      b.box('paint',d+.762,0,ceil-.014,25.68,.035,1.462,0xe8dfd2)
      if(i%4)b.box('paint',d,0,ceil-.081,25.633,.152,.167,0xd8d1c6)
      for(const x of [-8.966,8.966]){
        b.box('steel',d+.331,x,ceil-.197,4.257,.093,.277,0x8f8b82)
        b.box('lamp',d+.331,x,ceil-.253,4.142,.037,.18,0xfff9e8)
      }
    }
    for(const s of [-1,1]){
      // The outboard side of each entrance has a solid tiled return.
      // Leave the steel rails on the side facing the ticket gates.
      const x=s*9.839
      for(const d of [-64.07,-40.614,-10.32,4.213,62.123,82.523]){
        b.box('cement',d,x,1.302,.127,2.622,8.428,0xb5783e)
        state.blocks.push(box(q,d-4.214,d+4.214,x-.072,x+.072))
        for(const k of [-1,1]){
          for(let i=-1;i<=1;i++)b.face(tiles,d+2.792*i,x+k*.071,1.334,2.798,2.256,k*HALF)
          b.box('paint',d,x+k*.068,.099,.025,.202,8.414,0x4b4135)
          for(const h of [2.457,2.584])b.box('paint',d,x+k*.07,h,.029,.035,8.411,0x4a3b26)
        }
      }
      // Small returns at the end of the IND ticket halls.
      for(const [d,v] of [[west.z-.033,-1],[east.a+.033,1]]){
        for(let i=0;i<3;i++)b.face(tiles,d,s*(6.93+i*1.905),1.368,1.905,2.214,v>0?Math.PI:0)
        for(const h of [.227,2.469])b.box('paint',d,s*8.844,h,5.766,.083,.061,ivory)
      }
    }
    const four=wayfinding(b,'Woodlawn & Manhattan','4')
    const gate=gateArrow(b,'161 St & River Av',0,true)
    panel(b,-56.207,0,ceil,3.465,four,gate)
    panel(b,-27.74,0,ceil,3.719,plate(b,'river-four-L',1324,218,transferFace('Trains','4',-1)),
      plate(b,'river-four-R',1324,218,transferFace('Trains','4',1)))
    panel(b,.262,0,ceil,3.417,gate,four)
    panel(b,72.16,0,ceil,3.481,gateArrow(b,'161 St & Walton Av',0,false),wayfinding(b,'Trains','BD'))
  })
  return [{axis:q,a:west.a+4,z:west.z-3,lanes:[-1.061,1.061],spacing:8.923},
    {axis:q,a:east.a+3,z:east.z-4,lanes:[-.89],spacing:8.565}]
}

function escalators(state:Layout,b:Batch){
  const line=state.lines.get('414')!,ctx=line.ctx[0]
  const {rooms,blocks}=yankeeRooms(ctx)
  const upper={...line.axis,h:high}
  for(const room of rooms)state.rooms.push({...room,axis:upper})
  for(const block of blocks)state.blocks.push({...block,axis:upper})
  cuts(state,high)
  state.rooms.push(box(irt.grid,-78.125,-57.311,-13.176,-9.233))
  for(const o of yankeeEscalators(ctx)){
    // An explicit axis keeps the escalator clear of the platform above.
    line.flights.push({ctx,o,axis:line.axis,from:low,to:high})
  }
  const q=river,l=3.158
  const turn=box(q,esFoot,16.741,l,16.227)
  const returnLeg=box(q,-3.821,esFoot,l,9.703)
  const machine=box(q,5.004,esFoot,13.389,16.227)
  const mid=(l+9.703)/2
  lobby(state,b,line,turn,ceil,{lights:[4.868,9.016,12.197,15.462],band:green,breaks:[esFoot+.581],
    open:[{k:-2,d:mid,w:9.703-l},{k:-2,d:esCentre,w:3.583},{k:-2,d:14.808,w:2.838}]})
  lobby(state,b,line,machine,ceil,{lights:[15.759],band:green,
    open:[{k:2,d:14.808,w:2.838}]})
  state.blocks.push(box(q,5.391,8.178,13.368,15.648))
  const shaft=box(q,...well(woodlawnLift))
  lobby(state,b,line,returnLeg,ceil,{above:[shaft],lights:[3.83,6.366,9.063],band:amber,breaks:[1.529],
    open:[{k:-2,d:4.876,w:3.436},{k:2,d:mid,w:9.703-l}]})
  linkHall(state,b,[at(concourse,-29.5,-12.911),at(concourse,-25.98,-12.911),
    at(q,-3.821,6.594),at(q,-3.821,l)],low,ceil,undefined,undefined,amber)
  run(state,b,q,()=>{
    const {d,x,code}=woodlawnLift
    accessBay(b,d,x,0,ceil,1,ctx.labels,green,false,true,false,true)
      .elevator(0,-1,code,0,2.537,2.49,'4 mezzanine & Woodlawn',true)
    state.blocks.push(shaft)
    panel(b,1.529,5.421,ceil,3.315,wayfinding(b,'Woodlawn & Manhattan','4'),wayfinding(b,'Bedford Pk & Manhattan','BD'))
    panel(b,esFoot+.581,esCentre,ceil,3.123,wayfinding(b,'E 161 St & River Av'),
      wayfinding(b,'Woodlawn & Manhattan','4'))
    for(const k of [-1,1]){
      const x=esCentre+k*1.787
      b.box('paint',esFoot-.463,x,1.302,.121,2.763,1.243,ivory)
    }
    b.box('paint',esFoot-.482,esCentre,2.755,3.734,.162,1.17,green)
  })
  return [{axis:jerome,a:-23.619,z:-2.74,lanes:[1.93],spacing:5.744},
    {axis:jerome,a:-78.641,z:-55.274,lanes:[-1.892],spacing:7.931}]
}

// EL132 serves the B/D passage, IRT control and northbound 4. The
// passage and the platform both open north, the fare floor opens south.
// EL133 begins at the IRT fare floor on the other side of River Avenue.
function cars(state:Layout,b:Batch){
  stationLifts(state,b)
  for(const car of [woodlawnLift,brooklynLift]){
    const {d,x,code}=car,east=car===woodlawnLift,k=east?-1:1
    const p=position(east?river:jerome,d-k*1.245,x)
    const axis=roomFrame(p.u,p.v,p.h,Math.atan2(jerome.s*k,jerome.c*k))
    installLift(state,b,{code,axis,rise:irt.grid.h-p.h,depth:2.49,width:2.137,door:1.182,
      through:!east,startUp:state.main.id==='414',intermediate:east?[{height:jeromeRise,through:true}]:[],
      labels:east?['B D mezzanine','4 mezzanine','Woodlawn 4']:undefined})
  }
  // Glazed shaft between the underground landing and the bottom of the
  // elevated IRT fare floor. The platform tower belongs to yankeeAccess.
  run(state,b,river,()=>{
    const {d,x}=woodlawnLift
    const h=jeromeRise-ceil,y=ceil+h/2
    for(const k of [-1,1]){
      b.box('glass',d,x+k*1.222,y,.091,h,2.488,0x748988)
      b.box('glass',d+k*1.244,x,y,2.458,h,.085,0x748988)
      for(const s of [-1,1])b.box('column',d+k*1.232,x+s*1.176,y,.192,h,.185,green)
      for(let j=0;j<=4;j++){
        const u=ceil+j*h/4
        b.box('column',d,x+k*1.231,u,.132,.119,2.522,green)
        b.box('column',d+k*1.254,x,u,2.523,.119,.11,green)
      }
    }
  })
  return []
}

export const riverAvenue:Crossing={
  tracks:{'414':irt,D11:ind},access:stairs,...mixed(bronx,['414']),
  parts:[
    {name:'Walton Avenue and 161 Street',make:mezzanines,show:p=>p.h<10.367},
    {name:'River Avenue escalators',make:escalators,show:p=>p.h>3.189&&p.h<17.368},
    {name:'River Avenue elevators',make:cars}
  ]
}

