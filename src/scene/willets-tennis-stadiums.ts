import {asheNorth,armstrongPromenade} from './willets-tennis-fronts.ts'
import {random,tint} from './geometry.ts'
import {TennisBatch,band,brick,court,cream,iron,octagon,skin,steel,type Point,type XY} from './willets-tennis-shell.ts'

const ft=.3048
const between=(a:XY,b:XY,t:number):XY=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const at=(p:XY,y:number):Point=>[p[0],y,p[1]]
const white=0xe8ebeb

// Roof panels park over the two long sides. Their arched noses remain
// distinct from the fixed perimeter when seen from the elevated line.
function barrel(b:TennisBatch,cx:number,cz:number,x0:number,x1:number,d:number,
    lip:number,crown:number,depth:number,painted:boolean){
  const steps=18,width=x1-x0,segments=4
  const point=(u:number,v:number):Point=>[cx+x0+width*u,
    lip+(crown-lip)*(1-v*v)+.45*Math.sin(u*Math.PI)-
      (painted?2.2*Math.abs(x0+width*u-38.1*Math.sign(x1))/width*v*v:0),cz+d*v]
  for(let i=0;i<steps;i++){
    const t=i*2/steps-1,q=(i+1)*2/steps-1
    for(let j=0;j<segments;j++){
      const u=j/segments,v=(j+1)/segments
      b.panel(point(u,t),point(v,t),point(v,q),point(u,q),i%2?white:0xf2f3f3,skin.roof)
    }
    for(const u of [0,1]){
      const p=point(u,t),r=point(u,q)
      const a:Point=[p[0],p[1]-depth,p[2]],c:Point=[r[0],r[1]-depth,r[2]]
      if(painted&&u===(x1>0?1:0))b.panel(a,c,r,p,0xd1d8dc,skin.roof)
      else{
        b.spar(a,c,.26,cream)
        b.spar(i%2?p:a,i%2?c:r,.21,cream)
      }
      b.spar(p,r,.192,0xd1d6d9)
    }
  }
  for(const s of [-1,1]){
    const p=point(0,s),q=point(1,s)
    b.panel([p[0],p[1]-depth,p[2]],[q[0],q[1]-depth,q[2]],q,p,0xc1cacc,skin.roof)
    b.spar(p,q,.22,cream)
    const deck=lip-(painted?5.77:3.12)
    for(let i=0;i<8;i++){
      const a=point(i/8,s),c=point((i+1)/8,s)
      b.spar([a[0],deck,a[2]],[c[0],c[1]-depth,c[2]],.228,cream)
    }
    b.spar([p[0],deck,p[2]],[q[0],deck,q[2]],.27,iron)
  }
}

function asheCanopy(b:TennisBatch){
  const rim=octagon(0,0,79.15,79.15,39.42),opening=125*ft
  const edge=octagon(0,0,opening,opening,.53)
  const y=4.18+150*ft
  for(let i=0;i<8;i++){
    const j=(i+1)%8,corner=i%2===1,along=corner?8:13
    const point=(u:number,v:number):Point=>{
      const a=between(rim[i],rim[j],u),c=between(edge[i],edge[j],u)
      const h=v*(5.43+(corner?0:5.5*(1-(2*u-1)**2)))+Math.sin(v*Math.PI)*.62
      return at(between(a,c,v),y+h)
    }
    for(let k=0;k<along;k++){
      const u=k/along,v=(k+1)/along
      for(let n=0;n<4;n++){
        const a=n/4,c=(n+1)/4
        if(i===0||i===4){
          b.panel(point(u,a),point(v,a),point(v,c),point(u,c),0xdfe4e5,skin.end,1-v,c,1-u,a)
          // The painted exterior has a separate unmarked inner liner.
          const liner=(u:number,v:number):Point=>{
            const [x,h,z]=point(u,v)
            return [x,h-.181,z]
          }
          b.panel(liner(u,a),liner(v,a),liner(v,c),liner(u,c),0xb3b7b6,skin.roof)
        }else b.panel(point(u,a),point(v,a),point(v,c),point(u,c),0xdfe4e5,skin.roof)
      }
      const p=point(u,0),r=point(v,0),a:Point=[p[0],y-1.38,p[2]],c:Point=[r[0],y-1.38,r[2]]
      b.panel(a,c,r,p,0x505b61)
      b.spar(p,r,.36,0x9da8a9)
      b.spar(a,c,.33,steel)
      const anchor=point(u,.48)
      anchor[1]-=.46
      b.spar(a,anchor,.32,steel)
      const q=point(u,.15),t=point(v,.15)
      b.spar([q[0],y-2.02,q[2]],[t[0],y-2.02,t[2]],.25,steel)
      b.spar([q[0],y-2.02,q[2]],[t[0],t[1]-.39,t[2]],.237,iron)
      if(!corner)b.spar(point(u,1),point(v,1),.34,0xc9cecb)
      if(k%2===0){
        const [x,,z]=point(u,.18)
        b.block(skin.lamp,x,y-2.33,z,1.62,.91,1.62,0xc1cad1)
      }
    }
    // Eight three-legged supports stand outside the original bowl.
    const foot=at(rim[i],3.91)
    b.spar(foot,point(0,0),1.12,steel,true)
    b.spar(foot,point(.39,0),.93,steel,true)
    b.spar(at(rim[j],3.91),point(.61,0),.93,steel,true)
    b.block('base',foot[0],5.03,foot[2],2.28,2.63,2.28,0x5b6162)
  }
  for(const s of [-1,1]){
    barrel(b,0,0,s>0?opening: -76.45,s>0?76.45: -opening,39.42,
      y+5.94,4.18+205*ft-.45,3.11,true)
    const z=s*48
    b.spar([0,57.6,z],[0,68.4,z],.186,0x97958e)
    b.block('red',0,68.44,z,.29,.29,.29)
  }
}

