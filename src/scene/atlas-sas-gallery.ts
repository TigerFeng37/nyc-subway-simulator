// The lower mezzanine at the three Second Avenue stations is a continuous
// hall. Build its underside and upper floor from the same shaft cuts.
import {HALF,PI,type Batch} from './geometry.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {center,rise,sharedPlan,slab,type Well} from './atlas-sas-layout.ts'
import {brushed,grille,panel,terrazzo} from './atlas-sas-surfaces.ts'
import {excelsior,label,plate} from './union-signs.ts'

const bright=0xd4d5d1
const dark=0x333536
const edge=0x686968

function ribbon(b:Batch){
  return plate(b,'atlas-sas-ball-strip',1680,152,(p,w,h)=>{
    p.fillStyle='#151618';p.fillRect(0,0,w,h)
    const rows=['TH','E','SE','CO','ND','AV','E','S','UB','W','AY','']
    const colors=['#c03373','#787470','#ec6923','#2473ab','#ed7b29','#1b6fa9',
      '#a8382b','#4b6350','#c13671','#7f7f81','#34804c','#2278a2']
    for(const [i,title] of rows.entries()){
      const x=w*(i+.5)/rows.length
      p.fillStyle=colors[i]
      p.beginPath();p.arc(x,h*.5,61,0,2*PI);p.fill()
      label(p,title,x,h*.54,58,103,'#f9f9f9','center',600)
    }
  })
}

function guard(b:Batch,h:number,d:number,x:number,length:number,across=false,banner=false){
  if(length<.052)return
  const count=Math.max(1,Math.ceil(length/1.534))
  const at=(u:number)=>across?d:d+u,edgeX=(u:number)=>across?x+u:x
  const yaw=across?0:HALF
  const section=(k:string,u:number,y:number,width:number,tall:number,depth:number,color:number)=>
    b.box(k,at(u),edgeX(u),h+y,width,tall,depth,color,yaw)
  section('column',0,.133,length,.279,.148,edge)
  for(const y of [.279,.977,1.127])section('steel',0,y,length+.067,.046,.063,bright)
  for(let i=0;i<=count;i++){
    const u=length*(i/count-.5)
    section('steel',u,.586,.059,1.113,.077,bright)
  }
  if(banner){
    const n=Math.max(1,Math.round(length/5.81))
    for(let i=0;i<n;i++){
      const u=length*((i+.5)/n-.5)
      section('rubber',u,.629,length/n,.666,.071,dark)
      for(const k of [-1,1]){
        const v=across?d+k*.042:at(u),w=across?edgeX(u):x+k*.042
        b.face(ribbon(b),v,w,h+.625,length/n-.018,.61,across?k>0?PI:0:k*HALF)
      }
    }
  }else{
    for(let j=1;j<6;j++)section('steel',0,.27+j*.112,length,.014,.021,0xabadab)
    for(let j=1;j<length/.153;j++)section('steel',j*.153-length*.5,.623,.011,.72,.019,0xabadab)
  }
}

function railings(ctx:BayContext,o:Well){
  const {b,f,y,id,north}=ctx,{a,z,l,r,dir,head,lip,flights}=o
  const h=f+rise,span=r-l,mid=center(l,r)
  if(id==='B06'){
    // The stair flanks open directly into the vault at Roosevelt Island.
    // Only the landing and the suspended exit sign span this opening.
    b.box('column',lip,mid,y+.073,span,.144,.107,0x363434)
    for(const x of [l+.157,r-.157]){
      b.pole('steel',lip,x,y+2.316,.026,4.67,edge)
      b.box('column',lip,x,y+.171,.123,.18,.146,dark)
    }
    return
  }
  const l0=Math.min(...flights.map(q=>q.l)),r0=Math.max(...flights.map(q=>q.r))
  for(const x of [l,r]){
    guard(b,h,center(a,z),x,z-a,false,true)
    b.sweep('column',a,z,[[x,y+.097],[x,h]],0x807c71)
    for(const ht of [h-.151,y+.178]){
      b.sweep('steel',a,z,[[x-.041,ht],[x+.04,ht],[x+.04,ht+.041]],bright)
    }
  }
  for(const [x,u] of [[l,l0],[r0,r]])guard(b,h,head,center(x,u),u-x,true)
  // The transverse concrete return carries a motto on both faces.
  const upper=h-.149
  const low=y-.004
  b.box('cement',lip,mid,center(low,upper),span,upper-low,.377,0xc9bba4)
  for(const k of [-1,1]){
    b.face(excelsior(b,north*dir<0),lip+k*.198,mid,center(low,upper),span-.029,upper-low-.009,k>0?PI:0)
    b.box('steel',lip+k*.184,mid,h-.107,span,.104,.159,0xa29f96)
  }
  const front=dir>0?a:z
  guard(b,h,front,mid,span,true,true)
  b.box('steel',front,mid,h-.137,span,.23,.148,0x8f8a84)
}

