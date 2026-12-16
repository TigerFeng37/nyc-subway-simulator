import type {Crossing} from './paid-station.ts'
import {smoothstep} from '../lines.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Line,avenue,roomFrame} from './hub-plan.ts'
import {box,side,run,room,blade} from './hub-room.ts'
import {cuts,stationLifts,wells} from './paid-wells.ts'
import {gateArrow,plate,transferFace,label} from './union-signs.ts'
import {frame,serif,mosaic,diamond} from './bmt-ceramic.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {ticketMachine} from './verdi-gates.ts'
import {pelhamGate,streetFlight} from './pelham-fares.ts'
import {huntsExit,mezz,square} from './pelham-square.ts'

const low=avenue(0),tile=avenue(mezz),height=3.274
const exit='Hunts Point Av & E 163 St',southeast='Southern Blvd'
const start=-45.016,end=15.217,left=-9.616,right=19.113,paid=12.278
const steel=0x304c44,band=0x71584b,stone=0xc6bb9e
const direction=(up:boolean)=>up?'Pelham Bay Park':'Manhattan'

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  const bank=wells(ctx,line,mezz,height,direction(up),'6',undefined,'Exit '+exit)
  bank.stairs(-23.227,1,1.978)
  bank.stairs(9.526,-1,1.978)
  bank.ride(-7.112,1,up?'EL196':'EL197',0,2.354,2.536)
  if(up)wells(ctx,line,mezz,3.008,direction(up),'6',undefined,'Exit '+southeast)
    .stairs(-66.206,-1,1.941)
}

function tablet(b:Batch,up:boolean){
  return mosaic(b,'hunts-'+up,946,123,(p,w,h)=>{
    const tan='#b8997a',brown='#54443d'
    frame(p,w,h,[[0,brown],[5,tan],[10,'#d9cba3'],[15,brown]])
    serif(p,up?'UP TOWN TRAINS':'DOWN TOWN TRAINS',w/2,62,77,w-129)
    for(const x of [36,w-36])for(const y of [24,h-24]){
      diamond(p,x,y,15,15,'#a79279');diamond(p,x,y,9,9,'#524d45')
    }
  },5,'pelham-')
}

function comfort(state:Layout,b:Batch,k:number){
  const x=left+1.131,d=-11.41+k*2.539
  state.blocks.push(box(tile,d-1.864,d+1.864,left,left+2.54))
  const brick=exteriorSkin(b,'brick')
  const text=k>0?'Women':'Men'
  const key=plate(b,'hunts-wc-'+text,512,117,(p,w,h)=>{
    p.fillStyle='#19252b';p.fillRect(0,0,w,h)
    label(p,text,w/2,h/2,86,456,'#fff','center')
  })
  b.box(brick,d,x,height/2,2.438,height,3.931,0xbb7053)
  b.box('column',d,x+1.26,1.113,.159,2.226,1.143,steel)
  b.box('steel',d,x+1.356,1.12,.064,2.099,1.037,0x777975)
  b.box('rubber',d,x+1.368,2.476,.179,.418,1.677,steel)
  b.face(key,d,x+1.472,2.476,1.657,.391,HALF)
  b.box('chrome',d+.365,x+1.418,1.146,.077,.531,.056,stone)
}

function decorate(state:Layout,b:Batch){
  const brick=exteriorSkin(b,'brick')
  for(const s of [-1,1]){
    const x=4.014*s
    for(const k of [-1,1]){
      const d=k>0?end:start
      b.face(tablet(b,s>0),d-k*.075,x,2.455,3.744,.488,k>0?0:Math.PI)
    }
    const name=plate(b,'hunts-bound-'+s,1242,181,transferFace(direction(s>0),'6',0,true))
    const stairs=gateArrow(b,exit,0,true)
    for(const k of [-1,1]){
      const d=k>0?1.625:-15.542
      blade(b,d,x,2.729,3.304,k>0?name:stairs,k>0?stairs:name)
    }
    comfort(state,b,s)
  }
  for(let i=0;i<13;i++){
    const d=-42.18+4.572*i
    b.box('column',d,(left+right)/2,height-.082,right-left,.162,.167,0x6c6253)
    for(const x of [-6.968,0,6.965,10.516,16.207]){
      b.box('steel',d+.611,x,height-.215,.359,.278,.381,0x5a5b56)
      b.pole('lamp',d+.611,x,height-.379,.14,.157,0xffe4bd)
      b.face('reflection',d+.611,x,height-.476,.811,.773,0,0xffdfbe,HALF)
    }
    if(i%2===1)for(const x of [-6.966,6.965]){
      b.box('column',d,x,height/2,.101,height,.287,steel)
      for(const k of [-1,1])b.box('column',d+k*.126,x,height/2,.347,height,.044,steel)
      b.box('cement',d,x,.113,.411,.226,.415,stone)
      state.blocks.push(box(tile,d-.211,d+.211,x-.211,x+.211))
    }
  }
  for(const d of [-36.29,3.59]){
    for(const k of [-1,1]){
      const z=d+1.71*k
      b.box(brick,z,right-.539,height*.5,1.371,height,.641,0xb6664c)
      for(const h of [.173,height-.227])b.box('cement',z,right-.547,h,1.444,.345,.716,stone)
    }
    b.box(brick,d,right-.249,2.982,.947,.562,3.716,0xb6694f)
  }
  for(const d of [-13.173,-11.442])ticketMachine(b,d,18.366,-1)
}

function hall(state:Layout,b:Batch){
  const {holes}=cuts(state,mezz,(_,f)=>((f.o.a+f.o.z)/2-state.main.axis.d)*f.ctx.north> -52)
  const q=box(tile,start,end,left,right),car=roomFrame(13.764,-42.24,mezz,HALF)
  room(state,b,q,height,holes,[box(car,0,2.49,-1.245,1.245)])
  side(state,b,q,-1,height,[],band)
  const width=2.636
  side(state,b,q,1,height,[-36.29,3.59].map(d=>[d-width/2,d+width/2]),band)
  for(const k of [-2,2])side(state,b,q,k,height,[],band)
  for(const d of [-36.29,3.59])streetFlight(state,b,right,d,mezz,HALF,width,4.104,exit)
  const back=-39.221
  const bank=roomFrame(paid,(back+end)/2,mezz,HALF)
  pelhamGate(state,b,bank,{gate:0,width:end-back,count:8,agent:true,lift:true,exit,machine:true})
  // The elevator lobby projects south beyond the fare line.
  state.blocks.push(box(tile,start,back,13.719,right))
  run(state,b,tile,()=>{
    decorate(state,b)
    b.box('column',(end+back)/2,paid,3.028,.184,.426,end-back,steel)
    b.box('column',back,(right+paid)/2,height/2,right-paid,height,.132,steel)
    state.blocks.push(box(tile,back-.088,back+.088,paid,right))
    for(const d of [start+.769,back-.729])b.box('column',d,13.778,height*.5,.138,height,1.451,steel)
  })
  stationLifts(state,b)
  square(state,b)
  huntsExit(state,b)
  return [{axis:tile,a:start+1.11,z:end-1.11,lanes:[-.811,.811,8.717,10.461],spacing:12.879}]
}

export const huntsPoint:Crossing={
  tracks:{'613':{service:'6',grid:low}},access,parts:[{name:'Monsignor Del Valle Square',make:hall}],
  daylight(p){
    return {outside:smoothstep(mezz+.855,mezz+4.1,p.h)*(p.v< -60?.55:.874),
      sky:smoothstep(mezz+.321,mezz+1.936,p.h)}
  }
}
