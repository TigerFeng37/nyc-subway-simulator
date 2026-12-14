// 59 Street. Broadway cuts the Eighth Avenue mezzanine diagonally at
// platform height. Its two halves lead to different IRT directions.
// Only the outer IND platforms receive trains. The middle island is a
// railed crossover between those two halves of the upper floor.
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {roomFrame,local,mapped,position,avenue,street,type Line,type Layout,type Flight} from './hub-plan.ts'
import {run,blade,strip,at,box,skin,wall,endPad,type XY} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {wells,headCut} from './paid-wells.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {barricade,compass,frieze,turnStyle} from './columbus-finish.ts'

const angle=-.6996,ind=-5.6,left=.582,right=35.748
const avenueCenter=18.28,center=2.2,roof=3.53
const broadway=roomFrame(0,0,0,angle)
const eighth=roomFrame(avenueCenter,center,ind)
const high=avenue(0)
const blue=0x385686
const toIRT='to-125',toIND='to-A24'

// Ends measured in the IND frame along the edges of the transfer lobby.
// The residual diagonal lengths carry the brick and tile return walls.
function opening(k:number){
  const x=k===1?13.169:-11.259
  const v=(u:number)=>(broadway.c*u-x)/broadway.s
  const d=(u:number)=>local(broadway,{u,v:v(u),h:0}).d
  const a=d(k===1?31.332:27.818),z=d(3.528)
  return {x,v,a,z}
}

function irt(ctx:BayContext,line:Line){
  const k=ctx.deck.uptown?1:-1
  const {a,z}=opening(k)
  const off=(line.axis.d-ctx.deck.d)*ctx.north
  ctx.fare((a+z)/2+off,k>0?'60 St & Central Park West':'58 St & 8 Av',z-a,undefined,true)
  if(k===1)ctx.fare(-82.452+off,'Central Park South & Broadway',11.697)
  else{
    ctx.fare(45.385+off,'60 St & Broadway',12.602)
    ctx.fare(76.879+off,'60 St & Broadway',11.889)
  }
  if(line.ctx.length===2){
    // A short transfer selector just inside each entrance. Walking past
    // it takes the player down the actual stairs behind the header.
    const portals=[1,-1].map(s=>{
      const {a,z,x}=opening(s)
      return {...mapped(broadway,box(broadway,a+.219,z-.219,x+s*.295,x+s*1.285),line.axis),station:'to-A24' as const}
    })
    registerSharedGallery(ctx.b,0,[],[],[],portals)
  }
}

function access(ctx:BayContext,line:Line){
  if(ctx.id==='125')return irt(ctx,line)
  const {deck,north}=ctx,up=deck.uptown
  const via=up?'Uptown & The Bronx':'Downtown & Brooklyn'
  const bank=wells(ctx,line,0,roof,via,'ABCD',toIRT)
  const offset=(u:number)=>u-north*((deck.left+deck.right)/2-line.axis.x)
  const stair=(v:number,sign:number,width:number)=>bank.stairs(v-center,sign,width)
  if(up){
    // East island. A single street landing at 58 St has two approaches.
    stair(-81.33,1,2.181)
    stair(-56.928,-1,2.182)
    bank.lift(-65.211-center,1,'EL278')
    stair(8.665,1,2.43)
    bank.lift(25.622-center,1,'EL279')
    stair(42.732,-1,2.399)
  }else{
    // The two middle stairs on the west side straddle the elevator.
    for(const [v,s] of [[-81.021,1],[-67.429,-1],[-51.228,1],[-34.271,-1]])
      stair(v,s,1.982)
    bank.lift(-42.510-center,-1,'EL277',offset(7.492-avenueCenter))
    stair(21.354,1,2.462)
    bank.lift(32.216-center,1,'EL622')
    stair(43.198,-1,2.425)
    // The middle deck must cut the same ceiling as the revenue wells.
    const path=wells(ctx,line,0,roof,'Other direction','1',toIRT)
    path.stairs(-49.684-center,-1,2.199,offset(0))
    path.stairs(11.287-center,1,2.199,offset(0))
  }
}

const place=(line:Line,q:Flight)=>position(line.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2)

function centerIsland(state:Layout,b:Batch){
  const train=state.lines.get('A24')!
  const aisle=box(eighth,-66.595,26.142,-2.598,2.598)
  state.rooms.push(aisle)
  for(const q of train.flights){
    if(Math.abs(place(train,q).u-avenueCenter)>.645)continue
    state.blocks.push({...endPad(q.o,-q.o.ascent!),axis:train.axis})
  }
  barricade(state,b,eighth,train)
  return [{axis:eighth,a:-52.3,z:17.48,lanes:[-1.866,1.866],spacing:11.186}]
}