function upperLift(ctx:BayContext,o:Opening){
  const {b,f,id}=ctx
  const {l,r,a,z}=o
  const h=f+rise,x=center(l,r),d=center(a,z),height=id==='B06'?2.899:3.44
  const w=r-l
  const bottom=id==='B06'?h-.458:h-.68
  b.box('steel',d,x,center(h,bottom),w,h-bottom,z-a,0x676b6e)
  const top=h+height
  b.box('column',d,x,top-.073,w,.143,z-a,dark)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.06)
    b.box('glass',d,u,h+height/2,.04,height,z-a,0x95b1b2)
    for(const v of [a+.061,d,z-.061])b.box('steel',v,u,h+height/2,.125,height,.13,bright)
    for(const y of [.132,.92,2.257,2.73])b.box('steel',d,u,h+y,.156,.086,z-a,0x939995)
    b.pole('steel',d+s*.259,x+s*.888,h+height/2,.057,height,0x586063)
    b.box('glass',z-.103,x+s*w*.25,h+height/2,w*.5,height,.054,0x84aba9)
    b.box('steel',a+.067,x+s*.841,h+height/2,.476,height,.112,0xababa6)
    b.box('glass',a+.067,x+s*.314,h+1.119,.571,2.234,.041,0x8ababa)
    for(const k of [-1,1])b.box('steel',a+.071,x+s*.314+k*.292,h+1.125,.056,2.239,.11,0xbebeb7)
    for(const y of [.14,.971,2.141])b.box('steel',a+.063,x+s*.314,h+y,.609,.126,.107,0xacafac)
  }
  b.box('steel',a+.047,x,h+2.437,w,.412,.131,0xb3b7b5)
  b.box('steel',d,x,h+2.19,w-.173,.081,z-a-.159,0x8c9392)
  b.box('strip',d,x,h+2.143,w-.373,.041,z-a-.27,0xf5eddb)
  b.box('steel',d,x,h+.068,w,.153,z-a,0x6d7278)
}

function deckTop(ctx:BayContext,room:Rect,holes:Rect[],roosevelt:boolean){
  const {b,f,y}=ctx
  const h=f+rise,low=y+.42
  slab(room,holes,(a,z,l,r)=>{
    const ink=roosevelt?0x625f57:0x938c7f
    b.sweep(roosevelt?'column':'cement',a,z,[[l,low],[r,low]],ink,2.2)
    b.sweep(terrazzo(b),a,z,[[l,h],[r,h]],roosevelt?0x8d7664:0xf1eee9,1.218)
    b.sweep('cement',a,z,[[l,low],[l,h-.014]],ink,1.517)
    b.sweep('cement',a,z,[[r,low],[r,h-.014]],ink,1.517)
    for(const d of [a,z])b.box('column',d,center(l,r),center(low,h)-.01,r-l,h-low-.03,.03,ink)
  })
  const {a,z,l,r}=room
  for(let d=a+.75;d<z-.01;d+=roosevelt?.213:3.048){
    slab({a:d-.073,z:d+.073,l,r},holes,(_a,_z,x,u)=>{
      if(u-x<.002)return
      b.box('column',d,center(x,u),y+.205,u-x,.418,roosevelt?.131:.228,roosevelt?0x4c5052:0x9b907b)
    })
  }
}

// The accessible upper floor and camera collision are derived from the
// same boundaries. Leave the last quarter metre open at the top landing.
export function lowerHall(ctx:BayContext){
  const {id,b,plan:{left:l,right:r,a,z},north,deck}=ctx
  const roosevelt=id==='B06'
  const {wells,lifts,upper}=sharedPlan(b)
  const flights=wells.flatMap(q=>q.flights)
  const start=deck.d-north*60.2,end=deck.d-north*35.8
  const room={a:roosevelt?Math.min(start,end):a,z:roosevelt?Math.max(start,end):z,l,r}
  const cuts=[...wells,...lifts,...ctx.openings.filter(o=>!flights.includes(o)&&!lifts.includes(o))]
  deckTop(ctx,room,cuts,roosevelt)
  for(const q of wells)railings(ctx,q)
  for(const q of lifts)upperLift(ctx,q)
  if(!flights.length)return
  const holes:Rect[]=[...lifts]
  if(roosevelt){
    const p=ctx.f+rise
    for(const d of [room.a,room.z]){
      const at:Rect[]=wells.filter(q=>Math.abs(q.head-d)<.005)
      if(Math.abs(start-d)<.005)at.push(...upper)
      at.sort((x,y)=>x.l-y.l)
      let x=l
      for(const o of at){
        guard(b,p,d,center(x,o.l),o.l-x,true)
        x=o.r
      }
      guard(b,p,d,center(x,r),r-x,true)
    }
  }else for(const q of wells){
    holes.push({...q,a:q.a+(q.dir<0?.257:0),z:q.z-(q.dir>0?.257:0)})
  }
  const roomInset=roosevelt?.26:4.123
  const bounds=[{a:room.a+roomInset,z:room.z-roomInset,l:l+.551,r:r-.551}]
  if(roosevelt){
    // Let the upper landing overlap the exact lip of the side-platform
    // steps without creating a path through the railing over the tracks.
    for(const q of wells)for(const o of q.flights){
      bounds.push({a:q.head-.525,z:q.head+.525,l:o.l+.27,r:o.r-.27})
    }
  }
  registerSharedGallery(b,rise,bounds,holes,flights)
}

