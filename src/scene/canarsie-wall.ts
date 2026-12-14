import {type Batch,HALF,PI,tint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {canarsieBand,canarsieName,mosaicWay} from './canarsie-ceramic.ts'
import {vestibuleCuts} from './canarsie-vestibule.ts'
import {porcelain} from './bmt-ceramic.ts'
import {trackChevrons} from './irt-surfaces.ts'

const tile=.1524,pitch=4.1148,iron=0x3f3c37
const mean=(a:number,z:number)=>(a+z)/2
const width=(b:Batch,a:number,z:number,x:number)=>b.coord(a,x,0).distanceTo(b.coord(z,x,0))
const mod=(n:number,m:number)=>(n%m+m)%m

// The terminus has two maroon tile stripes separated by a white course.
// Every other panel contains a physical wall recess interrupting the sill.
function eighth(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck}=ctx
  const porcelainKey=porcelain(b),maroon=0x771e2a,green=0x204333
  const step=15*tile,base=f+tile*9,cap=f+tile*19
  const trim=f+tile*13
  const marked=canarsieBand(b,'L01'),plain=canarsieBand(b,'L01',false)
  const glow=(d:number)=>.95+.24*Math.sin(PI*(d-deck.d)/4.572)**2
  b.sweep(porcelainKey,a,z,[[x,base,1.22],[x,cap,.72],[x,y,.59]],0xfff9f4,12*tile,1,undefined,glow)
  for(const [h,w,tone] of [[trim-.073,.073,green],[trim+.535,.073,green],[cap,.076,maroon]]){
    b.sweep(porcelainKey,a,z,[[x+s*.006,h],[x+s*.006,h+w]],tone,12*tile)
  }
  const full=(start:number,end:number)=>{
    b.sweep('cement',start,end,[[x,-.42,.3],[x,f]],0x4b443c)
    b.sweep(porcelainKey,start,end,[[x,f,.64],[x,f+.53,1.14],[x,base,1.22]],0xfff9f4,12*tile,1,undefined,glow)
    trackChevrons(ctx,start,end,x,s)
  }
  let last=a
  for(let i=Math.ceil((a-deck.d)/step-.5);;i++){
    const center=deck.d+i*step,lo=center-step/2,hi=center+step/2
    if(lo>z)break
    if(lo>a+.24&&lo<z-.24)for(const k of [-1,1]){
      const d=lo+k*tile
      b.box('paint',d,x+s*.017,f+19*tile/2,.019,19*tile,tile-.002,maroon)
      // Carry the grout joints through the two glazed vertical stripes.
      b.sweep(porcelainKey,d-tile/2,d+tile/2,[[x+s*.029,f],[x+s*.029,cap]],maroon,12*tile)
    }
    if(lo<a||hi>z)continue
    const niche=i%2===0
    b.face(niche?marked:plain,center,x+s*.013,trim+.268,
      width(b,lo+1.5*tile,hi-1.5*tile,x)+.003,.54,s*HALF)
    if(!niche)continue
    const u=center-3*tile,v=center+3*tile,back=x-s*.325
    full(last,u)
    b.sweep('cement',u,v,[[back,-.42,.3],[back,f]],0x514945)
    b.sweep(porcelainKey,u,v,[[back,f,.54],[back,f+.89,.87],[back,base,.44]],0xf4eee6,12*tile)
    for(const d of [u,v]){
      b.box('cement',d,(back+x)/2,f*.5,.343,f,.031,0x5a5249)
      b.box('tile',d,(back+x)/2,(f+base)*.5,.337,base-f,.026,0xc4b7a4)
      b.box('steel',d,x+s*.008,mean(f,base),.016,base-f,.024,0xc5bcaa)
    }
    b.box('cement',center,(back+x)*.5,f-.052,.35,.105,6*tile+.024,0xa69e90)
    b.box('column',center,(back+x)*.5,base-.018,.341,.039,6*tile+.024,0x73675c)
    last=v
  }
  full(last,z)
  const pipe=x+s*.129
  b.sweep('rubber',a,z,[[pipe,y-.518],[pipe+s*.071,y-.518],[pipe+s*.071,y-.643],[pipe,y-.643]],0x292525)
  for(let d=a+.24;d<z;d+=step*2){
    b.box('steel',d,pipe,y-.57,.278,.049,.062,iron)
    b.box('steel',d,pipe+s*.049,y-.42,.073,.346,.041,iron)
  }
}

