import {PI,type ProfilePoint} from './geometry.ts'
import {bridges} from './atlas-deep-bridge.ts'
import {highLobby,lowerLobby,liftWall} from './atlas-deep-lobby.ts'
import {landings} from './ind-ridge-plan.ts'
import {axes,fortGeorge,rect,type DeepPlan} from './atlas-deep-layout.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import type {BayContext} from './nyc-bay.ts'
import {arch} from './bmt-arch.ts'

type Lift=(d:number,x:number)=>number
const iron=0x363633,steel=0x827e74

// Low concrete arches occur in the extensions, between the tiled columns
// and the rear wall. The over-track part keeps its own exposed beam rows.
function cutAndCover(ctx:BayContext,q:DeepPlan){
  const {b,plan:{a,z,left:l,right:r},id,y}=ctx
  const cuts=[...q.flights,...q.landings]
  const ceiling=rect(a,z,l,r)
  const tube=id==='231'
  slab(ceiling,cuts,(start,end,u,v)=>{
    b.sweep('cement',start,end,[[u,y],[v,y]],tube?0x797264:0x928c7c,2.22)
  })
  for(let d=a;d<z-.09;d+=1.524){
    const end=Math.min(z,d+1.524)
    slab(rect(d,end,l,r),cuts,(lo,hi,u,v)=>{
      const x=center(u,v),w=v-u
      b.place(arch,'cement',center(lo,hi),x,y-.074,w,.155,hi-lo,0xaaa38f)
      b.box('column',lo,x,y-.227,w,.135,.112,tube?0x635e57:0x817564)
    })
  }
}

function galleryWall(ctx:BayContext,q:DeepPlan,top:number,mat:string,tone:number){
  const {b,y,plan:{left,right}}=ctx
  for(const x of [left,right]){
    // Limit the service opening to the narrow portion beyond the station
    // wall. The remaining vault continues to its stone springing.
    const holes=q.landings.filter(o=>o.l<x+.002&&o.r>x-.002&&(o.l<left-.01||o.r>right+.01))
    const fill=(a:number,z:number,lo:number,hi:number)=>{
      if(hi>lo+.001)b.sweep(mat,a,z,[[x,lo],[x,hi]],tone,1.824)
    }
    const {a,z}=ctx.plan
    slab(rect(a,z,x-.001,x+.001),holes.map(o=>({...o,l:x-1,r:x+1})),(u,v)=>fill(u,v,y-.028,top))
    for(const hole of holes){
      fill(hole.a,hole.z,y-.026,q.h)
      fill(hole.a,hole.z,q.h+3.16,top)
    }
  }
}

function sealedBridge(ctx:BayContext,q:DeepPlan){
  const {b,plan:{left,right}}=ctx
  const {at,x}=axes(ctx)
  const d=at(-39.32),width=right-left
  b.box('column',d,x,q.h-.157,width,.331,2.163,0x545147)
  for(const s of [-1,1]){
    const v=d+s*1.073
    b.box('column',v,x,q.h-.144,width,.435,.112,iron)
    for(const y of [.12,1.184])b.box('steel',v,x,q.h+y,width,.041,.053,0x65645e)
    for(let u=left+.067;u<right;u+=.142)b.box('column',v,u,q.h+.594,.017,1.225,.023,0x383934)
    for(const k of [-1,1]){
      const u=k>0?right-1.14:left+1.14
      b.box('column',v,u,q.h+1.198,.079,2.492,.113,iron)
      b.box('rubber',v,u,q.h+1.741,1.754,1.352,.095,0x514f49)
      for(let j=0;j<12;j++)b.box('column',v+s*.078,u,q.h+1.162+.107*j,1.788,.071,.083,steel,0,s*.261)
    }
  }
}

function portal(ctx:BayContext,d:number){
  const {b,f,plan:{left:l,right:r,rails}}=ctx
  // The west and east platforms have different widths. Center the
  // arch on the rails and set its feet behind the boarding aisles.
  const x=center(rails[0],rails[1]),half=4.879
  const material='cement'
  for(const s of [-1,1]){
    const u=x+s*half
    ctx.blocks.push(rect(d-.295,d+.295,u-.329,u+.329))
    b.box(material,d,u,f+1.627,.54,3.252,.481,0xbdb098)
    b.box('column',d,u,f+2.997,.72,.288,.642,0xd4c4a6)
    b.box('column',d,u,f+.421,.657,.842,.59,0x867560)
  }
  for(const [u,v] of [[l,x-half-.265],[x-half+.263,x+half-.263],[x+half+.265,r]]){
    const main=u<x&&v>x
    const bottom=f+(main?3.158:2.944)
    const lift=main?1.394:.734
    const pos=(t:number)=>b.coord(d,u+(v-u)*t,bottom+lift*Math.sqrt(Math.max(0,1-(t*2-1)**2)))
    for(let j=0;j<18;j++){
      b.rod(material,pos(j/18),pos((j+1)/18),.106,0xc4b296,.325)
    }
    const mid=center(u,v)
    b.box('column',d,mid,bottom+lift,main?.52:.28,main?.57:.33,.46,0xa79579)
    if(main)for(const k of [-1,1]){
      b.rod('paint',b.coord(d+.243*k,mid,bottom+lift),
        b.coord(d+.286*k,mid,bottom+lift),.196,0xad8a60)
    }
  }
}

