// South Ferry after the 2017 reopening. Cream bands and the red hazard
// stripe across the tracks. The long black service fascia is separate
// from the higher name plates hung inside the platform lights.
import {platformHelpPoint} from './nyc-help-points.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Line} from './hub-plan.ts'
import {HALF,PI,type Batch,type ProfilePoint} from './geometry.ts'
import {drawBullet} from '../nyc-brand.ts'
import {litterBin} from './nyc-furniture.ts'
import {accessibility,arrow,label,plate} from './union-signs.ts'
import {across,along} from './nyc-sign-placement.ts'
import {registerSeats} from './commuter-platform.ts'
import {whitehallWall} from './ferry-whitehall.ts'
import {liftOffset} from './ferry-plan.ts'

const steel=0xa4a39d,cream=0xe6e2dc,carriage=0x93948c,black=0x141617
const center=({deck}:BayContext)=>(deck.left+deck.right)/2
const height=(x:number)=>4.114-.0417*x*x
const lit=0xf9fbff

function cladding(b:Batch){
  return plate(b,'ferry-track-wall',1664,896,(p,w,h)=>{
    p.fillStyle='#dad8d1';p.fillRect(0,0,w,h)
    p.fillStyle='#323338'
    const pitch=h/9
    for(let j=1;j<9;j++)p.fillRect(0,pitch*j-4.75,w,9.5)
    for(let j=0;j<8;j++){
      p.fillStyle='#777671';p.fillRect(j*w/8,0,1.8,h)
      p.fillStyle='#f3f0e9';p.fillRect(j*w/8+1.8,0,1.2,h)
    }
    const stripe=7.248*pitch
    for(let j=-1;j<=44;j++){
      p.save();p.translate(j*w/44,stripe+pitch*.49);p.transform(1,0,.654,-1,0,0)
      p.fillStyle='#bc1726';p.fillRect(0,0,w/92,pitch*.49);p.restore()
    }
    label(p,'South Ferry',w*.5,pitch*6.53,pitch*.72,w*.303,'#151719','center',600)
  })
}

export function ferryWall(_line:Line,ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id==='R27'){whitehallWall(ctx,x,s,a,z);return true}
  if(ctx.id!=='142')return false
  const {b,f,y}=ctx
  const key=cladding(b),n=22,pitch=(z-a)/n
  b.sweep('cement',a,z,[[x,-.43],[x,y+.287]],0x393736,2.438)
  b.box('rubber',(a+z)/2,x+s*.071,f-.846,.153,.846,z-a,black)
  for(let j=0;j<n;j++){
    const d=a+(j+.5)*pitch
    b.face(key,d,x+s*.118,f+1.556,pitch+.009,4.016,s*HALF)
  }
  b.box('steel',(a+z)/2,x+s*.184,y-.013,.24,.116,z-a,0x63625e)
  for(let j=0;j<=n;j++){
    const d=a+j*pitch
    b.box('column',d,x+s*.233,y-.19,.416,.273,.092,0x777771)
    b.box('base',d,x+s*.421,y-.154,.065,.318,.129,0x585a5a)
  }
  return true
}

// Split the rolled metal soffit at each stairwell. Both the curved shell
// and its louvres stop at the edges of the actual opening.
export function ferryVault(ctx:BayContext){
  const {b,deck:{a,z,left,right},f,plan,openings}=ctx,x=center(ctx)
  const cuts=[...new Set([a,z,...openings.flatMap(o=>[o.a,o.z])])].sort((u,v)=>u-v)
  const shell=(a:number,z:number,l:number,r:number)=>{
    if(r-l<.006)return
    const count=Math.ceil((r-l)/.37)
    const profile:ProfilePoint[]=[]
    for(let i=0;i<=count;i++){
      const u=l+(r-l)*i/count
      profile.push([u,f+height(u-x),1.151-.018*(u-x)**2])
    }
    b.sweep('base',a,z,profile,0xc6c7c7,2.43)
    for(const k of [-1,0,1]){
      const u=x+k*2.194
      if(u<=l+.122||u>=r-.122)continue
      const h=f+height(u-x)
      b.box('column',(a+z)/2,u,h-.034,.221,.083,z-a,0x424445)
      for(const step of [-1.5,-.5,.5,1.5])b.box('steel',(a+z)/2,u+step*.055,h-.081,.027,.076,z-a,steel)
    }
    let d=ctx.deck.d+Math.ceil((a-ctx.deck.d)/2.4384)*2.4384
    for(;d<z-.018;d+=2.4384){
      const arc=profile.map(([v,y])=>[v,y-.017] as ProfilePoint)
      b.sweep('column',d-.009,d+.009,arc,0x776d68)
    }
  }
  for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i]
    if(hi-lo<.001)continue
    let l=left
    const holes=openings.filter(o=>o.a<hi-.001&&o.z>lo+.001).sort((p,q)=>p.l-q.l)
    for(const o of holes){shell(lo,hi,l,o.l);l=o.r}
    shell(lo,hi,l,right)
  }
  for(const o of openings){
    for(const u of [o.l,o.r]){
      const top=f+height(u-x)
      b.box('base',(o.a+o.z)/2,u,(ctx.y+top)/2,.06,top-ctx.y+.05,o.z-o.a,cream)
    }
    for(const d of [o.a,o.z]){
      b.box('base',d,(o.l+o.r)/2,f+3.879,o.r-o.l,.599,.081,cream)
    }
  }
  for(const k of [-1,1]){
    const u=k>0?right:left,w=k>0?plan.right-u:u-plan.left,h=f+height(u-x)
    b.box('base',(a+z)/2,u+k*w/2,h+.135,w,.277,z-a,0xbbb9b0)
    for(let d=a+.611;d<z;d+=2.4384)b.box('column',d,u+k*w*.5,h-.079,w,.15,.105,carriage)
  }
}

