import type {BayContext,Opening} from './nyc-bay.ts'
import {aquariumCeiling} from './outdoor-aquarium.ts'
import {flushingEl} from './corona-plan.ts'
import {botanicRoof} from './botanic-platform.ts'
import {prospectRoof} from './prospect-park.ts'
import {cutStops} from '../nyc-brighton-cut.ts'
import {hDoorCenter} from '../nyc-avenue-h.ts'
import {type ProfilePoint,tint} from './geometry.ts'
import {finish,hasCenterPosts,slope,roofSections,portion,ink,galv,type Finish} from './outdoor-profile.ts'
import {bay,center,directions,knee,clear,spans,support,girder,across,streetLamp} from './outdoor-members.ts'
import {plaza} from './outdoor-plaza-access.ts'
import {plazaLower} from './outdoor-plaza-structure.ts'
import {plazaCanopy} from './outdoor-plaza-steel.ts'
import {beachHaunch} from './outdoor-rockaway.ts'
import {howardCanopy} from './outdoor-howard-platform.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {myrtleCanopy} from './myrtle-upper.ts'
import {southTunnel} from '../nyc-dyre.ts'
import {parkwayCaps} from './dyre-platforms.ts'

type Section={a:number;z:number}
function pattern(ctx:BayContext,style:Finish,l:number,r:number):ProfilePoint[]{
  const {deck}=ctx
  const centerX=center(deck.left,deck.right)
  const count=style.roof==='barrel'?12:2
  const samples=[l,r]
  for(let i=1;i<count;i++){
    const x=deck.left+(deck.right-deck.left)*i/count
    if(x>l&&x<r)samples.push(x)
  }
  return samples.sort((a,b)=>a-b).map(x=>[x,slope(ctx,style,x),.89+.065*Math.abs(centerX-x)])
}

function skin(ctx:BayContext,style:Finish,l:number,r:number,a:number,z:number){
  const {b,deck,id}=ctx
  const shape=pattern(ctx,style,l,r)
  const concrete=style.roof==='concrete',height=concrete?.287:.136
  const top:ProfilePoint[]=shape.map(([x,h])=>[x,h+height])
  const c=concrete?0xc3bba9:style.cap
  const cover=concrete?exteriorSkin(b,'concrete'):exteriorSkin(b,'roof')
  const m=center(l,r),v=center(deck.left,deck.right)
  const glazed=(id==='M08'||id==='H11')&&Math.abs(m-v)<.81||style.roof==='glass'&&Math.abs(m-v)<.44
  const finish=concrete?'cement':exteriorSkin(b,'board')
  if(glazed){
    b.sweep('glass',a,z,top,0xc2e3eb,1.2)
    for(let d=a+.41;d<z;d+=1.143){
      b.box('column',d,m,slope(ctx,style,m)+.08,r-l,.091,.05,style.metal)
    }
  }else{
    b.sweep(finish,a,z,shape,style.lining,concrete?2.19:1.78,1.42,undefined,
      d=>.855+.122*Math.cos((d-ctx.deck.d)*Math.PI*2/bay))
    b.sweep(cover,a,z,top,c,concrete?2.19:1.524,1.57)
  }
  if(id==='H15'){
    for(let x=l+.096;x<r;x+=.187){
      const y=slope(ctx,style,x)
      b.sweep('paint',a,z,[[x-.054,y,.86],[x-.042,y-.077,.76],[x+.042,y-.077],[x+.054,y,.83]],style.lining,1,6)
    }
  }
  const x=shape[0][0],y=shape[0][1]
  b.sweep(concrete?'cement':'column',a,z,[[x,y-.031],[x,y+height+.034],[x+.083,y+height+.034]],c)
  // End grain/fascia and sweep through an actual curve, including the
  // cut faces where a staircase reaches up through the canopy.
  for(const d of [a,z])for(let i=1;i<shape.length;i++){
    const [x,h]=shape[i-1],[u,t]=shape[i]
    b.rod(concrete?'cement':'column',b.coord(d,x,h+height/2),b.coord(d,u,t+height/2),.054,c,height+.105)
  }
}

