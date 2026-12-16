// Floor, cut, rail and walking slope are four views of the same shaft.
// Access offsets follow the train, while independent cross-passages use
// their own axis and need no opening through the original platform.
import type {Connection} from '../nyc-selection.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {local,position,type Axis,type Layout,type Line,type Room} from './hub-plan.ts'
import {block,box,room,run} from './hub-room.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {header,guard,stairRun,beltRun} from './atlas-stack-stairs.ts'
import {reveal,escalatorCasing} from './atlas-service-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {gateArrow} from './union-signs.ts'

export const roof=3.432
export type Direction={
  title?:string;routes?:string;street?:string;link?:Connection
}
export type FlightOptions=Direction&{
  width?:number;side?:number;motor?:string;down?:boolean;length?:number
  returnName?:string;returnRoutes?:string;exit?:boolean;ceiling?:number
}

export function nameplate(b:Batch,q:Direction,down=false){
  if(q.street)return gateArrow(b,q.street,0,!!down,q.routes??'')
  if(q.title)return wayfinding(b,q.title,q.routes,'',down)
  if(q.link)return connector(b,q.link,0,down)
  return wayfinding(b,'Exit',q.routes,'',down)
}

export function stairs(line:Line,ctx:BayContext,offset:number,dir:number,to:number,q:FlightOptions={}){
  const {b,f,north,deck,plan,labels,y}=ctx
  const from=line.axis.h,rise=Math.abs(to-from),lower=to<from
  const x=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post,false,deck.uptown,false,true)
  const width=q.width??(q.motor?1.679:1.872)
  if(q.motor)bank.escalator(offset,dir,q.motor,rise,q.side??0,width,q.link,
    q.down,q.title??q.street??'Mezzanine',q.length)
  else bank.stair(offset,dir,width,'',rise,q.side??0,lower,q.link)
  const o=bank.openings[0]
  ctx.openings.push(o)
  line.flights.push({ctx,o,from,to,link:q.link})
  const h=f+to-from
  const across={...ctx,f:h,y:h+(q.ceiling??roof)}
  const key=q.motor&&q.down?wayfinding(b,'No Entry'):nameplate(b,q,lower)
  const back=q.motor&&!q.down?wayfinding(b,'No Entry'):
    q.returnName?wayfinding(b,q.returnName,q.returnRoutes,'',!lower):deck.panels.stairReturn(o.ascent!>0)
  header(ctx,o,key,lower,q.exit)
  header(across,o,back,!lower)
  if(!lower)guard(across,o)
  if(q.motor&&rise>6.41){
    o.exposed=o.z-o.a-3.49
    escalatorCasing(ctx,{ctx,o,low:0,high:rise,up:['',''],down:['','']},y-f)
  }else reveal(ctx,o,lower?across.y:y,lower?f:h)
  return o
}

export function lift(line:Line,ctx:BayContext,offset:number,dir:number,to:number,code:string,
  up:string,back:string,side=0,width=2.29,length=2.473,operating=false){
  const {b,deck,f,y,north,labels}=ctx
  const x=(deck.left+deck.right)/2,from=line.axis.h
  const bank=(at:number,ceiling:number,face:number,title:string)=>{
    const a=accessBay(b,deck.d,x,at,ceiling,north,labels,0x414140,false,deck.uptown,false,true)
    a.elevator(offset,face,code,side,width,length,title,operating)
    return a.openings[0]
  }
  const h=f+to-from
  const o=bank(f,y,dir,up)
  bank(h,h+roof,-dir,back)
  ctx.openings.push(o)
  line.flights.push({ctx,o,from,to,lift:code})
  reveal(ctx,o,to>from?y:h+roof,to>from?h:f)
}

export function crossing(state:Layout,b:Batch,line:Line,axis:Axis,start:number,x:number,dir:number,to:number,
  q:FlightOptions={}){
  const ctx={...line.ctx[0],b,f:0,y:roof}
  run(state,b,axis,()=>{
    const a=accessBay(b,0,0,0,roof,1,ctx.labels,0x484645,false,false,false,true)
    const rise=to-axis.h
    const run=q.motor?(q.length??beltRun(rise)):stairRun(rise)
    const d=start+dir*run*.5
    if(q.motor)a.escalator(d,dir,q.motor,rise,x,q.width??1.681,undefined,q.down,q.title,run)
    else a.stair(d,dir,q.width??2.38,'',rise,x,false,undefined,'openBelow')
    const o=a.openings[0]
    const high={...ctx,y:rise+(q.ceiling??roof),f:rise}
    header(ctx,o,q.motor&&q.down?wayfinding(b,'No Entry'):nameplate(b,q),false,q.exit)
    header(high,o,wayfinding(b,q.motor&&!q.down?'No Entry':q.returnName??'Subway',q.returnRoutes,'',true),true)
    guard(high,o)
    reveal(ctx,o,roof,rise)
    line.flights.push({axis,o,ctx,from:axis.h,to})
  })
}

export function apertures(state:Layout,q:Room,top=false){
  const list:Room[]=[]
  for(const l of state.lines.values())for(const link of l.flights){
    const {o,from,to}=link
    if(top?Math.min(from,to)!==q.axis.h:Math.max(from,to)!==q.axis.h)continue
    const axis=link.axis??l.axis
    const p=local(q.axis,position(axis,(o.a+o.z)/2,(o.l+o.r)/2))
    if(p.d<=q.a||p.d>=q.z||p.x<=q.l||p.x>=q.r)continue
    const cut=box({...axis,h:q.axis.h},o.a,o.z,o.l,o.r)
    block(state,cut,o.rise?.269:0)
    list.push(cut)
  }
  return list
}
export function landing(state:Layout,b:Batch,q:Room,y=roof){
  room(state,b,q,y,apertures(state,q),apertures(state,q,true))
}

// A ramp occupies the same landing masks as a stair. The surface mesh
// and railing use the same height function as the player's feet.
export function ramp(line:Line,ctx:BayContext,offset:number,dir:number,run:number,to:number,width:number,
  key:string,link?:Connection){
  const {b,deck,f,north}=ctx,from=line.axis.h
  const rise=to-from
  const x=(deck.left+deck.right)/2,d=deck.d+offset*north,k=north*dir
  const at=(u:number)=>d+k*(u-run/2)
  const o:Opening={a:d-run/2,z:d+run/2,l:x-width/2,r:x+width/2,opening:'up',ascent:k,rise,ramp:true}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from,to,link})
  const top={...ctx,f:f+rise,y:f+rise+roof}
  header(ctx,o,key)
  header(top,o,deck.panels.stairReturn(k>0),true)
  guard(top,o)
  reveal(ctx,o,ctx.y,f+rise)
  b.box('cement',d,x,f+rise/2-.145,width,.288,Math.hypot(run,rise),0xa6a399,0,k*Math.atan2(rise,run))
  const count=Math.ceil(run/1.223)
  for(const s of [-1,1]){
    const u=x+s*(width/2-.108)
    const point=(j:number,h:number)=>b.coord(at(j*run/count),u,f+j*rise/count+h)
    for(const h of [.236,.583,.94])b.rod('steel',point(0,h),point(count,h),.024,0xb3b6b2)
    for(let j=0;j<=count;j++)b.rod('steel',point(j,0),point(j,.945),.029,0x9c9b9a)
  }
}
