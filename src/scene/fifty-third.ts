// Lexington at 51st Street. The E/F tracks run east under 53rd
// Street, one long paid passage north of the uptown 6 platform.
import type {Crossing} from './paid-station.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,mapped,position,type Line,type Layout,type Room,type Flight} from './hub-plan.ts'
import {blade,box,run,endPad} from './hub-room.ts'
import {paidHall,gate,aperture,landingCut,type Door} from './hub-paid.ts'
import {wells,headCut} from './paid-wells.ts'
import {header,guard} from './atlas-stack-stairs.ts'
import {escalatorCasing,reveal} from './atlas-service-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {glassArcade,decorate53,stairTile} from './fifty-third-tile.ts'

const east=146.62,north=158.72,ind=-56*.3048,under=-5.13
const roof=3.324,low=3.112,blue=0x38617b
const viaIND='to-F11',viaIRT='to-630'
const westCorner=11.92,eastCorner=27.14
const tunnelWidth=15.25*.3048
const arcade=18.98,limit=150.14
const street=(h:number)=>roomFrame(0,north,h,Math.PI/2)
const lip=(q:Flight):Opening=>{
  const {o}=q
  const n=o.exposed!
  return o.ascent===1?{...o,a:o.z-n}:{...o,z:o.a+n}
}

// The long fixed stairs are enclosed in sloping shafts like the two
// adjacent machines. Only the top 28 feet open onto the mezzanine.
function fixed(ctx:BayContext,line:Line,u:number,side:number,width:number,west:boolean){
  const {b,deck,labels,f,y,plan,north}=ctx
  const q=accessBay(b,deck.d,(deck.left+deck.right)/2,f,y,north,labels,plan.site.post,false,false,false,true)
  const target=west?viaIRT:undefined
  q.stair(u-east,-1,width,'',-ind,side,false,target)
  const o=q.openings[0]
  ctx.openings.push(o)
  o.exposed=8.592
  const flight:Flight={ctx,o,link:target,from:ind,to:0}
  line.flights.push(flight)
  const key=target?connector(b,target):wayfinding(b,'Exit 3 Av & 53 St')
  header(ctx,o,key)
  escalatorCasing(ctx,{o,ctx,low:0,high:-ind,up:['Exit',''],down:['Queens & Manhattan','EF']},y-f)
  const head={...ctx,f:f-ind,y:f-ind+roof}
  guard(head,lip(flight))
  header(head,lip(flight),wayfinding(b,'Queens & Manhattan','EF','',true),true)
}