function mountCrossing(ctx:BayContext,q:DeepPlan){
  const {b,id,north}=ctx
  const {x}=axes(ctx)
  const other=id==='111'
  const at=q.landings[0]
  for(const sign of [-1,1]){
    const d=sign>0?at.z+.073:at.a-.073
    const width=other?2.31:2.64
    const key=gateArrow(b,other?'181 Street & St Nicholas Av':'168 Street & Broadway',sign*north*(other?1:-1),
      !other,other?'':'AC')
    b.box('column',d,x,q.h-.081,width+.013,.53,.144,iron)
    b.face(key,d+sign*.091,x,q.h-.078,width,.492,sign>0?PI:0)
  }
}

function indEscalators(ctx:BayContext,q:DeepPlan){
  if(!q.upper.length)return
  const {b}=ctx,{x}=axes(ctx),u=q.upper[0]
  const up=u.ascent!,end=up>0?u.z:u.a,start=up>0?u.a:u.z
  const h=q.h,rise=u.rise!
  const length=Math.hypot(rise,u.z-u.a)
  const rake=Math.atan2(up*rise,u.z-u.a)
  if(!q.ridge)b.box('rubber',end,x,h+rise+1.418,5.229,3.204,.163,0x252422)
  b.box('cement',center(start,end),x,h+rise*.5+3.027,5.347,.164,length+.242,0xa6a192,0,rake)
  for(const s of [-1,1]){
    const edge=x+s*2.608
    b.box('column',center(start,end),edge,h+rise*.5+1.047,.207,4.147,length+2.107,0x746c5d,0,rake)
    b.rod('lamp',b.coord(start,edge-s*.427,h+2.767),b.coord(end,edge-s*.427,h+rise+2.767),.043,0xfff5d8,.173)
  }
  const key=gateArrow(b,'181 Street & Fort Washington Av',0,false)
  b.box('column',start,x,h+2.457,2.508,.536,.117,iron)
  b.face(key,start-up*.068,x,h+2.457,2.457,.493,up>0?0:PI)
}

