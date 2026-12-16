// The former street stair was lost to the expressway. The south entrance
// now faces a cream-tiled ramp which runs up and over the embankment.
import type {Batch} from './geometry.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {box,run,strip,blade} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {cage,fence} from './bergen-control.ts'
import {coneyIsland} from './hamilton-tile.ts'
import {wayfinding} from './union-stairs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {windsorPier} from './windsor-platform.ts'
import {crossAxis,roof,shell,lights,door,wall,posters} from './windsor-hall.ts'

const a=-102.882,z=-76.015,l=-10.513,r=7.663
const gate=-97.71,x=-1.862,half=1.534
export const southExit='Exit Fort Hamilton Pkwy & Ocean Pkwy'

// Continue the gradient into the open air at the iron gates. This part
// is a view through the HEETs, beyond the limits of the paid walk.
function ramp(b:Batch){
  const sheet=porcelain(b),cream=0xffebbc,iron=0x283531
  const mouth=8.73,end=23.31
  const edge=(t:number,k:number)=>x+k*half+.148*Math.max(0,t-2.7)
  const h=(t:number)=>.079*Math.min(t,14)-.054*Math.max(0,t-14)
  const point=(t:number,k:number,y=0)=>b.coord(a-t,edge(t,k),h(t)+y)
  for(let i=0;i<24;i++){
    const lo=i,hi=Math.min(i+1,end)
    b.ribbon('cement',0x858079,1,(u,v)=>{
      const t=lo+(hi-lo)*u
      return [point(t,2*v-1),t/1.829,v*2*half/1.829]
    })
  }
  for(const k of [-1,1]){
    b.ribbon(sheet,cream,10,(u,v)=>[point(mouth*u,k,v*roof),u*mouth/1.8288,v*roof/1.8288])
    b.ribbon('base',0xd8cdb5,12,(u,v)=>[point(mouth+u*(end-mouth),k,v*.62),u,v])
    for(let i=0;i<10;i++){
      const t=(i+.5)*mouth/10
      b.box('base',a-t,edge(t,k)-k*.042,h(t)+.094,.097,.188,mouth/10+.006,0x31322c,t<2.7?0:-.147)
    }
    const at=(t:number,y:number)=>point(t,k,y)
    for(let i=0;i<69;i++){
      const t=mouth+i*.211
      b.rod('column',at(t,.597),at(t,1.771),i%7?.019:.049,iron)
    }
    for(const y of [.761,1.62,1.759])for(const [lo,hi] of [[mouth,14],[14,end]])
      b.rod('column',at(lo,y),at(hi,y),.034,iron)
    for(let i=0;i<=10;i++){
      const t=mouth-i*.121
      b.rod('column',point(t,k*.914),point(t,k*.914,2.183),.026,iron)
    }
    for(const v of [.12,1.951,2.177])
      b.rod('column',point(mouth,k*.914,v),point(mouth-1.21,k*.914,v),.039,iron)
  }
  b.ribbon('base',0xede0c2,10,(u,v)=>[point(mouth*u,2*v-1,roof),u,v])
  for(const t of [1.433,4.882,8.443]){
    b.box('base',a-t,edge(t,0),h(t)+roof-.083,half*2,.168,.304,cream)
    b.box('strip',a-t,edge(t,0),h(t)+roof-.196,half*1.516,.063,.191,0xfdfff9)
  }
  b.box('light',a-end,edge(end,0),1.744,9.58,5.189,.066,0xc6deee)
  b.ribbon('light',0xd5e6ee,1,(t,k)=>[point(mouth+t*(end-mouth),3.1*(k*2-1),3.27),t,k])
  for(const k of [-1,1])
    b.ribbon('light',0xd5e6ee,1,(t,v)=>[point(mouth+t*(end-mouth),k*3.1,4*v-.522),t,v])
  // Fence parapets and mint green girders above the depressed highway.
  for(const t of [18.771,21.973]){
    const d=a-t,u=edge(t,0)
    b.box('column',d,u,1.213,9.72,.473,.181,0x90bdb1)
    for(const y of [1.46,2.004])b.box('steel',d,u,y,9.72,.04,.043,0x919993)
    for(let i=-9;i<=9;i++)b.box('steel',d,u+i*.529,1.769,.036,.732,.054,0x909d96)
  }
}

function southGate(state:Layout,b:Batch,axis:Axis){
  const q=crossAxis(axis,gate)
  run(state,b,q,()=>{
    const first=x-1.422,last=x+1.422
    fence(b,l,first-1.28,0,1)
    fence(b,first-1.28,first,0,1,true)
    for(const k of [-1,1])cage(b,x+.711*k,0,1,false)
    fence(b,last,2.07,0,1)
    // The old raised booth bay still turns the fence above the
    // crossover. The transverse pair of cages can be seen behind it.
    fence(b,2.07,r,0,1)
    b.box('cement',(r+2.07)/2,2.59,.226,5.18,.451,r-2.07,0x80786c)
    for(let i=0;i<3;i++)b.box('base',2.07-i*.333,3.93,.075*(3-i),2.352,.15*(3-i),.338,0x918f80)
    const width=2.017
    b.box('column',4.711,.072,1.519,.118,2.131,width,0x1e2625)
    b.box('glass',4.711,-.01,1.685,.05,1.298,width-.178,0x455150)
    for(const d of [4.106,4.692,5.328])b.box('column',d,-.037,1.688,.077,1.373,.046,0x282e2a)
    for(const y of [1.033,2.226])b.box('column',4.711,-.047,y,.085,.064,width,0x282e2a)
  })
  run(state,b,{...axis,h:axis.h+.451},()=>{
    cage(b,-98.421,2.07,-1,false)
    cage(b,-99.843,2.07,-1,true)
  })
}

export function greenwood(state:Layout,b:Batch,axis:Axis){
  shell(state,b,axis,a,z,l,r,{south:[x-half,x+half]})
  const room=box(axis,gate+.869,z-.168,l+.136,r-.136)
  state.rooms.push(room)
  run(state,b,axis,()=>{
    for(const [u,k] of [[l,1],[r,-1]])wall(b,a,z,u,k)
    lights(b,a,z,[-6.314,.565,3.848])
    lights(b,a,gate-1.04,[x])
    lights(b,-95.32,z,[x])
    door(b,-80.233,l,1)
    posters(b,r,-1,[-94.817,-80.123])
    for(const u of [-5.224,1.018]){
      const d=gate+1.448
      windsorPier(b,d,u,0,roof)
      state.blocks.push(box(axis,d-.314,d+.314,u-.314,u+.314))
    }
    const v=-90.482
    // The original left arrow hangs on a tiled return facing
    // passengers coming in from the ramp.
    b.box('base',v,-4.469,roof/2,3.017,roof,.417,0xf9ede1)
    b.ribbon(porcelain(b),0xf2ede2,1,(t,k)=>[b.coord(v-.213,-5.978+t*3.018,k*roof),t*1.65,k*1.49])
    coneyIsland(b,v-.222,-4.469)
    state.blocks.push(box(axis,v-.21,v+.21,-5.978,-2.956))
    blade(b,gate+1.411,x,roof-.158,3.406,wayfinding(b,'Trains','FG'),wayfinding(b,southExit))
    for(const k of [-1,1])strip(b,-96.776,-92.212,k<0?-8.716:6.284,roof-.173)
    for(let i=0;i<13;i++)b.box('steel',a+.072+i*.019,x,.012,half*1.995,.024,.011,0x4b4c46)
    helpPoint(b,a+.524,x+half+.459,0,1)
    ramp(b)
  })
  southGate(state,b,axis)
}
