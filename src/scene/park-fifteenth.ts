// 15 Street–Prospect Park. Two separate paid areas share one island
// and a winding public passage behind the west fence.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,type Axis,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {ceramic} from './irt-surfaces.ts'
import {cage,fence,turnstiles,autoGate,ticketMachine} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {windsorPier,windsorStair,windsorCeiling} from './windsor-platform.ts'
import {height,roof,pitch,floor,tile,crossAxis,windsorAxis,shell,wall,lights,door,posters,spur,streetFlight} from './windsor-hall.ts'

const north='Exit Prospect Park West & Bartel-Pritchard Sq'
const middle='Exit 16 St & Windsor Pl'
const south='Exit Windsor Pl & Howard Pl'
const a=-100.893,z=100.893,l=-6.123,r=4.174
const line=-2.907,limit=line+.901
const sections=[[-90.642,32.643],[39.741,74.118]]

function access(ctx:BayContext,q:Line){
  const stair=(key:string,d:number,k:number)=>{
    const group=wells(ctx,q,height,roof,'Trains','FG',undefined,key)
    windsorStair(ctx,group.stairs(d,k,1.877))
  }
  stair(north,65.827,1)
  stair(north,50.561,1)
  stair(middle,20.32,-1)
  stair(middle,-12.218,-1)
  stair(middle,-43.114,1)
  stair(south,-73.41,-1)
  windsorCeiling(ctx)
}

// The long west passage serves just two of the four north exits. A
// secondary return turns into the park before the end at the square.
function bartel(state:Layout,b:Batch,axis:Axis){
  const q=crossAxis(axis,95.938,l),end=-73.356,half=1.791
  run(state,b,q,()=>{
    b.sweep(ceramic(b,'granite'),end,0,[[-half,0],[half,0]],floor,1.829)
    b.sweep('cement',end,0,[[-half,roof],[half,roof]],tile,1.829)
    wall(b,end,0,half,-1)
    wall(b,end,0,-half,1,[[-37.139,-34.861]])
    for(const k of [-1,1])b.box('base',end,k*1.462,roof/2,.678,roof,.124,tile)
    lights(b,end,0,[-.867,.867])
    posters(b,half,-1,[-69.441,-48.934,-26.582,-8.736])
    door(b,-62.451,-half,1)
    for(const d of [-64.352,-31.18,-3.041])
      blade(b,d,0,roof-.134,3.181,wayfinding(b,'Trains','FG'),wayfinding(b,north))
    streetFlight(b,end,0,-1)
  })
  spur(state,b,q,-36,-half,-1,15.931,'Prospect Park West',true)
}

function gates(state:Layout,b:Batch,axis:Axis){
  const {main}=state
  run(state,b,axis,()=>{
    for(const [start,end] of sections){
      let edge=start
      for(const d of start<0?[-83.185,-49.962,-12.118]:[55.072]){
        const short=d===-49.962
        const span=short?3*.897+.284:2*1.422
        const left=d-span/2,right=d+span/2
        const post=left-(short?2.003:0)
        for(let v=edge;v<post-1.27;v+=pitch)
          fence(b,v,Math.min(v+pitch,post-1.27),line,-1)
        fence(b,post-1.27,post,line,-1,true)
        if(short){
          booth({...main.ctx[0],b},(post+left)/2,line,1,0,'Station Agent')
          turnstiles(b,left+.142,line,-1,3)
          autoGate(b,right+.643,line,-1)
        }else{
          cage(b,d-.711,line,-1,false)
          cage(b,d+.711,line,-1,d< -60)
        }
        const title=d>0?north:d< -56?south:middle
        const x=line+.826
        b.box('column',d,x,2.393,.063,.397,2.507,0x202428)
        b.face(wayfinding(b,title),d,x+.038,2.393,2.478,.379,HALF)
        b.face(wayfinding(b,'Trains','FG'),d,x-.038,2.393,2.478,.379,-HALF)
        edge=right+(short?1.286:0)
        for(const k of [-1,1])helpPoint(b,edge+.636,line-k*.305,0,k)
      }
      for(let v=edge;v<end;v+=pitch)fence(b,v,Math.min(v+pitch,end),line,-1)
    }
  })
  for(const [start,end] of sections)for(const v of [start,end]){
    run(state,b,crossAxis(axis,v),()=>{
      if(v<0||v>70){
        const x=(line+r)/2
        fence(b,line,x-2.689,0,1)
        fence(b,x-2.689,x-1.422,0,1,true)
        cage(b,x-.711,0,v>0?-1:1,true)
        cage(b,x+.711,0,v>0?-1:1,false)
        fence(b,x+1.422,r,0,1)
      }else fence(b,line,r,0,1)
    })
  }
}

