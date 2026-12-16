// Neptune Avenue. The two halves of each staircase are separated by a
// pair of doors. The west row and the separate exit on the east flank
// the path between both flights. The sole platform serves both directions.
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {concourse,concourseStair,enclosedHall,stationBooth} from './outdoor-concourse.ts'
import {bents} from './jerome-steel.ts'
import {cage,fence,turnstiles,ticketMachine} from './bergen-control.ts'
import {gateArrow,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {drop,green,iron,ivory,type House} from './mcdonald-plan.ts'
import {streetArms,streetV} from './mcdonald-street.ts'

const ticket:House={street:'Neptune Av & West 6 St',v:-3.973,front:1,
  stairs:[[-7.11,6.57,-1],[-7.4,-7.54,-1]]}
const floor=avenue(-drop),width=5.209,length=15.242,well=9.467,east=3.212,west=-2.665

function access(ctx:BayContext,line:Line){
  const {b,deck}=ctx,x=(deck.left+deck.right)/2
  const gate=gateArrow(b,ticket.street,0,false)
  const trains=wayfinding(b,'Manhattan & Coney Island','F')
  for(const k of [-1,1]){
    concourseStair(ctx,drop,k*well,k,x,2.153,gate,trains,green)
    const o=ctx.openings.at(-1)!
    line.flights.push({ctx,o,from:0,to:-drop})
    // Open glazed leaves fold back against the sides of the mid-landing.
    const {along}=concourse(ctx,drop)
    const door=along(k*well,0,k)
    const h=drop/2
    door.box('column',.484,0,h+2.192,2.178,.178,.114,green)
    door.box('steel',.46,0,h+.006,1.975,.012,.122,0xbab5ad)
    for(const s of [-1,1]){
      const x=s*.897
      door.box('column',.484,x,h+1.053,.093,2.107,.115,green)
      door.box('paint',0,x,h+.375,.072,.723,.951,ivory)
      door.box('steel',0,x,h+.133,.078,.211,.951,0xa29e96)
      door.box('glass',0,x,h+1.378,.037,1.289,.924,0xa1b9b7)
      for(const j of [-1,0,1])door.box('column',j*.439,x,h+1.071,.083,2.053,j?.091:.038,ivory)
      for(const y of [.745,1.338,2.063])door.box('column',0,x,h+y,.084,.07,.939,ivory)
      door.box('steel',-.371,x-s*.065,h+1.026,.078,.294,.043,0xb7b3a8)
    }
  }
}

export function neptuneHouse(ctx:BayContext){
  const {along,out}=concourse(ctx,drop)
  enclosedHall(ctx,drop,{start:-length,end:length,left:-width,right:width,
    door:[[-1,streetV(ticket),3.178],[1,streetV(ticket),3.178]],color:green,pane:0xabbdba,base:ivory})
  for(const k of [-1,1])streetArms(ctx,ticket,k,width)
  bents(ctx,[-13.462,-4.349,4.349,13.462],4.919,5.453,drop)
  stationBooth(out(-3.968,-4.053,-1),0,0,0x284464)
  // White painted cross beams with paired connection plates and rivets
  // frame the long strip lights at the foot of each flight.
  for(const v of [-2.916,0,2.916]){
    const frame=along(v,0)
    frame.box('column',0,0,2.556,6.148,.302,.111,ivory)
    for(const y of [2.428,2.683])frame.box('column',0,0,y,6.151,.041,.295,ivory)
    for(const s of [-1,1])for(const k of [-1,1]){
      frame.box('column',k*.069,s*1.937,2.566,.346,.245,.042,0xc0c0af)
      for(const u of [-1,1])for(const y of [2.493,2.626])
        frame.box('steel',k*.093,s*1.937+u*.122,y,.039,.042,.029,0x787e77)
    }
  }
}

function control(state:Layout,b:Batch){
  cuts(state,-drop)
  state.rooms.push(box(floor,-12.811,12.811,west+.156,east-.117))
  state.blocks.push(box(floor,-length,length,west-1,west+.811),
    box(floor,3.677,5.271,east-.782,east+.828))
  run(state,b,floor,()=>{
    turnstiles(b,-1.3455,west,-1,3)
    fence(b,-length,-1.482,west,-1)
    fence(b,1.482,2.736,west,-1,true)
    fence(b,2.736,length,west,-1)
    ticketMachine(b,5.214,-4.739,1)
    cage(b,4.476,east,1,true)
    fence(b,5.187,length,east,1)
    b.box('paint',-5.177,east,1.36,.144,2.718,17.875,ivory)
    for(let i=0;i<=96;i++){
      const v=3.743-i*.186
      b.box('column',v,east-.074,1.326,.019,2.651,.012,0xbab6a6)
    }
    for(const y of [.107,2.532])b.box('column',-5.177,east-.102,y,.077,.116,17.875,green)
    for(const k of [-1,1]){
      const v=k*2.321,x=east-.11
      b.box('column',v,x,1.116,.08,2.238,1.109,0x385650)
      b.box('paint',v,x-.043,1.09,.032,2.142,.937,0xece9dd)
      b.box('steel',v+.329,x-.079,1.103,.041,.153,.17,0x747b7b)
      b.box('rubber',v,x-.067,1.694,.03,.173,.574,iron)
      b.face(wayfinding(b,'No entry'),v,x-.086,1.695,.546,.159,-HALF)
      const u=k*.667
      b.box('steel',u,x,1.337,.092,1.395,1.152,0x7a7b74)
      b.face(k>0?'ad3':'ad2',u,x-.051,1.336,1.07,1.311,-HALF)
    }
    const face=plate(b,'neptune-both',1110,126,(c,w,h)=>{
      c.fillStyle='#131919';c.fillRect(0,0,w,h)
      label(c,'↖  Manhattan & Queens',294,69,55,538,'white','center')
      label(c,'Coney Island  ↗',866,69,55,397,'white','center')
    })
    b.box('rubber',0,-1.194,2.204,.101,.377,3.334,iron)
    b.face(face,0,-1.249,2.204,3.31,.367,-HALF)
    b.face(gateArrow(b,ticket.street,0,false),0,-1.14,2.204,2.937,.347,HALF)
    for(const k of [-1,1])b.box('steel',k*1.482,-1.194,2.516,.033,.368,.037,green)
  })
  return [{axis:floor,a:-9.813,z:9.813,lanes:[1.786],spacing:1.084}]
}

export const neptune:Crossing={
  tracks:{F39:{service:'F',grid:avenue(0)}},access,
  parts:[{name:'Neptune Av & W 6 St',make:control}]
}
