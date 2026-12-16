import type {Batch} from './geometry.ts'
import {avenue,type Layout,type Point,type Room} from './hub-plan.ts'
import {axis} from './outdoor-frame.ts'
import {box,room,run,side} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {controlEntry,towardExit} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {readerLane} from './outdoor-ocean-walk.ts'
import {spans} from './outdoor-members.ts'

// EL793 and EL794 are both listed with a 19 ft 4 in rise.
export const rise=232*.0254,neckRise=5.565
export const liftOffset=29.397
export const ground=avenue(0)
export const green=0x245849,navy=0x24333b,silver=0xb1b0a7
export const main={out:1,front:42.34,back:3.633,half:10.746,gate:39.117,name:'Sheepshead Bay Rd',open:3.688}
export const annex={out:-1,front:60.645,back:84.351,half:9.784,gate:64.728,name:'Sheepshead Bay Rd',open:2.921}
export const south={out:-1,front:-123.66,back:-74.283,half:9.032,gate:-112.686,name:'Voorhies Av',open:2.624}
export const neck={out:-1,front:-22.238,back:-2.733,half:12.187,gate:-19.494,name:'Neck Rd',open:2.617}
export type House=typeof main
export const height=(h:House)=>h===neck?2.861:2.864
export const rotors=9.602
export const facing=(b:Batch,d:number,x:number,k:number)=>axis(b,b.coord(d,x,0),b.coord(d+k,x,0))
const directions=[-1,1]

export function bars(b:Batch,d:number,l:number,r:number){
  const span=r-l
  if(span<.05)return
  const n=Math.ceil(span/.135)
  for(const y of [.107,1.161,2.295])b.box('column',d,(r+l)/2,y,span,.074,.083,silver)
  for(let j=0;j<=n;j++)b.box('steel',d,l+span*j/n,1.185,.038,2.281,.04,silver)
}

// A second high-wheel exit sits beside the through lane at Neck Road.
// The west pair only admits outgoing riders. The east pair has a reader.
export function wheel(b:Batch,d:number,x:number){
  b.box('column',d,x,2.274,1.587,.23,1.473,green)
  b.pole('steel',d,x,1.116,.071,2.221,silver)
  for(let j=0;j<=10;j++){
    const a=j*Math.PI/10
    b.pole('steel',d+.708*Math.cos(a),x+.712*Math.sin(a),1.14,.027,2.171,silver)
  }
  for(let k=0;k<3;k++){
    const a=2*Math.PI*k/3
    for(let i=0;i<12;i++){
      const h=.158+i*.162
      b.rod('steel',b.coord(d,x,h),b.coord(d+.621*Math.cos(a),x+.621*Math.sin(a),h),.026,silver)
    }
  }
}

function fare(state:Layout,b:Batch,h:House){
  const {gate:d,half:w,out:k}=h
  const a=facing(b,d,0,k),entry=h===neck?'Q':'BQ'
  const title=controlEntry(b,entry),exit=towardExit(b,h.name)
  const block=(from:number,to:number)=>state.blocks.push(box(ground,d-.796,d+.796,from,to))
  for(const s of directions){
    const end=h===neck?8.178:w
    gateLine(a,0,s*2.123,2.873,h===annex&&s>0?1:2,title,exit)
    bars(b,d,s>0?3.573:-end,s>0?end:-3.573)
    if(h===neck){
      const v=s*rotors
      wheel(b,d,s*10.973)
      bars(b,d,s>0?8.131:-8.992,s>0?8.992:-8.131)
      readerLane(a,v,entry,exit,s<0?wayfinding(b,'No Entry'):title)
      for(const edge of directions){
        const x=v+edge*.652
        for(let j=-3;j<=3;j++)b.pole('steel',d+j*.183,x,1.124,.027,2.217,silver)
        b.box('column',d,x,2.217,.185,.137,1.579,green)
      }
      block(s*.47,s*(rotors-.479))
      block(s*(rotors+.479),s*w)
    }else{
      block(s*.47,s*w)
      if(h===south){
        wheel(b,d+1.627,s*4.551)
        state.blocks.push(box(ground,d+.89,d+2.365,s*3.764,s*5.338))
      }
    }
  }
  readerLane(a,0,entry,exit)
  if(h===main||h===neck){
    const x=h===neck?-5.051:4.644
    stationBooth(a,1.839,-x*k,green)
    const u=d+k*1.839
    state.blocks.push(box(ground,u-1.115,u+1.115,x-1.19,x+1.19))
  }
}

