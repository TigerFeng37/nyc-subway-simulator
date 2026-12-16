import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,random,type Batch} from './geometry.ts'
import {spans,knee,clear,girder,across,center,directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {platformEnds} from './outdoor-ends.ts'
import {flushPanel,postNotices} from './nyc-sign-placement.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {strip} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'

const frame=0x295747,red=0x9b443a,iron=0x46453d,bronze=0x313d38
const portal=16.764
const local=(ctx:BayContext,d:number)=>ctx.deck.d+ctx.north*d
function span(ctx:BayContext,a:number,z:number):[number,number]{
  return ctx.north<0?[local(ctx,z),local(ctx,a)]:[local(ctx,a),local(ctx,z)]
}

function fence(b:Batch,a:number,z:number,x:number,f:number){
  const n=Math.ceil((z-a)/1.917)
  for(const h of [.084,1.153,1.464])b.box('column',center(a,z),x,f+h,.038,.047,z-a,bronze)
  for(let i=0;i<=n;i++){
    const d=a+(z-a)*i/n
    b.box('column',d,x,f+.736,.053,1.472,.057,bronze)
    if(!i)continue
    const step=(z-a)/n/14
    for(let j=1;j<14;j++)b.box('column',d-step*j,x,f+.636,.02,1.105,.021,bronze)
    for(let j=0;j<7;j++){
      const u=d-step*(2*j+1)
      for(const k of directions)b.rod('column',b.coord(u,x,f+1.182),b.coord(u+step*k,x,f+1.446),.012,bronze)
    }
  }
}

// Two girder bridges bracket Park Place. The remaining track is on
// the east side of the former two-track structure.
function crossing(ctx:BayContext,lo:number,hi:number){
  const {b}=ctx,[a,z]=span(ctx,lo,hi)
  for(const k of directions){
    const x=1.94*k
    girder(b,a,z,x,.225,.31,1.55,0x4e776d)
    const n=Math.round((hi-lo)/1.88)
    for(let j=0;j<n;j++){
      const d=a+j*(z-a)/n,v=d+(z-a)/n
      b.box('column',d,x,.263,.331,1.311,.131,0x5b8073)
      b.rod('column',b.coord(d,x-k*.101,.817),b.coord(v,x-k*.101,-.317),.066,0x6e9084,.128)
    }
  }
  // The parallel steelwork has no second pair of running rails.
  const x=-ctx.north*4.512
  for(const k of directions)girder(b,a,z,x+k*1.499,-.531,.251,1.153,0x576f69)
  for(let d=a+.18;d<z;d+=1.781)across(b,d,x-1.47,x+1.47,-.593,.183,.327,0x58716d)
}

function parkPlaceWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,north}=ctx
  if(s===north){
    fence(b,a,z,x+s*.046,f)
    // Behind the iron rail is a second, chain-link fence.
    const u=x-s*.22
    b.sweep(exteriorSkin(b,'wire'),a,z,[[u,f-.179],[u,f+2.791]],0x737b73,1.73)
    for(const h of [.14,2.762])b.pipe('steel',a,z,u,f+h,.029,0x939a95)
    return
  }
  // Stencilled red-and-white clearance boards across the one track.
  const stripe=plate(b,'prospect-truss-stripe',512,57,(p,w,h)=>{
    p.fillStyle='#e9e8d5';p.fillRect(0,0,w,h);p.fillStyle='#aa3f36'
    for(let j=-64;j<512;j+=64){
      p.beginPath();p.moveTo(j,0);p.lineTo(j+32,0);p.lineTo(j+61,h);p.lineTo(j+29,h);p.fill()
    }
  })
  const edge=x-s*.105
  for(let j=0;j<17;j++){
    const d=a+(z-a)*(j+.5)/17
    b.face(stripe,d,edge+s*.048,.319,(z-a)/17+.006,.29,s*HALF)
  }
  b.sweep('column',a,z,[[edge,.014],[edge,.469]],0x334136)
  for(const h of [.598,1.098])b.pipe('steel',a,z,edge,h,.034,0x6a8273)
  for(let d=a+.2;d<z;d+=2.314)b.pole('steel',d,edge,.559,.031,1.123,0x6a8273)
  crossing(ctx,-52,-32.5)
  crossing(ctx,45.64,66.25)
}