export function arthurAshe(b:TennisBatch){
  const rng=random(1997)
  const base=octagon(0,0,63.8,63.8,25.7),lip=octagon(0,0,52,52,23.8)
  const upper=octagon(0,0,69.25,69.25,29.4),rim=octagon(0,0,70,70,29.6)
  const inner=octagon(0,0,21.2,27.8,9)
  b.block('base',0,2.015,0,164,4.03,166,0x978986)
  band(b,base,1,base,21.89,brick)
  band(b,base,21.89,lip,21.89,0x584d44)
  band(b,lip,21.89,upper,37.61,0xd2ccbd,skin.soffit,2)
  band(b,upper,37.61,rim,38.84,iron)
  const club=octagon(0,0,48,48,21),seats=octagon(0,0,67,67,27.2)
  band(b,inner,4.34,club,21.89,0xdbddef,skin.seats,2)
  band(b,club,21.89,seats,37.35,0x65718b,skin.seats,2)
  band(b,seats,37.35,upper,37.61,iron)
  b.floor(0,0,48,59,4.17,0x3d5645);court(b,0,0,4.25)
  for(let i=0;i<8;i++){
    const j=(i+1)%8,n=i%2?6:12
    for(let k=0;k<n;k++){
      const u=k/n,v=(k+1)/n
      const a=between(base[i],base[j],u+.18/n),c=between(base[i],base[j],v-.18/n)
      for(const t of [a,c]){t[0]*=1.005;t[1]*=1.005}
      for(const h of [5.08,9.32,13.56,17.8]){
        const lit=rng()<.59
        b.panel(at(a,h),at(c,h),at(c,h+3.03),at(a,h+3.03),
          tint(lit?0xbeced4:0x76848c,(h<13?.52:.77)+.46*rng()),lit?skin.glass:skin.shade)
      }
      const pier=between(base[i],base[j],u)
      b.spar(at([pier[0]*1.002,pier[1]*1.002],4),at([pier[0]*1.002,pier[1]*1.002],22.3),.493,0x713b32)
      const p=between(lip[i],lip[j],u),q=between(upper[i],upper[j],u)
      const lower=at([p[0]*1.026,p[1]*1.026],21.99)
      const top=at([q[0]*1.017,q[1]*1.017],37.83)
      b.spar(lower,top,.52,steel)
      b.spar(top,at(between(base[i],base[j],v),22),.299,iron)
      if(k%2===0)b.spar(at(between(base[i],base[j],u),22),top,.286,steel)
    }
    for(const h of [4.88,9.12,13.36,17.6]){
      const a=base[i],c=base[j]
      b.spar(at([a[0]*1.006,a[1]*1.006],h),at([c[0]*1.006,c[1]*1.006],h),.22,0x9a8579)
    }
    b.spar(at(base[i],22.09),at(base[j],22.09),.59,0x665c50)
    b.spar(at(rim[i],38.86),at(rim[j],38.86),.338,steel)
    b.spar(at(rim[i],39.89),at(rim[j],39.89),.144,steel)
  }
  asheNorth(b)
  asheCanopy(b)
}

