// Shared 1930s ticket hall fittings. A room stops at the paid-side
// gate line. The short first flights sit in the visible unpaid section.
import {HALF,type Batch} from './geometry.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label} from './union-signs.ts'
import {strip,box,run,skin,corners,side} from './hub-room.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {helpPoint} from './nyc-furniture.ts'
import {booth} from './atlas-stack-gates.ts'
import {cage,autoGate,turnstiles,fence,ticketMachine} from './bergen-control.ts'
import {streetSteps} from './bergen-street.ts'

type Row={d:number;w:number;label:string;short:number;tall?:number;wide?:number;exitOnly?:boolean;
  booth?:boolean;help?:boolean;machine?:boolean;inbound?:string;routes?:string}
const ink=0x191b1d
export const roof=3.138

export function controlRow(ctx:BayContext,b:Batch,x:number,s:number,q:Row){
  const {d,w,short,wide=0}=q,a=d-w/2,z=d+w/2
  const tall=(q.tall??0)+(q.exitOnly?1:0)
  const span=(short?short*.897+.284:0)+tall*1.422+wide*1.286
  const start=d-span/2+(q.booth?1:0),end=start+span
  const staff=start-(q.booth?2.016:0)
  fence(b,a,staff-1.268,x,s)
  fence(b,staff-1.268,staff,x,s,true)
  if(q.booth)booth({...ctx,b},staff+1,x,-s,0,'Agent')
  if(short)turnstiles(b,start+.142,x,s,short)
  for(let i=0;i<tall;i++)cage(b,end-(i+.5)*1.422,x,s,!!q.exitOnly&&!i)
  for(let i=0;i<wide;i++)autoGate(b,end-tall*1.422-(i+.5)*1.286,x,s)
  fence(b,end,z,x,s)
  if(q.machine)ticketMachine(b,a+.361,x+s*1.475,-1)
  if(q.help)helpPoint(b,z-.481,x-s*.311,0,s)
  const u=x-s*.806,y=2.675
  b.box('column',d,u,y,.066,.438,2.788,ink)
  b.face(wayfinding(b,'Exit '+q.label),d,u-s*.04,y,2.753,.407,-s*HALF)
  b.face(wayfinding(b,q.inbound??'Trains',q.routes??'C'),d,u+s*.04,y,2.753,.407,s*HALF)
  for(const k of [-1,1])b.box('column',d+k*1.219,u,roof-.114,.026,.369,.026,ink)
}

export function hallPost(b:Batch,d:number,x:number,paint:number){
  b.box('column',d,x,roof/2,.046,roof,.289,paint)
  for(const k of [-1,1]){
    b.box('column',d+k*.139,x,roof/2,.302,roof,.044,paint)
    b.box('steel',d,x+k*.119,.113,.072,.225,.112,paint)
  }
  b.box('column',d,x,.073,.344,.146,.312,0x544d43)
}

export function shell(state:Layout,b:Batch,axis:Axis,a:number,z:number,l:number,r:number,
  open:number,from:number,to:number,paint:number,lights:number[]){
  const q=box(axis,a,z,l,r)
  skin(state,b,corners(q),axis.h)
  skin(state,b,corners(q),axis.h+roof,[],true)
  for(const k of [-2,-1,1,2]){
    side(state,b,q,k,roof,k===open?[[from,to]]:[],0)
  }
  run(state,b,axis,()=>{
    for(const x of lights)strip(b,a+.092,z-.092,x,roof-.144)
    for(let d=a+.456;d<z-.122;d+=2.286)
      b.box('base',d,(l+r)/2,roof-.063,Math.abs(l-r),.126,.243,0xdfdacc)
    if(!paint)return
    for(const d of [from,to])hallPost(b,d,l,paint)
  })
}

export function flight(b:Batch,d:number,x:number,k:number,title:string){
  streetSteps(b,d,x,k)
  const v=d-k*4.219
  b.box('column',v,x,2.611,1.971,.387,.061,ink)
  b.face(wayfinding(b,'Exit '+title),v-k*.035,x,2.611,1.936,.356,k>0?0:Math.PI)
}

// Small open concession on the paid side. Merchandise is simple solid
// geometry, with no external image textures or product branding.
export function newsstand(state:Layout,b:Batch,axis:Axis,d:number,wall:number){
  const x=wall+.685
  state.blocks.push(box(axis,d-1.974,d+1.974,wall,x+.891))
  b.box('column',d,x,1.407,1.371,2.814,3.924,0x2e514b)
  b.box('base',d,x+.718,1.624,.079,1.252,3.727,0x1b302e)
  b.box('steel',d,x+.691,1.003,.414,.084,3.984,0xa19483)
  b.box('strip',d,x+.732,2.246,.041,.074,3.791,0xfff1d0)
  const sign=plate(b,'pitkin-kiosk',1088,155,(p,w,h)=>{
    p.fillStyle='#274648';p.fillRect(0,0,w,h)
    label(p,'NEWS   •   MAGAZINES   •   CANDY',w/2,h/2,71,w-41,'#fff6d4','center')
  })
  b.face(sign,d,x+.705,2.562,3.742,.474,HALF)
  const palette=[0xf7e496,0xb5483c,0x507289,0xe7d9b6,0x895b39,0x5b938b]
  for(let i=0;i<3;i++){
    const h=1.069+i*.376
    b.box('steel',d,x+.777,h,.179,.041,3.722,0xb5a78e)
    for(let j=0;j<17;j++){
      const u=d+(j-8)*.211
      b.box('base',u,x+.787,h+.143,.099,.263,.184,palette[(i*3+j*7)%palette.length])
      b.box('base',u,x+.843,h+.204,.012,.057,.151,i%2?0xffedd9:0x313737)
    }
  }
}
