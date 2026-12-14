import {branchLevel,branchOffset,type Branch} from '../nyc-junctions.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Section=(d:number)=>number[]
type Track=(x:Axis,power:number,points:boolean)=>void

function grid(a:number,z:number,step:number,fn:(d:number,i:number)=>void){
  for(let i=Math.ceil(a/step);i*step<z-1e-6;i++)fn(i*step,i)
}

// End an unused road against a pair of diagonal braces. This detail
// occurs between stations, independently of the terminal stop beams.
function layup(b:Batch,q:Branch,a:number,z:number,x:Axis){
  const k=q.into,d=q.cut+3.4*k
  if(Math.min(Math.abs(a-d),Math.abs(z-d))>.0001||(a+z-2*d)*k>0)return
  const center=x(d)
  for(const side of [-1,1]){
    const u=center+side*(b.course.line.train.gauge+.068)/2
    b.rod('column',b.coord(d,u,.042),b.coord(d-k*.49,u,1.079),.08,0xbc882e,.174)
    b.rod('column',b.coord(d-k*1.48,u,.06),b.coord(d-k*.5,u,1.079),.087,0x756647,.179)
    for(let i=0;i<6;i++)b.box('steel',d-k*i*.288,u,.066,.283,.143,.053,0x7b6751)
  }
  b.box('column',d-k*.56,center,.916,2.52,.442,.191,0x927342)
  for(const h of [.758,.928,1.098])b.box('paint',d-k*.403,center,h,2.51,.144,.137,h>1?0xf8c23b:0xd29a2b)
  b.box('column',d-k*1.376,center,1.44,.103,2.989,.153,0x393934)
  b.box('rubber',d-k*1.233,center,2.168,.396,.771,.228,0x181915)
  for(const y of [2.015,2.342]){
    b.box('red',d-k*1.08,center,y,.187,.188,.061,0xd52215)
    b.box('steel',d-k*1.021,center,y+.142,.277,.052,.251,0x5b5349)
  }
}

function separation(b:Batch,q:Branch,a:number,z:number,x:Axis,roof:number){
  const delta=(d:number)=>branchLevel(q,d)
  const upper=q.kind==='upper'
  // The transverse members split around the ramp. Keep a strip of
  // retaining wall below each edge, plus the fascia above the tunnel.
  b.grade(delta,()=>{
    for(const k of [-1,1]){
      const at=(d:number)=>x(d)+k*1.914
      if(upper){
        b.sweep('cement',a,z,[[-.075,-5.962,.38],[-.075,-.34],[.075,-.34],[.075,-5.962,.38]],
          0x807569,2.13,1.73,at)
      }else{
        b.sweep('cement',a,z,[[-.089,-.43],[-.089,5.84],[.089,5.84],[.089,-.43]],
          0x706663,2.13,1.73,at)
        b.sweep('grime',a,z,[[.09,.91],[.15,.924],[.151,.98],[.09,.98]],0x392f28,1,1.7,at)
      }
    }
    b.sweep('bed',a,z,[[-1.97,-.368],[1.97,-.368]],0x534942,2.44,1.47,x)
    b.sweep('liner',a,z,[[-1.974,roof-.033],[1.974,roof-.033]],0x524d48,2.13,1.47,x)
    grid(a,z,4.572,(d,i)=>{
      const center=x(d)
      b.box('column',d,center,roof-.153,3.907,.246,.105,0x42392f)
      b.box('steel',d,center,roof-.283,3.91,.039,.266,0x6b5543)
      if(i%4===0){
        b.box('lamp',d,center+1.783,2.91,.065,.106,.697,0xffddbd)
        b.box('steel',d,center+1.862,2.909,.089,.172,.799,0x635d53)
      }
    })
  })
  for(const k of [-1,1]){
    const bx=(d:number)=>x(d)+k*1.908
    b.sweep('column',a,z,[[-.095,-.35],[-.087,.135],[.083,.135],[.095,-.35]],0x514436,1,1.52,bx)
    if(upper)b.sweep('cement',a,z,[[-.077,roof-.5],[-.077,roof+5.61],[.077,roof+5.61],[.077,roof-.5]],
      0x645a4d,2.89,1.52,bx)
  }
}

// Darken the side passage gradually behind a curtain wall. Cap only
// the width of a single diverging road, leaving the next track clear.
function chamber(b:Batch,q:Branch,a:number,z:number,x:Axis,roof:number,outside:boolean){
  const k=q.into,d=q.cut,u=x(d)
  if(q.kind==='branch'&&!outside){
    for(const side of [-1,1]){
      const at=(s:number)=>x(s)+side*1.919
      const lumen=(s:number)=>Math.max(.09,Math.min(.94,k*(s-d)/q.run))
      b.sweep('cement',a,z,[[-.076,-.45],[-.076,roof],[.068,roof],[.068,-.45]],0x756e62,2.87,1.31,at,lumen)
      b.sweep('column',a,z,[[0,1.47],[.073*side,1.49],[.073*side,1.66],[0,1.66]],0x474038,1.8,1.25,at,lumen)
      grid(a,z,4.572,(s,i)=>{
        b.box('column',s,at(s),roof*.43,.197,roof+.01,.226,0x37332c)
        if(k*(s-d)>q.run*.72&&i%4===1)b.box('lamp',s,at(s)-side*.138,2.712,.061,.129,.529,0xffcea0)
      })
    }
  }
  if(Math.min(Math.abs(a-d),Math.abs(z-d))>.001)return
  if(!outside){
    const ramp=q.kind==='lower'||q.kind==='upper'
    const dark=q.kind==='branch'
    const base=branchLevel(q,d)
    if(ramp||dark)b.box('gloom',d+k*.092,u,base+roof*.44,3.817,roof+.595,.157,0x17191b)
    if(ramp||q.kind==='merge'||q.kind==='siding'){
      b.box('liner',d+k*.029,u,roof*.458,3.86,roof+.49,.111,0x605950)
      for(const s of [-1,1])b.box('column',d+k*.118,u+s*1.846,roof*.45,.19,roof+.49,.194,0x493f34)
      for(const y of [1.52,1.741,1.973])b.box('rubber',d+k*.104,u,y,3.686,.071,.094,0x39312d)
    }
  }
}

export function junctionTrack(b:Batch,q:Branch,a:number,z:number,section:Section,draw:Track,
                              outside:boolean,power:number,roof:number){
  const mid=(a+z)/2
  if((mid-q.cut)*q.into<0)return
  const x=(d:number)=>section(d)[q.index]
  if(q.kind==='merge'){
    const path=(d:number)=>branchOffset(q,d,section(d))
    const other=(d:number)=>section(d)[q.target]
    draw(path,0,true)
    const forward=q.into>0
    turnoutGear(b,a,z,q.a,q.z,forward?other:x,forward?x:other,path,forward,!forward)
    // Fasten the stock rail right up to the tip where both rails coincide.
    grid(a,z,.625,d=>{
      if(Math.abs(x(d)-path(d))>.14)b.box('sleeper',d,path(d),-.244,2.66,.146,.226,0x544334)
    })
  }else if(q.kind==='siding'){
    layup(b,q,a,z,x)
    if(q.into*(mid-q.cut)>3.4)draw(x,0,false)
  }else if(q.kind==='branch'){
    draw(x,power,false)
  }else{
    b.grade(d=>branchLevel(q,d),()=>draw(x,power,false))
    separation(b,q,a,z,x,roof)
  }
  chamber(b,q,a,z,x,roof,outside)
}
