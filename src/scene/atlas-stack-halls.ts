import {levelRise} from '../nyc-grades.ts'
import type {BayContext} from './nyc-bay.ts'
import {PI,HALF} from './geometry.ts'
import {stackAxis} from './atlas-stack-stairs.ts'
import {rect} from './atlas-deep-layout.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {porcelain} from './bmt-ceramic.ts'
import {bank,bankLength,bankWidth,hall,type Door} from './atlas-stack-bank.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import {fifthPort} from './atlas-fifth.ts'

const steel=0x8d9087,iron=0x353837

function returnSign(ctx:BayContext,base:number,at:number,dir:number,o:Door,word:string,routes:string){
  const {b,f}=ctx
  const v=at+dir*.723,x=center(o.l,o.r)
  const w=Math.min(2.713,o.r-o.l-.028),h=w/4.5
  const key=towardTransfer(b,word,routes)
  const high=f+base+2.564
  b.box('rubber',v,x,high,w+.032,h+.026,.126,iron)
  b.face(key,v+dir*.071,x,high,w,h,dir>0?PI:0)
  const height=ctx.id==='B08'?1.58:.796
  for(const k of [-1,1])b.box('steel',v,x+k*w*.388,high+height*.5,.046,height,.049,steel)
}

// At Seventh Avenue, 6 Av and 8 Av traffic runs in opposite physical
// directions. The street shafts remain tied to the west and center.
function seventh(ctx:BayContext){
  const {b,f,deck}=ctx
  if(deck.level===1)return
  const x=center(deck.left,deck.right),east=stackAxis(ctx)
  const height=4.124
  const west=bank(ctx,x,0,-73.65,-1,height,[2.278],'53 Street & Broadway')
  // Broad transverse supports mark the Broadway subway overcrossing.
  // Brace only the platform side of the girders at the lower elevation.
  const below=ctx.y-.349
  const lo=deck.d-east*85.12,hi=deck.d-east*76.477
  b.sweep('cement',Math.min(lo,hi),Math.max(lo,hi),
    [[deck.left+.924,below],[deck.right-.924,below]],0xa59b89,1.418)
  for(let i=0;i<6;i++){
    const d=lo+(hi-lo)*i/5
    b.box('column',d,x,below+.038,deck.right-deck.left+.318,.153,.302,0x394a61)
    b.box('column',d,x,below-.062,deck.right-deck.left-.386,.074,.438,0x304056)
    for(const k of [-1,1]){
      const u=x+k*1.712
      b.box('column',d,u,below-.138,.415,.135,.437,0x304056)
      for(const s of [-1,1])b.pole('steel',d+s*.145,u,below-.211,.038,.039,0x77848e)
    }
  }
  hall(ctx,height,-84.85,-73.65,x-3.688,x+3.688,[],[west],{dir:-1,street:'Broadway & 53 Street'})
  returnSign(ctx,height,west.to,-east,west,'Downtown','BDE')
  const first=bank(ctx,x,0,-12.21,1,height,[237,1.764],'7 Avenue & 53 Street')
  const last=bank(ctx,x,0,15.916,-1,height,[1.764,238],'7 Avenue & 53 Street')
  const side=x+east*5.637
  hall(ctx,height,-12.21,15.916,x-east*4.511,side,[first],[last])
  returnSign(ctx,height,first.to,east,first,'Downtown','BDE')
  returnSign(ctx,height,last.to,-east,last,'Downtown','BDE')
  const d=deck.d+east*3.11,h=f+height
  const gate=side-east*1.548
  const face=gateArrow(b,'7 Avenue & 53 Street',0,false)
  b.box('column',d,gate,h+2.417,.158,.628,2.849,iron)
  b.face(face,d,gate-east*.091,h+2.417,2.822,.604,-east*HALF)
  for(let n=-3;n<=3;n++){
    const at=d+n*.938
    b.box('steel',at,gate,h+.546,1.349,1.09,.207,0xaaaba3)
    b.box('rubber',at,gate,h+1.121,1.366,.074,.216,0x393a3b)
    b.box('rubber',at,gate-east*.462,h+1.207,.284,.113,.181,0x333232)
    if(n===3)continue
    for(let i=0;i<3;i++){
      const t=i*PI/1.5
      b.rod('steel',b.coord(at+.097,gate,h+.815),b.coord(at+.772,gate+.26*Math.cos(t),h+.815+.26*Math.sin(t)),.026,steel)
    }
  }
  registerLevel(ctx,height,[],[rect(d-2.977,d+2.977,gate-east*.781,side)])
  for(const p of [-8.6,-4,5.85,10.417])for(const k of [-1,1]){
    const u=deck.d+east*p,v=x+k*2.381
    b.box('column',u,v,h+1.61,.273,3.227,.286,0x324666)
    b.box('cement',u,v,h+.132,.45,.264,.457,0x6a6762)
    registerLevel(ctx,height,[],[rect(u-.216,u+.216,v-.216,v+.216)])
  }
}

