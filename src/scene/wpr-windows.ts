import {HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {plate,label} from './union-signs.ts'
import {mosaic} from './bmt-ceramic.ts'
import {facets} from './wpr-art.ts'
import {cream,spruce} from './wpr-plan.ts'

const names:Record<string,string>={
  '204':'Nereid Av','205':'233 Street','206':'225 Street','207':'219 Street','209':'Burke Av',
  '210':'Allerton Av','212':'Bronx Park East','215':'174 Street','216':'Freeman St',
  '217':'Simpson St','219':'Prospect Av','220':'Jackson Av'
}
const sites:Record<string,number[]>={
  '204':[-48.23,-18.312,42.317],'205':[-45.73,-14.161,43.05],'206':[-53.18,1.953,38.318],
  '207':[-13.39,8.76,42.98],'209':[-40.186,-14.283,38.081],'210':[-44.26,18.245,40.134],
  '212':[-46.287,-19.313,53.46],'215':[-52.357,-33.273,-16.223,35.529,46.231],
  '216':[-30.741,-10.337],'219':[-34.031,37.316]
}
function centers(id:string,s:number){
  if(id==='220')return s>0?[5.433,32.442]:[-30.68,-7.758]
  if(id==='217')return s>0?[-38.617,35.446]:[-38.667,-11.967]
  if(id==='214')return s>0?[-97.442,-86.726,-76.557,-64.338,-54.447,-43.786,-32.125]:
    [-58.367,-49.116,-39.241,-29.241,1.617,21.573]
  return sites[id]??[]
}
export function wprWindow(id:string,d:number,up:boolean){
  return centers(id,up?1:-1).some(c=>Math.abs(d-c)<4.582)
}

export function light(a:Axis,id:string,i:number,n:number,w:number,bottom:number,top:number,sign?:string){
  const {b,box}=a,h=top-bottom
  const t=id==='211'?0x627146:id==='214'?0x345957:spruce
  const key=facets(b,id,i)
  for(const k of [-1,1])a.sign(key,k*.058,0,(bottom+top)/2,w-.056,h-.026,k)
  for(let j=0;j<=n;j++)box('column',0,(j/n-.5)*w,(bottom+top)/2,.069,h+.083,.16,t)
  for(const y of [bottom,top])box('column',0,0,y,w+.083,.076,.165,t)
  if(!sign)return
  const name=plate(b,'wpr-inscription-'+id,937,128,(p,w,h)=>{
    p.fillStyle='#171819';p.fillRect(0,0,w,h)
    p.fillStyle='#efebdf';p.fillRect(0,8,w,1.4)
    label(p,sign,18,73,101,w-32,'#f8f8ee','left')
  })
  const len=w*(n-2)/n
  box('rubber',-.075,0,top-.267,len+.066,.535,.149,0x111313)
  a.sign(name,-.155,0,top-.269,len-.014,.483,-1)
}

export function avenueWindows(ctx:BayContext,x:number){
  const {id,north,b,deck,f}=ctx
  const {at,mid,out}=concourse(ctx,0),s=deck.uptown?1:-1
  const span=id==='214'?4.632:5.767
  return centers(id,s).map((d,i)=>{
    const u=at(d),a=out(d,north*(x-mid),s)
    const base=.869,top=2.773
    a.box('column',0,0,base/2,span,base,.086,id==='215'?0xe5e0d9:cream)
    for(const h of [.067,base])a.box('column',0,0,h,span,.074,.152,spruce)
    const n=id==='214'?4:5
    for(let j=0;j<=n;j++)a.box('column',0,span*(j/n-.5),base/2,.073,base,.163,spruce)
    light(a,id,i+(s>0?0:2),n,span,base,top,names[id])
    for(let j=0;j<n;j++){
      const color=[0x6791d1,0xd27360,0xfbb332,0x9cc249,0x59849c][(j+i)%5]
      b.face('reflection',u+(j-(n-1)/2)*span/n,x-s*north*1.648,f+.014,3.3,span/n,0,color,-HALF)
    }
    return [u-span/2,u+span/2]
  })
}

// Flower windows at the ends of the Pelham Parkway waiting rooms.
// Intervale Avenue's two blue-ground glass mosaics occupy opaque panels.
export function hallArt(ctx:BayContext,drop:number,a:number,z:number){
  const {id,b}=ctx,{along}=concourse(ctx,drop)
  if(id==='211'){
    for(const d of [a,z])for(const x of [-6.111,0,6.111]){
      const q=along(d+(d===a?.164:-.164),x,d===a?-1:1)
      light(q,id,(x?x<0?0:1:2)+(d===a?1:0),2,3.031,.934,x?2.287:1.969)
      q.box('paint',0,0,.477,3.078,.901,.119,0x5c6c34)
    }
    return
  }
  if(id!=='218')return
  for(const s of [-1,1]){
    const key=mosaic(b,'intervale-'+s,872,319,(p,w,h)=>{
      p.fillStyle=s<0?'#16488a':'#2363a3';p.fillRect(0,0,w,h)
      const gold='#df9a29'
      for(let j=0;j<8;j++){
        const x=11+j*115
        p.lineWidth=21;p.strokeStyle=j%2?'#538aa6':'#122866'
        p.beginPath();p.arc(x,312,77,Math.PI,0);p.stroke()
        p.fillStyle=j%2?'#df3d25':'#63a045';p.beginPath();p.arc(x,86,28,0,Math.PI*2);p.fill()
      }
      for(let j=0;j<2;j++){
        p.lineWidth=16;p.strokeStyle=j?'#ebd886':gold
        p.beginPath()
        for(let x=0;x<w;x+=3)p.lineTo(x,145+36*j+69*Math.sin(x*.016+s))
        p.stroke()
      }
      for(let j=0;j<14;j++){
        const u=149+j*45,v=119+36*Math.sin(.018*u)
        p.fillStyle=j%3?'#e99422':'#efcf5a'
        p.fillRect(u,v,12,64)
      }
    },5,'wpr-')
    const q=along(z-.199,s*3.334)
    q.box('column',0,0,1.319,5.831,2.121,.119,0x264537)
    q.sign(key,-.072,0,1.322,5.743,2.044,-1)
  }
}