// 190 Street has independent shallow vaults and a higher bay around its
// compact north mezzanine. At 181 Street the full-length gallery hangs
// from the single barrel on both sides, leaving the platform edges open.
function ind(ctx:BayContext,q:DeepPlan,lift:Lift){
  const {b,f,y,id,plan:{a,z,left:l,right:r}}=ctx
  const shared=id==='A06'
  const {x,at}=axes(ctx)
  const edges=[at(13.744),at(50.111)]
  const start=Math.min(...edges),end=Math.max(...edges)
  const cuts=shared?[a,z]:[a,start,end,z]
  const xs=Array.from({length:41},(_,i)=>l+(r-l)*i/40)
  for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i]
    const tall=!shared&&lo===start
    const profile:ProfilePoint[]=xs.map(u=>[u,tall?f+6.993:lift(center(lo,hi),u)])
    // Only the south escalators continue through the high barrel.
    const open=q.upper.length>0
    const west=at(-79.8)
    const low=(up:number)=>up>0?west:a
    const high=(up:number)=>up>0?z:west
    if(!open)b.sweep('cement',lo,hi,profile,0xb8b4a5,1.864)
    else{
      b.sweep('cement',low(ctx.north),high(ctx.north),profile,0xb8b4a5,1.864)
      for(const k of [-1,1]){
        const lip=x+k*2.651
        const points=profile.filter(([u])=>(u-lip)*k>.001)
        const rim:ProfilePoint=[lip,lift(west,lip)]
        if(k>0)points.unshift(rim)
        else points.push(rim)
        b.sweep('cement',low(-ctx.north),high(-ctx.north),points,0xb8b4a5,1.864)
      }
    }
    for(const d of [lo,hi])for(let j=1;j<profile.length;j++){
      const [u,uy]=profile[j-1],[v,vy]=profile[j]
      const bottom=d===a||d===z?y:Math.min(lift(d,u),lift(d,v))
      const top=Math.max(uy,vy)
      if(top>bottom+.003)b.box('cement',d,center(u,v),center(bottom,top),v-u+.012,top-bottom+.02,.164,0x9b9485)
    }
    for(let d=lo+.377;d<hi;d+=4.572){
      for(let j=1;j<profile.length;j++){
        const [u,uy]=profile[j-1],[v,vy]=profile[j]
        if(open&&(d-west)*ctx.north<0&&Math.abs(u-x)<2.961)continue
        b.rod('column',b.coord(d,u,uy-.041),b.coord(d,v,vy-.041),.036,0x7a7468,.041)
      }
    }
  }
  if(shared)galleryWall(ctx,q,lift(at(0),l),'cement',0xb3ad9d)
  else for(const edge of [l,r]){
    const room=q.landings[1]
    const cuts=room.l<=edge&&room.r>=edge?[start,room.a,room.z,end]:[start,end]
    for(let i=1;i<cuts.length;i++){
      const high=cuts[i-1]===room.a?q.h:f+7.01
      b.sweep('cement',cuts[i-1],cuts[i],[[edge,y-.039],[edge,high]],0xbeb6a7)
    }
  }
  for(const room of q.landings.slice(0,shared?2:1)){
    const high=q.h+(shared?2.695:2.827)
    for(const sign of [-1,1]){
      const u=x+sign*1.677
      b.sweep('column',room.a,room.z,[[u-.169,high],[u-.169,high+.186],
        [u+.169,high+.186],[u+.169,high]],0x6d6a65)
      for(const v of [u-.073,u+.073])b.sweep('lamp',room.a,room.z,[[v-.048,high],[v+.048,high]],0xfff9de)
      for(let d=room.a+.211;d<room.z;d+=2.4384){
        const tall=(shared?lift(d,u):f+6.993)-high
        b.box('steel',d,u,high+tall*.5,.364,tall,.06,steel)
      }
    }
  }
  if(!shared)return
  const u0=at(-63.2),u1=at(62.3)
  const a0=Math.min(u0,u1),z0=Math.max(u0,u1)
  const shade=0x274335
  for(const s of [-1,1]){
    const v=x+s*2.226
    b.sweep('column',a0,z0,[[v-.097,q.h-.473],[v+.097,q.h-.473],[v+.097,q.h+.107]],shade)
    for(let d=a0+.711;d<z0;d+=3.048){
      const join=b.coord(d,v,q.h+1.362)
      const height=lift(d,v)
      b.box('column',d,v,center(height,q.h-.396),.132,height-q.h+.392,.155,shade)
      for(const k of [-1,1]){
        b.rod('column',join,b.coord(d+k*1.456,v,height-.038),.061,shade,.117)
      }
    }
  }
  const ceiling=lift(at(0),x)
  for(const s of [-1,1]){
    const u=x+s*.238
    b.sweep('column',a0,z0,[[u-.089,ceiling-.14],[u+.092,ceiling-.14],[u+.092,ceiling-.32],[u-.089,ceiling-.32]],iron)
    b.sweep('lamp',a0,z0,[[u-.075,ceiling-.341],[u+.081,ceiling-.341]],0xfff9de)
    for(let d=a0+.142;d<z0;d+=3.048)b.box('steel',d,u,ceiling-.196,.214,.364,.062,steel)
  }
  if(!q.ridge)for(const lift of q.risers){
    const {a,z,l,r}=lift
    b.box('steel',center(a,z),center(l,r),q.h+1.394,r-l,2.836,z-a,0x717971)
    for(const s of [-1,1]){
      const d=s>0?z:a
      b.box('rubber',d,center(l,r),q.h+1.087,1.423,2.156,.058,iron)
      for(const k of [-1,1])b.box('steel',d+s*.038,center(l,r)+k*.356,q.h+1.086,.694,2.128,.058,0xb1b4ac)
      const route=(lift.l-x)*ctx.north>0?'Inwood–207 Street':'Downtown & Brooklyn'
      b.face(towardTransfer(b,route,'A',true),d+s*.043,center(l,r),q.h+2.426,1.94,.411,s>0?PI:0)
    }
  }
  indEscalators(ctx,q)
}

export function deepRoof(ctx:BayContext,q:DeepPlan,lift:Lift){
  if(fortGeorge(ctx.id)){
    const {left}=ctx.plan
    const {d}=axes(ctx)
    if(ctx.id==='111')sealedBridge(ctx,q)
    galleryWall(ctx,q,lift(d,left),'cement',0xd0c5ad)
    for(const s of [-1,1])portal(ctx,d+47.3*s)
    mountCrossing(ctx,q)
  }else if(ctx.id==='A05'||ctx.id==='A06')ind(ctx,q,lift)
  else cutAndCover(ctx,q)
  if(q.ridge){
    const {center,face,pitch}=landings(ctx.id==='A05'?'A05':'A06')
    const {x,at}=axes(ctx)
    liftWall(ctx,at(center),x+ctx.north*face,ctx.north,q.h,pitch,3.164,true)
  }else highLobby(ctx,q)
  if(q.lobby)lowerLobby(ctx,q.lobby,q.ridge)
  bridges(ctx,q)
}
