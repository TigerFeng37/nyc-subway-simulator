// Two high control rooms, two lower crossovers and one intermediate
// landing. Four steps tie the 2014 landing back to the older stairs.
// Retain the unbuilt cross-line's volume between the two lower halls.
import type {Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,position,street,type Layout,type Line} from './hub-plan.ts'
import {run,box,blade} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells,stationLifts} from './paid-wells.ts'
import {incline} from './hub-paid.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {controlRow,roof,hallPost,flight,shell} from './fulton-ticket.ts'
import {festival,uticaMarble} from './fulton-utica-material.ts'

const low=5.876,mid=6.536,high=8.362
const width=10.867,ramp=2.681,maroon=0x883b30
const utica='Utica Av & Fulton St',park='Stuyvesant Av & Fulton Park'
const gate=(k:number)=>k<0?-103.773:106.841
const toe=39.452,threshold=40.588,exit=76.025,landing=52.434

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  const title=up?'Manhattan':'Queens & Euclid Av'
  for(const k of [-1,1]){
    const open=(h:number)=>wells(ctx,line,h,roof,title,'AC',undefined,'Exit '+(k<0?utica:park))
    // Inner flights have a center rail. The long outer flights reach
    // the same fare controls without going through the lower hall.
    open(low).stairs(k*28.614,k,2.932)
    open(high).stairs(k*87.746,k,2.44)
    if(k<0)open(mid).ride(-46.404,k,up?'EL345':'EL346',0,2.35,2.664)
  }
  uticaMarble(ctx)
}

// The lower stair landing is four risers below the 2014 elevator
// installation. Use its own walking profile rather than a full flight
// with a mid-landing in the middle of a 1.136 m run.
function fourSteps(state:Layout,b:Batch){
  const axis=avenue(low),a=-threshold,z=-toe,rise=mid-low
  const o={a,z,l:-ramp,r:ramp,rise,opening:'up' as const,ascent:-1}
  state.main.flights.push({axis,o,ctx:state.main.ctx[0],from:low,to:mid,divided:true,profile:t=>t})
  run(state,b,axis,()=>{
    for(let i=0;i<4;i++){
      const d=z-(i+.5)*.284,h=(i+1)*rise/4
      b.box('cement',d,0,h/2,2*ramp,h,.284,0x959491)
      b.box('paint',d+.12,0,h-.022,2*ramp,.046,.047,0xf0bd30)
    }
    b.box('base',(a+z)/2,0,roof+rise,2*ramp,.057,z-a,0xf3eadb)
    for(const u of [-ramp+.109,0,ramp-.109]){
      b.rod('chrome',b.coord(z+.153,u,.904),b.coord(a-.153,u,rise+.904),.036,0xc3c4bf)
      for(const [d,h] of [[z,0],[a,rise]])b.pole('steel',d,u,h+.48,.028,.96,0xbabdb5)
    }
    for(const k of [-1,1]){
      b.box('base',(a+z)/2,k*ramp,(roof+rise)/2,.099,roof+rise,z-a,0xe4e0d4)
      hallPost(b,z,k*ramp,maroon)
    }
  })
}

function hall(state:Layout,b:Batch,k:number,h:number,start:number,end:number){
  const axis=avenue(h),room=box(axis,k*start,k*end,-width,width)
  const outer=h===high
  const wells=cuts(state,h,(line,q)=>k*position(line.axis,q.o.a,0).v>0)
  lobby(state,b,state.main,room,roof,{...wells,
    open:[...(h===low?[]:[{k:-k*2,d:0,w:2*ramp}]),{k:k*2,d:0,w:2*(outer?width:ramp)}],
    lights:[-9.42,-3.745,-1.232,1.232,3.745,9.42],band:0})
  run(state,b,axis,()=>{
    const {a,z}=room
    for(let d=a+.861;d<z;d+=2.286)b.box('base',d,0,roof-.092,width*2,.183,.26,0xe2dfd5)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)b.pipe('steel',a,z,s*(width-.197-j*.111),roof-.287,.035,0x7c7568)
      for(let v=start+1.833;v<end-1.821;v+=4.572){
        const u=s*(width-.532)
        hallPost(b,k*v,u,maroon)
        state.blocks.push(box(axis,k*v-.161,k*v+.161,u-.152,u+.152))
      }
    }
    if(outer||h===mid){
      const front=wayfinding(b,'Exit '+(k<0?utica:park)),back=wayfinding(b,'Trains','AC')
      blade(b,k*(start+1.412),0,roof-.238,2.917,k>0?front:back,k>0?back:front)
    }
  })
}

function streetLevel(state:Layout,b:Batch,k:number){
  const ctx=state.main.ctx[0],east=k<0,axis=avenue(high)
  const door=gate(k),outer=door+k*12.693
  shell(state,b,axis,Math.min(door,outer),Math.max(door,outer),-width,width,-2*k,-width,width,0,
    [-8.186,-3.049,1.176,5.208,8.073])
  run(state,b,street(high),()=>{
    controlRow(ctx,b,-door,-k,{d:0,w:width*2,label:east?utica:park,
      short:4,tall:east?0:1,wide:1,help:true,machine:true,booth:east,routes:'AC'})
  })
  // The paid side stops just before the bodies of the turnstiles.
  state.blocks.push(box(axis,door-k*.894,door+k*.95,-width,width))
  run(state,b,axis,()=>{
    for(const s of [-1,1])flight(b,outer-k*.133,s*8.467,k,east?'Utica Av':'Fulton Park')
    if(east)accessBay(b,0,4.149,0,roof,1,ctx.labels,maroon,false,false,false,true)
      .elevator(outer+1.649,-1,'EL344',0,2.382,2.685,'Exit Utica Av')
  })
}

function build(state:Layout,b:Batch){
  const aisles=[]
  for(const k of [-1,1]){
    hall(state,b,k,low,20.313,toe)
    hall(state,b,k,high,exit,Math.abs(gate(k)))
    streetLevel(state,b,k)
    if(k<0){
      fourSteps(state,b)
      hall(state,b,k,mid,threshold,landing)
      incline(state,b,state.main,avenue(high),-exit,-landing,-1.008,2*(ramp-1.008),mid,roof,true)
      incline(state,b,state.main,avenue(high),-exit,-landing,ramp-1.008,2.016,mid,roof,true)
    }else incline(state,b,state.main,avenue(low),toe,exit,0,ramp*2,high,roof,true)
    festival(state,b,k,low,high,mid,toe,landing,exit,ramp)
    const a=k<0?gate(k)+1.866:exit+.961,z=k<0?-exit-.961:gate(k)-1.866
    aisles.push({axis:avenue(high),a,z,lanes:[-1.717,.118,1.819],spacing:15.249})
  }
  stationLifts(state,b)
  return aisles
}

export const uticaAvenue:Crossing={
  tracks:{A48:{service:'A',grid:avenue(0)}},
  access,parts:[{name:'Utica Avenue and Fulton Park ramps',make:build}]
}
