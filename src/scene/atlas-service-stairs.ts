// A service stack includes both travel directions on every rail level.
// Each flight belongs to the batch containing the lowest tracks. Only
// the opening, header and rail at its head belong to the upper batch.
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {registerFlight} from './atlas-levels.ts'
import {center} from './atlas-sas-layout.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {beltRun,guard,header,stairRun} from './atlas-stack-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'

type Caption=[title:string,routes:string,exit?:boolean]
export type Routewell={
  o:Opening
  low:number;high:number
  up:Caption;down:Caption
  ctx:BayContext
}
const iron=0x303334,alum=0x9e9f96
export const atBottom=(ctx:BayContext)=>ctx.id==='D20'||ctx.id==='D13'||ctx.station.st.nyc?.level==='lower'

function display(ctx:BayContext,q:Routewell,descend:boolean){
  const [title,routes,exit]=descend?q.down:q.up
  const key=wayfinding(ctx.b,title,routes,'',descend)
  header(ctx,q.o,key,descend,exit)
}

// A full-size glazed white reveal between the lower ceiling and upper
// paving. Close the cut at each end without a bar across the treads.
export function reveal(ctx:BayContext,o:Opening,low:number,top:number){
  const {b}=ctx
  const {a,z,l,r}=o,x=center(l,r),h=top-low
  if(h<.018)return
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const u=k===1?r-.022:l+.022
    b.sweep(tile,a,z,[[u,low],[u,top]],0xebede3,1.8288)
    b.box('steel',center(a,z),u,low+.019,.061,.068,z-a,alum)
    b.box('base',center(a,z),u,top-.074,.082,.137,z-a,iron)
  }
  for(const d of [a,z]){
    b.box('cement',d,x,center(low,top),r-l,h,.097,0xb7af9f)
    b.box('column',d,x,low+.04,r-l,.082,.151,0x6b665e)
  }
}

export function grille(ctx:BayContext,o:Opening){
  const {b,f}=ctx
  const {a,z,l,r,ascent:k}=o
  const back=k===1?a:z
  for(const j of [-1,0,1]){
    const edge=j===1?r-.073:l+.073
    const span=j?z-a:r-l-.146
    const n=Math.ceil(span/.141)
    for(let i=0;i<=n;i++){
      const t=span*i/n
      b.box('column',j?a+t:back,j?edge:l+.073+t,f+.546,.032,1.026,.032,iron)
    }
    for(const h of [.119,1.024]){
      b.box('column',j?center(a,z):back,j?edge:center(l,r),f+h,j?.089:span,.077,j?span:.089,iron)
    }
    if(j){
      const n=Math.ceil(span/1.61)
      for(let i=0;i<=n;i++){
        const d=a+span*i/n
        b.box('column',d,edge,f+.514,.117,1.124,.117,iron)
        b.box('base',d,edge,f+.095,.154,.192,.154,0x171918)
      }
      const end=k===1?z:a
      b.rod('paint',b.coord(end-k!*.342,edge-j*.082,f+.936),
        b.coord(end+k!*.233,edge-j*.082,f+.935),.035,0xe8b43c)
    }
  }
}

