// Original arrangements of faceted sky, tenements and trains. The two
// scenes in Grant Circle face the paired flights at different times of day.
import {MeshStandardMaterial} from 'three'
import {mobile} from '../ios.ts'
import type {Batch} from './geometry.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {canvasMap} from './materials.ts'
import {studio,facets,blue,sea,gold,sun,fir,leaf,night,snow,red} from './jerome-facets.ts'
import {mosaic,frame,serif,diamond} from './bmt-ceramic.ts'

function grant(p:Ctx,evening:boolean){
  const {rng,rect,oval,poly,stem,fade}=studio(p,evening?612:833)
  fade(evening?'#12274f':'#53c6f8',evening?'#cc5383':'#ffdc92')
  p.lineWidth=2.08
  const bright=evening?'#ffefaa':'#ffbf12'
  if(evening)for(let i=0;i<23;i++)oval(snow,6+rng()*292,rng()*90,1.43)
  oval(bright,evening?65:228,53,25)
  if(evening)oval('#2d377b',78,51,21)
  for(let i=0;i<9;i++){
    const x=i*38-18,y=52+rng()*49
    const base=evening?'#224065':'#b85a32'
    rect(base,x,y,38,205-y)
    rect(evening?'#152840':'#772a28',x-2,y-2,43,5)
    for(let a=0;a<4;a++)for(let j=0;j<5;j++)
      rect(rng()>(evening?.69:.94)?sun:evening?'#142235':'#61adbd',x+4+a*8,y+8+j*13,4.5,7)
  }
  poly(evening?'#233976':'#aa6334',0,145,300,160,300,244,0,228)
  for(let i=0;i<65;i++){
    const u=rng()*303,y=161+u*.051+rng()*54
    rect(rng()>.5?bright:'#3b3b5a',u,y,3.66,6.11)
  }
  // Stepped eaves and the glazed cupola in the shopping district.
  for(let i=0;i<4;i++)rect(i%2?'#b8754b':'#dcb869',104+6*i,146-i*9,69-12*i,9)
  rect('#d75030',124,103,28,18)
  poly(evening?gold:sea,122,103,138,78,154,103)
  rect(sun,136,73,3,11)
  oval(snow,138,113,6)
  for(let j=0;j<12;j++){
    const d=j*27-7
    stem('#432737',4,d,260,d+2,189)
    for(let i=0;i<7;i++)oval(evening?(i%2?'#30677f':'#155863'):(i%2?fir:leaf),
      d+rng()*28-13,193+rng()*21,7+rng()*11)
  }
  poly(evening?'#19636d':'#66a149',0,238,300,227,300,300,0,300)
  oval(evening?'#4e598e':'#c8a56b',155,282,126,41)
  oval(evening?'#1d4251':'#299a55',155,282,84,29)
  oval(evening?'#627abc':'#79cfd5',155,274,37,11)
  for(let i=-3;i<=3;i++)stem(i%2?snow:'#63c4e5',1.35,155+i*3,272,155+i,257,155+i*7,245+Math.abs(i)*4)
  for(let i=0;i<6;i++){
    const x=i*53+20
    rect('#332331',x,206,3,44)
    oval(bright,x+1,203,4.61)
  }
  p.lineWidth=3.3
  for(let i=0;i<3;i++)p.strokeRect(6+i*4,6+i*4,288-i*8,288-i*8)
  for(let i=0;i<31;i++){
    const y=i*9+14
    rect(i%2?red:bright,6,y,7,8.97)
    rect(i%2?bright:sea,287,y,7,8.97)
  }
}
function square(p:Ctx,i:number){
  const {rng,poly,rect,oval,fade}=studio(p,914+i*133)
  fade('#142673','#2379c0')
  p.lineWidth=2.8
  oval('#d4fbde',i<0?189:53,38,17,16)
  const n=i?4:9
  for(let k=0;k<n;k++){
    const x=k*300/n,y=48+rng()*127,w=300/n
    const c=[sea,'#d54c51','#096878',gold,red][(k+2+i)%5]
    poly(c,x,300,x,y,x+w*.56,y-14,x+w,y+6,x+w,300)
    poly(night,x+w*.66,y+1,x+w,y+6,x+w,300,x+w*.76,300)
    for(let j=0;j<5;j++)rect(rng()>.31?sun:blue,x+6,y+13+j*16,w*.28,10)
  }
  const a=213-i*10
  poly('#241644',-5,a+6,305,a-19,305,a+47,-5,a+72)
  for(let k=-1;k<4;k++){
    const d=79*k+i*25,h=a-d/13
    poly('#e3dbc9',d,h,d+74,h-6,d+74,h+26,d,h+32)
    for(let j=0;j<4;j++)rect(j%2?blue:sea,d+j*16+6,h+5-j,13,11)
    rect('#c12345',d+3,h+21,64,4)
  }
}
export function sunrise(b:Batch,i:number,park=true){
  const key='pelham-glass-'+(park?'park':'skyline')+i
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(park?611:i?237:489,park?557:357,(p,w,h)=>{
      p.save();p.scale(w/300,h/300)
      if(park)grant(p,i<0)
      else square(p,i)
      facets(p,517+i*337,true)
      p.restore()
    },mobile?.5:1))
    b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
      roughness:.254,emissiveIntensity:.574}))
  }
  return key
}

export function directions(b:Batch,s:number){
  return mosaic(b,'westchester-'+s,639,121,(p,w,h)=>{
    frame(p,w,h,[[0,'#ab7657'],[4,'#553952'],[9,'#f4d997'],[15,'#545063']])
    serif(p,s>0?'UP TOWN':'DOWN TOWN',w/2,63,74,w-137)
    for(const x of [39,w-39]){
      diamond(p,x,h/2,19,24,'#ddb151')
      diamond(p,x,h/2,10,16,'#8c5544')
    }
  },6,'pelham-')
}
