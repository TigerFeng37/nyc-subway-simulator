// R115 is the single Broadway fare control. The two escalators run under
// most of the hall, flanking the branched stair in longitudinal section.
import type {Batch} from './geometry.ts'
import {PI} from './geometry.ts'
import {avenue,street,type Layout} from './hub-plan.ts'
import {block,box,blade,room,run,side,strip} from './hub-room.ts'
import {crossing,landing,roof} from './downtown-access.ts'
import {exposedWell} from './atlas-service-stairs.ts'
import {across} from './nyc-sign-placement.ts'
import {ticketMachine,pickets,rotors,turnstiles} from './verdi-gates.ts'
import {booth} from './atlas-stack-gates.ts'
import {controlEntry,gateArrow,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {helpPoint,litterBin} from './nyc-furniture.ts'
import {broadway,split,parkV} from './wtc-plan.ts'

const x=-parkV,rim=4.668,fare=108.39,obverse=2.443
const axis=street(broadway)
const blue=0x2a4565,cream=0xd4cfc1
function pier(b:Batch,d:number,u:number){
  b.box('column',d,u,roof/2,.303,roof,.286,blue)
  for(const k of [-1,1]){
    b.box('column',d+k*.147,u,roof/2,.329,roof,.024,blue)
    for(let j=0;j<4;j++)b.rivet(d+k*.161,u+.094,1.391+j*.127,0x375376,k*PI/2,.014,.011)
  }
  b.box('column',d,u,.113,.352,.226,.341,0x33435b)
  b.box('column',d,u,roof-.218,.364,.151,.371,cream)
}

function controls(state:Layout,b:Batch){
  const ctx=state.lines.get('228')!.ctx[0],end=fare+7.338
  const exit=gateArrow(b,'Park Place & Broadway',0,false)
  const pub=box(axis,fare,end,x-rim,x+rim)
  // The fare line is the explorable boundary. Behind it the passage
  // turns north, then east up the last flight along Park Place.
  room(state,b,pub,roof)
  block(state,pub)
  for(const k of [1,2])side(state,b,pub,k,roof,[],0x9a875d)
  side(state,b,pub,-1,roof,[[111.144,114.433]],0x9a875d)
  const neck=box(avenue(broadway),parkV+rim,parkV+12.696,111.144,114.433)
  room(state,b,neck,roof)
  for(const k of [-1,2])side(state,b,neck,k,roof,[],0x9a875d)
  side(state,b,neck,1,roof,[[parkV+10.391,neck.z]],0x9a875d)
  run(state,b,neck.axis,()=>{
    strip(b,neck.a,neck.z,112.781,roof)
    for(let i=0;i<6;i++){
      const h=.169*(i+1)
      b.box('base',neck.z-1.723+i*.292,112.788,h/2,3.289,h,.297,0xaaa296)
      b.box('paint',neck.z-1.824+i*.292,112.788,h+.004,3.289,.008,.072,i===0||i===5?0xe4b030:0x4f4d48)
    }
  })
  run(state,b,axis,()=>{
    const u=-(neck.z-1.152)
    for(let i=0;i<13;i++){
      const h=1.014+.169*(i+1)
      b.box('base',114.583+i*.295,u,h/2,2.305,h,.296,0x9b9083)
      b.box('steel',114.478+i*.295,u,h,2.302,.019,.068,0x5b5c58)
    }
    for(const s of [-1,1]){
      b.box(porcelain(b),116.421,u+s*1.193,2.1,.084,4.205,3.975,0xeeeadd)
      b.rod('steel',b.coord(114.344,u+s*.984,1.941),b.coord(118.227,u+s*.984,4.127),.032,0xc4bfb4)
    }
    b.box('lamp',118.31,u,3.558,2.303,1.688,.126,0xfff8de)
    // Closed former building connection. Keep it visually recessed.
    b.box('rubber',end-.055,x+2.377,1.239,2.496,2.478,.103,0x3b3c3d)
    for(let i=0;i<22;i++)b.box('steel',end-.109,x+2.377,.079+i*.107,2.294,.097,.033,0x777773)
    for(let i=0;i<3;i++){
      const h=.174*(i+1)
      b.box('base',end-.957+i*.294,x+2.377,h/2,2.501,h,.297,0x92918b)
      b.box('paint',end-1.044+i*.294,x+2.377,h+.005,2.499,.011,.084,0xedb923)
    }
    for(const k of [-1,1])strip(b,fare,end,x+k*2.184,roof)
    turnstiles(b,fare,1,3,x)
    pickets(b,fare,x-rim,x-3.963,0,roof)
    pickets(b,fare,x-2.668,x-1.357,0,roof)
    pickets(b,fare,x+2.816,x+rim,0,roof)
    // Stainless full-height exit, with no fare reader.
    rotors(b,fare,[x+2.099],true)
    for(const s of [-1,1])pier(b,fare,x+s*1.436)
    blade(b,fare-.323,x,roof,2.689,exit,controlEntry(b,'23','',9))
    const tag=plate(b,'park-place-exit',368,145,(p,w,h)=>{
      p.fillStyle='#c13228';p.fillRect(0,0,w,h)
      label(p,'Exit',w/2,h/2,108,w-21,'#fff','center')
    })
    b.box('column',fare,x+2.095,2.576,.873,.353,.102,0x202324)
    b.face(tag,fare-.056,x+2.095,2.576,.847,.322,0)
    litterBin(b,fare-1.367,x+2.386,0)
    block(state,box(axis,fare-1.668,fare-1.066,x+2.086,x+2.686))
    helpPoint(b,fare-2.343,x+rim-.154,0,-1)
    block(state,box(axis,fare-2.494,fare-2.191,x+rim-.279,x+rim))
    for(const d of [111.179,113.158])pier(b,d,x-1.446)
    for(const u of [x-1.784,x-2.607])ticketMachine(b,end-.273,u,1)
  })
  run(state,b,avenue(broadway),()=>{
    booth({...ctx,b},parkV-.358,112.497,-1,0,'R115')
  })
  // Face the reader into the unpaid area.
  run(state,b,{...axis,s:-1},()=>rotors(b,-fare,[-x+3.316]))
}

export function broadwayLobby(state:Layout,b:Batch){
  const line=state.lines.get('228')!
  const lower=box(street(split),66.643,80.689,x-3.838,x+3.838)
  for(const k of [-1,1])crossing(state,b,line,lower.axis,77.482,x+k*obverse,-1,broadway,{
    street:'Broadway & Park Place',returnName:'Park Place',returnRoutes:'23',width:1.966})
  landing(state,b,lower)
  for(const k of [1,-1,2,-2])side(state,b,lower,k,roof,[],0x93815e)
  run(state,b,lower.axis,()=>{
    for(const k of [-1,1])strip(b,lower.a,lower.z,x+k*1.194,roof)
    for(const d of [67.682,71.462,75.424,79.542])b.box('lamp',d,x,roof-.099,2.221,.085,.188,0xfffae9)
  })
  const upper=box(axis,51.506,fare,x-rim,x+rim)
  const wells=line.flights.flatMap(q=>{
    if(q.to!==broadway)return []
    const {a,z,l,r}=exposedWell({...q.o,opening:'down'})
    const cut=box({...q.axis??line.axis,h:broadway},a,z,l,r)
    block(state,cut,.269)
    return [cut]
  })
  room(state,b,upper,roof,wells)
  for(const k of [-1,1,-2])side(state,b,upper,k,roof,[],0x92805f)
  run(state,b,axis,()=>{
    // The two rows of blue piers follow the upper escalator rails.
    // The central stair pair occupies the side aisles in the middle.
    for(const k of [-1,1])for(const d of [53.972,59.305,63.873,68.445,73.017,77.589,82.161,86.733,91.305,95.877,100.449,105.021]){
      const edge=x+k*(d>68&&d<78?1.051:1.464)
      pier(b,d,edge)
      block(state,box(axis,d-.162,d+.162,edge-.166,edge+.166))
    }
    for(const k of [-1,1]){
      const u=x+k*1.464
      b.box('paint',(fare+upper.a)/2,u,roof-.129,.343,.257,fare-upper.a,cream)
      for(const w of [.231,.338,.433])b.pipe('steel',upper.a,fare,u+k*w,roof-.232,.043,0xafa89a)
    }
    for(let d=upper.a+.492;d<fare;d+=2.286){
      b.box('paint',d,x,roof-.112,2*rim,.225,.179,cream)
      for(const k of [-1,0,1]){
        const u=x+k*3.075
        b.box('column',d,u,roof-.269,2.334,.103,.246,0x5f5d5b)
        for(const s of [-1,1])b.box('lamp',d+s*.052,u,roof-.339,2.28,.06,.087,0xfff6e6)
      }
    }
    const clock=line.ctx[0].deck.panels.clock
    b.ownSign(clock)
    across(b,{d:103.713,x,roof,floor:0,width:1.845,height:.365},undefined,clock,true)
    for(const d of [65.746,84.936,97.318])blade(b,d,x,roof,2.443,
      gateArrow(b,'Park Place & Broadway',0,false),wayfinding(b,'via platform','23ACE','',true))
  })
  controls(state,b)
}
