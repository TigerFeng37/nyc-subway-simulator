import {smoothstep} from '../lines.ts'
import {bridgeSite,bridgeHeads} from '../nyc-ind-west.ts'
import type {Crossing} from './paid-station.ts'
import {type Batch,HALF} from './geometry.ts'
import {type Layout,position,roomFrame,local} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {bars} from './broadway-local-control.ts'
import {queensBank,vending} from './queens-fares.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {glassStreetCar,glassCabCut} from './fort-washington-fares.ts'
import {streetName,streetFlight,pavement,headAxis,road} from './ind-west-street.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {platform,mezz,mall,busStair,busPassage,bridgeSign} from './ind-bus-hall.ts'

const title={name:'175 Street',routes:'A',accessible:true}
const near=position(mezz,69.86,7.47)
const cab=roomFrame(near.u,near.v,near.h,bridgeSite.tracks.A07.angle)
const cut=glassCabCut(cab)
const y=3.012,green=0x346249,ash=0x716758,cream=0xf6efe4
const south=-84.432,north=39.913,half=7.044
const gates=[-92.53,57.426]

function plaque(b:Batch){
  return plate(b,'ind-gwb-accessibility',714,526,(p,w,h)=>{
    p.fillStyle='#6f4b30';p.fillRect(0,0,w,h)
    p.strokeStyle='#c6a975';p.lineWidth=8;p.strokeRect(12,11,w-24,h-22)
    label(p,'EDITH PRENTISS',w/2,118,65,w-100,'#f4d797','center')
    for(const [i,line] of ['Washington Heights','Transit accessibility advocate','2021'].entries())
      label(p,line,w/2,233+i*81,39,w-122,'#f2d994','center')
  })
}

function bridgeMezzanine(state:Layout,b:Batch){
  const {holes}=cuts(state,mezz.h)
  const stair=bridgeHeads.map(q=>streetFlight(state,b,mezz,q,mall.h,y,green))
  const by=(a:number,z:number)=>holes.filter(o=>{
    const d=local(mezz,position(o.axis,(o.a+o.z)/2,(o.l+o.r)/2)).d
    return d>=a&&d<=z
  })
  paidHall(state,b,box(mezz,-125.173,south,-19.413,23.271),y,[],stair.slice(4),
    [[2,-half,half]],[-17.21,-11.071,-8.378,-3.613,3.613,9.418,16.721,21.877],green)
  paidHall(state,b,box(mezz,south,north,-half,half),y,by(south,north),[],
    [[-2,-half,half],[2,-half,half]],[-5.862,-2.612,2.612,5.862],green)
  paidHall(state,b,box(mezz,north,busStair,-25.713,21.456),y,by(north,busStair),[...stair.slice(0,4),cut],
    [[-2,-half,half],[2,.254,4.806]],[-23.718,-20.156,-15.866,-12.336,-7.856,-3.907,3.907,9.632,14.376,19.721],green)
  const label177='177 St & Fort Washington Av',label175='175 St & Fort Washington Av'
  for(const k of [-1,1]){
    bars(state,b,mezz,gates[0],south,k*half,y,k)
    bars(state,b,mezz,north,gates[1],k*half,y,k)
  }
  queensBank(state,b,mezz,gates[0],-half,half,-1,label175,'A',y,5,'Station Agent',1)
  queensBank(state,b,mezz,gates[1],-half,half,1,label177,'A',y,5,'Station Agent',1)
  vending(state,b,mezz,-98.125,-18.665,1,2)
  vending(state,b,mezz,80.126,20.735,-1,2)
  run(state,b,mezz,()=>{
    const north=wayfinding(b,'Exit 177 St|GWB Bus Station'),south=wayfinding(b,'Exit 175 St')
    for(const d of [-81.426,-42.664,-4.812,23.751,42.816])blade(b,d,0,y,3.334,north,south)
    for(const k of [-1,1]){
      for(let j=0;j<34;j++){
        const d=-89.913+4.572*j,x=k*4.642
        if(Math.abs(d-gates[1])<3.019||d>51.72)continue
        state.blocks.push(box(mezz,d-.19,d+.19,x-.207,x+.207))
        b.box('column',d,x,y/2,.183,y,.224,green)
        b.box('steel',d,x,.158,.347,.316,.346,ash)
        for(const t of [-1,1])b.box('column',d,x+t*.123,y/2,.056,y,.344,green)
        b.box('column',d,x,y-.151,.486,.301,.383,green)
        if(j%5===2){
          b.box('base',d,x,1.817,.385,.676,.41,0x141515)
          b.face(wayfinding(b,'175 St'),d,x-k*.199,1.816,.387,.128,-k*HALF)
        }
      }
    }
    const bus=bridgeSign(b,true),trains=bridgeSign(b,false)
    for(const d of [63.415,85.137]){
      b.box('column',d,2.53,2.455,3.966,.606,.127,0x173465)
      flushPanel(b,bus,d,2.53,2.455,3.883,.562,-.069)
      flushPanel(b,trains,d,2.53,2.455,3.883,.562,.069)
    }
    blade(b,64.917,7.624,y,2.984,gateArrow(b,'177 St',0,true),wayfinding(b,'Trains','A'))
    for(const [d,x,k] of [[-103.175,13.421,-1],[-101.856,-10.331,-1],[78.853,-13.12,1],[79.76,12.634,1]]){
      const st=k<0?label175:label177,a=wayfinding(b,'Exit '+st),q=wayfinding(b,'Trains','A')
      blade(b,d,x,y,3.026,k>0?a:q,k>0?q:a)
    }
    // Keep one central column line on the platform. Two rows upstairs
    // frame the long paid waiting area between the end booths.
    for(const d of [-119.32,-114.748,-110.176,-105.604,-101.032,70.942,75.514,80.086,84.658]){
      for(const x of [-4.962,5.812]){
        state.blocks.push(box(mezz,d-.174,d+.174,x-.162,x+.162))
        b.box('column',d,x,y/2,.241,y,.227,green)
        b.box('steel',d,x,.18,.338,.361,.343,ash)
      }
    }
  })
  stationLifts(state,b)
  glassStreetCar(state,b,cab,mall.h,'EL123',streetName(b,title),'177 St')
  run(state,b,cab,()=>{
    b.box('base',.647,1.227,1.547,.109,.728,.997,0x50331f)
    b.face(plaque(b),.647,1.292,1.546,.966,.711,HALF)
  })
  return [{axis:mezz,a:-80.976,z:37.981,lanes:[-2.461,2.461],spacing:15.061}]
}

