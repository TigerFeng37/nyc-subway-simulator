// Avenue H. The upper rooms share the level of the tracks. Underneath,
// a public east-west footpath runs beside a separate paid passage.
import {hRise,hDoor,hDoorCenter} from '../nyc-avenue-h.ts'
import type {Batch} from './geometry.ts'
import {avenue,street,type Layout} from './hub-plan.ts'
import {box,run,room,side} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {directions} from './outdoor-members.ts'
import {stationBooth} from './outdoor-concourse.ts'
import {readerLane} from './outdoor-ocean-walk.ts'
import {wayfinding} from './union-stairs.ts'
import {towardExit} from './union-signs.ts'
import {facing,ground,green,silver,ceiling} from './sheepshead-plan.ts'
import {machine} from './sheepshead-finish.ts'
import {conventional} from './brighton-kings-gates.ts'
import {climb} from './hub-short-flight.ts'

export const upper=avenue(hRise)
export const cottage={a:47.173,z:60.851,l:15.647,r:30.448,north:25.827,east:56.721}
export const southbound={a:86.174,z:101.653,l:-17.463,r:-11.114,x:-15.44}
export const mouth=59.817
const tint=0x3a6e5a
const stone=0xbbac93
const gateX=9.615
type Pair=[number,number]

// Ramp runs have a true incline. Their landings are level and do not
// trap a walking passenger between the returning handrails.
function landing(state:Layout,b:Batch,a:number,z:number,l:number,r:number,h:number){
  state.rooms.push(box(avenue(h),a,z,l,r))
  b.box('cement',(a+z)/2,(l+r)/2,h-.111,r-l,.222,z-a,stone)
}

function ramp(state:Layout,b:Batch,a:number,z:number,x:number,h:number,w:number){
  const axis=avenue(h)
  run(state,b,axis,()=>climb(state,b,axis,a,z,x,w,hRise/4,0))
}

function northboundRamp(state:Layout,b:Batch){
  const y=hRise/4,l=11.062,r=15.575,m=13.318
  const a=20.045,z=46.232
  for(const k of directions){
    const x=k>0?14.445:12.19
    if(k>0){
      ramp(state,b,z,34.06,x,0,2.223)
      ramp(state,b,32.217,a,x,y,2.223)
    }else{
      ramp(state,b,a,32.217,x,2*y,2.223)
      ramp(state,b,34.06,z,x,3*y,2.223)
    }
    landing(state,b,32.217,34.06,k>0?m:l,k>0?r:m,k>0?y:3*y)
  }
  landing(state,b,a-2.449,a,l,r,2*y)
  landing(state,b,z,55.595,l,m,hRise)
  landing(state,b,z,47.637,m,r,0)
  const [d,e]=hDoor(true)
  landing(state,b,d,e,10.283,l+.477,hRise)
  for(const v of [d,e])b.box('column',v,11.1,hRise+.634,.375,1.266,.099,green)
  // Continuous skirts at the margins. Keep the crossover clear beneath
  // the high end of the ramp.
  for(const u of [l,r]){
    const h=u===l?hRise:0
    b.sweep('cement',a,z,[[u,-.176],[u,2*y],[u+.052,2*y]],0x988b75,1.861,1.352,
      undefined,undefined,undefined,()=>1)
    if(h)b.box('column',49.08,u,h+.581,.091,1.166,4.512,green)
  }
  for(const [u,v,x,h] of [[z,55.59,m,hRise],[a-2.449,a,l,2*y],[a-2.449,a,r,2*y]]){
    for(const t of [.14,.617,1.064])b.pipe('column',u,v,x,h+t,.029,green)
    for(let d=u;d<v;d+=1.11)b.pole('column',d,x,h+.547,.029,1.084,green)
  }
  for(const [d,h,w] of [[a-2.449,2*y,r-l],[55.592,hRise,m-l]]){
    for(const t of [.14,.617,1.064])
      b.rod('column',b.coord(d,l,h+t),b.coord(d,l+w,h+t),.029,green)
    for(let x=l;x<l+w;x+=.939)b.pole('column',d,x,h+.54,.03,1.086,green)
  }
}