const fifthRise=12.635

// The upper 53 Street tube opens at both ends. Each escalator pair starts
// in a side pocket, leaving the full edge of the platform unobstructed.
function fifth(ctx:BayContext){
  const {b,deck,f}=ctx
  const lower=deck.level===1
  const s=deck.inward,rear=s>0?deck.right:deck.left
  const east=stackAxis(ctx)
  const tile=porcelain(b),height=fifthRise
  for(const k of [-1,1]){
    const slots=k<0?[239,1.833,-240]:[241,-242]
    const street=k<0?'5 Avenue & 53 Street':'Madison Av & 53 Street'
    const depth=Math.max(5.351,bankWidth(slots)+1.226)
    const x=rear+s*depth*.5,dir=east*k
    const {start,foot}=fifthPort
    const at=(n:number)=>deck.d+dir*n
    const far=rear+s*depth
    const lo=rear-s*1.04
    const entry=rect(at(start),at(foot),rear,far)
    const crown=ctx.y
    const shafts=ctx.openings.filter(o=>o.rise===5.7)
    slab(entry,lower?[]:shafts,(a,z,l,r)=>{
      b.sweep(tile,a,z,[[l,f],[r,f]],0xc6bfb1,3.658)
      b.sweep('cement',a,z,[[l,f-.183],[r,f-.183]],0x716c64)
    })
    slab(entry,lower?shafts:[],(a,z,l,r)=>{
      b.sweep('cement',a,z,[[l,crown],[r,crown]],0x88847f)
    })
    b.sweep(tile,entry.a,entry.z,[[far,f],[far,crown]],0xf7f4e5,1.829)
    b.box(tile,at(start),x,center(f,crown),entry.r-entry.l,crown-f,.145,0xeee9de)
    b.box('paint',at(start),x,f+2.27,entry.r-entry.l,.306,.173,0xb51a24)
    const posts=[rect(at(start),at(start),rear,far),rect(entry.a,entry.z,far,far)]
    for(let t=start+.95;t<foot;t+=1.52){
      if(lower&&t>63&&t<75)b.box('lamp',at(t),far-s*.522,crown-.14,.841,.086,.167,0xfff6dd)
      else b.box('lamp',at(t),x,crown-.14,depth-.522,.086,.167,0xfff6dd)
    }
    if(lower){
      b.box(tile,at(foot),x,center(f,crown),depth,crown-f,.118,0xede9dc)
      posts.push(rect(at(foot),at(foot),rear,far))
      registerLevel(ctx,0,[rect(entry.a,entry.z,lo,far)],posts)
      continue
    }
    const run=bankLength(height,slots)
    const p=bank(ctx,x,0,k*(foot+run),k,height,slots,street)
    for(const side of [-1,1]){
      const edge=side>0?p.r:p.l,end=x+side*depth*.5
      b.box(tile,at(foot),center(edge,end),center(f,crown),Math.abs(end-edge),crown-f,.118,0xede9dc)
      posts.push(rect(at(foot),at(foot),edge,end))
    }
    registerLevel(ctx,0,[rect(entry.a,entry.z,lo,far)],posts)
    const head=foot+run
    hall(ctx,height,k>0?head:-head-10.582,k<0?-head:head+10.582,
      x-3.932,x+3.932,k>0?[p]:[],k<0?[p]:[],{dir:k,street})
    returnSign(ctx,height,p.to,dir,p,'Downtown & Queens','EF')
    // The red steel beam immediately above the machines carries a
    // short barred apron just below the fare-control ceiling.
    b.box('column',p.to,x,f+height+2.79,p.width,.396,.416,0x83252a)
    for(let j=0;j<=23;j++)b.box('steel',p.to,p.l+p.width*j/23,
      f+height+3.202,.035,.554,.044,0xafb3a9)
  }
}

