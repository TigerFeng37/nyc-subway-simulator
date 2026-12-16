import type {BayContext} from './nyc-bay.ts'
import {type Batch,PI,tint} from './geometry.ts'
import {postNotices} from './nyc-sign-placement.ts'
import {registerSeats} from './commuter-platform.ts'
import {plate,label,accessibility} from './union-signs.ts'
import {clear,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {tubes} from './willets-point-steel.ts'
import {bay,paint,cream,steel,green,coal,white,carDepth,carWidth,liftAt,rescue,type Canopy} from './corona-plan.ts'

function bracket(b:Batch,d:number,x:number,y:number,k:number,c:number){
  // Curved knee plates and two rows of rivets under the short I-beam.
  const top=(t:number)=>b.coord(d,x+k*(.075+t*.794),y)
  const below=(t:number)=>b.coord(d,x+k*(.075+t*.794),y-.091-.488*(1-Math.sqrt(t*(2-t))))
  for(const side of [-1,1])b.ribbon('column',c,10,(t,n)=>{
    const p=n?top(t):below(t),f=b.frame(d)
    p.x+=f.dx*.061*side;p.z+=f.dz*.061*side
    return [p,t,n]
  })
  for(let j=0;j<7;j++)b.rod('column',below(j/7),below((j+1)/7),.021,c,.169)
  for(let j=0;j<3;j++){
    b.rivet(d+.07,x+k*(.143+j*.118),y-.062,c,-PI/2,.019,.013)
    b.rivet(d-.07,x+k*(.143+j*.118),y-.062,c,PI/2,.019,.013)
  }
}

function column(ctx:BayContext,d:number,x:number,h:number,c:number,i:number){
  const {b,f,deck}=ctx
  ctx.blocks.push({a:d-.112,z:d+.112,l:x-.124,r:x+.124})
  const y=f+h
  for(const k of [-1,1]){
    b.box('column',d,x+k*.076,f+h/2,.032,h,.16,c)
    b.box('column',d+k*.077,x,f+h/2,.22,h,.031,c)
    b.box('column',d,x+k*.077,f+.236,.055,.473,.218,c)
    if(i%2===0)b.box('steel',d+k*.092,x,f+2.107,.155,.107,.018,tint(c,.732))
    bracket(b,d,x,y-.012,k,c)
  }
  if(i%3===2)postNotices(b,deck,d,x,f,i,.197)
  for(const h of [.051,.496,2.712])b.box('paint',d,x,f+h,.273,.076,.254,c)
}

// The centerline name boards on the islands stand in black-painted
// bent pipe frames. They face both the outside local and middle express.
function loop(ctx:BayContext,d:number,seats=false){
  const {b,deck,f}=ctx,x=(deck.left+deck.right)/2
  const key=plate(b,'junction-loop',1344,207,(p,w,h)=>{
    p.fillStyle='#171a19';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,4,w,4)
    label(p,'Junction Blvd',46,118,139,1088,'white')
    accessibility(p,w-104,109,72)
  })
  b.box('paint',d,x,f+1.774,.078,.477,3.078,coal)
  for(const k of [-1,1]){
    const keyD=d+k*1.524
    b.face(key,d,x+k*.046,f+1.774,3.048,.461,k*PI/2)
    b.pole('column',keyD,x,f+1.088,.049,2.176,coal)
    b.pole('steel',keyD,x,f+.068,.093,.127,steel)
    const joint=(u:number)=>b.coord(keyD-k*.189*(1-Math.cos(u)),x,f+2.174+.189*Math.sin(u))
    for(let i=0;i<5;i++)b.rod('column',joint(i*PI/10),joint((i+1)*PI/10),.049,coal)
    if(!seats)continue
    const u=x+k*.367
    registerSeats(b,d,u,-k)
    b.box('paint',d,u,f+.422,.482,.073,2.856,coal)
    b.box('paint',d,x+k*.104,f+.797,.077,.454,2.856,coal)
    for(const i of [-1,1]){
      b.box('column',d+i*1.072,u,f+.248,.315,.383,.116,coal)
      b.box('column',d+i*1.072,u,f+.041,.424,.083,.246,coal)
    }
    for(let i=0;i<6;i++){
      const t=d+(i-2.5)*.546
      b.box('steel',t,u,f+.594,.472,.044,.046,coal)
      b.box('steel',t,u+k*.213,f+.503,.044,.164,.046,coal)
    }
  }
  b.pipe('column',d-1.335,d+1.335,x,f+2.363,.049,coal)
  const span=seats?.596:.084
  ctx.blocks.push({a:d-1.566,z:d+1.566,l:x-span,r:x+span})
}

function exposed(ctx:BayContext,site:Canopy,x:number){
  const {b,deck,f,north}=ctx
  const light=site.id==='708'?cream:site.id==='707'?0x484b47:coal
  const island=deck.island
  for(const k of [-1,1]){
    if(island)for(const u of [58.73,78.23])loop(ctx,deck.d+north*k*u)
    for(const u of [83.012,72.736,62.184]){
      if(u<site.span*bay+1.01)continue
      const d=deck.d+north*k*u
      if(!clear(ctx,d,x,.777,.388))continue
      b.pole('column',d,x,f+1.795,.069,3.59,light)
      b.pole('paint',d,x,f+.118,.143,.229,light)
      for(const s of island?[-1,1]:[-deck.inward]){
        b.box('column',d,x+s*.25,f+3.517,.53,.094,.132,light)
        b.box('column',d,x+s*.529,f+3.494,.557,.202,.302,light)
        b.box('lamp',d,x+s*.529,f+3.382,.498,.044,.245,0xfff8e7)
      }
      ctx.blocks.push({a:d-.094,z:d+.094,l:x-.081,r:x+.081})
    }
  }
}