function track(b:Batch,num:number){
  return plate(b,'ferry-track-'+num,392,196,(p,w,h)=>{
    p.fillStyle='#141419';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,22,w,2)
    label(p,'Track '+num,6,83,81,w-14)
  })
}

function service(b:Batch){
  return plate(b,'ferry-local',1140,264,(p,w,h)=>{
    p.fillStyle='#101114';p.fillRect(0,0,w,h)
    drawBullet(p,'1',97,119,83)
    label(p,'Van Cortlandt Pk-',203,52,76,w-220)
    label(p,'242 Street',203,129,76,w-220)
    label(p,'all times',203,205,63,w-220)
  })
}

function liftDirection(b:Batch,sign:number){
  return plate(b,'ferry-lift-direction-'+sign,800,215,(p,w,h)=>{
    p.fillStyle='#101114';p.fillRect(0,0,w,h)
    const k=sign>0?6:208
    arrow(p,sign>0?w-94:94,h/2,84,sign)
    accessibility(p,k+97,111,87)
    label(p,'Elevator',k+209,112,89,w-424)
  })
}

function serviceRail(ctx:BayContext,s:number){
  const {b,f,deck:{left,right,d:origin,a,z},north}=ctx
  const x=(s>0?left:right)+s*.362
  const h=f+2.936
  const outside=x-.132*s
  const span=z-a,m=(a+z)/2
  b.box('steel',m,x,h+.284,.726,.171,span,steel)
  b.box('rubber',m,x,h,.245,.414,span,black)
  b.box('steel',m,x,h-.232,.292,.057,span,carriage)
  b.box('base',m,x,h-.267,.252,.031,span,cream)
  for(let j=0;j<108;j++){
    const d=a+(j+.5)*span/108
    b.box('lamp',d,x,h-.285,.176,.026,1.337,lit)
    b.face('reflection',d,x,h-.302,.442,1.543,0,lit,HALF)
    const u=x+s*.136
    if(!(j%2)){
      b.box('steel',d,u,f+3.431,.21,.509,.119,steel)
      b.box('column',d,u,h+.414,.278,.101,.162,black)
    }
  }
  const key=service(b)
  const tag=plate(b,'ferry-suspended-name',1272,218,(p,w,h)=>{
    p.fillStyle='#0c0d10';p.fillRect(0,0,w,h)
    p.fillStyle='#fffcf8';p.fillRect(0,24,w,2)
    label(p,'South Ferry',12,117,175,w-24)
  })
  for(let i=-6;i<=6;i++){
    const offset=i*12.192,d=origin+north*offset
    // Seen from the car, the smaller arrow follows the same EL731
    // in either direction of travel. Track 1 is physically west.
    const side=Math.sign((offset+2.762-liftOffset)*north*s)
    b.face(key,d,outside,h,1.713,.397,-s*HALF)
    b.face(key,d,x+s*.132,h,1.713,.397,s*HALF)
    if(i%2===0||i===-3){
      b.face(liftDirection(b,side),d+north*2.762,outside,h,1.442,.386,-s*HALF)
      b.face(liftDirection(b,-side),d+north*2.762,x+s*.132,h,1.442,.386,s*HALF)
    }
    along(b,{d,x:x+s*1.024,width:2.352,height:.407,roof:f+3.91,floor:f,clearance:2.839},tag,s,true)
  }
}