function area(k:number,state:Layout,b:Batch){
  const line=state.lines.get('A24')!,irt=state.lines.get('125')!
  const {a,z,v,x}=opening(k)
  const back=k>0?57.746:-90.526
  const points:XY[]=[[left,v(left)],[right,v(right)],[right,back],[left,back]]
  const loans=line.flights.filter(q=>place(line,q).v*k>0).map(q=>headCut(state,line,q))
  const openings=loans.map(q=>mapped(q.axis,q,high))
  convex(state,points,0)
  skin(state,b,points,0,loans)
  skin(state,b,points,roof,[],true)
  state.rooms.push(box(broadway,a,z,x-.74,x+.74))
  // Build only the two returns. The long opening between them coincides
  // exactly with the omitted strip of the upper platform wall.
  wall(state,b,points[0],at(broadway,z,x),0,roof,blue)
  wall(state,b,points[1],at(broadway,a,x),0,roof,blue)
  wall(state,b,points[0],points[3],0,roof,blue)
  wall(state,b,points[1],points[2],0,roof,blue)
  run(state,b,broadway,()=>{
    for(const d of [a+5.051,(a+z)/2,z-5.836])blade(b,d,x+k*1.832,roof,2.617,
      k>0?connector(b,toIND,1):wayfinding(b,'Downtown','1'),k<0?connector(b,toIND,1):wayfinding(b,'Uptown','1'))
  })
  run(state,b,high,()=>{
    for(const u of [2.852,5.155,8.346,11.931,14.786,18.28,21.767,24.461,28.214,31.841,34.351]){
      let start=Math.min(v(u),back)+.219
      const end=Math.max(v(u),back)-.219
      for(const hole of openings.filter(q=>u>q.l-.338&&u<q.r+.338).sort((a,b)=>a.a-b.a)){
        strip(b,start,hole.a-.312,u,roof-.089)
        start=Math.max(start,hole.z+.312)
      }
      strip(b,start,end,u,roof-.089)
    }
    for(const u of [5.268,14.027,22.648,31.446]){
      const start=k>0?v(u)+3.913:back+3.732
      const end=k>0?back-2.817:v(u)-3.913
      for(let d=start;d<end;d+=6.096){
        state.blocks.push(box(high,d-.206,d+.206,u-.206,u+.206))
        b.box('column',d,u,roof/2,.318,roof,.363,0x2b476a)
        b.box('steel',d,u,.121,.377,.242,.412,0x777578)
        b.box('column',d,u,roof-.136,.464,.272,.481,0x384957)
      }
    }
    const exit=wayfinding(b,k>0?'Exit 60 St & CPW':'Exit 57 & 58 Sts')
    const local=wayfinding(b,k>0?'Uptown & The Bronx':'Downtown','1')
    for(const u of [11.899,24.572]){
      const d=k>0?47.683:-82.495
      blade(b,d,u,roof,3.34,k>0?exit:local,k>0?local:exit)
    }
    compass(b,k===1?45.56:-72.992,18.216)
    if(k>0)frieze(b,right,13.41)
  })
  const width=k>0?17.089:25.138
  const l=avenueCenter-width/2,r=avenueCenter+width/2
  wall(state,b,[left,back],[l,back],0,roof,blue)
  wall(state,b,[r,back],[right,back],0,roof,blue)
  const side=street(0)
  run(state,b,side,()=>{
    fareControl({...irt.ctx[0],b,f:0,y:roof},{a:l,z:r,x:-back,s:k,upper:true,
      street:k>0?'60 St & Central Park West':'57 & 58 Sts, 8 Av',
      lift:k>0?'EL280':'EL276X',highExit:true,lanes:k>0?7:14,openRear:k<0})
  })
  if(k<0)turnStyle(state,b,high,back-6.12,l,r)
  return [{axis:high,a:k>0?16.76:-85.321,z:k>0?54.36:-58.732,
    lanes:[3.729,12.281,24.435,33.517],spacing:9.26}]
}

export const circle:Crossing={
  tracks:{'125':{service:'1',grid:broadway},A24:{service:'C',grid:eighth}},
  access,
  parts:[
    {name:'Center transfer',make:centerIsland},
    {name:'Central Park West',make:(s,b)=>area(1,s,b)},
    {name:'58 Street and TurnStyle',make:(s,b)=>area(-1,s,b)}
  ],
  exposed(line,p){
    if(line.id==='125')return p.h>-4.94
    return p.h<-1||p.u>-13&&p.u<49&&p.v>-95&&p.v<57
  }
}