function westRamp(state:Layout,b:Batch){
  const y=hRise/4,x=-19.322,w=2.338
  const {a,z,x:door}=southbound
  const runs=[[79.874,91.445],[93.133,104.704],[106.392,117.963]]
  for(const [i,[start,end]] of runs.entries()){
    ramp(state,b,start,end,x,i*y,w)
    if(i<2)landing(state,b,end,runs[i+1][0],x-w/2,x+w/2,(i+1)*y)
  }
  landing(state,b,117.963,120.525,x-w/2,door+w/2,3*y)
  ramp(state,b,117.963,104.117,door,3*y,w)
  landing(state,b,z,104.117,door-w/2,door+w/2,hRise)
  climb(state,b,ground,77.621,84.606,door,w,hRise,23)
  landing(state,b,84.606,a,door-w/2,door+w/2,hRise)
  for(const [v,u,edge,h] of [[117.963,120.525,door+w/2,3*y],[117.963,120.525,x-w/2,3*y],
    [104.704,106.392,x+w/2,2*y],[104.704,106.392,x-w/2,2*y],[91.445,93.133,x+w/2,y],[91.445,93.133,x-w/2,y]]){
    for(const t of [.106,.554,1.027])b.pipe('column',v,u,edge,h+t,.031,green)
    for(const q of [v,u])b.pole('column',q,edge,h+.513,.031,1.041,green)
  }
  for(const t of [.119,.572,1.067])
    b.box('column',120.454,(door+x)/2,3*y+t,door-x+w,.053,.064,green)
  for(let u=x-w/2;u<door+w/2;u+=1.174)b.pole('column',120.439,u,3*y+.551,.032,1.09,green)
}

function westGate(state:Layout,b:Batch){
  const {a,z,l,r,x}=southbound
  const house=box(upper,a,z,l,r)
  room(state,b,house,2.877,[],[],1.09)
  const [d,e]=hDoor(false)
  for(const k of [-1,1,-2,2]){
    const gaps:Pair[]=k===1?[[d,e]]:k===-1?[]:[[x-1.023,x+1.023]]
    side(state,b,house,k,2.877,gaps,tint)
  }
  for(const v of [a,z])state.rooms.push(box(upper,v-.523,v+.523,x-1.023,x+1.023))
  run(state,b,ground,()=>landing(state,b,d,e,r-.458,-10.289,hRise))
  run(state,b,upper,()=>{
    ceiling(b,house,2.877,[],[-15.851,-12.682])
    machine(state,b,95.739,l+.395,upper)
  })
  const axis=street(hRise)
  run(state,b,axis,()=>conventional(state,b,axis,-13.731,-1,-hDoorCenter(false),-z,-a,'Q','Avenue H',4,-94.942))
}