// At Bedford the brown mosaic sits high, broken into short panels by
// closely spaced riveted girders. The sill runs across their lower ends.
function bedford(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck}=ctx
  const step=14*tile,top=f+2.743
  const marked=canarsieBand(b,'L08'),plain=canarsieBand(b,'L08',false)
  const glow=(d:number)=>.91+.25*Math.sin(PI*(d-deck.d)/step)**2
  b.sweep('liner',a,z,[[x,-.42,.3],[x,f+.14,.72]],0x48423d)
  b.sweep(porcelain(b),a,z,[[x,f,.42],[x,f+.64,1.12],[x,f+1.68,1.22],[x,top,.73]],
    0xfff7ec,12*tile,.673,undefined,glow)
  b.sweep('cement',a,z,[[x,top,.61],[x,y,.41]],0x625447,1.6)
  b.sweep('paint',a,z,[[x+s*.014,top-.569],[x+s*.014,top-.462]],0x986d46)
  for(let i=Math.ceil((a-deck.d)/step);;i++){
    const d=deck.d+i*step,end=d+step
    if(d>z)break
    const shade=tint(iron,1+.11*Math.sin(i*4.63)),h=f+.154
    b.box('column',d,x+s*.096,mean(h,y),.151,y-h,.086,shade)
    b.box('column',d,x+s*.17,mean(h,y),.024,y-h,.177,shade)
    b.box('column',d,x+s*.161,top+.057,.059,.224,.225,shade)
    for(const k of [-1,1]){
      b.box('steel',d+.052*k,x+s*.202,top+.026,.023,.03,.028,0x524837)
      b.box('paint',d+.12*k,x+s*.014,mean(h,top),.021,top-h,.083,0x906c46)
    }
    if(end>z)continue
    const u=mean(d,end)
    b.face(i%2?marked:plain,u,x+s*.031,top-.234,width(b,d,end,x)-.118,.47,s*HALF,
      tint(0xfff8ed,.72+.08*Math.cos(i*1.4)))
    if(mod(i,8)===3){
      // A patch of darker replacement tile under the B, five courses
      // wide, survives on some panels beyond the central lamp bank.
      b.sweep(porcelain(b),u-2.5*tile,u+2.5*tile,[[x+s*.009,f+.914,.44],
        [x+s*.009,f+1.23,1.06],[x+s*.009,f+1.676,.73]],0xc4b8a2,12*tile)
    }
  }
}

function pipe(ctx:BayContext,d:number,x:number,s:number){
  const {b,f,y}=ctx,red=0x943329,shaft=x+s*.123,top=y-.34
  const bottom=f+.084
  b.pole('paint',d,shaft,mean(bottom,top),.047,top-bottom,red)
  for(const h of [f+.19,f+1.07,f+2.18,top-.174]){
    b.pole('paint',d,shaft,h,.068,.067,red)
    b.box('steel',d,x+s*.066,h,.119,.031,.151,iron)
  }
  const reach=1.29
  b.rod('paint',b.coord(d,shaft,top),b.coord(d,x+s*reach,top),.05,red)
  for(const u of [.24,.71,reach])b.box('paint',d,x+s*u,top,.063,.137,.14,red)
  b.box('steel',d,shaft,f+.942,.178,.953,.527,0x6c6d68)
  b.box('paint',d,shaft+s*.098,f+.947,.026,.895,.487,0x999b94)
  b.box('steel',d+.164,shaft+s*.123,f+.942,.021,.166,.029,iron)
}

