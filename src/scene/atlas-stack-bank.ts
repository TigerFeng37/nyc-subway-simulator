import {PI} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {center} from './atlas-sas-layout.ts'
import {beltRun,header,stackAxis,stairRun} from './atlas-stack-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {registerFlight,registerLevel} from './atlas-levels.ts'
import {gateArrow} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {fareControl,type FareHall} from './fare-control.ts'

// Positive numbers are ascending escalator IDs, negative numbers run
// downward. A small positive value is the clear width of a stair.
const moving=(n:number)=>Math.abs(n)>100
const size=(n:number)=>moving(n)?1.67:n
export function bankLength(rise:number,slots:number[]){
  return Math.max(...slots.map(v=>moving(v)?beltRun(rise):stairRun(rise)))
}
export function bankWidth(slots:number[]){return slots.reduce((w,n)=>w+size(n),0)}
const steel=0x858883,iron=0x494a48

function enclosure(ctx:BayContext,flights:Opening[],base:number,rise:number){
  const {b,f,id}=ctx
  const outer=flights.reduce((a,b)=>a.z-a.a>b.z-b.a?a:b)
  const {a,z,ascent}=outer
  const dir=ascent!,run=z-a
  const at=(u:number)=>(dir>0?a:z)+u*dir
  const l=Math.min(...flights.map(o=>o.l)),r=Math.max(...flights.map(o=>o.r))
  const x=center(l,r),w=r-l
  const high=f+base,clearance=id==='B08'?3.597:3.054
  const incline=outer.motor?1.05:0
  const start=incline,finish=run-incline
  const tile=porcelain(b)
  const tone=id==='B08'?0xc4b6a0:0xf7f3e7
  const painted=id==='F12'?0xb3212b:id==='D14'?0x433559:0x968467
  const point=(t:number)=>at(start+t*(finish-start))
  const slab=(x:number,w:number,h:number,t:number,key:string,col:number)=>{
    const length=Math.hypot(finish-start,rise)
    b.box(key,center(a,z),x,high+rise*.5+h,w,t,length+.044,col,0,Math.atan2(dir*rise,finish-start))
  }
  slab(x,w+.12,clearance,.163,'column',id==='B08'?0xa5a194:0x949186)
  // Close the return above the metal tube. The upper portion of the
  // entry can otherwise expose the black space between two roof heights.
  const opening=high+(id==='F12'?3.61:id==='B08'?4.124:3.61)
  const lip=high+clearance
  b.box('column',at(0),x,center(opening,lip),w+.128,Math.abs(opening-lip)+.113,.127,iron)
  for(const k of [-1,1]){
    const edge=k>0?r:l
    const n=Math.ceil((finish-start)/1.276)
    const stripe=id==='B08'?2.68:2.167
    slab(edge-k*.037,.104,stripe,.16,'paint',painted)
    slab(edge-k*.245,.248,clearance-.236,.133,'steel',iron)
    slab(edge-k*.245,.159,clearance-.316,.047,'lamp',0xfffae5)
    const exposed=base>.1||id==='F12'
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const low=high+rise*u-(exposed?.438:Math.min(3.58,rise*u))
      const top=high+rise*v+clearance+.096
      b.sweep(tile,Math.min(point(u),point(v)),Math.max(point(u),point(v)),
        [[edge+k*.011,low],[edge+k*.011,top]],tone,1.829)
      b.box('steel',point(u),edge-k*.003,center(low,top),.069,top-low,.029,steel)
    }
    slab(edge,.138,.113,.396,'base',iron)
    slab(edge-k*.063,.051,.321,.05,'steel',steel)
    for(const [u,h] of [[0,high],[finish,high+rise]]){
      if(!incline)continue
      b.box('column',at(u+.525),edge,h+clearance*.5,.125,clearance+.241,1.077,tone)
      b.box('column',at(u+.525),x+k*w*.25,h+clearance,w*.5+.104,.18,1.076,0x918c81)
    }
  }
  if(base>.1||id==='F12'){
    slab(x,w+.049,-.696,.216,'column',0x60615e)
  }
}

// The foot can be on either platform or on a previous landing. Align
// the heads so adjacent belts and stairs all meet the next room exactly.
export function bank(ctx:BayContext,x:number,base:number,head:number,
  orientation:number,rise:number,slots:number[],street:string){
  const {b,f,y,labels,deck}=ctx
  const east=stackAxis(ctx)
  const width=bankWidth(slots)
  const length=bankLength(rise,slots)
  const q=accessBay(b,deck.d,x,f+base,y+base,east,labels,ctx.plan.site.post,false,false,false,true)
  let edge=-width*.5
  for(const n of slots){
    const w=size(n)
    const run=moving(n)?beltRun(rise):stairRun(rise)
    const p=head-orientation*run*.5,side=edge+w*.5
    if(moving(n))q.escalator(p,orientation,'ES'+Math.abs(n),rise,side,w,undefined,n<0)
    else q.stair(p,orientation,w,'',rise,side)
    const o=q.openings.at(-1)!
    const front=deck.d+east*(head-orientation*length)
    const foot=o.ascent!>0?o.a:o.z
    if(length>run+.001){
      registerLevel(ctx,base,[rect(front,foot,o.l,o.r)])
      if(base>.001)b.sweep('bed',Math.min(front,foot),Math.max(front,foot),
        [[o.l,f+base],[o.r,f+base]],0xbdb4a9)
    }
    registerFlight(ctx,o,base,base+rise)
    const sign=moving(n)?wayfinding(b,n<0?'No Entry':street,'','ES'+Math.abs(n),n<0):
      gateArrow(b,street,0,false)
    header({...ctx,f:f+base,y:y+base},o,sign)
    edge+=w
  }
  if(!base){
    for(const o of q.openings)o.sideWall=-.011
    ctx.openings.push(...q.openings)
  }
  enclosure(ctx,q.openings,base,rise)
  const to=deck.d+east*head,from=to-east*orientation*length
  const room=rect(from,to,x-width*.5,x+width*.5)
  return {...room,flights:q.openings,x,width,from,to}
}

