import type {Batch} from './geometry.ts'
import {type Axis,type Layout,position,roomFrame} from './hub-plan.ts'
import {at,box,corners,run,skin,strip,wall} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {fareControl} from './fare-control.ts'

const bronze=0x363b36

// The unpaid stairs are visible through the array. Their upper landings
// are scenery. Shared walking and train selection end on the paid side.
function rise(state:Layout,b:Batch,q:Axis,width:number,steps:number,height:number,garden=false){
  const length=steps*.277,r=width/2,y=height+2.51
  for(const k of [-1,1])wall(state,b,at(q,0,k*r),at(q,length,k*r),q.h,y,0)
  run(state,b,q,()=>{
    for(let j=0;j<steps;j++){
      const d=(j+.5)*.277,h=height*(j+1)/steps
      b.box('base',d,0,h-.086,width,.172,.278,0x9a978e)
      b.box('steel',d-.112,0,h-.004,width,.026,.055,0x777875)
      if(!j||j===steps-1)b.box('paint',d-.061,0,h+.009,width,.012,.055,0xeab841)
    }
    for(const x of [-r+.112,r-.112]){
      b.rod('chrome',b.coord(0,x,1.038),b.coord(length,x,height+1.038),.031,0xbaafa3)
      for(let j=0;j<=4;j++)b.pole('steel',length*j/4,x,.493+height*j/4,.027,1.012,0xa6a59d)
    }
    b.box('cement',length/2,0,y+.07,width,.14,length,0xb2aea5)
    strip(b,.24,length-.24,0,y-.184,true)
    if(!garden){
      b.box('cement',length,0,y/2,width,y,.095,0xb7b2a7)
      return
    }
    // Concrete hood and high windows over the garden stair. Original
    // leaf-shaped bends pick up the planting motif of the outside rail.
    b.box('cement',length+.66,0,y+.076,width+.52,.209,1.47,0xbcbbaf)
    b.box('base',length+.66,0,height-.102,width+.219,.204,1.47,0xaca899)
    for(const x of [-r,0,r]){
      b.box('cement',length+1.33,x,height+1.24,.138,2.48,.15,0xd2cabc)
      if(!x)continue
      b.box('cement',length,x,height+1.24,.164,2.48,.193,0xd2cabc)
      b.box('glass',length+.65,x,height+1.224,.062,2.448,1.32,0x96adb0)
    }
    b.box('strip',length+1.44,0,height+1.238,width,2.47,.051,0xb8c6c6)
    for(const h of [.17,.923,1.035])b.box('column',length+1.248,0,height+h,width,.041,.038,bronze)
    for(let j=-6;j<=6;j++){
      const x=j*.171,d=length+1.251
      b.pole('column',d,x,height+.525,.014,1.05,bronze)
      const bend=(t:number)=>b.coord(d,x+.09*Math.sin(Math.PI*t),height+.38+.361*t)
      for(let k=0;k<4;k++)b.rod('column',bend(k/4),bend((k+1)/4),.011,bronze)
    }
  })
}

// Pairs of street stairs branch toward the parkway's malls and curbs.
// Only the lower flights can be seen from behind the IRT turnstiles.
function backHall(state:Layout,b:Batch,q:Axis,back:number,r:number,y:number){
  const hall=box(q,back-6.87,back,-r,r)
  skin(state,b,corners(hall),q.h)
  skin(state,b,corners(hall),q.h+y,[],true)
  wall(state,b,at(q,hall.a,-r),at(q,hall.a,r),q.h,y,0x355985)
  for(const k of [-1,1]){
    let d=back
    for(const [offset,w] of [[1.704,1.777],[5.169,1.6764]]){
      const end=back-offset,{u,v}=position(q,end,k*r)
      wall(state,b,at(q,d,k*r),at(q,end+w/2,k*r),q.h,y,0x355985)
      rise(state,b,roomFrame(u,v,q.h,Math.atan2(k*q.c,-k*q.s)),w,14,2.324)
      d=end-w/2
    }
    wall(state,b,at(q,d,k*r),at(q,hall.a,k*r),q.h,y,0x355985)
  }
  run(state,b,q,()=>{
    for(const x of [-3.36,0,3.36])strip(b,hall.a+.03,back-.03,x,y-.036)
  })
}

export function fareArray(state:Layout,b:Batch,q:Axis,d:number,r:number,y:number,garden=false){
  const ctx=state.lines.get(garden?'S04':'239')!.ctx[0],back=d-6.12
  const across={...q,s:-q.c,c:q.s}
  run(state,b,across,()=>{
    fareControl({...ctx,b,f:0,y},{a:-r,z:r,x:d,s:1,upper:true,openRear:true,
      lanes:garden?4:8,street:garden?'Eastern Pkwy':'Franklin Av & Eastern Pkwy'})
    booth({...ctx,b},r-1.373,d-3.03,1,0,garden?'R412':'R123')
  })
  state.rooms.push(box(q,d-.996,d+.644,-r,r))
  state.blocks.push(box(q,d-1.881,d-.871,-r,r))
  if(!garden)return backHall(state,b,q,back,r,y)
  const w=2.3622,x=3.27,{u,v}=position(q,back,x)
  for(const [l,t] of [[-r,x-w/2],[x+w/2,r]])wall(state,b,at(q,back,l),at(q,back,t),q.h,y,0x214d3b)
  rise(state,b,roomFrame(u,v,q.h,Math.atan2(-q.s,-q.c)),w,14,1.91,true)
}
