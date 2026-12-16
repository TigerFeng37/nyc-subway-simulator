import {inwoodSite,dyckmanSite,inwoodHeads,dyckmanHeads} from '../nyc-ind-west.ts'
import type {Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {roomFrame,position,local} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import {run,box,blade} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {cuts,wells,stationLifts} from './paid-wells.ts'
import {track,mixed} from './mixed-station.ts'
import {wayfinding} from './union-stairs.ts'
import {gateArrow,towardTransfer,plate,label} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {queensBank,restroom,vending} from './queens-fares.ts'
import {cross} from './broadway-local-plan.ts'
import {bars,rotor,walking} from './broadway-local-control.ts'
import {edge} from './broadway-local-halls.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {glassStreetCar,glassCabCut} from './fort-washington-fares.ts'
import {streetFlight,streetName,trim,pavement,road} from './ind-west-street.ts'
import {inwoodArt} from './ind-inwood-art.ts'

const pair=track(inwoodSite,'A02','A'),terminal=pair.grid
export const mid=6.691,top=2.864,mezz={...terminal,h:mid},height=inwoodSite.street
const inwood={name:'Inwood–207 Street',routes:'A',accessible:true,entry:'Downtown & Brooklyn'}
const landing=position(mezz,-96.206,-17.39)
const el148=roomFrame(landing.u,landing.v,mid,inwoodSite.tracks.A02.angle)
const cut=glassCabCut(el148)

function pier(state:Layout,b:Batch,axis:Axis,d:number,x:number,y:number,red=true){
  state.blocks.push(box(axis,d-.213,d+.213,x-.206,x+.206))
  const paint=red?0x8e2936:0xb08336,flange=red?0x9e3244:0xc69743
  b.box('column',d,x,y/2,.216,y,.189,paint)
  for(const k of [-1,1])b.box('paint',d,x+k*.124,y/2,.063,y,.313,flange)
  b.box('steel',d,x,.131,.376,.262,.38,0x6d6259)
  b.box('column',d,x,y-.151,.394,.302,.328,paint)
  b.box('column',d,x,y-.309,.416,.061,.35,flange)
}

function ticketing(state:Layout,b:Batch){
  const {holes}=cuts(state,mid)
  const end=(a:number,z:number)=>holes.filter(o=>{
    const d=local(mezz,position(o.axis,(o.a+o.z)/2,(o.l+o.r)/2)).d
    return d>=a&&d<=z
  })
  const sts=inwoodHeads.map(s=>streetFlight(state,b,mezz,s,height,top))
  const l=-5.991,r=5.991,south=-73.186,north=29.782
  const southHall=box(mezz,-124.371,south,-22.182,23.261)
  paidHall(state,b,southHall,top,end(-130,south),[...sts.slice(0,3),cut],[[2,l,r]],
    [-20.151,-13.66,-8.114,-3.734,3.734,7.899,11.94,17.237,21.652],trim)
  // A full-length mezzanine connects the controls at W 207 and Isham.
  paidHall(state,b,box(mezz,south,north,l,r),top,end(south,north),[],
    [[-2,l,r],[2,l,r]],[-4.427,-1.792,1.792,4.427],trim)
  const northHall=box(mezz,north,79.917,-20.34,24.206)
  paidHall(state,b,northHall,top,end(north,80),sts.slice(3),[[-2,l,r]],
    [-17.462,-11.63,-7.216,-3.734,3.734,7.613,12.49,18.546,22.471],trim)
  const gate=-101.826,feet=49.542
  for(const k of [-1,1]){
    bars(state,b,mezz,gate,south,k*r,top,k)
    bars(state,b,mezz,north,feet,k*r,top,k)
  }
  queensBank(state,b,mezz,gate,l,r,-1,'207 St & Broadway','A',top,3,'Station Agent',1,'Downtown & Brooklyn')
  vending(state,b,mezz,-102.711,-21.46,1,2)
  vending(state,b,mezz,-113.72,22.57,-1,1)
  restroom(state,b,mezz,-94.534,23.241,-1,'Men')
  restroom(state,b,mezz,-97.169,23.241,-1,'Women')
  const side=cross(mezz,feet,0,1)
  for(const k of [-1,1])bars(state,b,side,k<0?l:2.836,k<0?-2.836:r,0,top,k)
  for(const j of [-1,0,1]){
    const p=position(mezz,feet,j*1.894)
    rotor(state,b,roomFrame(p.u,p.v,p.h,inwoodSite.tracks.A02.angle),'Isham St',false,'A','Downtown')
  }
  vending(state,b,mezz,58.219,-19.588,1,1)
  run(state,b,mezz,()=>{
    const main=wayfinding(b,'Exit 207 St'),isham=wayfinding(b,'Exit Isham St')
    for(const d of [-57.26,-8.514,23.145,46.94])blade(b,d,0,top,2.984,isham,main)
    for(const k of [-1,1]){
      const d=k>0?61.07:-106.383
      for(const x of [-9.549,9.549]){
        const exit=k>0?'Isham St':'207 St'
        blade(b,d,x,top,2.922,k>0?gateArrow(b,exit,0,false):towardTransfer(b,'Trains','A'),
          k<0?gateArrow(b,exit,0,false):towardTransfer(b,'Trains','A'))
      }
    }
    for(const k of [-1,1]){
      for(let i=0;i<21;i++)pier(state,b,mezz,-69.9+i*4.572,3.872*k,top)
      for(const d of [-120.192,-115.62,-111.048,-106.476,-101.904,-97.332,-92.76,-88.188,
        -83.616,-79.044,-74.472,32.301,36.873,41.445,46.017,50.589,55.161,59.733,64.305,68.877,73.449,78.021]){
        const x=k*8.011
        pier(state,b,mezz,d,x,top)
        b.box('column',d,x,top-.117,3.252,.234,.158,0x4b3531)
      }
    }
    for(const k of [-1,1])b.box('cement',69.942,k*3.889,1.36,.33,2.763,4.572,0x5f6057)
    for(const d of [67.656,72.228])for(const k of [-1,1]){
      b.box('base',d,0,1.359,7.887,2.768,.318,0x222629)
      for(let i=-19;i<=19;i++)b.box('steel',d+k*.183,i*.201,1.391,.042,2.664,.092,0x605b53)
    }
  })
  state.blocks.push(box(mezz,67.36,72.51,-4.032,4.032))
  stationLifts(state,b)
  glassStreetCar(state,b,el148,height,'EL148',streetName(b,inwood),'207 St')
  inwoodArt(state,b,terminal,mezz)
}

function inwoodCorners(state:Layout,b:Batch){
  const top={...mezz,h:height}
  pavement(state,b,mezz,height,inwood,[inwoodHeads[0]],[-124,-88,-22.53,-10.13],[cut])
  pavement(state,b,mezz,height,inwood,inwoodHeads.slice(1,3),[-123.9,-72.4,10.13,24.9])
  pavement(state,b,mezz,height,inwood,[inwoodHeads[3]],[38,75,-19.801,-10.6])
  pavement(state,b,mezz,height,inwood,[inwoodHeads[4]],[44,80,10.6,24.63])
  run(state,b,top,()=>road(b,-153,105,10.13,[-103,39.7]))
}

export const ind207:Crossing={
  tracks:{A02:pair},...mixed(inwoodSite,[]),walking,
  access(ctx,line){
    const bank=wells(ctx,line,mid,top,'Downtown & Brooklyn','A')
    bank.ride(-86.531,-1,'EL149')
    for(const [at,k] of [[-60.167,-1],[-17.026,1],[15.866,-1],[38.114,1]])bank.stairs(at,k,2.46)
  },
  parts:[
    {name:'Inwood │ W 207 St and Isham St',make:ticketing},
    {name:'Inwood │ Broadway',make:inwoodCorners,show:p=>p.h>mid-.216}
  ]
}

const four=track(dyckmanSite,'A03','A'),base=four.grid,street=dyckmanSite.street
const down=base.h-5.109,under={...base,h:down},high=3.573,tube=2.951
const westDoor=47.661,eastDoor=59.106
const exitTitle={name:'Dyckman Street',routes:'A',entry:'Downtown & Brooklyn'}
const corner='Dyckman St & Broadway'

function subwayTile(b:Batch,k:number){
  return plate(b,'dyckman-crossunder-'+k,1365,109,(p,w,h)=>{
    p.fillStyle='#171316';p.fillRect(0,0,w,h)
    p.fillStyle='#fffcf2'
    label(p,k>0?'TO 207 ST.  →':'←  TO DOWNTOWN',22,55,85,w-44)
    p.fillStyle='#514646'
    for(let i=0;i<27;i++)p.fillRect(i*w/26,0,1.7,h)
    p.fillRect(0,h/2,w,1.7)
  })
}

function dyckmanFare(state:Layout,b:Batch){
  const {above}=cuts(state,down)
  // Only a narrow passage passes under the four tracks. The stair
  // openings return toward the south parallel to the platform edge.
  const wing=7.34,a=15.76,z=20.84
  paidHall(state,b,box(under,a,z,-wing,wing),tube,[],[],[[-1,a,z],[1,a,z]],
    [-5.341,0,5.341],trim)
  for(const k of [-1,1]){
    const cuts=above.filter(q=>local(under,position(q.axis,(q.a+q.z)/2,(q.l+q.r)/2)).x*k>0)
    paidHall(state,b,box(under,5.24,z,k*wing,k*11.578),tube,[],cuts,[[-k,a,z]],
      [k*8.077,k*10.938],trim)
  }
  run(state,b,under,()=>{
    for(const k of [-1,1]){
      const target=k>0?'Inwood–207 St':'Downtown & Brooklyn'
      const s=cross(under,18.306,4.831*k,k)
      run(state,b,s,()=>blade(b,0,0,tube,3.51,towardTransfer(b,target,'A'),towardTransfer(b,k>0?'Downtown & Brooklyn':'Inwood–207 St','A')))
      flushPanel(b,subwayTile(b,k),a,3.601*k,1.762,3.064,.245,.112)
      b.box('column',18.301,6.637*k,tube-.118,.181,.236,z-a,0x55443d)
      for(let j=0;j<3;j++)b.box('steel',z-.158,k*wing/2,2.112+j*.103,wing,.067,.072,0x776960)
    }
  })
  const stairs=dyckmanHeads.map(s=>streetFlight(state,b,base,s,street,high))
  const l=edge(state,-1),r=edge(state,1)
  const south=35.61,north=57.162
  paidHall(state,b,box(base,-5.556,south,-26.31,-19.843),high,[],stairs.slice(0,1),
    [[2,-26.31,-19.843]],[-25.715,-20.86],trim)
  paidHall(state,b,box(base,south,north,-37.471,l),high,[],[],
    [[1,westDoor-5.263,westDoor+5.263],[-2,-26.31,-19.843],[2,-37.471,-14.35]],
    [-35.76,-30.143,-25.715,-20.86,-15.335],trim)
  paidHall(state,b,box(base,north,99.441,-37.471,-14.35),high,[],stairs.slice(1,3),
    [[-2,-37.471,-14.35]],[-35.76,-30.143,-25.715,-20.86,-15.335],trim)
  queensBank(state,b,cross(base,westDoor,l-1.48,-1),0,-5.263,5.263,1,corner,'A',high,3,'Station Agent',0,'Downtown & Brooklyn')
  vending(state,b,base,41.096,-36.679,1,1)
  paidHall(state,b,box(base,32.518,82.521,r,30.829),high,[],stairs.slice(3),
    [[-1,eastDoor-3.788,eastDoor+3.788]],[14.311,18.381,22.134,25.237,30.312],trim)
  for(const i of [-1.5,-.5,.5,1.5])rotor(state,b,cross(base,eastDoor+i*1.894,r+1.128,1),corner,true,'A')
  run(state,b,base,()=>{
    const exit=wayfinding(b,'Exit '+corner)
    const train=towardTransfer(b,'Downtown & Brooklyn','A')
    blade(b,23.144,-23.118,high,3.161,train,wayfinding(b,'Exit Thayer St'))
    for(const d of [50.186,66.861])blade(b,d,-26.916,high,3.218,exit,d>60?train:wayfinding(b,'Exit Thayer St'))
    for(const d of [51.57,68.757])blade(b,d,21.517,high,2.137,exit,exit)
    for(let i=0;i<14;i++){
      const d=37.114+i*4.572
      if(Math.abs(d-westDoor)>5){
        for(const x of [-29.326,-23.692])pier(state,b,base,d,x,high,false)
        b.box('column',d,-26.467,high-.211,11.34,.422,.223,0x49443a)
      }
      if(d<82&&Math.abs(d-eastDoor)>6){
        pier(state,b,base,d-1.318,19.115,high,false)
        b.box('column',d-1.318,19.115,high-.207,4.32,.414,.224,0x49443a)
      }
    }
  })
}
function dyckmanCorners(state:Layout,b:Batch){
  const axis={...base,h:street}
  pavement(state,b,base,street,exitTitle,[dyckmanHeads[0]],[-10,20,-27.8,-14.721])
  pavement(state,b,base,street,exitTitle,dyckmanHeads.slice(1,3),[53,102,-37.2,-13.471])
  pavement(state,b,base,street,exitTitle,dyckmanHeads.slice(3),[27,89,12.852,32.12])
  run(state,b,axis,()=>{
    road(b,-39,130,12.852,[12.65,58.13])
    broadwayBlock(state,b,axis,64.196,91.136,-37.3,-48.372,17.041)
    broadwayBlock(state,b,axis,32.251,53.156,32.854,47.296,19.881)
    broadwayBlock(state,b,axis,63.877,89.234,32.854,46.376,21.32)
  })
}

export const indDyckman:Crossing={
  tracks:{A03:four},...mixed(dyckmanSite,[]),walking,
  access(ctx,line){
    const east=ctx.deck.uptown
    ctx.fare(east?eastDoor:westDoor,corner,east?7.576:10.526,undefined,true)
    wells(ctx,line,down,tube,east?'Inwood–207 St':'Downtown & Brooklyn','A',undefined,
      east?'Downtown & Brooklyn':'Inwood–207 St').stairs(12.31,-1,1.854)
  },
  parts:[
    {name:'Dyckman │ Broadway and Thayer St',make:dyckmanFare},
    {name:'Dyckman │ stairs and easements',make:dyckmanCorners,show:p=>p.h>base.h+.123}
  ]
}