function pier(ctx:BayContext,d:number){
  const {b,f,blocks}=ctx,x=center(ctx)
  b.box('base',d,x,f+2.042,.854,4.084,1.137,cream)
  b.box('steel',d,x,f+.097,.882,.196,1.165,0x756e65)
  for(const k of [-1,1]){
    for(const s of [-1,1]){
      b.box('steel',d+k*.561,x+s*.418,f+2.035,.042,4.07,.052,carriage)
      b.box('column',d+k*.522,x+s*.428,f+2.035,.013,4.07,.011,0x686768)
    }
    const edge=x+k*.428
    b.box('steel',d,edge+k*.077,f+2.369,.201,.151,1.011,steel)
    b.box('base',d,edge+k*.122,f+2.767,.201,.724,.996,0xf6f2e9)
    for(const s of [-1,1])b.box('lamp',d+s*.504,edge+k*.108,f+2.815,.187,.809,.036,lit)
    b.box('lamp',d,edge+k*.225,f+2.838,.027,.862,.983,0xf2f6ff)
    b.face('reflection',d,edge+k*.259,f+2.914,1.631,1.709,k*HALF,lit)
    b.box('steel',d,edge+k*.171,f+2.417,.218,.043,1.011,steel)
    b.face('reflection',d,edge+k*.405,f+3.937,2.287,1.721,0,lit,HALF)
  }
  blocks.push({a:d-.588,z:d+.588,l:x-.443,r:x+.443})
}

function bench(ctx:BayContext,d:number){
  const {b,f,blocks}=ctx,x=center(ctx)
  for(const k of [-1,1]){
    registerSeats(b,d,x+k*.327,-k)
    for(let i=0;i<5;i++){
      b.box('steel',d,x+k*(.097+i*.102),f+.436,.081,.059,2.34,0x999b97)
      b.box('steel',d,x+k*.062,f+.573+i*.104,.038,.084,2.34,0xa8aba9)
    }
    for(let i=0;i<4;i++){
      const u=d+(i-1.5)*.78
      b.box('chrome',u,x+k*.296,f+.398,.421,.133,.061,steel)
      b.box('column',u,x+k*.158,f+.231,.105,.446,.124,0x656965)
      b.box('steel',u,x+k*.267,f+.639,.435,.053,.047,steel)
      b.box('steel',u,x+k*.457,f+.551,.035,.198,.045,steel)
    }
  }
  blocks.push({a:d-1.215,z:d+1.215,l:x-.594,r:x+.594})
}

export function ferryColumns(ctx:BayContext){
  const {b,f,deck:{d:origin,panels},openings,north,blocks}=ctx
  const x=center(ctx),at=(offset:number)=>origin+north*offset
  for(const k of [-1,1])serviceRail(ctx,k)
  for(let i=-12;i<=12;i++){
    const d=at(6.096*i)
    if(openings.some(q=>d>q.a-2.12&&d<q.z+2.12))continue
    pier(ctx,d)
  }
  for(const offset of [9.144,27.432,45.72])bench(ctx,at(offset))
  platformHelpPoint(ctx,at(15.24))
  for(const offset of [-3.048,39.624]){
    const d=at(offset)
    litterBin(b,d,x,f)
    blocks.push({a:d-.343,z:d+.343,l:x-.341,r:x+.341})
  }
  for(const offset of [-49.081,3.578,33.528]){
    across(b,{d:at(offset),x,floor:f,roof:f+4.09,width:2.338,height:.455},panels.clock,panels.clockReverse,true)
  }
  for(const q of openings){
    // Tall steel brackets connect the suspended stair blades to
    // the arched shell where it rises above a flat shaft reveal.
    if(q.rise){
      const k=q.ascent!,d=(k>0?q.a:q.z)-k*.284,w=Math.min(2.769,q.r-q.l-.057)
      for(const s of [-1,1]){
        const u=(q.r+q.l)/2+s*w*.394
        const gap=height(u-x)-3.61
        b.box('column',d,u,ctx.y+gap/2,.046,gap+.046,.056,0x353738)
      }
    }
    if(q.motor!==undefined||!q.rise)continue
    const k=q.ascent!,d=k>0?q.a:q.z
    for(const s of [-1,1]){
      const u=(s>0?q.r:q.l)+s*.132
      if(openings.some(o=>o!==q&&o.l<u+.15&&o.r>u-.15&&o.a<d+.26&&o.z>d-.26))continue
      b.box('base',d,u,f+1.893,.234,3.786,.298,cream)
      b.box('steel',d-k*.154,u,f+.122,.24,.244,.051,steel)
      blocks.push({a:d-.157,z:d+.157,l:u-.128,r:u+.128})
      const trackNumber=s*north>0?4:1
      b.box('base',d+.507*k,u,f+1.73,.259,3.46,.738,cream)
      b.face(track(b,trackNumber),d+.509*k,u+s*.139,f+1.62,.579,.282,s*HALF)
      blocks.push({a:d+.503*k-.373,z:d+.503*k+.373,l:u-.132,r:u+.132})
    }
  }
  for(const d of [ctx.deck.a,ctx.deck.z]){
    b.box('base',d,x,f+4.014,7.713,.914,.187,cream)
    b.face('shadow',d,x,f+.025,5.4,1.184,0,0xffffff,-PI/2)
  }
}
