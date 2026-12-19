import type {Course} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {jeromeConnections,jeromeLevel,jeromeRoads,westing,type Lead,type JeromeJunction} from '../nyc-jerome-yard.ts'
import {streetHeight} from '../nyc-land.ts'
import type {Batch} from './geometry.ts'
import {walkway} from './el-walk.ts'
import {plateGirder,railing} from './nyc-open.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'

type Axis=(d:number)=>number
const iron=0x3a6257
const zero=()=>0
const roads=Object.keys(jeromeRoads) as Lead[]

// Turn each track about its own normal once clear of the switch ties.
// This keeps the gauge constant even on the tighter yard curves.
export function leadFrame(c:Course,p:JeromeJunction,name:Lead,d:number){
  const at=(d:number)=>{
    const u=(p.mark-d)*p.dir
    return c.place(d,-3.86+p.dir*westing(name,u),jeromeLevel(name,u))
  }
  const center=at(d),a=at(d-.27),z=at(d+.27)
  const u=(p.mark-d)*p.dir
  const k=name==='Y5'?smoothstep(-438.6,-417,u):smoothstep(393.25,413,u)
  const dx=mix(center.dx,z.x-a.x,k),dz=mix(center.dz,z.z-a.z,k),r=Math.hypot(dx,dz)
  return {...center,dx:dx/r,dz:dz/r,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(z.y-a.y,Math.hypot(z.x-a.x,z.z-a.z))}
}

export function jeromeTracks(b:Batch,a:number,z:number,p:JeromeJunction,
                             draw:(x:Axis,feed:number,diverging:boolean)=>void){
  const {dir:k,mark}=p
  const u=(mark-(a+z)*.5)*k
  if(u< -467.11||u>461.42||u> -55.27&&u<82.1)return
  const axis=(name:Lead|'J1')=>(d:number)=>-3.86+k*westing(name,(mark-d)*k)
  for(const name of roads){
    const path=jeromeRoads[name]
    if(u<path[0][0]||u>path.at(-1)![0])continue
    const toe=name==='Y5'?-438.6:name==='JM12'?366.56:-Infinity
    if(u<toe){
      const begin=mark-k*path[0][0],end=mark-k*toe,stock=axis('J1'),shift=axis(name)
      const outside=()=>shift(end)
      draw(shift,0,true)
      turnoutGear(b,a,z,Math.min(begin,end),Math.max(begin,end),k>0?outside:stock,k>0?stock:outside,shift,k<0,k>0,false,'service')
    }
    b.onRail(d=>leadFrame(b.course,p,name,d),()=>{
      const cross=jeromeConnections.some(([lo,hi,first,last])=>u>lo&&u<hi&&(first===name||last===name))
      if(u>=toe)draw(zero,cross?0:name==='JM12'?-k:k,false)
      supports(b,p,a,z,name,u)
    })
  }
  for(const [lo,hi,first,last,two] of jeromeConnections){
    if(u<=lo||u>=hi)continue
    const from=mark-k*lo,to=mark-k*hi,span={a:Math.min(from,to),z:Math.max(from,to)}
    const diagonal=(left:Axis,right:Axis,ties:boolean)=>{
      const shift=(d:number)=>mix(left(d),right(d),pointProgress(span,d))
      draw(shift,0,true)
      turnoutGear(b,a,z,span.a,span.z,left,right,shift,true,true,ties,'service')
    }
    diagonal(axis(k>0?last:first),axis(k>0?first:last),true)
    if(two)diagonal(axis(k>0?first:last),axis(k>0?last:first),false)
  }
}

