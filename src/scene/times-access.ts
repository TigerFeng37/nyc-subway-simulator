import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {escalatorCasing,exposedWell,reveal} from './atlas-service-stairs.ts'
import {lobbyHeight} from './times-lobby.ts'
import {center} from './atlas-sas-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {stairPanel} from './union-signs.ts'
import {passageBoard} from './nyc-sign-passages.ts'
import {flushing,lower,registered,upper,type Line} from './times-plan.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Connection} from '../nyc-selection.ts'

// The two island ramps are in the long stair-free spans of the staggered
// IND platforms. The inclined surface is continuous between the landings.
function ramp(ctx:BayContext,line:Line,offset:number,length:number,ascent:number){
  const {b,deck,north,f}=ctx
  const d=deck.d+north*offset,x=center(deck.left,deck.right),dir=north*ascent,w=2.212
  const o:Opening={a:d-length/2,z:d+length/2,l:x-w/2,r:x+w/2,ramp:true,rise:upper,
    ascent:dir,opening:'up'}
  line.flights.push({ctx,o,from:0,to:upper})
  ctx.openings.push(o)
  const at=(t:number)=>d+dir*length*(t-.5)
  const height=(t:number)=>f+t*upper
  const tile=porcelain(b)
  const pitch=dir*Math.atan2(upper,length)
  const run=Math.hypot(length,upper)
  b.box('cement',d,x,f+upper*.5-.092,w,.177,run,0xb8aea3,0,pitch)
  b.box('base',d,x,f+upper*.5-.189,w,.054,run,0x6e726e,0,pitch)
  for(const k of [-1,1]){
    const edge=x+k*(w/2-.077)
    for(const h of [.126,.684,.962])
      b.rod('steel',b.coord(at(0),edge,f+h),b.coord(at(1),edge,f+upper+h),h<.4?.062:.029,0xb8b7ac)
    const n=Math.ceil(length/1.12)
    for(let i=0;i<=n;i++){
      const t=i/n
      b.box('steel',at(t),edge,height(t)+.466,.051,.98,.061,0xacaaa4)
      if(i<n)for(let j=1;j<=6;j++){
        const u=(i+j/7)/n
        b.box('column',at(u),edge,height(u)+.507,.021,.783,.021,0x828682)
      }
    }
    // Tile the triangular plinth up to the steel curb. Each course is
    // 6 inches high and dies at the incline on an individual cut tile.
    const side=edge+k*.023
    for(let j=0;j<33;j++){
      const h=.1524*j
      const d=at((h+.194)/upper)
      if(h+.194>=upper)break
      const a=Math.min(d,at(1)),z=Math.max(d,at(1))
      const tint=j===0?0x514b49:0xedeadf
      b.sweep(tile,a,z,[[side,f+h],[side,f+h+.1524]],tint,1.8288)
    }
    const a=b.coord(at(0),edge,f),z=b.coord(at(1),edge,f)
    for(let i=0;i<8;i++){
      const t=(i+.5)/8
      b.box('column',at(t),edge,height(t)-.22,.107,.261,run/8+.026,0x60635e,0,pitch)
    }
    b.rod('paint',a,z,.036,0xe7b643)
  }
  const h=upper-.185
  b.box('tile',at(1),x,f+h/2,w-.055,h,.079,0xe5e4db)
  b.box('base',at(1)+dir*.038,x,f+.082,w-.061,.164,.101,0x423f3d)
  const entry=dir>0?o.a:o.z
  for(const k of [-1,1])b.box('paint',entry+dir*k*.064,x,f+.008,w-.233,.011,.043,0xeccb39)
  header(ctx,o,stairPanel(b,deck.panels,offset,false))
}