function make(state:Layout,b:Batch){
  const axis=windsorAxis(state.main)
  shell(state,b,axis,a,z,l,r)
  for(const [lo,hi] of sections)
    state.rooms.push(box(axis,lo+(lo<0?.912:.137),hi-(hi>70?.912:.137),limit,r-.149))
  run(state,b,axis,()=>{
    const opening=(v:number):[number,number]=>[v-1.139,v+1.139]
    wall(b,a,z,l,1,[-11.327,48.665,95.938].map(opening))
    wall(b,a,z,r,-1,[-95.41,78.751].map(opening))
    lights(b,a,z,[-4.277,2.794])
    for(const [start,end] of [[-96,-81],[-70,-56],[-32,-20],[-8,8],[24,39],[57,64],[76,85]])
      lights(b,start,end,[0])
    for(let i=-21;i<=21;i++){
      const v=i*pitch
      if(v>31&&v<41||v>72&&v<81||v< -89)continue
      for(const x of [-1.468,1.468]){
        if(x<0&&[-83.185,-49.962,-12.118,55.072].some(d=>Math.abs(v-d)<4.409))continue
        if(state.main.flights.some(({o})=>Math.abs((o.a+o.z)/2-state.main.st.d-v*state.main.ctx[0].north)<5.513))continue
        windsorPier(b,v,x,0,roof)
        state.blocks.push(box(axis,v-.312,v+.312,x-.312,x+.312))
      }
    }
    posters(b,l,1,[-88.56,-77.224,-68.451,-59.665,-37.1,-28.266,-18.374,-5.661,
      5.872,14.761,23.827,33.856,42.128,61.947,72.512,85.533])
    posters(b,r,-1,[-63.478,-24.853,9.345,61.66])
    for(const v of [-98.551,-92.116,90.076])door(b,v,l,1)
    for(const v of [-97.235,85.212,90.109])door(b,v,r,-1)
    for(const v of [-73.122,-32.866,12.471,48.123,68.446,87.682]){
      const front=wayfinding(b,v>38?north:middle),back=wayfinding(b,v>38?north:v<0?south:middle)
      blade(b,v,0,roof-.208,2.732,front,back)
    }
    for(const v of [-70.144,-26.515,14.415,67.822])
      blade(b,v,-4.445,roof-.198,2.81,wayfinding(b,north),wayfinding(b,middle))
  })
  gates(state,b,axis)
  run(state,b,crossAxis(axis,-49.962),()=>{
    for(const x of [-.48,.48])ticketMachine(b,l+.45,x,-1)
  })
  bartel(state,b,axis)
  spur(state,b,axis,-95.41,r,1,4.541,'Windsor Pl')
  spur(state,b,axis,-11.327,l,-1,6.795,'16 St')
  spur(state,b,axis,48.665,l,-1,13.692,'Prospect Park Southwest')
  spur(state,b,axis,78.751,r,1,2.377,'Prospect Park Southwest',true)
  return sections.map(([lo,hi])=>({axis,a:lo+1.534,z:hi-1.534,lanes:[2.476,3.363],spacing:24.371}))
}

export const parkFifteenth:Crossing={
  tracks:{F25:{service:'F',grid:avenue(0),curved:true}},
  access,parts:[{name:'15 Street and Windsor Place',make}]
}