// The direct up escalators skip a complete level. Steel casing fills
// the slot in that room. A sloping ceiling opens into a short well at
// the upper deck while the remaining length runs under its paving.
export function escalatorCasing(ctx:BayContext,q:Routewell,ceiling:number){
  const {b,f}=ctx,{o,low,high}=q
  if(low===0)o.sideWall=.022
  const {a,z,l,r,ascent}=o
  const h=f+low,t=f+high,dir=ascent!,run=z-a
  const x=center(l,r),w=r-l
  const at=(u:number)=>(dir>0?a:z)+dir*u
  const landing=1.05
  const final=run-(o.exposed??run)
  const slope=(t-h)/(run-2*landing)
  const start=landing+Math.max(.12,ceiling-2.661)/slope
  const cap=(u:number)=>h+2.661+(u-landing)*slope
  const tile=porcelain(b)
  const top=t-.158
  for(const k of [-1,1]){
    const edge=k>0?r-.022:l+.022
    b.sweep(tile,a,z,[[edge,h,.52],[edge,h+1.436],[edge,top]],0xe7e6db,1.8288)
    b.box('base',center(a,z),edge,h+.092,.093,.184,run,iron)
    const n=Math.ceil(run/1.219)
    for(let i=1;i<n;i++){
      const v=i*run/n
      b.box('steel',at(v),edge,center(h,top),.064,top-h,.029,alum)
    }
    b.rod('steel',b.coord(at(start),edge-k*.123,cap(start)-.101),
      b.coord(at(final),edge-k*.123,cap(final)-.101),.051,iron)
  }
  const length=b.coord(at(start),x,0).distanceTo(b.coord(at(final),x,0))
  b.box('cement',at(center(start,final)),x,center(cap(start),cap(final)),
    w,.101,Math.hypot(length,cap(final)-cap(start)),0x9f9b8e,0,dir*Math.atan2(cap(final)-cap(start),length))
  b.box('cement',at(start*.5),x,h+ceiling,w,.096,start+.063,0x929185)
  for(let u=start+1.219;u<final-.158;u+=2.438){
    b.box('steel',at(u),x,cap(u)-.136,w-.035,.139,.18,iron)
    b.box('lamp',at(u),x,cap(u)-.219,w-.253,.068,.151,0xfffbe9)
  }
  // No opening on the mezzanine where a through machine passes.
  b.box('column',at(run),x,center(h,top),w,top-h,.097,0x65635d)
  b.box('column',at(0),x,center(h+ceiling,top),w,top-h-ceiling,.098,0x78756d)
  const head=at(final)
  const lintel=cap(final)
  if(top>lintel)b.box('base',head,x,center(lintel,top),w,top-lintel,.058,0x605e59)
  b.box('lamp',head+dir*.04,x,Math.min(top,lintel)-.092,w-.165,.084,.163,0xfff9ea)
}

export function shaft(ctx:BayContext,x:number,centerOffset:number,direction:number,width:number,
  low:number,high:number,up:Caption,down:Caption,equipment?:string,ceiling=3.19,entry=true,
  motor=1,destination?:string):Routewell{
  const {deck,north,b,f,y}=ctx
  const rise=high-low,run=equipment?beltRun(rise):stairRun(rise)
  const d=deck.d+centerOffset*north
  const foot=low===0,head=high===serviceSeparation(ctx.id)
  const bottom=atBottom(ctx)
  const o:Opening={a:d-run*.5,z:d+run*.5,l:x-width/2,r:x+width/2,ascent:north*direction,
    rise,opening:bottom?'up':'down',motor:equipment?motor:undefined}
  if(!entry||equipment&&bottom!==(motor===1))o.entry=false
  if(equipment)o.exposed=9.368
  const result={o,low,high,up,down,ctx}
  if(!bottom){
    if(!head)return result
    const cut=exposedWell(o)
    if(ctx.id==='A32'&&!equipment)grille(ctx,cut)
    else guard(ctx,cut)
    display(ctx,result,true)
    ctx.openings.push(o)
    return result
  }
  const h=foot?y:f+low+ceiling
  const flight=accessBay(b,deck.d,x,f+low,h,north,ctx.labels,ctx.plan.site.post,false,false,false,true)
  if(equipment){
    flight.escalator(centerOffset,direction,equipment,rise,0,width,undefined,motor<0,destination)
    escalatorCasing(ctx,result,h-f-low)
  }else flight.stair(centerOffset,direction,width,'',rise)
  if(foot){
    if(!equipment)o.sideWall=.114
    display(ctx,result,false)
    ctx.openings.push(o)
  }
  if(!equipment)reveal(ctx,o,h,f+high)
  // A covered escalator needs the full run at its foot. At the head
  // only the exposed portion obstructs the upper aisle.
  registerFlight(ctx,equipment?{...o,opening:'down'}:o,low,high)
  return result
}

export function exposedWell(o:Opening):Opening{
  if(o.opening!=='down'||!o.motor||!o.exposed)return o
  return o.ascent===1?{...o,a:o.z-o.exposed}:{...o,z:o.a+o.exposed}
}

export function hallHeader(q:Routewell,f:number,y:number,down:boolean){
  const ctx={...q.ctx,f,y}
  if(down)guard(ctx,q.ctx.id==='G05'?exposedWell(q.o):q.o)
  display(ctx,q,down)
}

export function landing(q:Routewell,down:boolean,reach=1.754):Rect{
  const {o}=q
  const dir=o.ascent!*(down?-1:1)
  const head=dir>0?o.z:o.a
  return {a:Math.min(head,head+dir*reach),z:Math.max(head,head+dir*reach),l:o.l+.281,r:o.r-.281}
}
