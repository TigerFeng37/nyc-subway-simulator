import {HALF,type Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {at,block,box,run,strip} from './hub-room.ts'
import {paidHall,linkHall} from './hub-paid.ts'
import {cuts} from './paid-wells.ts'
import {booth} from './atlas-stack-gates.ts'
import {cage,fence,turnstiles} from './bergen-control.ts'
import {pickets,ticketMachine} from './verdi-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {label,plate} from './union-signs.ts'
import {whitewash} from './eastern-light.ts'
import {floor,green,hall,ceiling,corner,gateAt,boothWidth,bergenDoors,presidentDoors} from './nostrand-plan.ts'

const pitch=.897,cageWidth=1.422
function lowBank(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number,n:number){
  const a=d-n*pitch/2,z=d+n*pitch/2
  turnstiles(b,a,x,k,n)
  for(let i=0;i<=n;i++){
    const u=a+pitch*i
    block(state,box(axis,u-.124,u+.124,x-.717,x+.717))
  }
  return [a-.132,z+.132]
}

function panel(b:Batch,d:number,x:number,k:number,h:number,exit:string,heading:string,routes:string){
  b.box('column',d,x,h,.092,.397,2.792,0x191a1b)
  b.face(wayfinding(b,'Exit '+exit),d,x-k*.053,h,2.762,.371,-k*HALF)
  b.face(wayfinding(b,heading,routes),d,x+k*.053,h,2.762,.371,k*HALF)
}

function localGate(state:Layout,b:Batch,mid:number,x:number,k:number){
  const east=k>0,a=mid-boothWidth/2,z=mid+boothWidth/2
  const [l,r]=lowBank(state,b,floor,mid,x,k,east?5:3)
  const control=(a:number,z:number,door=false)=>{
    fence(b,a,z,x,k,door)
    block(state,box(floor,a,z,x-.049,x+.049))
  }
  if(east){
    // R058 faces the unpaid side of the Manhattan-bound platform.
    booth({...state.main.ctx[0],b},l-1.022,x,k,0,'R058')
    block(state,box(floor,l-2,l-.043,x-.814,x+.814))
    control(a,l-2)
    control(r,r+1.32,true)
    control(r+1.32,z)
  }else{
    // R058's opposite platform has two exit rotors and two HEETs in
    // addition to the three tripods. Only the HEETs carry readers.
    for(const side of [-1,1]){
      const start=side>0?r:l,end=start+side*2*cageWidth
      for(let i=0;i<2;i++)cage(b,start+side*(i+.5)*cageWidth,x,k,side<0)
      block(state,box(floor,start,end,x-.71,x+.71))
      if(side>0){control(end,end+1.32,true);control(end+1.32,z)}
      else control(a,end)
    }
  }
  panel(b,mid,x-k*.868,k,2.472,'Bergen St & Flatbush Av',
    east?'Manhattan & The Bronx':'Flatbush Av & New Lots Av','23')
  for(const d of [a+.144,z-.144]){
    b.box('column',d,x-k*.79,1.614,.234,3.228,.223,green)
    for(const s of [-1,1])b.box('column',d+s*.12,x-k*.79,1.614,.275,3.228,.036,green)
    block(state,box(floor,d-.159,d+.159,x-k*.945,x-k*.64))
  }
}

export function bergenHall(state:Layout,b:Batch){
  const aisles=[]
  for(const ctx of state.main.ctx){
    const {deck,north}=ctx,k=north*deck.inward,east=k>0,mid=gateAt(east)
    const wall=north*((deck.inward>0?deck.right:deck.left)-state.main.axis.x)
    const a=mid-boothWidth/2,z=mid+boothWidth/2,y=ctx.y-ctx.f
    const [south,northDoor]=bergenDoors.slice(east?0:2).map(p=>p.stair)
    const low=south.foot,high=northDoor.foot,edge=k*18.264
    const q=box(floor,a,z,wall,edge)
    paidHall(state,b,q,y,[],[],[[-k,a,z],[k,low,high]],[wall+k*.35,k*17.928],green)
    state.rooms.push(box(floor,a,z,wall-k*.81,wall+k*.79))
    run(state,b,floor,()=>localGate(state,b,mid,wall+k*.894,k))
    const wing=box(floor,low,high,edge,k*21.1)
    const l=south.x-south.w/2,r=south.x+south.w/2
    paidHall(state,b,wing,y,[],[],[[-k,low,high],[-2,l,r],[2,l,r],
      ...east?[]:[[-1,low,3.828] as [number,number,number]]],[south.x],green)
    if(!east){
      // The southwest pair diverge at the foot. Four surveyed sides
      // form the splayed neck of the oblique passage.
      const half=bergenDoors[4].stair.w/2
      linkHall(state,b,[at(floor,low,wing.l),at(floor,3.828,wing.l),
        at(corner,0,half),at(corner,0,-half)],0,y,undefined,undefined,green,true)
    }
    aisles.push({axis:floor,a:a+.45,z:z-.45,lanes:[k*17.869],spacing:16})
  }
  return aisles
}

function presidentControl(state:Layout,b:Batch){
  const bank={...hall,s:-1,c:0},x=33.126
  run(state,b,bank,()=>{
    const [l,r]=lowBank(state,b,bank,0,x,1,5)
    block(state,box(bank,-4.01,l,x-.052,x+.052))
    block(state,box(bank,r,4.01,x-.052,x+.052))
    panel(b,0,x-.846,1,ceiling-.209,'President St & Nostrand Av','To trains','25')
  })
  run(state,b,hall,()=>{
    for(const k of [-1,1])pickets(b,x,Math.min(k*2.375,k*4.01),Math.max(k*2.375,k*4.01),0,ceiling)
    const u=3.186
    b.box('column',x,u,1.092,1.304,.084,.069,0xc29d3a)
    const caution=plate(b,'nostrand-emergency',612,121,(p,w,h)=>{
      p.fillStyle='#bb2618';p.fillRect(0,0,w,h)
      label(p,'Emergency Exit',w/2,62,73,w-32,'#fff','center')
    })
    b.box('column',x,u,1.619,1.226,.287,.089,0x242822)
    b.face(caution,x-.056,u,1.619,1.188,.234,0)
  })
}

function agent(state:Layout,b:Batch){
  const d=34.578,x=-3.124
  block(state,box(hall,d-.962,d+.962,x-.83,x+.83))
  b.box('column',d,x,.499,1.585,.998,1.924,0x464e4b)
  b.box('steel',d,x,.958,1.663,.091,1.991,0xa1a6a3)
  b.box('glass',d,x,1.492,1.526,.982,1.845,0x51686a)
  for(const i of [-1,1])for(const k of [-1,1]){
    b.box('steel',d+i*.923,x+k*.763,1.47,.059,1.056,.058,0x555a59)
  }
  b.box('steel',d,x,2.13,1.605,.329,1.933,0x797d77)
  const key=plate(b,'nostrand-R277',384,96,(p,w,h)=>{
    p.fillStyle='#202426';p.fillRect(0,0,w,h)
    label(p,'R277',w/2,h/2,74,w-48,'#fff','center')
  })
  b.face(key,d,x+.812,2.116,.883,.221,HALF)
  b.box('lamp',d,x,1.959,1.369,.039,1.617,0xfbf6e0)
  b.box('column',d,x+.55,1.235,.13,.437,.544,0x252f32)
  b.box('steel',d,x+.792,1.419,.098,1.044,.058,0x303737)
}

export function presidentHall(state:Layout,b:Batch){
  const y=ceiling,r=4.01,end=35.986,limit=40.362
  const q=box(hall,2.209,end,-r,r)
  paidHall(state,b,q,y,cuts(state,hall.h).holes,[],[[2,-r,r]],[-1.883,1.883],0x53735d)
  presidentControl(state,b)
  const [west,east]=presidentDoors.map(q=>q.stair)
  const l=-18.037,u=18.873
  paidHall(state,b,box(hall,end,limit,-r,r),y,[],[],[[-2,-r,r],[-1,west.foot,limit],[1,east.foot,limit]],[],0x53735d)
  for(const p of [west,east]){
    const k=Math.sign(p.x),far=k<0?l:u
    const wing=box(hall,p.foot,limit,k*r,far)
    paidHall(state,b,wing,y,[],[],[[-k,p.foot,limit],[-2,p.x-p.w/2,p.x+p.w/2]],[],0x53735d)
  }
  run(state,b,hall,()=>{
    const paint=whitewash(b)
    b.box(paint,(q.a+limit)/2,0,y-.019,2*r,.037,limit-q.a,0xd9d9d4)
    for(const k of [-1,1]){
      const p=k<0?west:east,edge=k<0?l:u
      b.box(paint,(p.foot+limit)/2,(k*r+edge)/2,y-.019,Math.abs(edge)-r,.037,limit-p.foot,0xd8d6ce)
    }
    for(let d=q.a+1.424;d<32;d+=3.048){
      b.box(paint,d,0,y-.091,2*r,.109,.149,0xbbb6a9)
      b.box(paint,d,0,y-.154,2*r,.027,.277,0xbbbaae)
    }
    agent(state,b)
    for(const x of [-6.738,-7.594]){
      ticketMachine(b,limit-.25,x,-1)
      block(state,box(hall,limit-.5,limit,x-.39,x+.39))
    }
  })
  const axis={...hall,s:1,c:0}
  run(state,b,axis,()=>{
    for(const d of [-37.84,-39.494])strip(b,l+.18,u-.18,d,y-.087)
  })
  return [
    {axis:hall,a:q.a+.7,z:32.07,lanes:[-2.416,2.416],spacing:15},
    {axis,a:l+.69,z:u-.69,lanes:[-37.98,-38.936],spacing:17}
  ]
}