// The continuous cable shelf projects from a battered concrete face.
export function prospectWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id==='S03')return parkPlaceWall(ctx,x,s,a,z)
  const {b}=ctx,outer=x-s*.565,top=7.035
  const cement=exteriorSkin(b,'concrete')
  b.sweep(cement,a,z,[[x,-.462,.42],[outer,.003,.61],[outer-s*.504,3.021,.86],
    [outer-s*.504,top-.141,1.05],[outer-s*.79,top],[outer-s*1.98,top]],0xaaa79a,3.6576,1.12)
  for(const h of [1.538,3.048,4.572,6.096]){
    const u=outer-s*Math.min(.504,h/6)
    b.sweep('base',a,z,[[u,h],[u+s*.015,h+.025]],0x645e56)
  }
  const rail=outer-s*.311
  b.box('column',center(a,z),rail,3.08,.544,.219,z-a,iron)
  b.box('column',center(a,z),rail+s*.189,3.221,.183,.084,z-a,0x6a6860)
  b.pipe('steel',a,z,outer-s*.451,4.159,.044,0xa9a99f)
  const rng=random(42)
  for(let d=a+.88;d<z-.77;d+=3.048){
    b.rod('column',b.coord(d,rail-s*.1,2.623),b.coord(d,rail+s*.226,3.035),.043,iron,.081)
    b.box('steel',d,rail-s*.107,4.14,.139,.145,.043,0x686957)
    if(rng()>.82){
      b.box('steel',d,outer-.01*s,1.253,.292,.719,.436,0xa8afa5)
      for(const k of [-1,0,1])b.pole('steel',d+k*.087,outer, .358,.021,1.082,0x69695d)
    }
    if(rng()>.753){
      b.pole('steel',d,rail-s*.053,3.357,.078,6.311,0x595950)
      for(const h of [.664,2.63,4.85,6.092])b.box('steel',d,rail-s*.073,h,.224,.073,.202,0x737565)
    }
  }
  const u=outer-s*.377
  b.box('cement',center(a,z),u,top,.74,.205,z-a,0xaba599)
  b.sweep(exteriorSkin(b,'wire'),a,z,[[u,top],[u,top+1.827]],0x5f6961,1.62)
  for(let d=a;d<z;d+=2.675)b.pole('column',d,u,top+.881,.035,1.863,iron)
  b.pipe('column',a,z,u,top+1.82,.036,iron)
}

// Twin channels joined by diagonal bars and riveted triangular leaves.
// The columns are open through the middle, even at platform eye level.
function post(ctx:BayContext,d:number,x:number,j:number,one=false){
  const {b,f,y,deck,blocks}=ctx
  const h=y-f-.152,c=one?0x355954:frame,w=one?.315:.281
  for(const k of directions)b.box('column',d,x+k*(w-.045)/2,f+h/2,.045,h,.217,c)
  if(one)b.box('column',d,x,f+h/2,w-.05,h,.055,c)
  else for(let i=0;i<10;i++){
    const v=f+.089+(h-.193)*i/10,k=i%2?1:-1
    b.rod('column',b.coord(d,x+k*.121,v),b.coord(d,x-k*.121,v+(h-.193)/10),.033,c,.073)
    if(i%2===0)for(const s of directions)b.rivet(d+s*.111,x+k*.116,v,0x395e54,s>0?PI:0,.012)
  }
  b.box('steel',d,x,f+.039,w+.093,.078,.302,0x444a42)
  b.box('column',d,x,y-.287,w+.087,.431,.306,c)
  if(!one&&j%2===0)postNotices(b,deck,d,x,f,j/2,.235)
  blocks.push({a:d-.136,z:d+.136,l:x-w/2,r:x+w/2})
  for(const k of directions){
    if(one&&k*deck.inward>0)continue
    knee(b,d,x,x+k*(one?1.334:1.047),y-.139,.754,c,true)
  }
}

