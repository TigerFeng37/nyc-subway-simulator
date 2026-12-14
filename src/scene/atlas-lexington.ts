// Lexington Av / 63 St has a shared island on each directional level.
// The four Third Avenue elevators form a continuous enclosure, separate
// from the porcelain-clad Lexington elevator and the stairs between trains.
import {HALF,PI,random,type Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {center,sharedPlan,slab} from './atlas-sas-layout.ts'
import {porcelainCover} from './atlas-sas-gallery.ts'
import {brushed,grille,panel} from './atlas-sas-surfaces.ts'
import {gateArrow,plate,label} from './union-signs.ts'

const iron=0x323232
const aluminum=0xb3b4ac
const steel=0x8d8f87
export const lexingtonRise=.487

// An original streetscape in tinted glass. The exposed beams and narrow
// lots read through the screen of joints and the aluminum mullions.
function cityPane(b:Batch,j:number){
  return plate(b,'atlas-lexington-glass-'+j,640,576,(p,w,h)=>{
    const rng=random(j+12)
    const warm=['#ba5c29','#ad762f','#bd7d2e','#d3a353']
    const light=['#914524','#b77a3e','#e1ad53','#f8bc5d']
    const sky=p.createLinearGradient(0,0,w,h)
    sky.addColorStop(0,warm[j]);sky.addColorStop(.85,light[j]);sky.addColorStop(1,'#6f4128')
    p.fillStyle=sky;p.fillRect(0,0,w,h)
    const line=(a:number,z:number,d:number,x:number,r:number,color:string)=>{
      p.lineWidth=r;p.strokeStyle=color;p.beginPath();p.moveTo(a,z);p.lineTo(d,x);p.stroke()
    }
    for(let i=0;i<6;i++){
      const x=i*121-21
      const top=27+rng()*124
      p.fillStyle=i%2?'#3017136c':'#2f190f4d';p.fillRect(x,top,119,418-top)
      for(let k=0;k<3;k++){
        p.fillRect(x-k*2,top-3*k,117+4*k,4)
        p.fillRect(x+21,top-26,14,19)
      }
      for(let y=top+15;y<411;y+=48){
        p.fillStyle='#180d0f62';p.fillRect(x,y-3,117,3)
        for(let k=0;k<4;k++){
          const u=x+k*28+8
          p.fillStyle=rng()>.12?'#2c100cd9':'#5b24186f'
          p.fillRect(u,y,17,34)
          p.fillStyle='#eda5559c'
          p.fillRect(u+1,y+14,15,2);p.fillRect(u+8,y,1,34);p.fillRect(u-2,y+34,21,3)
        }
      }
    }
    const mark='#281418d9'
    p.fillStyle='#4b1b154b';p.fillRect(0,440,w,131)
    for(let i=-1;i<6;i++){
      const x=i*129-27
      line(x,394,x+129,307,9,mark)
      line(x,307,x+129,394,7,mark)
      line(x,308,x,397,11,mark)
    }
    for(const y of [291,303,396,405])line(0,y,w,y,9,mark)
    for(const x of [108,493]){
      line(x,403,x,502,19,mark)
      for(const s of [-1,1])line(x,455,x+s*62,401,11,mark)
      line(x-18,507,x+18,507,10,mark)
    }
    for(let k=0;k<11;k++){
      const x=rng()*w,y=465+rng()*93
      p.fillStyle='#241318'
      p.beginPath();p.arc(x,y-35,5,0,2*PI);p.fill()
      p.fillRect(x-5,y-31,11,21)
      line(x,y-16,x-4,y,4,mark);line(x,y-16,x+5,y-1,4,mark)
    }
    const veil=p.createLinearGradient(0,0,w*.273,h)
    veil.addColorStop(0,'#ffdb7e00');veil.addColorStop(.63,'#ffde891d');veil.addColorStop(.75,'#fdf1df67')
    veil.addColorStop(.84,'#ffb6591c');veil.addColorStop(1,'#d7d2ae62')
    p.fillStyle=veil;p.fillRect(0,0,w,h)
    for(let i=0;i<1208;i++){
      p.fillStyle=rng()>.5?'#fddbbb2b':'#20182038'
      p.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng()*2)
    }
  })
}

