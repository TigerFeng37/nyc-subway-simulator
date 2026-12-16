// The southern bank is staffed. The ramp to McDonald Avenue's street
// lift reverses direction along the west wall, beyond the seven readers.
import type {Batch} from './geometry.ts'
import {type Layout,avenue,street} from './hub-plan.ts'
import {run,strip,blade} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {helpPoint} from './nyc-furniture.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {cage,turnstiles,fence,autoGate,ticketMachine} from './bergen-control.ts'
import {height,roof,wall,floor,tile,streetFlight} from './windsor-hall.ts'
import {green} from './church-platform.ts'

export const northExit='Exit Albemarle Rd & McDonald Av'
export const southExit='Exit Church Av & McDonald Av'
export const half=10.681,northGate=88.418,southGate=-93.946
const west=-13.679,east=13.573

export function churchFare(state:Layout,b:Batch,north:boolean){
  const gate=-(north?northGate:southGate)
  run(state,b,street(height),()=>{
    helpPoint(b,north?-7.321:7.516,gate+(north?-.326:.326),0,north?1:-1)
    if(north){
      const end=1.422*2.5
      fence(b,-half,-end-2.543,gate,-1)
      autoGate(b,-end-1.9,gate,-1)
      fence(b,-end-1.257,-end,gate,-1,true)
      for(let i=-2;i<=2;i++)cage(b,i*1.422,gate,-1,Math.abs(i)===2)
      fence(b,end,half,gate,-1)
      ticketMachine(b,-half+.397,gate-3.051,-1)
      helpPoint(b,4.001,gate+.37,0,-1)
    }else{
      const end=.897*3.5
      fence(b,-half,-end-1.428,gate,1)
      autoGate(b,-end-.785,gate,1)
      turnstiles(b,-end,gate,1,7)
      fence(b,end+.142,end+1.427,gate,1,true)
      fence(b,end+1.427,half,gate,1)
      booth({...state.main.ctx[0],b},-6.084,gate+1.221,-1,0,'Station Agent')
      helpPoint(b,5.131,gate-.286,0,1)
    }
  })
}

function streetLift(state:Layout,b:Batch){
  const end=-74.124,base=-97.836,rise=.839,u=(west-half)/2
  run(state,b,avenue(height),()=>{
    for(const [x,s] of [[west,1],[-half-.186,-1]]){
      b.sweep(porcelain(b),base,end,[[x,0],[x,roof+rise]],tile,1.829)
      const edge=x+s*.176
      for(const y of [.65,.917])b.rod('chrome',b.coord(base,edge,y),b.coord(end,edge,rise+y),.035,0x969a95)
      for(let i=0;i<=17;i++)b.pole('steel',base+i*(end-base)/17,edge,.472+rise*i/17,.024,.954,0x838780)
    }
    const point=(t:number,x:number,y=0)=>b.coord(base+t*(end-base),x,y+t*rise)
    b.ribbon('cement',0xaaa197,4,(t,k)=>[point(t,k?-half:west),t*13,k*1.66])
    b.ribbon('base',0xe5e3d6,2,(t,k)=>[point(t,k?west:-half,roof),t,k])
    b.rod('strip',point(0,u,roof-.14),point(1,u,roof-.14),.067,0xfffeec)
    const q=state.main.ctx[0]
    blade(b,base+.624,u,roof-.197,2.241,wayfinding(b,'Exit Church Av','','EL373'),wayfinding(b,'Trains','FG'))
    accessBay(b,0,u,rise,rise+2.996,1,q.labels,green,false,false,false,true)
      .elevator(end+1.234,1,'EL373',0,2.643,2.451,'Exit Church Av')
    b.box('base',end+2.501,u,1.87,3.047,3.761,.095,0xe5ddcc)
  })
}

// The opposite street flights have their feet at different chainages.
// Extend the public vestibules only as far as needed to show those turns.
export function churchStreets(state:Layout,b:Batch,north:boolean){
  const axis=avenue(height),hall=street(height)
  const a=north?97.331:-155.186,z=north?112.488:-97.836
  const l=north?-15.922:west,r=north?25.617:east
  const corners=north?[[-14.659,105.341,-1],[24.347,104.542,1]]:
    [[-12.383,-112.001,1],[-12.383,-153.292,-1],[12.285,-104.781,1],[12.285,-145.473,-1]]
  run(state,b,axis,()=>{
    for(const [x,u] of [[l,-half],[half,r]]){
      b.sweep(ceramic(b,'granite'),a,z,[[x,0],[u,0]],floor,1.829)
      b.sweep('base',a,z,[[u,roof],[x,roof]],tile,1.829)
      wall(b,a,z,x<0?x:u,x<0?1:-1)
    }
    if(!north)for(let i=0;i<3;i++)ticketMachine(b,a+1.218,2.412+i*1.07,-1)
    for(const [x,d,k] of corners){
      streetFlight(b,d,x,k)
      const v=d-k*.741
      const board=wayfinding(b,north?northExit:southExit),other=wayfinding(b,'Trains','FG')
      blade(b,v,x,roof-.19,2.141,k>0?board:other,k>0?other:board)
    }
  })
  run(state,b,hall,()=>{
    for(const [x,u] of [[l,-half],[half,r]]){
      for(const d of [a,z]){
        if(!north&&x<0)continue
        wall(b,x,u,-d,d===a?-1:1)
      }
      for(let d=a+2.371;d<z;d+=4.572)strip(b,x+.115,u-.108,-d,roof-.214)
    }
  })
  if(!north)streetLift(state,b)
}