function access(ctx:BayContext,line:Line){
  const {deck,b,north,plan}=ctx
  if(ctx.id==='630'){
    const up=deck.uptown
    ctx.fare(3,'51 St & Lexington Av',16.36)
    if(!up)ctx.fare(-65,'50 St & Lexington Av',8.67)
    // The fare-paid openings into the side rooms are at platform
    // height. There is no fare line between the 6 and the E/F.
    ctx.fare(68.38,'52 St & Lexington Av',18.96,undefined,true)
    const q=wells(ctx,line,under,low,up?'Uptown & The Bronx':'Downtown','6',viaIND)
    const edge=(deck.left+deck.right)/2
    const side=(u:number)=>u-(edge-line.axis.x)*north
    if(up){
      // From the uptown platform this stair reaches the opposite 6.
      // The E/F sign at the threshold points along the level passage.
      const bank=accessBay(b,deck.d,edge,ctx.f,ctx.y,north,ctx.labels,blue,false,true,false,true)
      bank.stair(70.52,1,2.112,'',-under,side(10.179),true)
      const o=bank.openings[0]
      ctx.openings.push(o)
      line.flights.push({o,ctx,from:0,to:under})
      header(ctx,o,wayfinding(b,'Downtown','6','',true),true)
      const floor=ctx.f+under
      reveal(ctx,o,floor+low,ctx.f-.145)
      header({...ctx,f:floor,y:floor+low},o,wayfinding(b,'Uptown & Exit','6EF'))
      q.lift(75.548,1,'EL201',side(15.383))
      const entry=mapped(avenue(0),{a:61.231,z:76.819,l:8.057,r:9.011},line.axis)
      registerSharedGallery(b,0,[],[],[],[{...entry,station:viaIND}])
    }else{
      // The former west escalator ES252 was replaced by a fixed stair.
      q.stairs(65.242,-1,1.962,side(-6.361))
      q.stairs(65.242,-1,1.774,side(-9.093))
      q.lift(76.528,-1,'EL202',side(-6.252))
    }
    return
  }
  const name='Queens & Manhattan'
  const west=wells(ctx,line,0,roof,name,'EF',viaIRT,'52 & 53 Sts, Lexington Av')
  const third=wells(ctx,line,0,roof,name,'EF',undefined,'3 Av & 53 St')
  // P7 and P1 flank 40-inch treads. Use the FEIS *clear* stair
  // width, then allow for steel stringers and the two handrails.
  const bank=(u:number,isWest:boolean)=>{
    const q=isWest?west:third
    const width=(isWest?3.70:4)*.3048+.187
    const left=-(width+3.146)/2
    fixed(ctx,line,u,left+3.146+width/2,width,isWest)
    q.belt(u-east,-1,isWest?'ES243':'ES245',left+.76,1,1.52)
    q.belt(u-east,-1,isWest?'ES244':'ES246',left+2.339,isWest?1:-1,1.52)
  }
  bank(72.966,true)
  west.belt(108.886-east,-1,'ES269',0,-1,1.634)
  west.lift(128.416-east,1,'EL245')
  west.belt(147.874-east,-1,'ES254X',0,1,1.634)
  bank(201.893,false)
  // A ceramic wainscot follows the incline of each long shaft. Its
  // pitch comes from the tread rise, including the two level combs.
  for(const {o} of line.flights)if(o.motor)stairTile(b,o,ctx.f,plan.site.post)
}

function roll(state:Layout,b:Batch,line:Line){
  const ctx=line.ctx.find(q=>q.deck.uptown)!
  const axis=avenue(under)
  let flight!:Flight
  run(state,b,axis,()=>{
    const bank=accessBay(b,0,12.297,0,low,1,ctx.labels,blue,false,true,false,true)
    bank.escalator(70.52,1,'ES253X',-under,0,1.66,undefined,false,'6, E, F & Exit')
    const o=bank.openings[0]
    flight={ctx,o,from:under,to:0,axis}
    line.flights.push(flight)
    const bottom={...ctx,b,f:0,y:low},top={...ctx,b,f:-under,y:roof-under}
    header(bottom,o,connector(b,viaIND))
    reveal(bottom,o,low,-under)
    guard(top,o)
    header(top,o,wayfinding(b,'No Entry'),true)
  })
  const lower=aperture(line,flight)
  state.blocks.push({...endPad(lower,-1),axis})
  return {lower,upper:landingCut(state,line,flight)}
}

