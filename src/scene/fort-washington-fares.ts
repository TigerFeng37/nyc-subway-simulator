import {HALF,PI,type Batch} from './geometry.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {cross} from './broadway-local-plan.ts'
import {agent,bars} from './broadway-local-control.ts'
import {controlEntry,gateArrow,accessibility,label,plate} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {reader} from './verdi-gates.ts'
import {globe} from './broadway-96-entry.ts'
import {wayfinding} from './union-stairs.ts'
import {cab,surface,east,y} from './fort-washington-plan.ts'

const pitch=1.268,gate=-5.913,barrier=8.021
const silver=0xb0b7b3,navy=0x182b3a,green=0x28564a,black=0x171e21
const blue=0x57c9eb
// A/C control. The tall glazed pilot leaves are shown folded along
// the two open aisles. Match each closed lane to its collision box.
export function pilot168(state:Layout,b:Batch){
  const axis=cross(east,gate,barrier,1)
  pilotGates(state,b,axis,'168 St & St Nicholas Av','AC1',3,y,[-2,0])
  bars(state,b,east,-15.041,gate-pitch*3,barrier,y,1)
  bars(state,b,east,gate+pitch*3,-1.337,barrier,y,1)
  for(const d of [-15.041,-1.337])bars(state,b,cross(east,d,barrier,1),0,12.788-barrier,0,y,1)
  agent(state,b,east,-2.715,11.41,-1)
}

export function pilotGates(state:Layout,b:Batch,axis:Axis,title:string,routes:string,half:number,y:number,lanes:number[]){
  const block=(a:number,z:number)=>state.blocks.push(box(axis,-.752,.752,a,z))
  run(state,b,axis,()=>{
    const go=gateArrow(b,title,0,true)
    blade(b,0,0,y,3.306,go,controlEntry(b,routes))
    for(let i=-half;i<=half;i++){
      const x=pitch*i
      b.box('steel',0,x,.538,.186,1.076,1.486,silver)
      b.box('rubber',0,x,.073,.207,.146,1.52,black)
      b.box('base',0,x,1.023,.198,.179,1.548,navy)
      b.box('steel',0,x,1.429,.113,1.044,.186,silver)
      b.box('base',0,x,1.931,.12,.097,.204,navy)
      b.box('light',0,x,1.982,.108,.021,.172,blue)
      for(const k of [-1,1]){
        b.box('light',.399*k,x,.935,.207,.044,.659,blue)
        b.box('light',.757*k,x,.735,.144,.114,.018,0x7adc93)
      }
      if(i<half)reader(b,.429,x,1)
      if(i===half)continue
      const open=lanes.includes(i)
      if(!open)block(x+.076,x+pitch-.076)
      for(const k of [-1,1]){
        const dx=x+pitch/2+k*(open?pitch/2-.133:pitch/4)
        const d=open?-.296:0,w=open?.023:pitch/2-.058,L=open?.554:.041
        b.box('glass',d,dx,1.033,w,1.732,L,0x6894a3)
        for(const z of [.201,1.31,1.883])b.box('steel',d,dx,z,w+.013,.033,L+.009,silver)
        b.box('paint',open?-.566:d,open?dx:dx-k*(w/2-.014),1.034,.034,1.723,.049,0xeec050)
      }
    }
    for(const x of lanes.map(i=>pitch*i))block(x-.097,x+.097)
    b.box('column',0,0,y-.126,half*pitch*2+.112,.243,.284,0x324843)
  })
}

function entry(b:Batch){
  return plate(b,'168-EL139-side',1100,284,(p,w,h)=>{
    p.fillStyle='#17191b';p.fillRect(0,0,w,h)
    p.fillStyle='#f3f6ee';p.fillRect(0,18,w,7)
    label(p,'168 Street Station',21,91,87,w-46)
    drawBullet(p,'A',79,215,56);drawBullet(p,'C',211,215,56)
    accessibility(p,338,215,53)
    label(p,'Transfer to',479,210,57,429)
    drawBullet(p,'1',999,215,56)
  })
}

const width=2.331,depth=2.192
export const glassCabCut=(axis:Axis)=>box(axis,-.036,depth+.119,-width/2,width/2)
export const cabCut=glassCabCut(cab)
export function streetCar(state:Layout,b:Batch){
  glassStreetCar(state,b,cab,surface,'EL139',entry(b),'168 St')
}
export function glassStreetCar(state:Layout,b:Batch,cab:Axis,street:number,code:string,outside:string,title:string){
  const rise=street-cab.h,half=width/2,cut=glassCabCut(cab)
  installLift(state,b,{axis:cab,code,width:width-.286,depth,rise,door:1.207})
  for(const h of [cab.h,street])state.blocks.push({...cut,axis:{...cab,h}})
  run(state,b,cab,()=>{
    for(const k of [-1,1]){
      const x=k*(half-.052)
      b.box('cement',depth/2,x,rise/2,.102,rise,depth+.136,0x535653)
      b.box('glass',depth/2,x,rise+1.843,.076,3.618,depth+.144,0x477081)
      for(const z of [0,depth/2,depth])b.box('column',z,x,rise+1.86,.143,3.723,.133,green)
      for(const z of [.176,1.196,2.308,3.639])b.box('column',depth/2,x,rise+z,.149,.132,depth+.156,green)
      b.box('rubber',depth/2,x+k*.086,rise+2.883,.121,.583,2.196,black)
      b.face(outside,depth/2,x+k*.151,rise+2.883,2.163,.551,k*HALF)
      globe(b,-.021,x,rise+4.142,.148)
    }
    b.box('cement',depth+.061,0,rise/2,width,rise,.097,0x555952)
    b.box('glass',depth+.062,0,rise+1.863,width,3.721,.078,0x477081)
    for(const z of [.187,1.186,2.285,3.639])b.box('column',depth+.069,0,rise+z,width,.137,.147,green)
    b.box('column',depth+.083,0,rise+1.865,.136,3.733,.147,green)
    b.box('column',depth/2,0,rise+3.729,width+.337,.231,depth+.402,green)
    b.box('steel',depth/2,0,rise+3.865,width+.226,.064,depth+.29,silver)
    b.box('cement',0,0,(rise+2.162)/2,width,rise-2.162,.098,0x96988d)
    for(const h of [0,rise]){
      const top=h===rise
      for(const k of [-1,1]){
        b.box('steel',0,.887*k,h+1.093,.557,2.185,.112,silver)
        b.box('rubber',-.067,k*.638,h+1.096,.039,2.192,.096,black)
      }
      b.box('steel',0,0,h+2.221,width,.163,.17,silver)
      b.box('steel',-.033,0,h+.01,1.241,.023,.195,silver)
      b.box('column',-.083,-.836,h+1.071,.174,.544,.093,black)
      b.box('light',-.132,-.836,h+1.14,.061,.073,.016,blue)
      b.box('base',-.126,0,h+2.558,width,.504,.148,black)
      b.face(top?outside:wayfinding(b,code+' | '+title),-.207,0,h+2.558,width-.03,.488,0)
      if(top){
        b.box('column',0,0,h+3.207,width,.847,.114,green)
        b.box('lamp',-.219,0,h+2.192,1.271,.058,.328,0xffeee3)
        b.face(outside,depth+.185,0,h+2.571,2.21,.563,PI)
      }
    }
  })
}