function liftBank(ctx:BayContext,q:Opening){
  const {b,f,y,north,deck}=ctx
  const {a,z,l,r}=q,d=center(a,z),x=center(l,r)
  const top=y+lexingtonRise,w=r-l
  const motion=deck.level===1?'↑':'↓'
  const key=gateArrow(b,'3 Avenue & 63 Street',0,true)
  const skin=brushed(b)
  b.box('column',d,x,f-.019,w,.207,z-a+.02,0x514e49)
  b.box('column',d,x,top-.061,w,.147,z-a,iron)
  b.box('column',d,x,center(top,f),.196,top-f,z-a-.04,0x54504a)
  for(const s of [-1,1]){
    const v=d+s*((z-a)/2-.081)
    b.box('steel',v,x,center(top,f),w,top-f,.171,steel)
    b.box('base',v+s*.091,x,f+.149,w,.294,.078,iron)
    b.face(key,v+s*.096,x,f+2.562,2.19,.487,s>0?PI:0)
    const edge=s>0?r:l
    b.sweep(skin,a,z,[[edge,top],[edge,f+2.432],[edge-s*.074,f+2.346]],0xecebdc,2.4384)
    b.sweep('lamp',a,z,[[edge-s*.043,f+2.339],[edge-s*.196,f+2.339]],0xf6ebdd)
    b.sweep('base',a,z,[[edge,f+.031],[edge,f+.172]],iron)
    for(const u of [f+.19,f+2.311,f+2.914]){
      b.sweep('steel',a,z,[[edge+s*.029,u-.032],[edge+s*.029,u+.032]],aluminum)
    }
    b.sweep('base',a,z,[[edge+s*.026,f+2.963],[edge+s*.026,f+3.094]],0x272625)
  }
  const pitch=(z-a)/4
  for(let i=0;i<4;i++){
    const at=d+north*(i-1.5)*pitch
    const id='EL'+(440+i)
    const plateKey=plate(b,'atlas-lexington-'+id+'-'+deck.level,384,128,(p,w,h)=>{
      p.fillStyle='#121315';p.fillRect(0,0,w,h)
      label(p,id,w*.5,h*.55,98,w-22,'#f1f1f0','center')
    })
    const arrow=plate(b,'atlas-lexington-arrow-'+motion,128,128,(p,w,h)=>{
      p.fillStyle='#0c1112';p.fillRect(0,0,w,h)
      label(p,motion,w*.5,h*.54,119,w-22,'#85eda1','center')
    })
    const s=north*(i<2?1:-1)
    const door=s>0?r:l,pane=s>0?l:r
    // Each car has its own entrance and call button. The reverse face is
    // an amber street scene behind a screen of polished mullions.
    b.face(cityPane(b,i),at,pane-s*.012,f+1.255,pitch-.067,2.094,-s*HALF)
    for(let j=-2;j<=2;j++)b.box('steel',at+j*pitch/4,pane-s*.025,f+1.234,.059,2.144,.038,aluminum)
    b.box('glass',at,pane-s*.062,f+1.244,.016,2.134,pitch-.094,0xe2c697)
    b.box('steel',at,door-s*.871,f+1.147,.109,2.127,pitch-.07,steel)
    b.box('lamp',at,door-s*.55,f+2.183,.663,.021,pitch-.212,0xf5ecd6)
    b.box('rubber',at,door-s*.577,f+.092,1.041,.033,1.671,iron)
    for(const k of [-1,1]){
      b.box('steel',at+k*pitch*.321,door,f+1.187,.129,2.323,pitch*.358,aluminum)
      const u=at+k*.328
      b.box('glass',u,door-s*.061,f+1.183,.036,2.157,.643,0x729695)
      for(const v of [-.311,.311])b.box('steel',u+v,door-s*.055,f+1.203,.087,2.235,.036,0xd1ccc2)
      for(const h of [.171,1.021,2.239])b.box('steel',u,door-s*.055,f+h,.087,.124,.645,aluminum)
    }
    b.box('steel',at,door+s*.045,f+.103,.283,.062,1.363,aluminum)
    b.box('rubber',at+s*.867,door+s*.078,f+1.07,.033,.319,.159,iron)
    b.rod('strip',b.coord(at+s*.868,door+s*.098,f+1.121),b.coord(at+s*.868,door+s*.105,f+1.121),.062,0xffffff)
    b.box('rubber',at+s*.865,door+s*.082,f+1.727,.059,.268,.212,iron)
    b.face(arrow,at+s*.865,door+s*.118,f+1.727,.192,.226,s*HALF)
    b.face(plateKey,at-s*.921,door+s*.078,f+1.48,.289,.103,s*HALF)
    b.face(key,at,door+s*.011,f+2.636,2.093,.465,s*HALF)
    for(const dir of [-1,1]){
      const edge=dir>0?r:l
      if(i===0||i===3)b.face(deck.panels.name,at,edge+dir*.036,f+3.377,2.634,.463,dir*HALF)
      for(const k of [-1,1]){
        b.box('steel',at+k*pitch*.493,edge,f+1.982,.179,top-f,.057,0x999e9e)
      }
    }
  }
}

