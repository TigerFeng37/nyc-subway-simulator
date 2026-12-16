// The Jerome Avenue islands sit BETWEEN two mezzanines. Only the one
// below the 4 reaches White Plains Road and the new street elevator.
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import {wells} from './paid-wells.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {arrow,bullets,enamel,label,red} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {HALF} from './geometry.ts'
import {cap,ceiling,control,corner,east,lowerGrid,transfer,upper,upperGrid} from './hostos-plan.ts'
import {elevatorBank,elevatorCut} from './hostos-lifts.ts'
import {transferHall,centralPassage} from './hostos-hall.ts'
import {upperHall,remoteClocks} from './hostos-control.ts'

function splitSign({b,deck,north,f,y}:BayContext,u:number){
  const key=plate(b,'hostos-pair-'+deck.uptown,922,155,(p,w,h)=>{
    enamel(p,w,h)
    arrow(p,69,86,48,-.5)
    arrow(p,w-69,86,48,.5)
    p.fillStyle=red;p.fillRect(127,19,149,136)
    label(p,'Exit',137,88,69,132)
    label(p,deck.uptown?'Manhattan & Brooklyn':'241 St & Dyre Av',292,55,49,354)
    bullets(p,'25',720,53,29)
    label(p,'Upper level',292,116,52,264)
    bullets(p,'4',606,115,29)
  })
  const s=-deck.inward,x=(deck.left+deck.right)/2,d=deck.d+north*(u-east)
  const level=f+2.637
  b.box('rubber',d,x,level,.076,.423,2.467,0x1d2021)
  for(const k of [-1,1])b.box('column',d+k*.904,x,(level+y)/2,.043,y-level,.043,0x282d33)
  b.face(key,d,x+s*.046,level,2.445,.411,s*HALF)
}

function mottStairs(ctx:BayContext,line:Line){
  const {b,deck,labels,north,f,y}=ctx
  const up=deck.uptown,side=up?1:-1
  const bank=accessBay(b,line.axis.d,(deck.left+deck.right)/2,f,y,north,labels,0x282b30,false,up,false,true)
  const landing={...ctx,f:f+transfer,y:f+transfer+ceiling}
  const destination=wayfinding(b,up?'241 St & Dyre Av':'Manhattan & Brooklyn','25','',true)
  // The long side platforms are narrow. The stairs hug the tile, with
  // exposed stringers and a short guard below the unsupported end.
  function stair(u:number,dir:number,width=2.024){
    const edge=side*((deck.right-deck.left-width)/2-.088)
    bank.stair(u-east,dir,width,'',transfer,edge,false,'to-415','openBelow')
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:0,to:transfer,link:'to-415'})
    guard(landing,o)
    header(ctx,o,connector(b,'to-415'))
    header(landing,o,destination,true)
    reveal(ctx,o,y,f+transfer)
    const k=dir*north,d=k>0?o.z:o.a,x=(o.l+o.r)/2-deck.inward*(width/2-.123)
    for(const h of [.474,.979])b.pipe('steel',d-k*4.95,d-k*.178,x,f+h,.023,0xb8b9b4)
    for(const j of [.178,2.57,4.95])b.pole('steel',d-k*j,x,f+.495,.027,.989,0xb8b9b4)
  }
  stair(up?12.594:4.214,-1)
  stair(up?30.164:21.784,1)
  splitSign(ctx,up?21.379:12.999)
  // The remote end has two facing stairs to Manhattan, but just one,
  // wider stair to 241 Street and Dyre Avenue.
  if(!up)stair(85.96,1,1.855)
  stair(101.65,-1,up?2.191:1.855)
}

function jeromeStairs(ctx:BayContext,line:Line){
  const title=ctx.deck.uptown?'Woodlawn':'Manhattan & Brooklyn'
  const top=wells(ctx,line,control,cap,title,'4',undefined,'Exit '+corner)
  top.stairs(-10.6,1,2.099)
  top.stairs(2.15,-1,2.099)
  const low=wells(ctx,line,transfer,ceiling,title,'4','to-222')
  low.stairs(19.01,-1,2.046)
  low.stairs(40.86,1,2.046)
}

export const hostos:Crossing={
  tracks:{'415':{service:'4',grid:upperGrid},'222':{service:'2',grid:lowerGrid}},
  access(ctx,line){
    if(ctx.id==='222')mottStairs(ctx,line)
    else jeromeStairs(ctx,line)
    elevatorCut(ctx,line)
  },
  parts:[
    {name:'Mott Avenue transfer mezzanine',make:transferHall,show:p=>p.h<=upper+.36},
    {name:'N.Y. Central passage',make:centralPassage,show:p=>p.h<=transfer+2.07&&(p.h>1.28||p.u>61)},
    {name:'Grand Concourse crossover',make:upperHall,update:remoteClocks,show:p=>p.h>=upper-.42},
    {name:'Hostos elevators',make:elevatorBank}
  ]
}