function roofSkin(ctx:BayContext,style:Finish,{a,z}:Section,holes:Opening[]){
  const {b,deck,id}=ctx
  const l=deck.left-.074,r=deck.right+.074
  const half=id==='M08'||id==='H11'?.80:style.roof==='glass'?.431:0
  const m=center(l,r)
  const cuts=half?[l,m-half,m+half,r]:[l,r]
  for(let i=1;i<cuts.length;i++)spans(a,z,cuts[i-1],cuts[i],holes,
    (a,z,x,u)=>skin(ctx,style,x,u,a,z))
  const edges=(half?cuts:[l,m,r])
  for(const x of edges){
    const edge=x===l||x===r,k=x===r?-1:1,h=slope(ctx,style,x)
    const cap=style.concrete?0xc9ba99:style.cap
    spans(a,z,x-.057,x+.057,holes,(a,z,xl,xr)=>{
      if(xr-xl<.09)return
      if(edge){
        const height=style.concrete?.307:.167
        b.sweep('column',a,z,[[x+k*.114,h-.16],[x-k*.039,h-.16],[x-k*.039,h+height],
          [x+k*.031,h+height],[x+k*.031,h-.093],[x+k*.114,h-.093]],cap)
        if(!style.concrete)b.sweep('steel',a,z,[[x-k*.041,h+.035],[x-k*.11,h+.035],
          [x-k*.125,h+.153],[x-k*.104,h+.154]],tint(cap,1.13))
      }else b.sweep('column',a,z,[[x-.074,h+.172],[x,h+.213],[x+.074,h+.172]],cap)
      girder(b,a,z,x+(edge?k*.156:0),h-.109,.154,.203,style.metal)
    })
  }
}

function tie(ctx:BayContext,d:number,style:Finish,holes:Opening[]){
  const {deck,y,b}=ctx
  const {left:l,right:r}=deck
  const flat=style.roof==='tunnel'
  spans(d-.13,d+.13,l,r,holes,(a,z,x,u)=>{
    if(z-a<.2||u-x<.07)return
    if(style.concrete)b.box('cement',d,center(x,u),y-.081,u-x,.348,.351,style.metal)
    else if(!flat){
      across(b,d,x,u,y-.068,.179,.152,style.metal)
      const parts=pattern(ctx,style,x,u)
      for(let j=1;j<parts.length;j++){
        const [x,t]=parts[j-1],[u,v]=parts[j]
        b.rod('column',b.coord(d,x,t-.048),b.coord(d,u,v-.048),.066,style.metal,.11)
      }
      const count=Math.max(2,Math.round((u-x)/1.14))
      for(let j=0;j<count;j++){
        const left=x+(u-x)*j/count,right=left+(u-x)/count
        const top=j%2?left:right,h=slope(ctx,style,top)-.037
        if(h>y+.162)b.rod('column',b.coord(d,top,h),b.coord(d,j%2?right:left,y-.021),.029,style.metal,.047)
      }
    }
  })
}

function rearLattice(ctx:BayContext,a:number,z:number,style:Finish){
  const {b,deck,y,id,f}=ctx
  if(deck.island||style.concrete||style.sir||style.roof==='glass'||style.roof==='tunnel')return
  const s=deck.inward,x=(s>0?deck.right:deck.left)-s*.043
  const y0=f+2.782,y1=y-.151
  const c=style.metal
  girder(b,a,z,x,y0+.04,.129,.123,c)
  girder(b,a,z,x,y1,.147,.147,c)
  const n=Math.max(2,Math.round((z-a)/(id==='116'?.56:.707)))
  for(let i=0;i<n;i++){
    const u=a+(z-a)*i/n,v=a+(z-a)*(i+1)/n
    b.rod('column',b.coord(u,x,i%2?y0:y1),b.coord(v,x,i%2?y1:y0),.029,c,.061)
  }
}