function platformCanopy(ctx:BayContext){
  const {b,deck,y,id,openings}=ctx,{left:l,right:r}=deck
  const one=id==='S03',m=center(l,r)
  const [a,z]=one?[deck.a,deck.z]:span(ctx,-92.11,portal)
  spans(a,z,l-.169,r+.169,openings,(a,z,l,r)=>{
    b.sweep(exteriorSkin(b,'roof'),a,z,[[l,y+.098],[r,y+.098]],red,.798)
    b.sweep(exteriorSkin(b,'tin'),a,z,[[l,y+.082],[r,y+.082]],one?0x9d554a:0xc1bba6,1.229)
  })
  const posts=one?[ctx.north>0?l+.142:r-.142]:[l+1.217,r-1.217]
  for(const x of [l-.099,...posts,r+.099]){
    spans(a,z,x-.067,x+.067,openings,(u,v,p,q)=>{
      if(q-p>.125)girder(b,u,v,x,y-.061,.144,.275,frame)
    })
  }
  for(const x of [l-.174,r+.174]){
    b.box('column',center(a,z),x,y+.053,.095,.18,z-a,red)
    b.pipe('steel',a,z,x,y-.151,.067,0x729087)
  }
  for(let j=-20;j<21;j++){
    const d=local(ctx,j*4.572)
    if(d<a+.11||d>z-.11)continue
    spans(d-.117,d+.117,l-.128,r+.128,openings,(aa,zz,ll,rr)=>{
      across(b,center(aa,zz),ll,rr,y-.125,zz-aa,.25,frame)
    })
    for(const x of posts){
      if(!clear(ctx,d,x,.67,.409)||one&&Math.abs(j*4.572+14.96)<2.713)continue
      post(ctx,d,x,j,one)
    }
    if(one)continue
    for(const k of directions){
      const u=d+k*1.143
      if(u<a+.21||u>z-.21)continue
      spans(u-.2,u+.2,l+.488,r-.488,openings,(aa,zz,ll,rr)=>{
        if(rr-ll<.66||zz-aa<.21)return
        const v=center(aa,zz),length=Math.min(2.526,rr-ll-.146),x=center(ll,rr)
        b.box('column',v,x,y-.212,length+.096,.176,.301,0x636358)
        for(const t of [-.066,.066])b.box('lamp',v+t,x,y-.316,length,.041,.079,0xfff5e4)
      })
    }
  }
  for(const x of one?[m+.508*ctx.north]:[l+.591,r-.591]){
    spans(a,z,x-.149,x+.149,openings,(aa,zz,ll,rr)=>{
      if(rr-ll>.27)strip(b,aa,zz,x,y-.175)
    })
  }
}

function approach(ctx:BayContext,north:boolean){
  const {b,plan,y}=ctx
  const [a,z]=north?span(ctx,portal,103.7):span(ctx,-110.6,-92.11)
  const tone=north?0x56544d:0x756f65
  const x=center(plan.rails[1],plan.rails[2])
  const d=local(ctx,north?portal:-92.11)
  const left=plan.left-.838,right=plan.right+.838
  spans(a,z,left,right,ctx.openings,(u,v,l,r)=>{
    b.sweep('cement',u,v,[[l,y+.136],[r,y+.136]],tone,2.444)
  })
  const high=north?5.746:6.49
  b.box('cement',d,center(left,right),center(y+.118,high),right-left,high-y-.118,.368,0xbab49e)
  b.box('cement',d,center(left,right),high-.114,right-left+.076,.224,.538,0xc9c3b4)
  for(let u=a+.366,i=0;u<z;i++,u+=1.524){
    spans(u-.114,u+.114,left,right,ctx.openings,(aa,zz,ll,rr)=>{
      across(b,center(aa,zz),ll,rr,y-.036,zz-aa,.271,iron)
    })
    if(i%2)continue
    b.box('column',u,x,2.015,.271,5.182,.219,0x59473a)
    if(u+3.048>z)continue
    b.box('cement',u+1.524,x,.357,.188,1.513,3.048,0x827661)
    b.box('column',u+1.524,x,y-.315,.277,.74,3.048,0x644d41)
    for(const k of directions)knee(b,u,x,x+k*.115,y-.35,.729,0x675446,true)
  }
  for(const k of directions){
    const u=k<0?left:right
    const [p,q]=north?span(ctx,93.5,103.7):span(ctx,-110.6,-93.5)
    b.sweep('cement',p,q,[[u,-.37],[u,y+.169]],0x696358,1.95)
    for(const h of [1.988,2.162,2.321])b.pipe('rubber',p,q,u-k*.108,h,.043,iron)
  }
  if(!north){
    const sign=plate(b,'prospect-road',512,104,(p,w,h)=>{
      p.fillStyle='#85352d';p.fillRect(0,0,w,h)
      label(p,'Lincoln Rd',w/2,50,77,483,'#f7f2dc','center')
    })
    flushPanel(b,sign,d,x,y+.53,1.374,.287,.197*ctx.north)
  }
}