function tunnel(state:Layout,b:Batch){
  const passage=box(ground,40.804,mouth,-11.012,11.062)
  const holes=cuts(state,0).above.map(q=>{
    const {c,d,x}=q.axis
    return box(ground,(q.a-d)*c,(q.z-d)*c,(q.l-x)*c,(q.r-x)*c)
  })
  const y=2.391
  room(state,b,passage,y,[],holes,1.094)
  side(state,b,passage,-2,y,[],tint)
  side(state,b,passage,-1,y,[],tint)
  side(state,b,passage,1,y,[[47.173,mouth]],tint)
  const tunnel=box(ground,mouth,64.739,-12.66,12.759)
  room(state,b,tunnel,y,[],[],1.032)
  side(state,b,tunnel,2,y,[],tint)
  run(state,b,ground,()=>{
    ceiling(b,passage,y,holes,[-9.32,-6.337,-3.032,0,3.032,6.337,9.32])
    ceiling(b,tunnel,y,[],[-11.53,-8.716,-5.915,-3.146,0,3.146,5.915,8.716,11.53])
    conventional(state,b,ground,mouth,1,0,-8.751,8.751,'Q','Avenue H',3)
    state.rooms.push(box(ground,mouth-.416,mouth+.416,-.757,.757))
    for(const k of directions){
      const x=k*gateX,a=facing(b,mouth,x,1)
      for(const s of directions){
        for(let j=-3;j<=3;j++)
          b.pole('steel',mouth+j*.217,x+.668*s,1.116,.022,2.264,silver)
        a.box('column',0,s*.683,2.174,.197,.269,1.679,tint)
      }
      readerLane(a,0,'Q',towardExit(b,'Avenue H'),wayfinding(b,'No Entry'))
      for(const [l,r] of [[8.696,gateX-.475],[gateX+.475,11.072]]){
        state.blocks.push(box(ground,mouth-.721,mouth+.721,k*l,k*r))
        b.box('column',mouth,k*(l+r)/2,1.138,r-l,2.276,.106,green)
      }
      state.rooms.push(box(ground,mouth-.504,mouth+.504,x-.681,x+.681))
    }
  })
}

function lowerHouse(state:Layout,b:Batch){
  const {l,r,a,z,east,north}=cottage
  const h=box(ground,a,z,l,r),y=2.896
  room(state,b,h,y,[],[],1.122)
  side(state,b,h,-1,y,[[47.536,mouth]],tint)
  side(state,b,h,1,y,[[east-1.563,east+1.563]],tint)
  side(state,b,h,2,y,[[north-1.518,north+1.518]],tint)
  side(state,b,h,-2,y,[],tint)
  state.rooms.push(box(ground,z-.446,z+.446,north-1.518,north+1.518),
    box(ground,east-1.563,east+1.563,r-.466,r+.466))
  run(state,b,ground,()=>{
    ceiling(b,h,y,[],[17.286,20.151,22.751,25.737,28.826])
    stationBooth(facing(b,50.023,24.394,1),0,0,green)
    state.blocks.push(box(ground,48.823,51.178,23.234,25.533))
  })
  const axis=street(0)
  run(state,b,axis,()=>{
    conventional(state,b,axis,22.31,1,-east,-z,-a,'Q','Avenue H',4,-51.824)
    machine(state,b,27.645,-a-.391,axis)
  })
  const neck=box(ground,a,mouth,11.062,l)
  room(state,b,neck,2.363,[],[],1.057)
  side(state,b,neck,-2,2.363,[[13.366,15.552]],tint)
  side(state,b,neck,2,2.363,[],tint)
  state.rooms.push(box(ground,48.257,59.291,10.637,11.471),
    box(ground,47.731,59.33,l-.415,l+.415))
}

export function avenueHrooms(state:Layout,b:Batch){
  tunnel(state,b)
  lowerHouse(state,b)
  westGate(state,b)
  run(state,b,ground,()=>{
    northboundRamp(state,b)
    westRamp(state,b)
    for(const [a,z,l,r] of [[59.934,77.627,-30.757,-11.929],[76.718,79.902,-24.962,-17.928],
      [60.877,70.167,12.252,34.974],[43.281,61.596,30.44,35.481]]){
      state.rooms.push(box(ground,a,z,l,r))
      b.box('cement',(a+z)/2,(l+r)/2,-.121,r-l,.24,z-a,stone)
    }
  })
  return [
    {axis:ground,a:42.284,z:58.011,lanes:[-1.139,1.139],spacing:3.583},
    {axis:street(0),a:-11.734,z:17.113,lanes:[-61.955,-63.493],spacing:5.524},
    {axis:upper,a:87.124,z:100.611,lanes:[-15.541],spacing:4.871}
  ]
}
export function avenueHgate(_state:Layout,p:{u:number;v:number;h:number},next:{v:number}){
  if(Math.abs(p.h)<.001&&Math.abs(Math.abs(p.u)-gateX)<.891&&p.v>=mouth&&next.v<mouth)return p
}