function bridgeStreet(state:Layout,b:Batch){
  const other={...title,accessible:false,entry:'Uptown & Downtown'}
  pavement(state,b,mezz,mall.h,other,bridgeHeads.slice(0,3),[37,87,-26.223,-6.034])
  pavement(state,b,mezz,mall.h,title,bridgeHeads.slice(3,4),[52,86,5.491,22.653],[cut])
  pavement(state,b,mezz,mall.h,other,[bridgeHeads[4]],[-132,-90,-21.163,-6.034])
  pavement(state,b,mezz,mall.h,other,[bridgeHeads[5]],[-133,-90,6.034,24.731])
  run(state,b,mall,()=>{
    road(b,-165,110,6.034,[-101.43,54.037])
    broadwayBlock(state,b,mall,62.439,95.97,-26.967,-44.853,23.014)
    broadwayBlock(state,b,mall,61.428,96.164,23.612,42.893,22.617)
    broadwayBlock(state,b,mall,-113.466,-147.121,-22.01,-41.23,21.864)
    broadwayBlock(state,b,mall,-112.267,-145.023,25.388,45.334,23.974)
  })
  for(const [i,q] of bridgeHeads.entries()){
    const axis=headAxis(mall,q)
    const runLength=stairRun(mall.h-mezz.h)
    const stone=0xafa18a
    run(state,b,axis,()=>{
      const r=q.width/2
      for(const k of [-1,1]){
        const x=k*(r+.173)
        b.box('cement',-runLength/2,x,.487,.396,1.012,runLength+.314,0xd9cdb6)
        b.box('base',-runLength/2,x,1.051,.445,.139,runLength+.519,stone)
        for(let j=0;j<9;j++)b.box('base',-runLength*j/8,x,.51,.411,1.03,.031,0x776651)
        for(const d of [0,-runLength]){
          b.box('base',d,x,.687,.583,1.415,.583,stone)
          b.box('base',d,x,1.414,.681,.169,.716,cream)
          b.box('base',d,x,1.526,.56,.074,.61,stone)
        }
        state.blocks.push(box(axis,-runLength-.182,.227,x-.187,x+.187))
      }
      b.box('base',-runLength-.217,0,.674,2*r,.729,.289,stone)
      b.box('base',-runLength-.164,0,1.251,2*r+.222,.123,.694,cream)
      // Lift the sign above the stone cap at these masonry stairheads.
      b.box('column',-runLength,0,1.727,2*r,.737,.233,0x161716)
      for(const k of [-1,1])flushPanel(b,streetName(b,i===3?title:other),-runLength,0,1.727,2*r-.097,.602,k*.123)
    })
  }
}

export const ind175:Crossing={
  tracks:{A07:{grid:platform,service:'A'}},
  access(ctx,line){
    const bank=wells(ctx,line,mezz.h,y,'Uptown & Downtown','A')
    bank.ride(47.77,1,'EL124')
    for(const [d,k] of [[-68.144,-1],[-24.202,1],[6.617,-1],[30.407,1]])bank.stairs(d,k,2.211)
  },
  parts:[
    {name:'175 St │ 175 and 177 St controls',make:bridgeMezzanine},
    {name:'175 St │ George Washington Bridge Bus Station',make:busPassage,show:p=>local(platform,p).d>37},
    {name:'175 St │ stone entrances',make:bridgeStreet,show:p=>p.h>mezz.h-.171&&local(platform,p).d<138}
  ],
  daylight:p=>{
    const {d}=local(platform,p)
    return d>95?{outside:0,sky:0}:{outside:smoothstep(mall.h-4.717,mall.h,p.h),sky:smoothstep(mall.h-6,mall.h-1.86,p.h)}
  },
  exposed:(_,p)=>local(platform,p).d<135&&p.h<mezz.h+3.967
}
