// Ticket halls, stair openings and street railings use a common
// survey point at the head of each flight. The two Dyckman easements
// have masonry walls and a lintel in place of an exposed railing.
import type {Head} from '../nyc-ind-west.ts'
import {PI,random,type Batch} from './geometry.ts'
import {type Layout,type Axis,type Room,position,roomFrame,inside} from './hub-plan.ts'
import {box,run,corners,skin} from './hub-room.ts'
import {header,stairRun} from './atlas-stack-stairs.ts'
import {spanFlight} from './hub-paid.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label,accessibility} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {stairHead} from './fort-washington-street.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'

export type Title={name:string;routes:string;accessible?:boolean;entry?:string}
export const trim=0x883545,iron=0x24483e
export function streetName(b:Batch,t:Title,exit=false){
  const {routes,name,entry='Uptown & Downtown'}=t
  return plate(b,'ind-west-head-'+name+routes+entry+exit,1200,294,(p,w,h)=>{
    p.fillStyle='#141617';p.fillRect(0,0,w,h)
    p.fillStyle='#e7e7e2';p.fillRect(0,16,w,5)
    label(p,exit?'Exit Only':name+' Station',22,101,91,w-41)
    let left=24
    for(const route of routes){drawBullet(p,route,left+57,220,54);left+=123}
    if(t.accessible){accessibility(p,left+57,219,54);left+=131}
    label(p,exit?'No Entry':entry,left+21,221,68,w-left-37)
  })
}
export function headAxis(axis:Axis,s:Head){
  const p=position(axis,s.d,s.x)
  return roomFrame(p.u,p.v,p.h,Math.atan2(axis.s,axis.c)+s.angle)
}
export function streetFlight(state:Layout,b:Batch,axis:Axis,s:Head,street:number,y:number,band=trim,line=state.main){
  const q=headAxis(axis,s),a=-stairRun(street-axis.h)
  const {flight,low}=spanFlight(state,b,line,q,a,0,s.width,street,y,band)
  run(state,b,q,()=>{
    header({...line.ctx[0],b,f:0,y},flight.o,wayfinding(b,'Exit '+s.street))
  })
  return low
}
export function entry(state:Layout,b:Batch,axis:Axis,s:Head,street:number,t:Title){
  const q=headAxis(axis,s),sign=streetName(b,t,s.exit)
  if(!s.inside)return stairHead(state,b,q,street,s.width,sign,true,s.exit)
  const base={...q,h:street}
  const a=-stairRun(street-axis.h),w=s.width
  run(state,b,base,()=>{
    for(const k of [-1,1]){
      const x=k*(w/2+.268)
      b.box('base',a/2,x,2.036,.531,4.25,-a+.741,0xb1997e)
      b.box('cement',.378,x,1.996,.538,4.279,.561,0xc8bda1)
      b.box('column',a/2,x,.37,.553,.745,-a+.71,iron)
      b.pipe('steel',a,.29,x-k*.296,1.161,.035,0xc2c1b8)
      for(const y of [.75,3.423,4.037])b.box('cement',.419,x,y,.61,.148,.64,0xddd3bc)
      state.blocks.push(box(base,a-.312,.699,x-.246,x+.246))
    }
    b.box('base',a-.126,0,2.09,w+.118,4.36,.268,0x634f3b)
    b.box('cement',a/2,0,3.833,w+.974,1.268,-a+1.42,0xbfb6a1)
    b.box('column',.591,0,2.836,w,.837,.17,0x111312)
    b.face(sign,.68,0,2.842,w-.123,.639,PI)
    b.box('lamp',.173,0,3.124,w-.248,.087,.142,0xfff1cf)
    b.box('column',a/2,0,4.511,w+1.53,.322,-a+1.837,0x5b5850)
    for(let i=0;i<4;i++){
      const y=6.197+i*3.153
      b.box('base',a/2,0,y,w+1.388,3.163,-a+.859,0x875940)
      for(const k of [-1,1]){
        b.box('cement',.479,k*.962,y,1.354,2.043,.084,0xb9ab91)
        b.box('paint',.533,k*.962,y,1.196,1.907,.103,0x36474c)
        b.box('steel',.61,k*.962,y,1.198,.08,.114,0x64594a)
      }
    }
  })
  return box(base,a,0,-w/2,w/2)
}
export function pavement(state:Layout,b:Batch,axis:Axis,street:number,t:Title,heads:Head[],
                         range:[number,number,number,number],extras:Room[]=[],entrance=entry){
  const [a,z,l,r]=range,top={...axis,h:street}
  const holes=heads.map(s=>entrance(state,b,axis,s,street,t))
  const q=box(top,a,z,l,r)
  state.rooms.push(q)
  skin(state,b,corners(q),street,[...holes,...extras],false,1.17)
  const s=l>0?1:-1,edge=s>0?l:r
  run(state,b,top,()=>{
    b.box('cement',(a+z)/2,edge,-.124,.285,.38,z-a,0xb0a89b)
    for(let d=a+2.119;d<z;d+=2.119)if(!heads.some(h=>Math.abs(d-h.d)<stairRun(street-axis.h)+.15)&&!extras.length)b.box('base',d,(l+r)/2,.004,r-l,.006,.015,0x77736c)
    for(let x=l+1.876;x<r;x+=1.876)if(!heads.some(h=>Math.abs(x-h.x)<h.width/2+.083)&&!extras.length)b.box('base',(a+z)/2,x,.004,.017,.006,z-a,0x77736c)
    const rng=random(Math.round((z-a)*711))
    for(let d=a+3.95;d<z-1.9;d+=14.52){
      if(heads.some(h=>Math.abs(d-h.d)<8.5&&Math.abs(edge-h.x)<5))continue
      const x=edge+1.437*s
      if(extras.some(q=>inside({...q,axis:{...q.axis,h:street}},position(top,d,x),1.271)))continue
      const p=b.coord(d,x,0)
      tree(b,p.x,p.y,p.z,6.343+rng()*2.33,rng,true,5.49)
      b.box('base',d,x,.022,1.887,.074,1.869,0x493a2c)
      state.blocks.push(box(top,d-.363,d+.363,x-.328,x+.328))
    }
    streetLight(b,a+1.102,edge+s*.681,0,s,7.89)
    fireHydrant(b,z-1.168,edge+s*.581,0,s)
  })
}
export function road(b:Batch,a:number,z:number,half:number,mouths:number[]){
  const rng=random(914744)
  b.box('bed',(a+z)/2,0,-.226,half*2+.05,.157,z-a,0x696865)
  for(const k of [-1,1]){
    b.box('paint',(a+z)/2,k*.122,-.142,.106,.011,z-a,0xe8b949)
    for(let d=a+3;d<z-3;d+=7.405){
      if(mouths.some(t=>Math.abs(d-t)<10))continue
      b.box('paint',d,k*(half*.516),-.141,.134,.012,3.14,0xe1dfd1)
      if(rng()<.596)parkedCar(b,d,k*(half-1.68),-.14,b.frame(d).yaw+(k<0?PI:0),
        [0x45515f,0x8a969a,0x942e2c,0x343734,0xc8c5b9][Math.floor(rng()*5)],rng()>.6,rng())
    }
  }
  for(const d of mouths)for(const k of [-1,1]){
    const o=d+k*5.63
    for(let j=-8;j<=8;j++)b.box('paint',o,j*half/9,-.142,.493,.011,2.176,0xdfdfd6)
  }
}