function lexington(state:Layout,b:Batch){
  const line=state.lines.get('630')!,axis=avenue(0)
  const lowAxis=avenue(under)
  const cuts=line.flights.map(q=>landingCut(state,line,q))
  const west:Room[]=[],east:Room[]=[]
  const end=Math.max(...line.ctx.map(q=>Math.abs(q.deck.right-line.axis.x)))
  for(const q of line.flights){
    const rect=mapped(line.axis,q.o,axis)
    const u=(rect.l+rect.r)*.5
    if(Math.abs(u)<end)continue
    const hole={axis,...rect}
    if(u<0)west.push(hole)
    else east.push(hole)
    state.blocks.push({...q.lift?hole:endPad(hole,q.o.ascent!*q.ctx.north),axis})
  }
  const {lower,upper}=roll(state,b,line)
  east.push(upper)
  paidHall(state,b,box(lowAxis,55.525,79.953,-12.375,18.559),low,[],[...cuts,lower],[],
    [-11.372,-7.627,-2.795,.759,4.796,8.074,14.022,17.551],blue)
  run(state,b,roomFrame(0,72.442,under,Math.PI/2),()=>{
    blade(b,-2.947,0,low,3.048,connector(b,viaIND),wayfinding(b,'Downtown','6'))
    blade(b,4.165,0,low,3.048,wayfinding(b,'Exit & Uptown','6EF'),wayfinding(b,'Downtown','6'))
  })
  paidHall(state,b,box(axis,55.525,79.953,-12.375,-end),roof,west,[],
    [[1,58.9,77.86]],[-11.087,-8.351],blue)
  const northGate=97.917
  const doors:Door[]=[[-1,58.9,77.86],[2,arcade,arcade+tunnelWidth],[1,80.29,96.231]]
  paidHall(state,b,box(axis,55.525,northGate,end,eastCorner),roof,east,[],doors,
    [8.761,11.352,16.989,19.792,22.844,25.117],blue)
  gate(state,b,line,axis,88.2605,eastCorner,-1,15.941,'52 St & Lexington Av',7,roof,'EL203X')
  run(state,b,axis,()=>{
    blade(b,59.384,8.748,roof,1.587,connector(b,viaIND),wayfinding(b,'Uptown','6'))
    blade(b,84.325,13.629,roof,3.489,connector(b,viaIND),wayfinding(b,'Uptown & Downtown','6'))
    blade(b,95.73,arcade+tunnelWidth/2,roof,3.573,connector(b,viaIND),wayfinding(b,'Exit & 6','6'))
  })
  // The public shopping arcade behind the glass is a separate area.
  glassArcade(state,b,axis,northGate,limit,arcade,tunnelWidth,roof)
  return [{axis,a:northGate+1.5,z:limit-1.5,lanes:[arcade+1.105,arcade+tunnelWidth-1.105],spacing:8.982}]
}

function queens(state:Layout,b:Batch){
  const train=state.lines.get('F11')!
  const axis=street(0)
  const left:Room[]=[],right:Room[]=[]
  for(const q of train.flights){
    const x=position(train.axis,(q.o.a+q.o.z)*.5,train.axis.x).u
    const cut=q.lift||q.o.motor?headCut(state,train,q):landingCut(state,train,{...q,o:lip(q)})
    if(x<170)left.push(cut)
    else right.push(cut)
  }
  const edge=8.58
  const west=box(axis,westCorner,165.517,-edge,edge)
  const east=box(axis,168.413,216.651,-edge,edge)
  paidHall(state,b,west,roof,left,[],[[1,arcade,arcade+tunnelWidth],[1,27.541,45.837],
    [-1,142.52,150.141]],[-7.285,-4.158,-2.659,0,2.659,4.158,7.285],blue)
  paidHall(state,b,east,roof,right,[],[[1,169.445,184.782]],
    [-7.285,-4.158,-2.659,0,2.659,4.158,7.285],blue)
  gate(state,b,train,axis,36.689,edge,-1,18.296,'Lexington Av & 53 St',11,roof)
  gate(state,b,train,axis,146.3305,-edge,1,7.621,'3 Av & 53 St',2,roof)
  gate(state,b,train,axis,177.1135,edge,-1,15.337,'3 Av & 53 St',8,roof)
  decorate53(state,b,axis,roof)
  return [west,east].map(({a,z})=>({axis,a:a+2.67,z:z-2.67,lanes:[-5.485,4.32],spacing:12.529}))
}

export const fiftyThird:Crossing={
  tracks:{'630':{service:'6',grid:avenue(0)},F11:{service:'E',grid:roomFrame(east,north,ind,Math.PI/2)}},
  access,
  exposed(line,p){
    if(line.id==='F11')return p.v>132
    return p.v<126&&p.u<34
  },
  parts:[
    {name:'51 Street crossunder and paid arcade',make:lexington,show:p=>p.u<82&&p.h>under-1},
    {name:'Lexington & Third Avenue mezzanines',make:queens,show:p=>p.v>83}
  ]
}
