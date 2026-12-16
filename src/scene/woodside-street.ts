import {type Room,type Layout,local,position} from './hub-plan.ts'
import {box,run,blade,endPad} from './hub-room.ts'
import {type Batch} from './geometry.ts'
import {guard as parapet} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {glassBank,bankRun} from './mixed-station.ts'
import {flight,floor,slab,guard,column} from './willets-point-steel.ts'
import {green,cream,ascent,teal} from './corona-plan.ts'
import {curb,entry,exit,fan,es,rise,landing,hall,step,mid,lirr,lower,railway,roof} from './woodside-plan.ts'

const landingX=-8.841
const cap=0xa69982
export const rearStairs=railway.flatMap(t=>t.name==='B'?[]:[-1,1].map(k=>{
  const side=t.name==='A'?1:-1,edge=side>0?t.r:t.l
  const x=edge+side*1.211
  const start=side>0?(k>0?15.482:-45.337):(k>0?23.713:-27.851)
  const end=start+k*ascent(lirr.h-curb.h)
  return {side,k,x,start,end,edge,id:t.name}
}))

function railroadExits(state:Layout,b:Batch){
  for(const t of rearStairs){
    const {k,x,edge,end,start}=t
    const a=Math.min(start,end),z=Math.max(start,end)
    const h=lirr.h-curb.h
    flight(state,b,lower,a,z,x,1.856,k>0?0:h,k*h,1,true,cap)
    const inside=start-k*3.619
    floor(state,b,lower,inside,start+k*.451,x-1.537,x+1.537,0xa39e8d)
    const d=end+k*2.157
    floor(state,b,lirr,end-k*.421,d,edge-t.side*.573,edge+t.side*2.326)
    run(state,b,lirr,()=>{
      guard(b,Math.min(end,d),Math.max(end,d),edge+t.side*2.303,0,0,true,green)
      for(const h of [.16,.541,1.074])
        b.box('column',d,x,h,2.327,.049,.072,teal)
      blade(b,end+k*.239,x,2.841,1.896,wayfinding(b,'Exit Roosevelt Av'),wayfinding(b,'LIRR'))
      for(const s of [-1,1])b.box('column',end+k*.237,x+s*.965,1.427,.079,2.854,.083,green)
    })
    state.blocks.push(box(lirr,end-k*.411,end-k*.223,x-1.142,x+1.142))
  }
}

function entrance(state:Layout,b:Batch,holes:Room[]){
  const w=2.322,z=es+bankRun(rise)
  glassBank(state,b,{id:'712',axis:entry,to:hall.h,a:es,width:w,
    units:[[0,'Roosevelt Av',false]],paint:teal,glass:true,y:3.178,cap:roof-.053,street:curb.h})
  const opening=box({...entry,h:hall.h},z-7.103,z,-w/2,w/2)
  holes.push(opening)
  state.blocks.push({...endPad(opening,1),axis:opening.axis})
  run(state,b,entry,()=>{
    b.box('column',es-.473,0,3.008,w+.26,.127,.173,green)
    blade(b,es-.473,0,3.008,w,wayfinding(b,'Subway & LIRR','7'),wayfinding(b,'No Entry'))
    for(const k of [-1,1]){
      b.box('column',es-.473,k*(w/2+.043),1.465,.137,2.933,.138,green)
      for(let i=0;i<3;i++)column(b,es+4.643+i*5.321,k*.873,0,1.588+i*3.041,false,.222)
    }
  })
  run(state,b,hall,()=>blade(b,z+.317,entry.u,roof,w,wayfinding(b,'Subway & LIRR','7'),wayfinding(b,'No Entry')))
  floor(state,b,curb,es-4.137,es+.372,5.724,9.546)
}

// Two opposed foot flights converge on one landing. Above it, a broad
// divided flight turns to follow the outside of the Main Line bridge.
function mainStair(state:Layout,b:Batch,holes:Room[]){
  const dh=landing.h-curb.h
  const {x,width:w}=exit
  floor(state,b,curb,exit.a-step-4.202,exit.z+step+3.99,-18.079,-7.839)
  for(const k of [-1,1]){
    const a=k<0?exit.a-step:exit.z,z=a+step
    flight(state,b,curb,a,z,x,w,k<0?0:dh,-k*dh,1,true,cap)
    const foot=k<0?a:z
    state.blocks.push(box(curb,k<0?a+.282:a,k<0?z:z-.282,x-w/2,x+w/2))
    run(state,b,curb,()=>{
      b.box('column',foot,x,2.897,w+.359,.141,.132,teal)
      for(const side of [-1,1])b.box('column',foot,x+side*(w/2+.117),1.449,.142,2.901,.119,green)
      blade(b,foot,x,2.897,w,wayfinding(b,'Subway','7'),wayfinding(b,'Subway','7'))
      for(const p of [a+.236,z-.235]){
        const near=Math.abs(p-foot)>step/2
        if(near)for(const side of [-1,1])
          column(b,p,x+side*(w/2+.019),0,dh-.304,false,.247)
      }
    })
  }
  const c=fan.x,span=fan.width*.5
  const top=hall.h-landing.h
  const left=local(landing,position(mid,fan.z,c+span))
  const right=local(landing,position(mid,fan.z,c-span))
  const a=left.d-.37,l=right.x-.469
  const rect=box(landing,a,exit.z+.449,l,landingX)
  state.rooms.push(rect)
  run(state,b,landing,()=>{
    slab(b,a,exit.z,l,x-w/2,0,.294,cap)
    slab(b,exit.a,exit.z,x-w/2,landingX,0,.294,cap)
    guard(b,exit.a,exit.z,landingX,0,0,true,green)
    for(const u of [a+.103,exit.z-.122])for(const q of [l+.124,x-w/2-.216])
      column(b,u,q,-dh,dh-.167,true,.197)
  })
  flight(state,b,mid,fan.a,fan.z,c,fan.width,top,-top,2,true,cap)
  const cut=box({...mid,h:hall.h},fan.a,fan.z,c-span,c+span)
  holes.push(cut)
  state.blocks.push({...endPad(cut,-1),axis:cut.axis})
  run(state,b,cut.axis,()=>{
    const o={a:cut.a,z:cut.z,l:cut.l,r:cut.r,ascent:-1,opening:'down' as const}
    parapet({...state.main.ctx[0],b,f:0},o)
    blade(b,fan.a-.325,c,roof,3.286,wayfinding(b,'Exit 61 St & Roosevelt Av'),wayfinding(b,'Subway & LIRR','7'))
  })
}

export function streetAccess(state:Layout,b:Batch,holes:Room[]){
  mainStair(state,b,holes)
  entrance(state,b,holes)
  railroadExits(state,b)
  run(state,b,curb,()=>{
    for(const d of [-22.051,-18.819,-8.04,-4.722]){
      b.pole('column',d,-8.151,.507,.098,1.041,green)
      b.pole('paint',d,-8.151,.844,.106,.102,cream)
    }
  })
}