// The inner platform continues beneath Flatbush. The outer half runs
// out at the short shuttle throat and is sealed by a small staff gate.
function split(ctx:BayContext){
  const {b,deck,f,y,north,blocks}=ctx
  const sign=deck.uptown?1:-1,k=sign*north
  const edge=k>0?deck.right:deck.left,mid=center(deck.left,deck.right)
  const x=mid+k*.138
  const [a,z]=span(ctx,24.615,93.5)
  b.box('cement',center(a,z),x,center(f,y),.218,y-f+.084,z-a,0xd4c9a5)
  for(const t of directions){
    const u=x+t*.119
    b.sweep(porcelain(b),a,z,[[u,f+.112,.4],[u,f+.57,.9],[u,y-.19,.683]],0xf2dea3,1.793)
    b.box('base',center(a,z),u,f+.089,.133,.177,z-a,0x5b594b)
    for(const h of [1.103,2.527])b.box('paint',center(a,z),u,f+h,.048,.112,z-a,0x506551)
  }
  blocks.push({a,z,l:Math.min(x-.114,edge),r:Math.max(x+.114,edge)})
  const d=local(ctx,24.615),w=Math.abs(x-edge)
  b.box('cement',d,(x+edge)/2,center(f,y),w,y-f+.16,.112,0xb9af8b)
  b.box('column',d-north*.093,x+k*1.291,f+1.12,1.221,2.24,.089,frame)
  b.box('base',d-north*.148,x+k*1.291,f+1.13,1.054,2.091,.049,0x557359)
  b.box('glass',d-north*.174,x+k*1.291,f+1.62,.67,.657,.044,0x8e9992)
  blocks.push({a:d-.071,z:d+.071,l:Math.min(x,edge),r:Math.max(x,edge)})
  for(const u of [k>0?deck.left+.751:deck.right-.751,edge-k*.751]){
    const [p,q]=span(ctx,portal,93.5)
    spans(p,q,u-.164,u+.164,ctx.openings,(a,z,l,r)=>{
      if(r-l>.281)strip(b,a,z,u,y-.214)
    })
  }
}

// The panel warns of arrivals from both directions over a single track.
function twoWays(b:Batch){
  return plate(b,'prospect-trains-both-ways',1200,198,(p,w,h)=>{
    p.fillStyle='#131517';p.fillRect(0,0,w,h)
    label(p,'Warning: Trains arrive in both directions',600,34,43,w-64,'#faf9ec','center')
    label(p,'To Franklin Av',124,90,43,375)
    label(p,'To Prospect Park',721,90,43,374)
    for(const x of [124,721])label(p,'for transfer to',x,136,42,354)
    bullets(p,'S',600,120,52)
    bullets(p,'C',137,177,17)
    bullets(p,'BQ',737,177,17)
    for(const k of directions){
      p.save();p.translate(k<0?0:w,0);p.scale(-k,1)
      p.fillStyle='#f5f5ed'
      p.beginPath();p.moveTo(0,96);p.lineTo(76,96);p.lineTo(31,165);p.lineTo(0,165);p.fill()
      p.fillStyle='#151719';p.fillRect(11,105,22,19);p.fillRect(40,105,12,19)
      p.fillStyle='#f5f5ed';p.fillRect(59,143,36,9)
      p.beginPath();p.moveTo(48,147);p.lineTo(69,132);p.lineTo(69,162);p.fill();p.restore()
    }
  })
}

function placeDetails(ctx:BayContext){
  const {b,deck,north,f,y}=ctx
  const x=center(deck.left,deck.right)
  for(const offset of [-19.719,3.425,18.339]){
    const d=local(ctx,offset),u=north*(1.884),h=f+2.645
    b.box('rubber',d,u,h,.059,.587,3.464,0x121316)
    b.face(twoWays(b),d,u-north*.037,h,3.427,.565,-north*HALF)
    for(const t of directions)b.box('column',d+t*1.173,u,f+1.416,.055,2.847,.047,frame)
  }
  const d=local(ctx,26.188),u=x-north*.379,w=3.757
  const [a,z]=span(ctx,26.188,32.5)
  b.box('cement',center(a,z),u,center(f,y),w,y-f+.202,z-a,0xc1b597)
  b.box('base',d-north*.059,u,f+1.066,1.177,2.132,.143,0x66665a)
  b.box('cement',d-north*.149,u,f+1.066,1.056,2.043,.062,0xcabfac)
  for(let i=0;i<8;i++)b.box('steel',d-north*.189,u,f+.24+i*.039,.72,.026,.036,0x69695d)
  b.box('steel',d-north*.201,u+north*.432,f+.982,.058,.13,.074,iron)
  ctx.blocks.push({a,z,l:u-w/2,r:u+w/2})
  for(const j of [-5,-3,-1,1,3,5]){
    const v=local(ctx,j*4.572),wall=-north*6.098
    if(Math.abs(4.572*j+14.96)<2.75)continue
    b.box('column',v,wall,f+2.435,.098,.432,2.285,0x15191a)
    b.face(deck.panels.name,v,wall+north*.058,f+2.435,2.207,.393,north*HALF)
  }
}

export function prospectRoof(ctx:BayContext){
  platformCanopy(ctx)
  if(ctx.id==='D26'&&ctx.deck.uptown){
    approach(ctx,true)
    approach(ctx,false)
  }
}
export function prospectDetails(ctx:BayContext){
  platformEnds(ctx)
  if(ctx.id==='S03')placeDetails(ctx)
  else split(ctx)
}