function supports(b:Batch,p:JeromeJunction,a:number,z:number,name:Lead,u:number){
  const {dir:k,mark}=p,ramp=name==='Y5'
  const deck=!ramp||u< -142
  if(deck){
    for(const sign of [-1,1])plateGirder(b,a,z,()=>.777*sign,.765,iron)
    const edge=(sign:number)=>{
      const x=()=>sign*2.427
      plateGirder(b,a,z,x,.99,iron)
      walkway(b,a,z,sign,zero)
      railing(b,a,z,x,-.079,sign,iron)
    }
    if(name!=='JM12')edge(k)
    if(ramp&&u> -427||name==='JM12'&&u>374)edge(-k)
    interval(a,z,4.572,d=>{
      b.box('column',d,0,-1.066,4.92,.214,.16,iron)
      const v=(mark-d)*k
      if(ramp&&v< -427||name==='JM13'&&v<366.56||name==='JM12'&&v<374){
        const length=westing(name,v)-(name==='JM13'&&v>324.61?westing('JM12',v):3.86)
        b.box('column',d,-k*length/2,-1.141,length+1.71,.279,.217,iron)
      }
    })
    interval(a,z,13.716,d=>{
      const v=(mark-d)*k
      if(ramp&&v< -427||name==='JM12')return
      const stone=v>412
      const ground=streetHeight(b.course,d)-jeromeLevel(name,v)
      const center=ramp?0:-k*1.91
      const span=ramp?4.9:8.37
      if(ground> -1.83)return
      b.box('column',d,center,-1.352,span,.556,.447,iron)
      for(const h of [-1.094,-1.641])b.box('column',d,center,h,span,.082,.619,iron)
      for(const sign of [-1,1]){
        const x=center+sign*(span/2-1.16),w=stone?1.06:.39
        const h=-1.62-ground
        b.box(stone?'stone':'column',d,x,ground+h*.5,w,h,w,stone?0x928375:iron)
        b.box('cement',d,x,ground+.211,w+.384,.433,w+.384,0x938f7f)
        b.box('column',d,x,-1.763,w+.276,.308,w+.286,iron)
        if(!stone&&h>2.4)b.rod('column',b.coord(d,x,-3.69),b.coord(d,x-sign*1.36,-1.632),.099,iron,.224)
      }
    })
  }else{
    // Low retaining walls at the bottom of the Concourse ramp.
    b.sweep('stone',a,z,[[-3.12,-2.17],[-2.221,-.369],[2.221,-.369],[3.12,-2.17]],0x7c756a,2.113,2)
    for(const sign of [-1,1]){
      const x=sign*2.431
      b.sweep('cement',a,z,[[x,-1.5],[x,.27],[x+sign*.285,.27],[x+sign*.285,-1.5]],0x968d78,1.81,2.01)
      railing(b,a,z,()=>x,.23,sign,iron)
    }
  }
  // Short storage-road stop immediately beyond Bedford Park.
  const buffer=mark-k*82.73
  if(name==='JM13'&&a<=buffer&&buffer<z){
    b.box('column',buffer,0,.582,2.236,.348,.363,0xbd3e29)
    for(const x of [-.752,.752]){
      b.box('steel',buffer,x,.284,.122,.692,.245,0x614937)
      b.box('paint',buffer,x,.582,.236,.353,.368,0xeee6d4)
    }
    b.pole('steel',buffer,0,1.083,.053,.726,0x564d41)
    b.box('red',buffer,0,1.44,.117,.124,.111,0xf53121)
  }
  if(name==='JM13'&&u>441){
    // Twin lead portals under the garage deck at Tracey Towers.
    b.sweep('cement',a,z,[[-9*k,4.55],[4*k,4.55],[4*k,5.73],[-9*k,5.73],[-9*k,4.55]],0x9c9382,2.19,1.91)
    interval(a,z,7.49,d=>{
      for(const x of [-6.98,2.66]){
        b.box('cement',d,k*x,2.031,.862,5.231,1.09,0x8d887c)
        b.box('column',d,k*x,4.296,1.231,.66,1.406,0x545044)
      }
      b.box('lamp',d,-1.981*k,4.474,1.91,.087,.13,0xffe3ac)
      for(let j=0;j<3;j++)b.box('cement',d,-2.02*k,5.96+3.01*j,15,.46,9.72,0xaca393)
      for(const x of [-8,-3,2,4])b.box('cement',d,x*k,9.067,.663,6.348,.916,0x999282)
    })
    const end=mark-k*460.43
    if(a<=end&&end<z)b.box('column',end,-2.22*k,2.098,12.1,5.2,.51,0x272621)
  }
}
