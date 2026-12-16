// The two platforms share a continuous public threshold at each entrance.
// Keep the roadway outside the walking mesh, including the Belt service road.
import type {Batch} from './geometry.ts'
import {type Layout,street} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {paving} from './curbs.ts'
import {streetBlade} from './street-signs.ts'
import {parkedCar} from './parked-car.ts'
import {main,annex,south,neck,ground,navy,type House} from './sheepshead-plan.ts'

const both=[-1,1],lights=0xfff1d3
const sidewalk=0xc6c1b3,roadMark=0xe3e0cb
const colors=[0x555a5e,0xb0ada6,0x404e6a,0xedebe3,0x812f26]

export function asphalt(b:Batch,a:number,z:number,l:number,r:number,h:number){
  const text=b.kit.has('avenueAsphalt')
  b.sweep(text?'avenueAsphalt':'bed',a,z,[[l,h],[r,h]],text?0xe0d7ce:0x474341,5.113)
}

// Each end of the street is visible past the edge girders. Match
// concrete curb returns to the entrances without intersecting door leaves.
export function road(state:Layout,b:Batch,lo:number,hi:number,a:number,z:number,name:string,wide=false){
  const far=58.66,d=(a+z)/2,h=-.143,front=wide?23:17.83
  run(state,b,street(0),()=>{
    asphalt(b,-far,far,-z,-a,h)
    for(const [u,v] of [[lo,a],[z,hi]]){
      const k=u===lo?-1:1,x=k<0?-v:-u
      b.sweep(paving(b.kit),-far,far,[[-v,0],[-u,0]],sidewalk,2.029)
      b.sweep('cement',-far,far,[[x+k*.236,.009],[x,.009],[x-k*.03,-.022],[x-k*.03,h-.056]],0xaea898)
      for(let i=-14;i<=14;i++)b.box('base',i*2.071,x+k*.133,.011,.229,.004,.014,0x655b4a)
    }
    const center=wide?0xe8dbba:0xe8b840
    for(const k of both){
      b.box('paint',0,-d+k*.103,h+.011,.093,.012,far*2,center)
      const x=k*front
      for(let i=-3;i<=3;i++){
        const u=x+i*.396
        b.box('paint',u,-d,h+.014,z-a-.734,.014,.157,roadMark)
      }
      b.box('paint',x-2.38*k,-d-k*(z-a)*.261,h+.015,(z-a)*.385,.014,.24,roadMark)
      const edge=k>0?-a+.506:-z-.506
      b.pole('column',x,edge,1.937,.053,3.911,0x5b6261)
      b.pole('column',x,edge,.406,.098,.817,0x404748)
      streetBlade(b,x,edge,3.68,k>0?0:Math.PI,name,.053)
      b.box('column',x,edge,3.194,.189,.182,1.073,navy)
      b.box('lamp',x,edge,3.089,.132,.051,.82,lights)
      state.blocks.push(box(ground,-edge-.133,-edge+.133,x-.133,x+.133))
      if(wide)continue
      for(let j=0;j<3;j++){
        const y=k*(front+5.28+j*6.175)
        parkedCar(b,y,k>0?-a-1.123:-z+1.123,h,b.frame(y).yaw+(k>0?0:Math.PI),
          colors[(j+(k>0?2:0))%colors.length],j===0,.43,true)
      }
    }
  })
}

export function apron(state:Layout,h:House,curb:number,l:number,r:number){
  const {front:d,out:k,open}=h
  const strip=box(ground,d+k*.016,curb,l,r)
  state.rooms.push(strip)
  const leaves=(x:number,w:number)=>{
    for(const s of both){
      const v=x+s*(w-.231)
      state.blocks.push(box(ground,d,d+.957*k,v-.167,v+.167))
    }
  }
  leaves(0,open)
  if(h===neck)for(const s of both)leaves(s*10.094,1.587)
}

export function sidewalks(state:Layout,b:Batch){
  if(state.main.id==='D38'){
    road(state,b,-43.229,neck.front,-37.411,-27.376,'Gravesend Neck Rd')
    apron(state,neck,-27.376,-16.283,23.221)
    return
  }
  road(state,b,main.front,annex.front,46.784,56.122,'Sheepshead Bay Rd')
  road(state,b,112.392,134.087,115.912,130.396,'Avenue Z')
  road(state,b,-142.181,south.front,-138.866,-129.966,'Voorhies Av',true)
  apron(state,main,46.784,-19.187,18.911)
  apron(state,annex,56.122,-19.187,18.911)
  apron(state,south,-129.966,-15.182,21.74)
}
