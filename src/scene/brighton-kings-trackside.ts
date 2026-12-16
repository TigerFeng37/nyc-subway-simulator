// Traces of the older entrances and signal buildings. No route enters the
// structures. In particular the western Avenue M hatch is not an exit.
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run,balustrade} from './hub-room.ts'
import {member} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {directions} from './outdoor-members.ts'
import {wayfinding} from './union-stairs.ts'
import {along} from './sheepshead-embankment.ts'
import {centerRails,locker} from './sheepshead-neck.ts'
import {ground,facing,navy,green,silver} from './sheepshead-plan.ts'

const concrete=0xafa597,rust=0x6a4d3b,old=0x816a5d,steel=0x726f60
const wood=0x766656,cream=0xbcb4a1
const current=0x6d7777

function oldTower(b:Batch,h:number,x:number){
  const d=-152.321,w=3.749,l=5.76
  const a=d-l/2,z=d+l/2
  const y=h+1.628
  b.box('cement',d,x,y/2,w+.476,y,l+.363,old)
  b.box('base',d,x,y,w+.596,.354,l+.522,concrete)
  b.box('cement',d,x,y+1.69,w,3.353,l,old)
  for(const k of directions){
    const edge=x+k*(w/2+.02),side=d+k*(l/2+.06)
    b.sweep(exteriorSkin(b,'brick'),a,z,[[edge,.248],[edge,y+1.123]],0xa87a63,1.404)
    b.sweep(exteriorSkin(b,'siding'),a,z,[[edge,y+2.81],[edge,y+3.367]],cream,1.175)
    b.box('column',d,edge,y+2,l*.012,1.938,l,wood)
    b.box('glass',d,edge+k*.064,y+2.006,.042,1.618,l-.265,0x41626a)
    b.box('glass',side,x,y+2,w-.154,1.618,.066,0x4b6261)
    for(let i=0;i<=6;i++){
      const v=a+.154+i*(l-.308)/6
      b.box('column',v,edge+k*.115,y+2.001,.066,1.734,.071,cream)
      if(i%3===0&&i!==6){
        b.box('paint',v+.45,edge+k*.154,y+1.978,.07,1.634,.84,wood)
        for(const s of directions)b.box('paint',v+.452,edge+k*.195,y+1.978,.051,1.638,.035,old,0,s*.237)
      }
    }
    for(let j=-2;j<=2;j++)b.box('column',side+k*.085,x+j*.862,y+2.002,.085,1.811,.092,cream)
    for(const height of [1.189,2.367,2.834]){
      b.box('column',d,edge+k*.123,y+height,.065,.085,l+.116,cream)
      b.box('column',side+k*.115,x,y+height,w+.378,.086,.066,cream)
    }
    b.box('column',d,x+k*1.029,y+3.617,2.622,.217,l+.736,0x554c47,0,0,-k*.171)
    b.box('column',side,x,y+3.331,w+.511,.181,.158,wood)
    for(let i=-3;i<=3;i++)b.box('column',d+i*.825,edge+k*.151,y+3.144,.513,.146,.157,wood)
  }
  b.box('base',d,x,y+3.838,.335,.153,l+.836,steel)
  b.box('cement',a+.62,x-.94,y+3.113,.468,3.047,.592,rust)
  b.box('cement',a+.62,x-.94,y+4.619,.597,.198,.703,old)
}

