// Forest Hills–71 Avenue. The longitudinal station grid follows Queens
// Boulevard towards Jamaica. The two paid zones are separated by a public
// cross-passage between the bank and the south sidewalk of Queens Blvd.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {avenue,roomFrame,type Line,type Layout} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {girders,lobby,type Mouth} from './paid-halls.ts'
import {stationLifts,wells,cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {streetLift} from './lexington-fares.ts'
import {queensBank,queensExit,vending,restroom} from './queens-fares.ts'
import {continentalBeam,tower} from './queens-finish.ts'

const height=4.572,roof=3.102,half=13.869
const axis=avenue(height),green=0x749b73
const west='70 Road & Queens Blvd',east='71 Av & Queens Blvd',bank='108 St & 71 Av'
const both='EFMR'

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown,title=up?'Jamaica & 179 St':'Manhattan & Brooklyn'
  const flights=(exit:string)=>wells(ctx,line,height,roof,title,up?'EF':both,undefined,exit)
  const old=flights('Exit '+west),middle=flights('Exit '+bank),front=flights('Exit '+east)
  old.stairs(-69.184,-1,2.037)
  old.stairs(-52.39,-1,2.098)
  middle.stairs(-32.416,1,2.108)
  middle.stairs(-16.428,1,2.349)
  middle.ride(up?16.17:11.96,-1,up?'EL438':'EL439',0,2.438,2.643)
  middle.stairs(30.637,-1,2.263)
  front.stairs(53.988,1,2.117)
  front.stairs(78.211,1,2.184)
  if(!up)tower(ctx,-85.491,9.429,'Dispatcher')
}

function passage(state:Layout,b:Batch,k:number){
  const plus=k>0,span=plus?5.076:3.89
  const start=roomFrame(k*half,0,height,k*HALF)
  const runOut=plus?13.472:10.491,stair=plus?-2.463:-1.228
  const end=roomFrame(k*(half+runOut),-k*stair,height,k*HALF)
  const hall=box(start,0,runOut,-span,span)
  const doors:Mouth[]=[{k:-2,d:0,w:span*2},{k:2,d:stair,w:2.715}]
  if(plus)doors.push({k:2,d:2.364,w:2.335})
  lobby(state,b,state.main,hall,roof,{open:doors,band:green,lights:[-2.217,1.619],warm:true})
  queensExit(state,b,end,2.715,plus?'71 Av & Queens Blvd':'108 St & Queens Blvd',plus?'S4':'S3')
  if(plus){
    run(state,b,start,()=>{
      streetLift({...state.main.ctx[0],b},runOut,2.364,'EL437')
      blade(b,runOut-2.348,1.947,roof-.175,2.501,
        wayfinding(b,'To street','','EL437'),wayfinding(b,'Trains',both))
    })
    state.blocks.push(box(start,runOut-.312,runOut+.8,1.075,3.688))
  }
  vending(state,b,start,4.476,span-.644,-1,3)
  run(state,b,start,()=>{
    const path=plus?'Exit 71 Av':'Exit 108 St'
    blade(b,1.363,-.416,roof-.192,3.369,wayfinding(b,path),wayfinding(b,'Trains',both))
    for(let d=1.16;d<runOut-.16;d+=3.048){
      b.box('base',d,0,roof-.064,2*span,.123,.274,0xb9b7ac)
      for(const x of [-span+.116,span-.116])b.box('base',d,x,roof/2,.221,roof,.414,0xddd8c6)
    }
  })
}

function mezzanine(state:Layout,b:Batch){
  const q=box(axis,-93.164,94.419,-half,half),main=state.main
  lobby(state,b,main,q,roof,{...cuts(state,height),
    band:green,lights:[-11.94,-8.742,-4.201,-.199,4.201,8.742,11.94],
    open:[{k:-1,d:-79.08,w:9.326,exit:west,lanes:4,highExit:true},
      {k:-1,d:0,w:7.78},{k:1,d:0,w:10.152},
      {k:-1,d:87.697,w:8.481,exit:bank,lanes:2},
      {k:1,d:67.05,w:10.279,exit:east,lanes:4}]})
  for(const k of [-1,1]){
    queensBank(state,b,axis,k*5.731,-half,half,-k,k>0?bank:west,both,roof,k>0?7:5,k>0?'N333':'')
    passage(state,b,k)
  }
  stationLifts(state,b)
  for(const k of [-1,1])restroom(state,b,axis,14.079+k*1.887,-half,1,k<0?'Women':'Men')
  girders(state,b,main,q,roof,continentalBeam,[-10.371,-2.352,2.352,10.371],-89.154,4.572,4)
  run(state,b,axis,()=>{
    for(let v=-89.154;v<q.z;v+=4.572){
      b.box('base',v,0,roof-.096,half*2,.192,.329,0xe0dccf)
    }
    // The long ribs and runs of conduit continue through both control areas.
    for(const k of [-1,1])for(let j=0;j<5;j++){
      b.pipe('steel',q.a,q.z,k*(3.194+j*.132),roof-.24,.044,j%2?0xbfc0af:0x74736a)
    }
    for(const v of [-82.091,-39.391,39.391,87.697]){
      const label=wayfinding(b,'Exit '+(v>0?east:west))
      const returnTo=wayfinding(b,'Exit 108 St & 71 Av','','EL437')
      blade(b,v,0,roof-.249,3.972,v>0?label:returnTo,v>0?returnTo:label)
    }
    for(const v of [-22.12,21.832]){
      const title=wayfinding(b,'Manhattan & Brooklyn',both)
      const queens=wayfinding(b,'Jamaica & 179 St','EF')
      blade(b,v,-6.876,roof-.257,3.291,title,title)
      blade(b,v,6.876,roof-.257,3.291,queens,queens)
    }
  })
  return [-1,1].map(k=>({axis,a:k>0?9.176:-89.783,z:k>0?89.783:-9.176,lanes:[-1.032,1.032],spacing:13.8}))
}

export const forestHills:Crossing={
  tracks:{G08:{service:'E',grid:avenue(0)}},
  access,parts:[{name:'Continental Avenue galleries and 108 St crossing',make:mezzanine}]
}