const ax=176,az=-61
export function louisArmstrong(b:TennisBatch){
  const w=54.7,d=39.52,grade=3.23,top=grade+124*ft
  const lower=octagon(ax,az,52.7,37.6,8)
  const inner=octagon(ax,az,18.96,23.81,7),upper=octagon(ax,az,49.1,35.8,12)
  b.block('base',ax,1.56,az+3,119,3.12,100,0x8a7368)
  band(b,lower,1.74,lower,13,0x6d493c)
  band(b,inner,3.46,upper,30.7,0xcfcee1,skin.seats,2)
  b.floor(ax,az,40,49,3.35,0x3d5645);court(b,ax,az,3.41)
  for(const s of [-1,1]){
    const z=az+s*d
    // North and south ends breathe through a field of fired clay blades.
    for(let i=0;i<6;i++){
      const left=ax-w+2*w*i/6,right=left+2*w/6
      b.panel([left,13.47,z],[right,13.47,z],[right,36.67,z],[left,36.67,z],white,skin.fins)
      b.block('base',left,25.16,z,.21,23.54,.225,0xada9a0)
      b.block(skin.lamp,left+4.65,13.16,z,1.23,.299,.53,0xd4c7af)
    }
    b.block('base',ax,19.78,z,2*w,.35,.45,0x9f9589)
    b.block('base',ax,36.96,z,2*w+.2,.83,.65,0x9ba3a6)
    b.block('base',ax,13.38,z,2*w,.53,.51,0x9b8f83)
    b.block('base',ax,37.92,z,2*w,.13,.14,iron)
    for(let i=0;i<=22;i++){
      const x=ax-w+2*w*i/22
      b.block('base',x,37.67,z,.097,.67,.095,iron)
      if(i%2===0)b.block('base',x,6.5,z,.56,13,.61,0x8e8e86)
    }
    const rail=az+s*36.45
    for(let i=0;i<28;i++){
      const x=ax-w+2*w*i/28,a=x+2*w/28
      b.spar([x,i%2===0?36:38,rail],[a,i%2===0?38:36,rail],.195,cream)
    }
    b.block('base',ax,38,rail,2*w,.25,.29,cream)
    const x=ax+s*w
    const p:Point=[x,13.47,az-36.8],q:Point=[x,13.47,az+36.8]
    b.panel(p,q,[x,33.83,q[2]],[x,33.83,p[2]],0xc1c1b7,skin.soffit)
    for(let i=0;i<12;i++){
      const z0=az-36.6+i*6.1,z1=z0+6.1
      b.spar([x,32.83,z0],[x,37.13,z1],.32,cream)
      b.spar([x,37.13,z0],[x,32.83,z1],.32,cream)
      b.block('base',x,23.57,z0,.36,19.5,.37,cream)
    }
    const front=x+s*.46
    for(const h of [3.42,8.41]){
      b.panel([front,h,az-34.7],[front,h,az+34.7],[front,h+4.35,az+34.7],[front,h+4.35,az-34.7],
        0x878e8b,h<7?skin.shade:skin.glass,16)
      b.block('base',x,h+4.72,az,.75,.78,72,0x817970)
    }
    for(let i=-4;i<=4;i++)b.block('base',front,8.19,az+i*8.58,.74,10.3,.63,0x969793)
    // End return panels close the louver screens against the side walls.
    for(const side of [-1,1]){
      const a=az+side*36.6,end=az+side*d
      b.panel([x,13.38,a],[x,13.38,end],[x,36.78,end],[x,36.78,a],0x68433a)
      b.panel([front,7.64,a],[front,7.64,end+side*8.61],[front,22.44,end+side*8.61],
        [front,22.44,a],0xd5b7ab,skin.clay,1.45)
    }
    for(const h of [32.83,37.13])b.block('base',x,h,az,.51,.43,73.2,cream)
    // The 240-foot canopy trusses flank a pair of rolling panels.
    const a=ax+s*27.1
    b.panel([a,36.26,az-38],[x,36.26,az-38],[x,36.26,az+38],[a,36.26,az+38],white,skin.roof,5)
    barrel(b,ax,az,s>0?26.4: -53,s>0?53: -26.4,120*ft,39.66,top-.46,2.66,false)
    armstrongPromenade(b,ax,z,s)
  }
}