export function canopy(ctx:BayContext,site:Canopy,shaft=liftAt){
  const {b,deck,f,north}=ctx
  const {left:l,right:r}=deck
  const m=(l+r)/2
  const mid=deck.d,a=mid-site.span*bay,z=mid+site.span*bay
  const c=site.color
  const post=deck.island?m:m+deck.inward*.622
  const gull=site.id==='705',joint=gull?post:m
  const peak=f+(gull?3.283:3.788)
  const seam=(x:number)=>peak+Math.abs(x-joint)*(gull?.149:-.422/((r-l)/2))
  const cut=mid+north*shaft
  const holes=deck.island?[{a:cut-carDepth/2,z:cut+carDepth/2,l:m-carWidth/2,r:m+carWidth/2}]:[]
  if(site.id==='707'&&deck.slot===0){
    const head=mid+north*rescue.head,foot=mid+north*rescue.foot
    const stair={a:Math.min(head,foot),z:Math.max(head,foot),l:m-rescue.width/2,r:m+rescue.width/2}
    holes.push(stair);ctx.blocks.push(stair)
  }
  for(const k of [-1,1]){
    const lip=k<0?l-.106:r+.106
    const edge=seam(lip)
    spans(a,z,Math.min(joint,lip),Math.max(joint,lip),holes,(p,q,u,v)=>{
      b.sweep(exteriorSkin(b,'board'),p,q,[[u,seam(u)],[v,seam(v)]],cream,1.524)
      b.sweep(exteriorSkin(b,'roof'),p,q,[[u,seam(u)+.113],[v,seam(v)+.113]],site.cap,1.524)
    })
    b.box('column',mid,lip,edge-.03,.107,.373,z-a,site.cap)
    b.box('paint',mid,lip+k*.073,edge-.224,.042,.061,z-a,white)
    b.box('paint',mid,lip-k*.133,edge-.439,.079,.092,z-a,c)
    const count=Math.ceil((z-a)/.358)
    for(let i=0;i<count;i++){
      const p=a+i*(z-a)/count,q=a+(i+1)*(z-a)/count
      b.rod('column',b.coord(p,lip-k*.129,edge-(i%2?.437:.136)),
        b.coord(q,lip-k*.129,edge-(i%2?.136:.437)),.029,c,.048)
    }
    b.pipe('column',a,z,lip+k*.117,edge-.062,.051,c)
    const lamp=deck.island?m+k*.316:lip-k*.234
    if(deck.island){
      const h=f+3.243
      spans(a,z,lamp-.021,lamp+.021,holes,(p,q)=>tubes(b,p,q,lamp,h))
    }else tubes(b,a,z,lamp,f+3.078)
  }
  const n=Math.floor(site.span)
  for(let i=-n;i<=n;i++){
    const d=mid+north*i*bay
    if(holes.some(h=>d>h.a-.419&&d<h.z+.419))continue
    if(!clear(ctx,d,post,1.649,.339))continue
    const h=3.151
    column(ctx,d,post,h,c,i+n)
    b.box('column',d,m,f+h,r-l+.141,.142,.152,c)
    for(const k of [-1,1]){
      const side=m+k*(r-l)/2
      b.rod('column',b.coord(d,joint,peak-.079),b.coord(d,side,seam(side)-.06),.057,c,.109)
    }
  }
  if(site.id==='712')return
  exposed(ctx,site,deck.island?m:m+deck.inward*((r-l)/2-.147))
  if(!deck.island)return
  for(const u of [-9.5,-4.5,7.5])loop(ctx,mid+north*u*bay,true)
  const exit=plate(b,'junction-platform-lift',1018,204,(p,w,h)=>{
    p.fillStyle='#17191a';p.fillRect(0,0,w,h)
    p.fillStyle='#c42827';p.fillRect(0,0,317,h)
    label(p,'Exit',12,109,145,292,'white')
    accessibility(p,399,89,65,'white')
    label(p,'Elevator to',487,59,73,499,'white')
    label(p,'overpass',487,144,73,499,'white')
  })
  const front=cut-north*(carDepth/2+.075)
  b.box('paint',front,m,f+2.525,carWidth-.033,.45,.054,coal)
  b.face(exit,front-north*.031,m,f+2.525,carWidth-.044,.427,north>0?0:PI)
  for(const k of [-1,1]){
    const d=cut+k*carDepth/2
    for(const s of [-1,1]){
      const side=m+s*(carWidth/2+.028)
      b.box('column',d,side,f+4.209,.139,8.418,.167,green)
      b.box('column',cut,side,f+4.019,.133,.129,carDepth,paint)
    }
    b.box('steel',d,m,f+8.428,carWidth+.172,.138,.173,green)
  }
}
