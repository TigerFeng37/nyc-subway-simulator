import type {Batch} from './geometry.ts'
import {street,type Layout,type Point} from './hub-plan.ts'
import {box,room,side,run} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {ground,ceiling,type House} from './sheepshead-plan.ts'

// Inferred from the rail datum, platform and kerb at the station. Unlike
// Sheepshead Bay, neither Kings Highway elevator has a published rise.
export const heights:Record<string,number>={D33:5.436,D34:5.756,D35:5.863,D37:5.562}
export const avenueJhouse:House={out:1,front:10.481,back:-10.852,half:12.187,gate:6.392,name:'Avenue J',open:2.969}
export const avenueMhouse:House={out:1,front:31.671,back:1.871,half:12.187,gate:27.473,name:'Avenue M',open:2.786}
export const avenueUhouse:House={out:-1,front:-33.186,back:9.685,half:12.187,gate:-28.814,name:'Avenue U',open:2.813}
export const highway:House={out:1,front:18.265,back:-23.476,half:11.812,gate:13.919,name:'Kings Hwy',open:3.331}
export const highwayNorth:House={out:-1,front:44.824,back:84.221,half:10.134,gate:49.646,name:'Kings Hwy',open:3.025}
export const mNorth:House={out:-1,front:59.752,back:84.333,half:11.819,gate:64.536,name:'Avenue M',open:1.873}
export const west=-9.602,mPass=6.34,quentin=-44.51
export const house=(id:string)=>id==='D33'?avenueJhouse:id==='D35'?highway:id==='D34'?avenueMhouse:avenueUhouse

export function westExit(state:Layout,p:Point,next:Point){
  const {gate:d,out:k}=house(state.main.id)
  if(Math.abs(p.h)<.001&&p.u< -8.93&&(p.v-d)*k>=0&&(next.v-d)*k<0)return p
}

function sideHouse(state:Layout,b:Batch,holes:ReturnType<typeof box>[]){
  const q=box(ground,-79.084,-26.741,-10.881,10.793)
  const entry=box(ground,-51.752,-37.71,10.793,25.325)
  const throat:[number,number][]=[[-51.33,-40.244]]
  const door:[number,number][]=[[quentin-2.793,quentin+2.793]]
  const cuts=holes.filter(o=>o.a>q.a&&o.z<q.z)
  room(state,b,q,2.864,[],cuts,1.082)
  run(state,b,ground,()=>{
    ceiling(b,q,2.864,cuts,[-9.078,-6.12,-3.05,0,3.05,6.12,9.078])
    ceiling(b,entry,2.864,[],[12.38,15.14,17.78,20.54,23.87])
  })
  room(state,b,entry,2.864,[],[],1.082)
  for(const s of [-1,1,-2,2]){
    side(state,b,q,s,2.864,s===1?throat:[],0x376d76)
    side(state,b,entry,s,2.864,s===-1?throat:s===1?door:[],0x376d76)
  }
  state.rooms.push(box(ground,-51.33,-40.244,10.236,11.25))
  state.rooms.push(box(ground,quentin-2.793,quentin+2.793,24.747,25.953))
}

export function kingsHall(state:Layout,b:Batch){
  const id=state.main.id
  const {above}=cuts(state,0)
  const wells=above.map(q=>{
    const {d,x,c}=q.axis
    return box(ground,(q.a-d)*c,(q.z-d)*c,(q.l-x)*c,(q.r-x)*c)
  })
  for(const h of id==='D35'?[highway,highwayNorth]:id==='D34'?[avenueMhouse,mNorth]:[house(id)]){
    const {front:d,back,half:w,out:k,open}=h
    const left=h===mNorth?3.791:-w,x=h===mNorth?mPass:0
    const q=box(ground,d,back,left,w)
    const holes=wells.filter(o=>o.a>q.a&&o.z<q.z)
    room(state,b,q,2.864,[],holes,1.133)
    const lights=h===mNorth?[5.266,7.611,10.792]:
      id==='D35'?[-8.967,-6.08,-3.173,0,3.173,6.08,8.967]:[-10,-6.26,-3.07,0,3.07,6.26,10]
    run(state,b,ground,()=>ceiling(b,q,2.864,holes,lights))
    const gaps:[number,number][]=[[x-open,x+open]]
    if(h===house(id))gaps.push([west-1.702,west+1.113])
    for(const s of [-1,1,-2,2])side(state,b,q,s,2.864,s===2*k?gaps:[],0x375b54)
    for(const [l,r] of gaps)state.rooms.push(box(ground,d-.531,d+.531,l,r))
  }
  const aisle=(a:number,z:number)=>({axis:ground,a,z,lanes:[-1.103,1.103],spacing:id==='D33'?2.927:id==='D37'?5.811:14.338})
  if(id==='D35'){
    sideHouse(state,b,wells)
    return [aisle(-21.313,11.785),aisle(51.923,82.133),aisle(-77.471,-28.759),
      {axis:street(0),a:3.33,z:19.527,lanes:[47.984,50.083],spacing:10.73}]
  }
  return [id==='D33'?aisle(-9.347,4.698):id==='D34'?aisle(3.835,25.131):aisle(-26.687,7.061)]
}