function ads(ctx:BayContext,d:number,x:number,s:number,i:number){
  const {b,f}=ctx
  b.box('column',d,x+s*.045,f+1.344,.091,1.489,2.954,0x212021)
  for(const k of [-1,1]){
    const v=d+k*.731
    b.box('steel',v,x+s*.097,f+1.344,.019,1.444,1.435,0x9b9b96)
    b.face('ad'+mod(i+(k>0?2:1),4),v,x+s*.112,f+1.344,1.396,1.384,s*HALF)
  }
  b.box('steel',d,x+s*.111,f+2.078,.041,.026,2.953,0x292829)
}

function side(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,deck,id,f,y,north}=ctx
  const tileKey=porcelain(b),first=id==='L06'
  const bottom=f+(first?.253:.349),top=bottom+14*tile
  const glow=(d:number)=>1+.28*Math.cos(PI*(d-deck.d)/4.572)**2
  b.sweep('cement',a,z,[[x,f,.48],[x,bottom,.86]],first?0x898981:0x635f58,1.33)
  if(!first)b.sweep(tileKey,a,z,[[x+s*.017,f+.237],[x+s*.017,bottom]],0xd18c32,12*tile)
  b.sweep(tileKey,a,z,[[x,bottom,.8],[x,f+.81,1.16],[x,f+1.71,1.2],[x,top+.474,.95]],
    0xfffcf7,12*tile,.91,undefined,glow)
  b.sweep('cement',a,z,[[x,top+.474,.69],[x,y,.44]],first?0x9d9387:0x736758)
  // Center a monogram beneath the beam, and trim the last panel to its
  // jamb instead of extending the frieze across a portal or an exit.
  const frieze=canarsieBand(b,id),tablet=canarsieName(b,id)
  const bays=Math.max(1,Math.round((z-a)/pitch)),step=(z-a)/bays
  b.sweep('paint',a,z,[[x+s*.007,top-.011],[x+s*.007,top+.48]],first?0x797558:0x81603d)
  for(let i=0;i<bays;i++){
    const lo=a+i*step,hi=lo+step,d=mean(lo,hi)
    b.face(frieze,d,x+s*.028,top+.235,width(b,lo,hi,x)+.008,.47,s*HALF)
  }
  const fits=(d:number,w:number)=>d>=a+w*.5+.189&&d<=z-w*.5-.189&&
    !ctx.openings.some(q=>d+w*.5+.25>q.a&&d-w*.5-.25<q.z&&x>q.l-.35&&x<q.r+.35)
  for(let i=-10;i<=10;i++){
    const offset=i*pitch*2,d=deck.d+north*offset
    if(!fits(d,3.71)||offset>55)continue
    if(first&&i===6){
      b.face(mosaicWay(b,id,north*s),d,x+s*.026,f+1.913,1.524,.458,s*HALF)
    }else if(i%2===0){
      const w=first?20*tile:24*tile
      b.face(tablet,d,x+s*.026,top-3.5*tile,w,5*tile,s*HALF)
      if(!first&&offset>43)b.face(mosaicWay(b,id,0),d,x+s*.026,top-7.71*tile,3.068,.152,s*HALF)
    }else ads(ctx,d,x,s,i)
    if(first&&mod(i,4)===1&&fits(d+3.442*north,.73))pipe(ctx,d+3.442*north,x,s)
  }
  if(!first)return
  for(let d=a+.83;d<z;d+=6.096){
    b.box('steel',d,x+s*.016,f+.349,.031,.117,.106,0x86807c)
    b.box('rubber',d,x+s*.034,f+.352,.017,.056,.044,iron)
  }
}

export function canarsieWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id==='L01')return eighth(ctx,x,s,a,z)
  if(ctx.id==='L08')return bedford(ctx,x,s,a,z)
  if(ctx.id==='L10'){
    let start=a
    for(const q of vestibuleCuts(ctx)){
      if(q.z<=a||q.a>=z)continue
      if(q.a>start)side(ctx,x,s,start,q.a)
      start=q.z
    }
    if(start<z)side(ctx,x,s,start,z)
  }else side(ctx,x,s,a,z)
}