function fare(ctx:BayContext,d:number,x:number,h:number,w:number,dir:number,street:string){
  const {b,id}=ctx
  const count=Math.max(2,Math.floor((w-1.413)/.879))
  const start=x-(count*.879)*.5
  for(let j=0;j<=count;j++){
    const u=start+.879*j
    b.box('steel',d,u,h+.542,.208,1.084,1.292,0xaaa99f)
    b.box('rubber',d,u,h+1.109,.218,.063,1.301,0x303332)
    b.box('rubber',d-dir*.384,u,h+1.189,.177,.126,.237,0x333431)
    b.box('light',d-dir*.522,u,h+1.202,.119,.079,.052,0x46bf96)
    if(j===count)continue
    for(let i=0;i<3;i++){
      const t=i*2*PI/3
      b.rod('steel',b.coord(d,u+.093,h+.834),b.coord(d+.266*Math.sin(t),u+.731,h+.834+.266*Math.cos(t)),.022,0xbcbdb7)
    }
  }
  const key=gateArrow(b,street,0,id==='B08')
  const p=d-dir*.391
  b.box('column',p,x,h+2.363,2.682,.595,.159,iron)
  b.face(key,p-dir*.088,x,h+2.363,2.649,.581,dir>0?0:PI)
  b.box('glass',d+dir*.981,x,h+1.374,w-.136,2.819,.046,0x5d6262)
}

export type Door={l:number;r:number}
type LateralGate=Omit<FareHall,'a'|'z'|'s'|'x'|'upper'>&{side:number}

// Slabs occupy the intervals between the ends of the actual machines.
// The traffic edge of a landing is also the collision edge.
export function hall(ctx:BayContext,base:number,a:number,z:number,l:number,r:number,
  west:Door[],east:Door[],gate?:{dir:number;street:string}|LateralGate){
  const {b,id,f,deck}=ctx
  const along=stackAxis(ctx),h=f+base
  const d=(at:number)=>deck.d+along*at
  const room=rect(d(a),d(z),l,r)
  const x=center(l,r),w=room.r-room.l
  const ceiling=id==='B08'?4.138:id==='F12'?3.331:3.172
  const top=h+ceiling,tile=porcelain(b)
  const color=id==='B08'?0xbcae95:0xf6f3e7
  const paint=id==='F12'?0xbc212e:id==='D14'?0x47526b:id==='A32'?0x194a39:0x75543b
  const posts=[]
  b.sweep(id==='A32'?'cement':'bed',room.a,room.z,[[room.l,h],[room.r,h]],0xaaa599,1.524)
  b.sweep('cement',room.a,room.z,[[room.l,h-.163],[room.r,h-.163]],0x969489)
  b.sweep('cement',room.a,room.z,[[room.l,top],[room.r,top]],0x9d9c8f)
  for(const u of [room.l,room.r]){
    const k=u===room.l?1:-1
    if(gate&&'side' in gate&&k===-gate.side){
      fareControl({...ctx,f:h,y:top},{...gate,a:room.a,z:room.z,x:u,s:k,upper:true})
      posts.push(rect(room.a,room.z,u-k*.649,u-k*.649))
      continue
    }
    b.sweep(tile,room.a,room.z,[[u,h],[u,top]],color,1.829)
    b.sweep('paint',room.a,room.z,[[u+k*.012,h+2.213],[u+k*.012,h+2.452]],paint)
    b.sweep('base',room.a,room.z,[[u+k*.017,h],[u+k*.017,h+.184]],iron)
    posts.push(rect(room.a,room.z,u,u))
  }
  const closure=(at:number,doors:Door[])=>{
    const wall=(lo:number,hi:number)=>{
      if(hi-lo<.007)return
      posts.push(rect(at,at,lo,hi))
      const n=Math.max(1,Math.round((hi-lo)/2.471))
      for(let j=0;j<n;j++){
        const span=(hi-lo)/n
        b.box(tile,at,lo+span*(j+.5),center(h,top),span+.002,ceiling,.123,color)
      }
      b.box('paint',at,center(lo,hi),h+2.328,hi-lo,.239,.153,paint)
    }
    let cursor=room.l
    for(const p of doors.sort((a,b)=>a.l-b.l)){
      wall(cursor,p.l)
      cursor=p.r
      b.box('column',at,center(p.l,p.r),top-.243,p.r-p.l,.497,.18,steel)
    }
    wall(cursor,room.r)
  }
  closure(d(a),west)
  closure(d(z),east)
  for(let u=room.a+.366;u<room.z;u+=1.682){
    b.box('column',u,x,top-.104,w,.208,.234,steel)
    for(const k of [-1,1])b.box('lamp',u+k*.047,x,top-.222,w-.53,.063,.083,0xfff9e8)
  }
  if(gate&&'dir' in gate){
    const dir=gate.dir*along,p=d(gate.dir>0?z:a)-dir*2.21
    fare(ctx,p,x,h,w,dir,gate.street)
    posts.push(rect(p-dir*.735,p+dir*2.237,room.l,room.r))
  }
  registerLevel(ctx,base,[room],posts)
}