function lights(ctx:BayContext,style:Finish,a:number,z:number,s:number){
  const {deck,y,b,id}=ctx,esi=style.roof==='glass'
  const edge=s>0?deck.left:deck.right,x=edge+s*.59
  const col=esi?ink:style.concrete?0x8c836f:0x454945
  const high=y-.411
  b.sweep('column',a,z,[[x-.114,high+.051],[x-.114,high+.181],[x+.114,high+.181],[x+.114,high+.051]],col)
  // The service boards suspended along this line terminate at this rail.
  b.sweep('steel',a,z,[[x-.119,high+.038],[x-.119,high+.08],[x+.119,high+.08],[x+.119,high+.038]],0x535756)
  const length=esi?2.286:3.048,n=Math.max(1,Math.round((z-a)/length))
  const step=(z-a)/n
  for(let i=0;i<n;i++){
    const d=a+step*(i+.5)
    if(!clear(ctx,d,x,.04,.104)&&ctx.openings.some(o=>o.opening!=='down'&&o.l<x+.16&&o.r>x-.16&&o.a<d&&o.z>d))continue
    const length=Math.min(esi?step-.036:id==='S31'?2.62:1.94,step-.022)
    if(length<=.09)continue
    b.box('column',d,x,high+.021,.244,.109,length,col)
    for(const k of directions)b.box('lamp',d,x+k*.052,high-.044,.081,.046,length-.064,
      (i+Math.abs(s))%7===2?0xffefd6:esi?0xe6f8ff:0xfffbee)
    b.face('reflection',d,x,high-.069,.633,length,0,0xfffeed,Math.PI/2)
    b.box('steel',d,x,high+.14,.071,.348,.065,galv)
    b.box('column',d,x,y-.106,.374,.064,.069,col)
  }
}

function columns(ctx:BayContext,style:Finish,a:number,z:number,holes:Opening[]){
  const {b,id,deck,y,plan:{site}}=ctx
  const {left:l,right:r,inward,island}=deck
  const centerLine=hasCenterPosts(ctx)
  const sides=island?directions:[inward]
  const posts=centerLine?[center(l,r)]:sides.map(s=>(s>0?l:r)+s*site.inset)
  const locations=posts.map(x=>style.cantilever?(inward>0?r:l)-inward*.093:x)
  const tieColor=style.metal
  if(style.roof!=='tunnel')rearLattice(ctx,a,z,style)
  for(const x of locations)spans(a,z,x-.127,x+.127,holes,(a,z,x0,x1)=>{
    if(x1-x0<.2)return
    girder(b,a,z,x,y-.195,.245,.254,tieColor)
    if(!style.concrete&&style.roof!=='glass'){
      b.sweep('base',a,z,[[x-.109,y-.322],[x-.109,y-.392],[x+.041,y-.392],[x+.041,y-.322]],0x51534c)
    }
  })
  for(const s of sides){
    const x=(s>0?l:r)+s*.59
    spans(a,z,x-.124,x+.124,holes,(a,z,l,r)=>{if(r-l>.172)lights(ctx,style,a,z,s)})
  }
  const start=Math.ceil((a+.341-deck.d)/bay)
  for(let i=start,d=deck.d+i*bay;d<z-.341;i++,d+=bay){
    tie(ctx,d,style,holes)
    for(const x of locations){
      // The glazed stair enclosure carries the last four bays here.
      if(id==='A65'&&(d-deck.d)*ctx.north< -81)continue
      if(id==='503'&&ctx.openings.some(o=>o.a-1.633<d&&o.z+1.633>d&&o.l<r&&o.r>l))continue
      if(!clear(ctx,d,x))continue
      const t=y-.19
      if(style.cantilever){
        const u=inward>0?l:r
        b.box('column',d,x,y-.761,.205,1.522,.245,tieColor)
        knee(b,d,x,u+inward*.264,t,.993,tieColor,true)
        continue
      }
      if(id==='S31'&&i%2!==0)continue
      support(ctx,d,x,i+100,t,style,id==='S31')
      if(id==='504')parkwayCaps(ctx,d,x,t)
      if(id==='H15'){beachHaunch(b,d,x,t-.099,tieColor);continue}
      if(style.roof==='tunnel')continue
      const curved=style.concrete||style.roof==='barrel'||['101','108','116','D34','D37','F29','F30','F35','F36','F39','615'].includes(id)
      const c=style.concrete?0xbaac8d:tieColor
      for(const k of directions){
        const dist=k>0?r-x:x-l,len=Math.min(dist-.13,centerLine?2.17:1.43)
        const well=holes.some(o=>o.a<d+.077&&o.z>d-.077&&
          o.l<Math.max(x,x+k*len)+.046&&o.r>Math.min(x,x+k*len)-.046)
        if(len>.49&&!well)knee(b,d,x,x+k*len,t+.021,style.concrete?.641:.795,c,curved)
        if(!style.concrete&&!style.sir&&d+k*1.438>a&&d+k*1.438<z)
          b.rod('column',b.coord(d,x,t-.678),b.coord(d+k*1.226,x,t-.072),.048,c,.093)
      }
    }
  }
}