export function oneWay(_state:Layout,p:Point,next:Point){
  if(Math.abs(p.h)<.001&&p.u< -8.9&&p.v<=neck.gate&&next.v>neck.gate)return p
}

export function ceiling(b:Batch,q:Room,y:number,wells:Room[],lights:number[]){
  // White suspended ceiling tiles are cut to the same shape as
  // the walking shafts. The retaining fill sits above the lid.
  spans(q.a,q.z,q.l,q.r,wells,(a,z,l,r)=>{
    b.box('cement',(a+z)/2,(l+r)/2,y+.16,r-l,.319,z-a,0xb8b29f)
    b.sweep('base',a,z,[[l,y-.015],[r,y-.015]],0xd5eaff,1.219)
    const pitch=1.2192
    for(let d=Math.ceil(a/pitch)*pitch;d<z;d+=pitch)
      b.box('base',d,(l+r)/2,y-.021,r-l,.01,.018,0xb4afa0)
    for(let x=Math.ceil(l/pitch)*pitch;x<r;x+=pitch)
      b.box('base',(a+z)/2,x,y-.021,.018,.011,z-a,0xb4afa0)
  })
  for(const x of lights)
    spans(q.a,q.z,x-.581,x+.581,wells,(a,z,l,r)=>{
      const n=Math.floor((z-a)/2.178)
      if(r-l<1.13)return
      for(let j=0;j<n;j++){
        const u=a+(j+.5)*(z-a)/n
        b.box('paint',u,x,y-.038,1.157,.064,1.157,0xc6c8bc)
        b.box('lamp',u,x,y-.078,1.129,.025,1.129,0xf2faff)
      }
    })
}

export function halls(state:Layout,b:Batch){
  const {above}=cuts(state,0),isNeck=state.main.id==='D38'
  const openings=above.map(q=>{
    const {d,x,c}=q.axis
    const a=(q.a-d)*c,z=(q.z-d)*c,l=(q.l-x)*c,r=(q.r-x)*c
    return box(ground,a,z,l,r)
  })
  for(const h of isNeck?[neck]:[main,annex,south]){
    const {half:w,front:d,back,out:k,open}=h
    const q=box(ground,d,back,-w,w),y=height(h)
    const gaps:[number,number][]=[[-open,open]]
    if(isNeck)for(const s of directions)gaps.push([s*10.094-1.587,s*10.094+1.587])
    const wells=openings.filter(o=>o.a>q.a&&o.z<q.z)
    room(state,b,q,y,[],wells,1.119)
    for(const s of [-1,1,-2,2])side(state,b,q,s,y,s===2*k?gaps:[],0)
    for(const [l,r] of gaps)state.rooms.push(box(ground,d-.455,d+.455,l,r))
    run(state,b,ground,()=>{
      ceiling(b,q,y,wells,h===neck?[-10,-6.26,-3.07,0,3.07,6.26,10]:[-8.53,-5.97,-3.11,0,3.11,5.97,8.53])
      fare(state,b,h)
    })
  }
  const aisle=(a:number,z:number)=>({axis:ground,a,z,lanes:[-1.146,1.146],spacing:isNeck?2.957:13.439})
  return isNeck?[aisle(-17.168,-3.733)]:
    [aisle(4.583,37.131),aisle(66.712,83.135),aisle(-110.147,-75.912)]
}
