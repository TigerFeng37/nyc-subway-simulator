// The local platforms share the upper arrivals from the long escalators.
// Draw these treads only once, on the lowest or intermediate level. A
// second cut at the local platform exposes the head of each machine.
import type {Connection} from '../nyc-selection.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {exposedWell,reveal,shaft} from './atlas-service-stairs.ts'
import {registerLanding} from './union-gallery-layout.ts'
import {endPad} from './hub-room.ts'
import {levels,local,middle,turn,bridge,third,under,height,es,first,second,ml,
  rollerWidth,type ServiceLine} from './sixtieth-plan.ts'
import {paintEscalator} from './sixtieth-lobby.ts'

function opening(ctx:BayContext,line:ServiceLine,o:Opening,to:number,title:string,routes:string,
  link?:Connection,back?:string,rightWay=true){
  const {b,f,y}=ctx,from=line.axis.h,down=to<from
  const h=f+to-from,roof=height(to)
  const landing={...ctx,f:h-(to===middle?.265:0),y:h+roof}
  line.flights.push({ctx,o,from,to,link})
  ctx.openings.push(o)
  header(ctx,o,wayfinding(b,rightWay?title:'No Entry',routes,'',down),down)
  if(to!==local){
    const target=back??(ctx.id==='R11'?'Queens & Downtown':ctx.deck.uptown?'Uptown & The Bronx':'Downtown')
    const face=wayfinding(b,o.motor===1?'No Entry':target,ctx.id==='R11'?'NRW':'6','',!down)
    header(landing,o,face,!down)
    if(down)reveal(ctx,o,h+roof,f-.143)
    else{
      guard(landing,o)
      reveal(ctx,o,y,h)
    }
  }
}

function broadway(line:ServiceLine,ctx:BayContext){
  const {b,deck,north,f,y,labels,plan}=ctx,x=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post,false,false,false,true)
  const last=()=>bank.openings.at(-1)!
  // ES215 climbs directly to the west local control. Fixed stairs make
  // one turn below either IRT platform, then divide north and south.
  bank.escalator(es,-1,'ES215',local-bridge,-1.19,rollerWidth,'629-6',false,'Downtown 6')
  opening(ctx,line,last(),local,'Downtown','6','629-6')
  paintEscalator(ctx,last())
  for(const [offset,width] of [[first,2.04],[second,1.9]]){
    bank.stair(offset,offset===first?-1:1,width,'',turn-bridge,1.1,false,'629-6')
    opening(ctx,line,last(),turn,offset===first?'Downtown':'Uptown & The Bronx','6','629-6')
  }
  // 2017 FEIS Table 12.47, existing ML6 / ML4 / ML2 widths.
  for(const [i,offset] of [first,-61.051,-45.228].entries()){
    bank.stair(offset,i===0?-1:1,ml[i],'',bridge-middle,i!==2?-1.11:0,true,'629-4')
    opening(ctx,line,last(),middle,'Lexington Av Express','45','629-4')
  }
  const a=third-bridge
  bank.escalator(81,1,'ES248',a,1.66,1.57,undefined,false,'3 Av & 60 St')
  opening(ctx,line,last(),third,'Exit 3 Av & 60 St','')
  bank.stair(81,1,1.61,'',a)
  opening(ctx,line,last(),third,'Exit 3 Av & 60 St','')
  bank.escalator(81,1,'ES249',a,-1.66,1.57,undefined,true)
  opening(ctx,line,last(),third,'','',undefined,undefined,false)
}

function irt(line:ServiceLine,ctx:BayContext){
  const {b,deck,north,plan,f,y,labels}=ctx
  const {d,uptown,inward}=deck
  const x=(inward>0?deck.right:deck.left)-inward*1.224
  const title=uptown?'Uptown & The Bronx':'Downtown & Brooklyn'
  const lower=line.axis.h===0
  const express=shaft(ctx,x,-39,1,1.753,0,local,[title,'6',true],
    ['No Entry',''],uptown?'ES211':'ES212')
  const intermediate=shaft(ctx,x,-.411,-1,1.738,middle,local,[title,'6',true],
    ['No Entry',''],uptown?'ES213':'ES214',2.931)
  if(lower){
    for(const q of [express,intermediate]){
      const {low:from,high:to,o}=q
      line.flights.push({ctx,o,from,to,axis:from?{...line.axis,h:from}:undefined,link:'629-6'})
      registerLanding(b,o,to,'629-6',1)
    }
    for(const [offset,ascent] of [[17.24,1],[35,-1]]){
      const target=offset===35?'R11':'629-6'
      const q=shaft(ctx,x,offset,ascent,2.103,0,middle,
        [target==='R11'?'Broadway Line':'Lexington Av Local',target==='R11'?'NRW':'6'],[title,'45'])
      line.flights.push({ctx,o:q.o,from:0,to:middle,link:target})
      registerLanding(b,q.o,middle,target)
    }
    return
  }
  for(const q of [express,intermediate])ctx.blocks.push(endPad(exposedWell(q.o),q.o.ascent!))
  const bank=accessBay(b,d,x,f,y,north,labels,plan.site.post,false,uptown,false,true)
  const last=()=>bank.openings.at(-1)!
  bank.stair(-66,1,2.083,'',local-under,0,true)
  opening(ctx,line,last(),under,uptown?'Downtown':'Uptown','6')
  for(const [offset,ascent] of [[17.384,-1],[32.584,1]]){
    bank.stair(offset,ascent,2.09,'',local-turn,0,true,'R11')
    opening(ctx,line,last(),turn,'Broadway Line','NRW','R11')
  }
  ctx.fare(24.8,'60 St & Lexington Av',uptown?11.7:23.48)
  ctx.fare(-56.71,'59 St & Lexington Av',6.68)
}

export function sixtiethAccess(ctx:BayContext){
  const line=levels.get(ctx.b)
  if(!line)return false
  line.ctx.push(ctx)
  if(ctx.id==='R11')broadway(line,ctx)
  else irt(line,ctx)
  return true
}
