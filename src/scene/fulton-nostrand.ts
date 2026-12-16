// The paid crossover is all the way back at Bedford. At Nostrand
// each platform has its own fare control and two outward stairs.
import {HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {strip} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {wayfinding} from './union-stairs.ts'
import {hallPost,flight,controlRow,roof} from './fulton-ticket.ts'
import {fence,ticketMachine} from './bergen-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
import {fultonTablet,localRibs} from './fulton-local.ts'

const bronze=0xb48239,ink=0x1f2529
const title='Nostrand Av & Fulton St'

// Six new glazed lanes on the Manhattan-bound side. Leave the
// southbound and Bedford banks in their original tripod form.
function gates(ctx:BayContext,a:number,z:number,x:number,s:number){
  const {b}=ctx,d=(a+z)/2,lo=d-2.991,hi=d+3.826
  fence(b,a,lo-3.318,x,s)
  fence(b,lo-3.318,lo-2.031,x,s,true)
  booth(ctx,lo-1.007,x,-s,0,'Agent')
  fence(b,hi,z,x,s)
  const edge=(i:number)=>lo+.126+i*1.044+(i===6?.301:0)
  for(let i=0;i<=6;i++){
    const v=edge(i)
    b.box('steel',v,x,.488,1.588,.977,.201,0x9fa6a6)
    b.box('paint',v,x,1.007,1.609,.119,.209,ink)
    b.box('column',v,x,1.203,.158,1.925,.097,ink)
    for(const k of [-1,1]){
      b.box('rubber',v,x+k*.795,.949,.069,.209,.174,ink)
      b.box('light',v,x+k*.836,.949,.018,.122,.082,0x63ee9b)
    }
    if(i===6)continue
    const u=edge(i+1),span=(u-v-.148)*.5
    for(const k of [-1,1]){
      const p=(v+u)/2+k*span*.5
      b.box('glass',p,x,1.023,.044,1.897,span-.021,0x78adbf)
      b.box('column',p-k*span*.48,x,1.023,.062,1.921,.044,ink)
      b.box('paint',p,x,1.022,.056,.111,span-.017,0xd2dad6)
    }
  }
  b.box('column',d,x,2.563,.593,.502,hi-lo+2.017,ink)
  b.face(wayfinding(b,'Exit '+title),d,x-s*.303,2.563,3.112,.439,-s*HALF)
  b.face(wayfinding(b,'Manhattan','AC'),d,x+s*.303,2.563,3.112,.439,s*HALF)
  ticketMachine(b,z-.361,x+s*1.55,1)
  helpPoint(b,z-.514,x-s*.319,0,s)
}

export function nostrandControl(ctx:BayContext){
  const {b,deck,north,f}=ctx,{uptown:up,inward:s}=deck
  const offset=up?-51.612:-59.943,w=up?20.821:18.288
  const wall=s>0?deck.right:deck.left
  const d=deck.d+north*offset,a=d-w/2,z=d+w/2,depth=8.326
  const x=(u:number)=>wall+s*u
  ctx.fare(offset,title,w,undefined,true)
  registerLevel(ctx,0,[rect(a+.364,z-.364,x(-.83),x(2.694))])
  const delta=b.frame(d).y-b.course.frame(d).y
  b.grade(()=>delta+f,()=>{
    const tile=porcelain(b),far=x(depth)
    b.sweep(tile,a,z,[[wall,0],[far,0]],0x9d998b,3.6576)
    b.sweep('cement',a,z,[[wall,roof],[far,roof]],0xdcd7ca,2.438)
    b.sweep(tile,a,z,[[far,0],[far,roof]],0xede5d3,1.829)
    for(const v of [a,z]){
      b.ribbon(tile,0xe8e3ce,1,(t,j)=>[b.coord(v,x(t*depth),roof*j),depth*t/1.829,roof*j/1.829])
      hallPost(b,v,wall,bronze)
      const k=v===a?-1:1
      flight(b,v-.18*k,x(7.089),k,'Fulton St')
    }
    for(const u of [1.652,4.928,7.347])strip(b,a,z,x(u),roof-.146)
    for(let v=a+.455;v<z;v+=2.286)
      b.box('base',v,x(depth/2),roof-.079,depth,.158,.243,0xe2dfcf)
    if(up)gates(ctx,a,z,x(3.581),s)
    else controlRow(ctx,b,x(3.581),s,{d,w,short:4,machine:true,help:true,
      inbound:'Queens & Euclid Av',routes:'AC',label:title})
  })
}

// The row of four turnstiles faces the mouths of the ramp pair.
// Two street stairs are visible on the other side of the fence.
export function bedfordControls(ctx:BayContext,rise:number,mid:number){
  const {b,north:k,deck,f}=ctx,gate=246.171
  const at=(u:number)=>deck.d+k*u
  registerLevel(ctx,rise,[],[rect(at(gate-.863),at(261),mid-11.177,mid+11.177)])
  const delta=b.frame(deck.d).y-b.course.frame(deck.d).y
  b.grade(()=>delta+f+rise,()=>{
    for(const s of [-1,1]){
      flight(b,at(258.346),mid+s*8.854,k,'Bedford Av')
      ticketMachine(b,at(250.713),mid+s*4.898,k)
      helpPoint(b,at(240.924),mid+s*10.893,0,s)
      for(const v of [226.416,235.56])for(const u of [4.618,7.378]){
        hallPost(b,at(v),mid+s*u,bronze)
        registerLevel(ctx,rise,[],[rect(at(v)-.156,at(v)+.156,mid+s*u-.155,mid+s*u+.155)])
      }
    }
    const origin=b.course.frame(at(gate))
    b.onRail(x=>{
      const u=mid+x,yaw=origin.yaw-HALF
      return {...origin,x:origin.x-origin.dz*u,z:origin.z+origin.dx*u,
        yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
    },()=>controlRow(ctx,b,0,-k,{d:0,w:22.354,short:4,label:'Bedford Av & Fulton St',routes:'AC'}))
  })
}

export function nostrandFinish(ctx:BayContext){
  localRibs(ctx)
  const {b,f,deck,north}=ctx,s=deck.inward
  const side=s>0?deck.right:deck.left
  const route=deck.level?'EXPRESS':'LOCAL'
  for(const v of [-80.772,-21.336,35.052,80.772]){
    const arrow=(v>0)===(s===north)?'→':'←'
    const d=deck.d+(v-Math.sign(v)*7.696)*north
    b.face(fultonTablet(b,'A46',route+' TRAINS '+arrow),d,side-s*.078,f+2.026,2.136,.391,-s*HALF)
  }
}
