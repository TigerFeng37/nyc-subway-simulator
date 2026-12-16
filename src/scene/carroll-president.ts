// Smith and President. Both control areas are on the platforms. The
// eastern one had a part-time agent until 2011. The two-way high gate
// on the west is between the two exit-only units.
import {HALF,type Batch} from './geometry.ts'
import {avenue,position,street,type Layout} from './hub-plan.ts'
import {box,run,strip,wall} from './hub-room.ts'
import {cage,fence,turnstiles,ticketMachine} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {streetSteps} from './bergen-street.ts'
import {carrollTiles} from './carroll-tile.ts'
import {wayfinding} from './union-stairs.ts'
import type {BayContext} from './nyc-bay.ts'

const lo=74.21,hi=93.41,y=3.398
export function presidentMouth(ctx:BayContext){
  ctx.fare((lo+hi)/2,'President St & Smith St',hi-lo,undefined,true)
}

function gates(b:Batch,gate:number,s:number){
  const middle=84.346
  if(s>0){
    // North to south. One HEET, three tripods, the two high exits
    // and a second HEET at the southern end of the barrier.
    const start=84.008,last=start+3*.897
    fence(b,lo,77.046,gate,s)
    for(const [i,d] of [77.757,79.179,80.601].entries())cage(b,d,gate,s,i!==0)
    fence(b,81.312,start-.149,gate,s)
    turnstiles(b,start,gate,s,3)
    fence(b,last+.149,88.181,gate,s,true)
    cage(b,88.892,gate,s,false)
    fence(b,89.603,hi,gate,s)
  }else{
    fence(b,lo,middle-3.376,gate,s)
    fence(b,middle-3.376,middle-2.133,gate,s,true)
    for(const j of [-1,0,1])cage(b,middle+j*1.422,gate,s,j!==0)
    fence(b,middle+2.133,hi,gate,s)
  }
  const u=gate-s*.871
  helpPoint(b,hi-1.261,gate-s*.312,0,s)
  b.box('column',middle,u,2.568,.109,.452,2.91,0x20201e)
  b.face(wayfinding(b,'Exit President St & Smith St'),middle,u-s*.061,2.568,2.883,.435,-s*HALF)
  const route=wayfinding(b,s>0?'Manhattan & Queens':'Coney Island & Church Av','FG')
  b.face(route,middle,u+s*.061,2.568,2.883,.435,s*HALF)
  for(const k of [-1,1])b.box('column',middle+k*1.161,u,3.07,.032,.623,.031,0x303936)
}

export function president(state:Layout,b:Batch){
  const axis=avenue(0)
  for(const {deck} of state.main.ctx){
    const s=deck.uptown?1:-1
    const front=position(state.main.axis,deck.d,deck.inward>0?deck.right:deck.left).u
    const gate=front+s*(s>0?2.639:1.941)
    const back=gate+s*8.411
    const a=lo-.19,z=s>0?hi+.751:hi+5.337
    state.rooms.push(box(axis,lo+.041,hi-.041,front-s*.751,gate-s*.867))
    run(state,b,axis,()=>{
      b.sweep('cement',a,z,[[front,0],[back,0]],0x8c897d,1.829)
      b.sweep('cement',a,z,[[front,y],[back,y]],0xd9d4c1,1.524)
      carrollTiles(b,a,z,back,-s,0,y)
      carrollTiles(b,hi,z,front,s,0,y)
      for(const d of [lo,hi]){
        b.box('column',d,front,y/2,.244,y,.254,0x204b42)
        b.box('cement',d,front,.091,.295,.182,.29,0x797673)
      }
      for(let d=a+.282;d<z;d+=2.286)
        b.box('base',d,(front+back)/2,y-.119,Math.abs(back-front),.238,.239,0xe1dbcc)
      for(const x of [front+s*.774,gate+s*1.391,back-s*2.148])
        strip(b,a+.248,z-.248,x,y-.245)
      gates(b,gate,s)
      if(s>0)ticketMachine(b,z-.431,gate+1.923,1)
      if(s<0)streetSteps(b,z-.262,gate-2.041,1)
    })
    for(const v of [a,z])wall(state,b,[front,v],[back,v],0,y,0x245435)
    if(s>0)run(state,b,street(0),()=>{
      streetSteps(b,back-.226,-91.609,1)
      streetSteps(b,back-.226,-76.071,1)
    })
  }
}