function roofAcross(ctx:BayContext,a:number,z:number,style:Finish){
  const {plan,b,y,id}=ctx
  if(ctx.deck.left!==plan.decks[0].left)return
  const upper=ctx.openings.filter(h=>h.opening!=='down')
  const l=plan.left-.69,r=plan.right+.69
  const top=Math.max(y+.622,style.ground+.18)
  const esplanade=id==='503'||id==='504'||id==='505'
  const base=esplanade?style.ground-(id==='504'?1.816:.555):style.roof==='tunnel'?y+.178:y+.78
  const slab=esplanade?style.ground-.024:style.roof==='tunnel'?top:Math.max(base+.52,top)
  const c=id==='S31'?0x423f37:0x756f64
  spans(a,z,l,r,upper,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,slab],[l,base],[r,base],[r,slab],[l,slab]],c,2.438,1.726)
    for(const d of [a,z])b.box('cement',d,center(l,r),center(base,slab),r-l,slab-base,.107,0xa29a88)
  })
  for(let d=a+.41;d<z;d+=2.286){
    spans(d-.128,d+.128,l,r,upper,(a,z,l,r)=>{
      if(z-a>.157)across(b,d,l,r,base-.184,.249,.351,0x42443f)
    })
  }
  for(const rail of plan.rails)girder(b,a,z,rail,base-.181,.377,.294,0x3e4240)
}

// A covered rail cutting and a canopy covering only the boarding space
// have quite different silhouettes. Several stations contain both.
export function platformShelter(ctx:BayContext){
  if(ctx.id==='702'||ctx.id==='719'||flushingEl(ctx.id)||cutStops[ctx.id])return
  if(ctx.id==='S04')return botanicRoof(ctx)
  if(ctx.id==='D26'||ctx.id==='S03')return prospectRoof(ctx)
  if(ctx.id==='D42'&&ctx.deck.level===1)return aquariumCeiling(ctx)
  if(ctx.id==='H03')return howardCanopy(ctx)
  if(plaza(ctx.id)&&ctx.deck.level===1)return plazaLower(ctx)
  const {id,deck}=ctx,style=finish(ctx)
  // Keep a low canopy out of the upper landing inside the footbridge.
  const holes=ctx.openings.filter(o=>o.opening!=='down').map(q=>{
    if(!q.ascent||q.z-q.a<3.04)return q
    return q.ascent>0?{...q,z:q.z+2.385}:{...q,a:q.a-2.385}
  })
  const roofs=roofSections(ctx)
  const runs=id==='M11'?myrtleCanopy(ctx,roofs[0]):roofs
  for(const run of runs){
    const {a,z}=run
    if(style.roof==='tunnel')roofAcross(ctx,a,z,style)
    else if(style.roof!=='shed')roofSkin(ctx,style,run,holes)
    if(plaza(id)){
      plazaCanopy(ctx)
      for(const s of directions)lights(ctx,style,a,z,s)
    }else if(style.roof!=='shed')columns(ctx,style,a,z,holes)
  }
  const covered:Record<string,number[][]>={
    '503':[[0,31.5]],'505':[[0,50-100*southTunnel/(deck.z-deck.a)]],
    B12:[[0,15]]
  }
  for(const [a,z] of covered[id]??[]){
    const segment=portion(ctx,a,z)
    roofAcross(ctx,segment.a,segment.z,style)
  }
  const {left:l,right:r,inward:s}=deck
  const lamp=deck.island?center(l,r):s>0?r-.466:l+.466
  const step=bay*2
  const start=Math.ceil((deck.a+1.88-deck.d)/step)
  for(let d=deck.d+step*start;d<deck.z-1.88;d+=step){
    if(roofs.some(q=>d>=q.a-1.37&&d<=q.z+1.37)||!clear(ctx,d,lamp,.54,.41))continue
    if(id==='109'&&deck.uptown&&Math.abs((d-(ctx.plan.a+ctx.plan.z)/2)*ctx.north+76.54)<2.487)continue
    if(id==='D32'&&Math.abs((d-(ctx.plan.a+ctx.plan.z)/2)*ctx.north-hDoorCenter(deck.uptown))<2.438)continue
    if(ctx.id==='D43'&&Math.abs((d-deck.d)*ctx.north-51.5)<10.51)continue
    if(ctx.id!=='D41')streetLamp(ctx,d,lamp,style)
  }
}