export function timesAccess(ctx:BayContext){
  const {b,f,y,deck,id,north}=ctx
  const line=registered.get(b)
  if(!line)return false
  line.ctx.push(ctx)
  if(id==='902')return true
  const {uptown}=deck
  const x=center(deck.left,deck.right)
  const bank=accessBay(b,deck.d,x,f,y,north,ctx.labels,ctx.plan.site.post,false,uptown,false,true)
  const from=line.axis.h,normal=id==='725'?lower:upper
  function link(o:Opening,to:number,destination?:Connection,lift?:string){
    line!.flights.push({ctx,o,from,to,link:destination,lift})
    ctx.openings.push(o)
    if(!o.rise)return
    const top=f+to-from,down=to>from
    const side=uptown?'Uptown':'Downtown'
    const routes=id==='725'?'7':id==='127'?'123':id==='R16'?'NQRW':'ACE'
    const title=id==='725'?'Queens & Hudson Yards':
      uptown?side+(id==='127'?' & The Bronx':' & Queens'):side+' & Brooklyn'
    const face=wayfinding(b,o.motor===1?'No Entry':title,o.motor===1?'':routes,'',down)
    header({...ctx,f:top,y:top+lobbyHeight(line!.id,to)},o,face,down)
  }
  function stairs(offset:number,ascent:number,w:number,destination?:Connection,
                  to=normal,label?:[string,string]){
    const down=to<from,rise=Math.abs(to-from)
    bank.stair(offset,ascent,w,'',rise,0,down,destination)
    const o=bank.openings.at(-1)!
    const key=label?wayfinding(b,label[0],label[1],'',down):destination&&id!=='A27'?
      connector(b,destination,0,down):
      stairPanel(b,deck.panels,offset,down,destination&&passageBoard(destination).routes)
    header(ctx,o,key,down)
    link(o,to,destination)
    if(!destination&&id==='R16')o.entry=false
    if(down)reveal(ctx,o,f-rise+3.006,f-.158)
    else {
      reveal(ctx,o,id==='R16'?y+1.091:y,f+rise)
      guard({...ctx,f:f+rise},o)
    }
  }
  function lift(offset:number,code:string,to=normal){
    bank.elevator(offset,1,code,0,2.312,2.32)
    const o=bank.openings.at(-1)!
    link(o,to,undefined,code)
    const target=f+to-from
    const room=accessBay(b,deck.d,x,target,target+lobbyHeight(line!.id,to),north,ctx.labels,
      ctx.plan.site.post,false,uptown,false,true)
    const destination=id==='725'?'7 & downtown 1 2 3':uptown?'Uptown platform':'Downtown platform'
    room.elevator(offset,-1,code,0,2.312,2.32,destination)
  }
  function machine(u:number,equipment:string,side:number,destination?:Connection){
    const rise=upper-flushing
    const descending=equipment==='ES217'
    const sign=descending?'No Entry':'Exit 41 St & 7 Av'
    bank.escalator(u+26.43,u<0?-1:1,equipment,rise,side,1.675,destination,descending,sign)
    const o=bank.openings.at(-1)!
    o.exposed=9.368
    link(o,upper,destination)
    escalatorCasing(ctx,{o,ctx,low:0,high:rise,up:[sign,''],down:['7','7']},y-f)
    guard({...ctx,f:f+rise},exposedWell({...o,opening:'down'}))
    header(ctx,o,wayfinding(b,sign,'',equipment))
  }

  if(id==='R16'){
    // Keep the northern lift pair, flanking stairs and oval in the same
    // bays as the Broadway platform. The two southern stairs lead to a
    // separate fare bank. They do not connect to the transfer concourse.
    lift(99.8,uptown?'EL230':'EL229')
    stairs(uptown?90:86,1,2.23,'times-east',upper,['Exit 42 St & Broadway','S123'])
    stairs(uptown?60:63,-1,2.39,'times-west',upper,['Exit 42 St & Broadway','ACE7'])
    if(!uptown)stairs(28,1,2.18,'times-west',upper,['41 St & 7 Av','ACE7'])
    for(const d of [-29,-41])stairs(d,d===-29?1:-1,2.32,undefined,upper,['Exit 40 St & Broadway',''])
  }else if(id==='127'){
    stairs(75.02,-1,2.294,'to-902')
    stairs(49.46,-1,2.108,'to-A27',lower)
    stairs(31.15,1,2.265,'to-R16')
    lift(16.98,uptown?'EL233':'EL232')
    stairs(4.78,-1,2.273,undefined)
    stairs(-17.22,1,2.113,'to-725',lower)
    stairs(-61.47,-1,2.265)
  }else if(id==='725'){
    // The long machines pass the lower transfer gallery in a closed
    // casing. ES217 runs down, on the north side of the west bank.
    machine(-35.731,'ES216',.861,'to-902')
    machine(-35.731,'ES217',-.861)
    machine(33.47,'ES218',0,'to-R16')
    stairs(-69.061+26.43,1,2.22,'to-A27')
    stairs(-56.853+26.43,-1,2.22,undefined)
    stairs(-14.599+26.43,1,2.15,'to-127')
    lift(-6.895+26.43,'EL232')
    stairs(.447+26.43,1,2.15)
    stairs(11.881+26.43,-1,2.15)
  }else{
    // Street positions are measured from W 41st. Offset both sets
    // independently so reversing A, C or E preserves the stagger.
    const positions=uptown?[98.66,111.33,124.58,140.89,164.1,211.33,224.25,237.5]:
      [-62.1,-43.42,-19.34,-6.4,11.96,24.58,80.43,98.47]
    const mid=uptown?172.3:5.8
    const targets:Connection[]=['to-725','to-R16','to-127','to-902']
    positions.forEach((v,i)=>stairs(v-mid,(i%2?1:-1),uptown?2.467:2.772,targets[i-(uptown?0:2)]))
    ramp(ctx,line,(uptown?187.82:52.7)-mid,uptown?34.64:42.73,uptown?-1:1)
  }
  return true
}
