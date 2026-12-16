// Platform entrances use a fixed geographic chainage. At a staggered
// station this keeps the exits aligned with the same street on both sides.
import type {Connection} from '../nyc-selection.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {position,roomFrame,type Flight,type Layout,type Line,type Room} from './hub-plan.ts'
import {header,guard} from './atlas-stack-stairs.ts'
import {reveal,escalatorCasing,exposedWell} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {landingCut} from './hub-paid.ts'
import {installLift} from './hub-lift.ts'

const shafts=new WeakSet<Opening>()
// For custom hubs that build their two landings in separate batches.
export function poweredWell(o:Opening){shafts.add(o)}

// Call once in a permanently visible part. The second landing faces
// the opposite way to the platform. The moving car belongs to neither
// of these levels, so it stays visible across both culling boundaries.
export function stationLifts(state:Layout,b:Batch){
  for(const line of state.lines.values())for(const q of line.flights){
    const {o,from,to,lift}=q
    if(!lift||!shafts.has(o))continue
    const rail=q.axis??line.axis,k=Math.sign(to-from)*o.ascent!
    const mid=(o.l+o.r)/2
    const {u,v}=position(rail,k>0?o.a:o.z,mid)
    const end=position(rail,k>0?o.z:o.a,mid)
    const depth=Math.hypot(end.u-u,end.v-v)
    const axis=roomFrame(u,v,Math.min(from,to),Math.atan2(end.u-u,end.v-v))
    installLift(state,b,{code:lift,axis,rise:Math.abs(to-from),width:o.r-o.l-.282,depth,
      door:1.213,through:true,startUp:line===state.main?from>to:to>from})
  }
}

export function wells(ctx:BayContext,line:Line,to:number,roof:number,
  title:string,routes:string,link?:Connection,exit='Exit'){
  const {b,deck,north,labels,plan:{site},f,y}=ctx
  const {axis}=line
  const from=axis.h,down=from>to,rise=Math.abs(from-to),t=f+to-from
  const mid=(deck.left+deck.right)/2
  const bank=accessBay(b,axis.d,mid,f,y,north,labels,site.post,false,deck.uptown,false,true)
  const landing={...ctx,f:t,y:t+roof}
  function enter(destination?:Connection,lift?:string){
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from,to,link:destination,lift,divided:o.r-o.l>=2.85&&!lift})
    return o
  }
  function signs(o:Opening,target?:Connection){
    header(ctx,o,target?connector(b,target,0,down):wayfinding(b,exit,'','',down),down)
    header(landing,o,wayfinding(b,title,routes,'',!down),!down)
  }
  function stairs(offset:number,dir:number,w=2.067,side=0,target=link){
    bank.stair(offset,dir,w,'',rise,side,down,target)
    const o=enter(target)
    signs(o,target)
    if(down)reveal(ctx,o,t+roof,f-.146)
    else{
      guard(landing,o)
      reveal(ctx,o,y,t)
    }
    return o
  }
  function lift(offset:number,dir:number,code:string,side=0,width=2.34,len=2.37,operating=false){
    bank.elevator(offset,dir,code,side,width,len,undefined,operating)
    const o=enter(undefined,code)
    if(operating)poweredWell(o)
    if(down)o.opening='down'
    accessBay(b,axis.d,mid,t,t+roof,north,labels,site.post,false,deck.uptown,false,true)
      .elevator(offset,-dir,code,side,width,len,title+' '+routes,operating)
    reveal(ctx,o,down?t+roof:y,down?f:t)
    return o
  }
  const ride=(offset:number,dir:number,code:string,side=0,width=2.34,len=2.37)=>
    lift(offset,dir,code,side,width,len,true)
  function belt(offset:number,dir:number,code:string,side:number,motor:number,width=1.68,
    length?:number,target=link){
    bank.escalator(offset,dir,code,rise,side,width,target,motor<0,motor<0?'No Entry':exit,length)
    const o=enter(target)
    o.exposed=Math.min(o.z-o.a,8.592)
    header(ctx,o,motor<0?wayfinding(b,'No Entry'):target?connector(b,target):wayfinding(b,exit))
    escalatorCasing(ctx,{ctx,o,low:0,high:rise,up:[exit,''],down:[title,routes]},y-f)
    const head=exposedWell({...o,opening:'down'})
    guard(landing,head)
    if(motor<0)header(landing,head,wayfinding(b,title,routes,'',true),true)
    else header(landing,head,wayfinding(b,'No Entry'),true)
    return o
  }
  return {stairs,lift,ride,belt}
}

export function headCut(state:Layout,line:Line,q:Flight):Room{
  const cut=q.o.motor?{...q,o:exposedWell({...q.o,opening:'down'})}:q
  return landingCut(state,line,cut)
}

export function cuts(state:Layout,h:number,select:(line:Line,flight:Flight)=>boolean=()=>true){
  const holes:Room[]=[],above:Room[]=[]
  for(const line of state.lines.values())for(const q of line.flights){
    if(q.to!==h||q.axis||!select(line,q))continue
    const cut=headCut(state,line,q)
    if(q.to>q.from)holes.push(cut)
    else above.push(cut)
  }
  return {holes,above}
}