// Lexington Avenue has an upper paid concourse and an intermediate
// landing above the split. Each platform has its own escalator tube.
function lexington(ctx:BayContext){
  const {id,deck,f,b}=ctx
  const x=center(deck.left,deck.right),east=stackAxis(ctx),at=(u:number)=>deck.d+east*u
  const split=4.83,lowerHead=-68.75,upperHead=-60.51
  const diff=-levelRise(id,'lower')
  const lower=[-409,1.746,410],upper=[408,1.746,-407]
  const street='Lexington Av & 63 St'
  if(deck.level===1){
    bank(ctx,x,0,lowerHead,1,split+diff,lower,street)
    return
  }
  const up=bank(ctx,x,0,upperHead,-1,split,upper,street)
  const width=bankWidth(lower),length=bankLength(split+diff,lower)
  const from=lowerHead-length
  const pass=rect(at(from+4.197),at(lowerHead),x-width*.5-.096,x+width*.5+.096)
  // The through tube has a hole in both the floor and ceiling. It cannot
  // be entered from this level, even on the side beside the platform.
  ctx.openings.push({...pass,opening:'down',entry:false},{...pass,opening:'up',entry:false})
  for(const edge of [pass.l,pass.r]){
    b.sweep('steel',pass.a,pass.z,[[edge,f],[edge,f+4.128]],0x858582,2.438)
    b.sweep('base',pass.a,pass.z,[[edge,f],[edge,f+.171]],iron)
    const side=edge===pass.l?-1:1
    for(let v=pass.a+1.012;v<pass.z;v+=1.524)b.box('column',v,edge+side*.012,f+2.046,.034,4.094,.032,steel)
    b.face(deck.panels.name,center(pass.a,pass.z),edge+side*.043,f+1.746,3.114,.563,side*HALF)
  }
  for(const d of [pass.a,pass.z]){
    b.box('steel',d,x,f+2.068,pass.r-pass.l,4.136,.083,0x72736e)
    b.box('base',d,x,f+.119,pass.r-pass.l,.238,.117,iron)
  }
  const tt=10.816,higher=14.748
  const first=[-405,1.462,1.462,406],last=[-403,1.918,404]
  const firstHead=lowerHead-bankLength(tt,first)
  const lastFoot=firstHead-5.874
  const lastHead=lastFoot-bankLength(higher,last)
  const axis=x+east*6.577
  const intermediate=bank(ctx,axis,split,firstHead,-1,tt,first,street)
  const top=bank(ctx,axis,split+tt,lastHead,-1,higher,last,street)
  const bounds=rect(0,0,x-east*3.479,axis+east*3.858)
  hall(ctx,split,lowerHead,upperHead,bounds.l,bounds.r,[pass,intermediate],[up])
  hall(ctx,split+tt,lastFoot,firstHead,axis-3.737,axis+3.737,[top],[intermediate])
  hall(ctx,split+tt+higher,lastHead-11.836,lastHead,axis-4.736,axis+4.736,[],[top],
    {dir:-1,street})
  returnSign(ctx,split,at(lowerHead),east,pass,'Uptown & Queens','MQ')
  returnSign(ctx,split,at(upperHead),-east,up,'Downtown & Brooklyn','MQ')
  returnSign(ctx,split+tt,at(firstHead),-east,intermediate,'To trains','MQ')
  returnSign(ctx,split+tt+higher,at(lastHead),-east,top,'To trains','MQ')
}

export function stackedMezzanines(ctx:BayContext){
  if(ctx.id==='D14')seventh(ctx)
  else if(ctx.id==='F12')fifth(ctx)
  else if(ctx.id==='B08')lexington(ctx)
}