export function railDuct(ctx:BayContext){
  const {b,y,plan:{a,z,rails}}=ctx
  const rib=brushed(b),mesh=grille(b)
  for(const x of rails){
    b.sweep(rib,a,z,[[x-1.241,y+.46],[x-1.221,y-.042],[x-1.134,y-.123],[x+1.198,y-.123],
      [x+1.241,y-.095],[x+1.241,y+.46]],0xb6b7b1,1.524)
    b.sweep(mesh,a,z,[[x-.677,y-.137],[x+.541,y-.137]],0x696862,.9144)
    for(const k of [-1,1])b.sweep('base',a,z,[[x+k*.71,y-.172],[x+k*.81,y-.172]],0x484744)
    for(let d=a+.743;d<z;d+=3.048)b.box('steel',d,x,y-.148,2.432,.046,.057,0x676a6c)
  }
}

export function lightChannel(ctx:BayContext){
  const {b,y,deck:{a,z,left,right}}=ctx
  for(const s of [-1,1]){
    const x=(s>0?left:right)+s*.566
    const u=(v:number)=>x+s*v
    const silver=brushed(b)
    b.sweep(silver,a,z,[[u(-.646),y+.429],[u(-.646),y-.232],[u(-.327),y-.344],
      [u(.323),y-.344],[u(.477),y-.256],[u(.477),y+.429]],0xbdbbb8,1.524)
    b.sweep(grille(b),a,z,[[u(.479),y-.117],[u(.479),y+.395]],0x868989,.714)
    for(const v of [-.221,.188]){
      const k=u(v)
      b.sweep('column',a,z,[[k-.131,y-.355],[k+.131,y-.355]],dark)
      b.sweep('lamp',a,z,[[k-.107,y-.365],[k+.107,y-.365]],0xfffcf3)
    }
    for(let d=a+.28;d<z;d+=1.524){
      b.box('steel',d,x,y-.383,.867,.026,.042,0xa8a69b)
      if(d<z-.79)b.face('reflection',d+.724,x,y-.409,.917,1.412,0,0xfdf6df,HALF)
    }
  }
}

export function porcelainCover(ctx:BayContext,x:number,o:Opening){
  const {b,f}=ctx
  for(const s of [-1,1]){
    const p=x+s*((o.r-o.l)*.5+.009)
    b.sweep(panel(b),o.a,o.z,[[p,f],[p,f+2.263],[p,ctx.y+.7]],0xebebea,2.4384)
    b.sweep('rubber',o.a,o.z,[[p+s*.012,f],[p+s*.012,f+.137]],0x292929)
  }
}

// Stainless seats sit in pairs on a shared spine, leaving both rows of
// circulation clear along the tactile strips.
export function seats(ctx:BayContext){
  const {deck:{left,right,d,a,z},b,f,blocks}=ctx
  const x=center(left,right),mesh=grille(b)
  for(const offset of [-76.81,-40.69,40.69,76.81]){
    const p=d+offset
    if(p<a+2.53||p>z-2.53)continue
    for(const k of [-1,1]){
      const at=p+k*1.034
      b.box('steel',at,x,f+.347,.117,.115,1.895,0xa1a5a0)
      for(const s of [-1,1]){
        const u=at+s*.564
        b.box('steel',u,x,f+.098,.217,.196,.106,0x848683)
        b.box('steel',u,x,f+.013,.369,.028,.188,bright)
        for(const j of [-1,1])b.rod('steel',b.coord(u,x,f+.098),b.coord(u,x+j*.178,f+.398),.04,0x9ca09c,.079)
      }
      for(let j=0;j<3;j++){
        const u=at+(j-1)*.616
        b.box('steel',u,x,f+.423,.674,.092,.605,bright)
        b.box(mesh,u,x,f+.476,.619,.023,.557,0xe3e4d8)
      }
      for(let j=0;j<=3;j++){
        const u=at+(j-1.5)*.616
        b.box('steel',u,x,f+.553,.562,.19,.044,bright)
      }
      b.face('shadow',at,x,f+.012,1.171,2.64,0,0xffffff,-HALF)
    }
    blocks.push({a:p-1.974,z:p+1.974,l:x-.34,r:x+.34})
  }
}
