// Botanic Garden / Franklin Av–Medgar Evers College. The shuttle is
// above the IRT, but its platforms are covered for their full length.
import {botanicSite} from '../nyc-botanic.ts'
import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {type Layout,type Line,local} from './hub-plan.ts'
import {at,blade,box,line as segment,run,skin,strip} from './hub-room.ts'
import {girders,lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {track} from './mixed-station.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {wayfinding} from './union-stairs.ts'
import {gardenTile} from './botanic-tiles.ts'
import {fareArray} from './botanic-fares.ts'
import {botanicRoads,passageLeft,passageRight} from './botanic-platform.ts'
import {passage,westLevel,westRoof} from './botanic-passage.ts'

const shuttle=track(botanicSite,'S04','SF'),irt=track(botanicSite,'239','2')
const s=shuttle.grid,i=irt.grid
const upper={...s,h:39.99},upperRoof=2.84
const center={...i,h:35.322},centerRoof=2.932
const eastern='Exit Eastern Pkwy',franklin='Exit Franklin Av & Eastern Pkwy'

function access(ctx:BayContext,line:Line){
  const {deck,north,b}=ctx
  const up=deck.uptown
  if(line.id==='S04'){
    const stairs=wells(ctx,line,upper.h,upperRoof,up?'Franklin Av':'Prospect Park','S',
      up?undefined:'to-239',eastern)
    for(const k of [-1,1])stairs.stairs(7*k,-k,2.387,up?.78:-.78)
    if(!up)return
    const d=deck.d+32.5*north,x=line.axis.x+north*(passageLeft+passageRight)/2
    registerSharedGallery(b,0,[],[],[],[{a:d-.871,z:d+.871,l:x-1.331,r:x+1.331,station:'to-239'}])
    return
  }
  const title=up?'Manhattan':'New Lots Av, Utica Av|& Flatbush Av'
  wells(ctx,line,westLevel(s),westRoof,title,'2345','to-S04').stairs(64,1,2.14)
  const bank=wells(ctx,line,center.h,centerRoof,title,'2345',undefined,franklin)
  bank.stairs(-16,1,2.4384)
  bank.stairs(-1,-1,2.4384)
}

function crossover(state:Layout,b:Batch){
  const q=upper,y=upperRoof
  const a=-11.68,z=11.68,side=8.45,gateAt=-2.26,bank=4.89
  const shape=[[a,-side],[z,-side],[z,side],[a,side],[a,bank],[gateAt,bank],[gateAt,-bank],[a,-bank]]
    .map(([d,x])=>at(q,d,x))
  const {holes}=cuts(state,q.h)
  skin(state,b,shape,q.h,holes)
  skin(state,b,shape,q.h+y,[],true)
  state.rooms.push(box(q,gateAt,z,-side,side),box(q,a,gateAt+.68,-side,-bank),box(q,a,gateAt+.68,bank,side))
  for(const [index,p] of shape.entries()){
    if(index===5)continue
    segment(state,b,p,shape[(index+1)%shape.length],q.h,len=>gardenTile(b,0,len,0,1,0,y))
  }
  // The single street flight behind the four turnstiles faces south.
  fareArray(state,b,q,gateAt,bank,y,true)
  run(state,b,q,()=>{
    for(const x of [-6.923,-3.443,0,3.443,6.923])
      strip(b,Math.abs(x)>bank?a+.098:gateAt+.098,z-.098,x,y-.058,true)
    for(const d of [-8.256,-3.621,3.621,8.256]){
      if(d<0){
        for(const sign of [-1,1])b.box('column',d,sign*(side+bank)/2,y-.1,side-bank,.19,.154,0x5e594c)
      }else b.box('column',d,0,y-.1,2*side,.19,.154,0x5e594c)
    }
  })
  // Local +d now looks east, toward the Franklin Av stairs and IRT.
  const across={...q,s:q.c,c:-q.s}
  run(state,b,across,()=>{
    blade(b,0,0,y,2.61,wayfinding(b,'Franklin Av','S2345'),wayfinding(b,'Prospect Park','S'))
  })
  return [{axis:across,a:-7.81,z:7.81,lanes:[-.861,.861],spacing:12}]
}

function franklinHall(state:Layout,b:Batch){
  const subway=state.lines.get('239')!
  const q=box(center,-22.72,5.8,-9.9,9.9)
  lobby(state,b,subway,q,centerRoof,{
    ...cuts(state,center.h),band:0x335886,lights:[-7.71,-3.53,0,3.53,7.71],
    open:[{k:-2,d:0,w:11.2}]
  })
  fareArray(state,b,center,q.a,5.6,centerRoof)
  girders(state,b,subway,q,centerRoof,0xc49639,[-2.98,2.98],-20.89,4.572,0)
  run(state,b,center,()=>{
    for(const d of [-15.526,-2.029])
      blade(b,d,0,centerRoof,2.344,wayfinding(b,'Trains','2345'),wayfinding(b,franklin))
  })
  return [{axis:center,a:-22.122,z:5.121,lanes:[-1.338,1.338],spacing:10}]
}

export const botanic:Crossing={
  tracks:{S04:shuttle,'239':irt},access,roads:botanicRoads,
  parts:[
    {name:'Eastern Pkwy crossover',make:crossover,show:p=>Math.abs(local(s,p).x)<22&&p.h>35},
    {name:'Botanic Garden passage',make:(state,b)=>{
      passage(state,b,s,i)
      return [{axis:{...i,h:westLevel(s)},a:58.8,z:76.2,lanes:[-1.472,1.472],spacing:14}]
    },show:p=>local(i,p).d>38},
    {name:'Franklin Av gates',make:franklinHall,show:p=>local(i,p).d<37}
  ],
  daylight(p){
    const q=local(s,p)
    const sky=(1-smoothstep(9,15,Math.abs(q.x)))*smoothstep(35.13,36.132,p.h)
    return {outside:sky*smoothstep(19,47,Math.abs(q.d))*.21,sky}
  },
  exposed(line,p){
    const x=local(s,p).x
    return line.id==='S04'?x<23&&p.h>35:x>11&&p.h<36.22
  }
}