export function lexingtonCeiling(ctx:BayContext){
  const {b,y,plan:{a,z,left:l,right:r,rails}}=ctx
  const top=y+lexingtonRise
  const skin=brushed(b),mesh=grille(b)
  const holes=ctx.openings.filter(q=>q.opening!=='down')
  slab({a,z,l,r},holes,(start,end,u,v)=>{
    b.sweep(skin,start,end,[[u,top],[v,top]],0xada997,1.524)
    for(let j=1;l+j*1.524<r;j++){
      const x=l+j*1.524
      if(x<u+.02||x>v-.02)continue
      b.sweep('column',start,end,[[x-.017,top],[x-.013,top-.067],[x+.017,top-.067],[x+.017,top]],grey)
    }
    for(const k of [l,r]){
      if(k>=u&&k<=v)b.sweep('column',start,end,[[k,y-.03],[k,top]],0x635d55)
    }
  })
  for(let d=a+.91;d<z;d+=1.524){
    slab({a:d-.028,z:d+.028,l,r},holes,(start,end,u,v)=>{
      b.box('column',center(start,end),center(u,v),top-.039,v-u,.092,end-start,0x676056)
    })
  }
  for(const d of [a,z])b.box('column',d,center(l,r),center(y,top),r-l,top-y+.064,.218,0x494643)
  for(const x of rails){
    b.sweep(mesh,a,z,[[x-1.213,top],[x-1.213,y-.049],[x+1.094,y-.049],[x+1.094,top]],0x948d78,.984)
    for(const k of [-1,1])b.pipe('rubber',a,z,x+k*.813,y-.128,.051,0x555045)
  }
  for(const q of holes){
    for(const x of [q.l,q.r])b.sweep('steel',q.a,q.z,[[x,y-.02],[x,top]],0x827b6d)
    for(const d of [q.a,q.z])b.box('column',d,center(q.l,q.r),center(y,top),q.r-q.l,top-y,.046,0x67635f)
  }
}

const grey=0x746e64
function pillar(ctx:BayContext,d:number,x:number){
  const {b,f,y,blocks}=ctx
  const high=y+lexingtonRise,r=.253
  b.pole('steel',d,x,center(f,high),r,high-f,0xa7a294)
  for(const h of [.15,.377,1.209,2.52,3.446]){
    const lower=h<.2
    b.pole('steel',d,x,f+h,lower?.287:.258,lower?.294:.023,lower?0x817c71:0xd4cebf)
  }
  b.pole('column',d,x,y-.089,.284,.315,grey)
  b.face('shadow',d,x,f+.016,1.254,1.346,0,0xffffff,-HALF)
  blocks.push({a:d-.284,z:d+.284,l:x-.284,r:x+.284})
}

export function lexingtonDetails(ctx:BayContext){
  const {deck:{left,right,a,z,d},y,b,north}=ctx
  const mid=center(left,right)
  const skin=brushed(b),mesh=grille(b)
  const top=y+lexingtonRise
  for(const s of [-1,1]){
    const edge=s>0?left:right,x=edge+s*.462
    b.sweep(skin,a,z,[[x-.371,top],[x-.371,y-.183],[x-.229,y-.298],[x+.231,y-.298],
      [x+.367,y-.185],[x+.367,top]],0xa5a297,1.524)
    b.sweep('base',a,z,[[x-.23,y-.314],[x+.23,y-.314]],0x47453f)
    b.sweep('lamp',a,z,[[x-.186,y-.329],[x-.141,y-.385],[x+.132,y-.385],[x+.179,y-.329]],0xfff9ed)
    b.sweep(mesh,a,z,[[x+s*.373,y-.151],[x+s*.373,top]],0x87827a,.91)
    for(let t=a+.98;t<z;t+=1.524){
      b.box('column',t,x,y-.394,.498,.038,.035,steel)
      b.box('steel',t,x,y-.296,.718,.057,.098,aluminum)
    }
    // The stainless columns cluster by the west escalators and stairs.
    for(const offset of [-75,-70,-65,-60,-55,-49,-18,-13,19,24]){
      const at=d+north*offset,u=mid+s*(offset< -53?3.28:1.956)
      if(at<a+1||at>z-1||ctx.openings.some(q=>q.a<at+1.423&&q.z>at-1.423&&q.l<u+.33&&q.r>u-.33))continue
      pillar(ctx,at,u)
    }
  }
  const old=sharedPlan(b).lifts[0]
  if(old){
    const u=center(old.l,old.r)
    porcelainCover(ctx,u,old)
    const front=north>0?old.z:old.a
    for(const k of [-1,1]){
      const v=u+k*.974
      b.box(panel(b),front+north*.012,v,ctx.f+1.304,.452,2.604,.031,0xffffff)
      b.box('base',front+north*.038,v,ctx.f+.097,.477,.193,.042,iron)
    }
  }
  const bank=ctx.openings.find(q=>q.opening==='both')
  if(bank)liftBank(ctx,bank)
}