// The newer relay room straddles the two express tracks. Columns occupy
// only the centre gap. Both the running envelope and the islands stay clear.
function overheadRoom(b:Batch,h:number){
  const a=-99.416,z=-83.247,d=(a+z)/2,l=z-a,w=6.68,y=h+5.047
  for(const u of [a+.768,d,z-.768]){
    b.box('column',u,0,h+2.063,.294,4.867,.554,steel)
    b.box('cement',u,0,h+.071,.485,1.073,.927,concrete)
    for(const k of directions){
      b.box('column',u,k*.158,h+2.066,.054,4.876,.612,current)
      member(b,'column',b.coord(u,0,h+4.203),b.coord(u,k*3.417,y-.231),.362,.202,steel)
    }
    b.box('column',u,0,y-.288,w+.767,.37,.407,current)
  }
  b.box('base',d,0,y-.092,w+.627,.19,l+1.865,concrete)
  b.box('cement',d,0,y+1.793,w,3.597,l,0xa59e8e)
  b.box('base',d,0,y+3.666,w+.279,.244,l+.333,current)
  for(const k of directions){
    const x=k*w/2,u=k>0?z:a
    b.sweep(exteriorSkin(b,'siding'),a,z,[[x+k*.017,y+.194],[x+k*.017,y+3.443]],0xc1b89f,1.297)
    for(let j=0;j<=6;j++){
      const v=a+j*l/6
      b.box('cement',v,x+k*.052,y+1.787,.196,3.577,.172,cream)
      for(const t of [.484,3.108])b.box('steel',v,x+k*.155,y+t,.024,.152,.073,steel)
    }
    for(const v of [a+.246,z-.246])b.pipe('steel',v-.084,v+.084,x,y+3.337,.069,rust)
    for(const v of [a+2.271,d,z-2.271]){
      b.box('column',v,x+k*.138,y+2.271,.174,1.365,1.922,navy)
      for(let j=0;j<10;j++)b.box('steel',v,x+k*.244,y+1.689+j*.121,.24,.052,1.821,current,0,0,.248*k)
    }
    b.box('column',u+k*.054,0,y+1.198,1.375,2.411,.152,navy)
    b.box('paint',u+k*.176,0,y+1.177,1.193,2.255,.101,current)
    b.box('steel',u+k*.243,.435,y+1.109,.114,.33,.087,silver)
    for(const s of directions){
      b.box('column',u+k*.063,s*2.146,y+2.107,1.354,1.811,.133,navy)
      for(let i=0;i<13;i++)b.box('column',u+k*.151,s*2.146,y+1.328+.128*i,1.276,.067,.172,current)
      for(let j=0;j<=3;j++)b.pole('steel',u+k*.791,s*(.65+j*.956),y+.53,.024,1.104,silver)
    }
    for(const t of [.181,.562,1.065])b.rod('column',b.coord(u+k*.79,-3.535,y+t),b.coord(u+k*.79,3.535,y+t),.023,silver)
    balustrade(b,a-.77,z+.77,k*3.54,y)
    b.sweep('column',a-.941,z+.941,[[x+k*.227,y-.369],[x+k*.227,y-.147],[x-k*.026,y-.147]],steel)
  }
}

function sealedStairs(state:Layout,b:Batch){
  const {main}=state,h=main.axis.h
  centerRails(state,b)
  const m=main.id==='D34'
  const a=m?68.732:-30.081,z=m?79.734:-28.44,x=m?-9.951:-10.922,w=m?1.852:.224
  if(m){
    b.box('base',(a+z)/2,x,h+.123,w+.114,.251,z-a,0x656458)
    b.sweep(exteriorSkin(b,'tin'),a,z,[[x-w/2,h+.294],[x+w/2,h+.294]],0x8b8a7e,1.639)
    for(const k of directions){
      const u=x+k*w/2
      balustrade(b,a,z,u,h+.124)
      for(const y of [.254,.853,1.218])b.rod('column',b.coord(k>0?a:z,x-w/2,h+y),b.coord(k>0?a:z,x+w/2,h+y),.027,green)
    }
    for(let i=1;i<6;i++)b.box('steel',a+(z-a)*i/6,x,h+.314,w+.049,.086,.146,steel)
  }else{
    locker(b,-21.616,h)
    const d=(a+z)/2
    b.box('column',d,x,h+1.133,w,2.267,z-a,green)
    b.box('paint',d,x+.118,h+1.108,.091,2.114,z-a-.176,0x617573)
    for(const k of directions)b.box('column',d,x+.185,h+1.19+k*.763,.074,.054,z-a-.129,0x374644)
    b.box('steel',d+.358,x+.21,h+1.093,.11,.084,.292,silver)
    facing(b,d,x+.223,1).sign(wayfinding(b,'No Entry'),0,0,h+1.617,1.145,.249,-1,true)
  }
}

export function kingsTrackside(state:Layout,b:Batch){
  if(state.main.id==='D35'){
    along(state,b,s=>{
      oldTower(b,s.rail,-s.edge(-152.321)-2.528)
      overheadRoom(b,s.rail)
    })
  }else run(state,b,ground,()=>sealedStairs(state,b))
}
