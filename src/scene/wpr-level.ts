import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {avenue} from './hub-plan.ts'
import {box} from './hub-room.ts'
import type {Crossing} from './paid-station.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {car} from './wpr-access.ts'
import {wprStreet} from './wpr-plan.ts'
import {houses,wprHouse,edge,door,doorWidth,porch,liftSide} from './wpr-ports.ts'

const deck=avenue(0)
function rooms(state:Layout,b:Batch){
  const {id}=state.main
  const routes=[]
  for(const s of [-1,1]){
    const q=wprHouse(id,s),{d,lift}=q,x=edge(id,s)
    const add=(a:number,z:number,l:number,r:number)=>{
      state.rooms.push(box(deck,d+a,d+z,x+s*l,x+s*r))
    }
    add(-porch+.117,porch-.117,.154,3.756)
    state.blocks.push(box(deck,d-.679,d+.679,x+s*.119,x+s*.596))
    for(const k of [-1,1])add(k*door-doorWidth/2+.077,k*door+doorWidth/2-.077,-.806,.995)
    if(lift){
      const k=liftSide(q)
      const reach=Math.abs(lift.x-x)
      add(k*(porch-.661),k*(porch+1.556),.761,3.582)
      add(k*(porch+.202),k*(porch+2.667),.761,reach+1.398)
      add(k*(porch+1.72),lift.d-d,reach-1.381,reach+1.396)
      car(state,b,lift.code,lift.d,lift.x,k,wprStreet(id))
      state.rooms.push(box(avenue(-wprStreet(id)),lift.d+k*1.111,lift.d+k*5.253,lift.x-1.827,lift.x+1.827))
    }
    routes.push({axis:deck,a:d-4.902,z:d+4.902,lanes:[x+s*2.081],spacing:9.393})
  }
  return routes
}
export const wprLevel:Crossing[]=Object.keys(houses).map(id=>({
  tracks:{[id]:{service:'2',grid:deck}},access(){},
  parts:[{name:exitStreets[id],make:rooms}],
  daylight(){return {outside:.936,sky:1}}
}))
