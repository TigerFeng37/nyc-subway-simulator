// Flat-roofed brick houses on two separate plazas. Even the hospital
// entrance retains a projecting blue M over the sidewalk.
import {PI,HALF,random,type Batch} from './geometry.ts'
import type {Gallery} from './archer-gallery.ts'
import type {Rect} from './nyc-bay.ts'
import {plate,label} from './union-signs.ts'
import {accessibility} from './nyc-sign-graphics.ts'
import {drawBullet} from '../nyc-brand.ts'
import {ceramic} from './irt-surfaces.ts'
import {rect} from './atlas-deep-layout.ts'
import {slab} from './atlas-sas-layout.ts'
import {vanWyckPlazas} from '../nyc-archer-site.ts'
import {tree} from './streetscape.ts'
import {archerMaterial} from './archer-materials.ts'

const trim=0x43423e,dark=0x2d2c2b,clay=0x775958
const sides=[-1,1]
const top=4.471,door=2.859
function pier(b:Batch,a:number,z:number,x:number){
  const key=ceramic(b,'brick')
  b.box('column',(a+z)/2,x,top/2,.745,top,z-a,0x502e29)
  for(const k of sides){
    const u=x+k*.377
    b.sweep(key,a,z,[[u,0,.54],[u,.176,.97],[u,top,1.131]],clay,1.414)
    b.box('steel',(a+z)/2,u,top-.017,.071,.087,z-a+.103,0x524b45)
    b.box('cement',(a+z)/2,u,.053,.072,.106,z-a+.081,0x6d6861)
  }
  for(const d of [a,z])b.box('column',d,x,top/2,.738,top,.018,0x633d35)
}
function barred(b:Batch,a:number,z:number,x:number){
  const n=Math.ceil((z-a)/.197),w=z-a
  b.box('column',(a+z)/2,x,.19,.307,.381,w,trim)
  for(let i=0;i<=n;i++){
    const width=i%8?.032:.092
    b.box('column',a+w*i/n,x,1.598,width,2.586,width,0x575651)
  }
  for(const h of [.548,1.163,2.719])b.box('column',(a+z)/2,x,h,.112,.086,w,trim)
  b.box('column',(a+z)/2,x,3.581,.354,1.467,w,trim)
}

function emblem(b:Batch,d:number,x:number){
  const key=plate(b,'van-wyck-m',254,490,(p,w,h)=>{
    p.fillStyle='#fcf7db';p.fillRect(0,0,w,h)
    p.fillStyle='#19a145';p.fillRect(0,228,w,h-228)
    p.fillStyle='#15427a'
    p.beginPath()
    const vertices=[[13,205],[43,17],[108,17],[127,102],[148,17],[212,17],[243,205],
      [178,205],[169,102],[144,205],[111,205],[85,102],[77,205]]
    for(const [u,v] of vertices)p.lineTo(u,v)
    p.closePath();p.fill()
  })
  b.box('column',d,x,2.751,.481,1.04,.481,trim)
  for(const k of sides){
    b.face(key,d+k*.243,x,2.788,.482,.88,k>0?PI:0)
    b.face(key,d,x+k*.243,2.788,.482,.88,k*HALF)
  }
}

function entrance(b:Batch,a:number,z:number,x:number,side:number,accessible:boolean){
  const width=z-a,d=(a+z)/2
  b.box('column',d,x,3.571,.717,1.421,width,trim)
  b.box('steel',d,x,4.297,.742,.076,width,0x565047)
  for(let u=a;u<z;u+=1.207)b.box('column',u,x,3.556,.736,1.413,.018,0x333431)
  const sign=plate(b,'van-wyck-house'+accessible,1086,197,(p,w,h)=>{
    p.fillStyle='#17181c';p.fillRect(0,0,w,h)
    drawBullet(p,'E',94,103,76)
    label(p,'Jamaica-Van Wyck',192,57,92,accessible?591:837)
    label(p,'Subway Station',192,143,92,accessible?591:837)
    if(accessible){
      accessibility(p,889,53,39,'white')
      label(p,'Elevator',914,142,64,259,'#fff','center')
    }
  })
  b.box('rubber',d,x+side*.411,3.267,.151,.547,2.978,0x1a1817)
  b.face(sign,d,x+side*.498,3.267,2.957,.531,side*HALF)
  for(const k of sides){
    const at=d+k*(width/2-.439)
    b.box('column',at,x+side*.402,3.72,.265,.29,.394,dark)
    b.box('lamp',at,x+side*.542,3.699,.042,.181,.303,0xfffce4)
  }
}

function lantern(b:Batch,d:number,u:number){
  b.pole('column',d,u,1.937,.068,3.876,0x353a3a)
  b.pole('column',d,u,.487,.159,.974,0x363a3b)
  for(const h of [.12,.991,1.07,3.807])b.pole('column',d,u,h,.139,.105,dark)
  b.pole('lamp',d,u,4.217,.21,.632,0xf7f1dc)
  b.pole('column',d,u,4.561,.27,.082,trim)
  b.pole('column',d,u,4.644,.173,.094,trim)
  b.pole('column',d,u,4.745,.08,.108,trim)
}
export function vanWyckHouse(g:Gallery,q:Rect,h:number,north:boolean){
  const {a,z,l,r}=north?rect(-10.484,8.274,19.847,27.181):rect(142.011,165.378,8.371,26.773)
  const [begin,end,left,right]=vanWyckPlazas[north?0:1]
  const walk=rect(begin,end,left,right)
  const s=north?1:-1,front=north?a:z,back=north?z:a
  const low=north?21.067:12.816,high=north?25.977:22.617
  const media=plate(g.b,'van-wyck-subway',721,162,(p,w,h)=>{
    p.fillStyle='#17181c';p.fillRect(0,0,w,h)
    label(p,'Subway',w/2,h/2,122,w-67,'white','center')
  })
  const blocks=[rect(back-.381,back+.381,l,r),rect(front-.381,front+.381,l,low),
    rect(front-.381,front+.381,high,r)]
  g.cross(h,front,b=>{
    pier(b,l,low,0);pier(b,high,r,0)
    entrance(b,low,high,0,s,!north)
    for(const x of [low-.56,high+.56]){
      emblem(b,x,s*.508)
      b.face(media,x,s*.397,2.057,1.092,.248,s*HALF)
    }
  })
  g.cross(h,back,b=>pier(b,l,r,0))
  g.plane(h,b=>{
    // Keep the cut in the sidewalk aligned with the actual well, even
    // where the house footprint turns back beyond the outer pavement.
    slab(walk,[q],(i,j,u,v)=>{
      b.sweep('cement',i,j,[[u,0],[v,0]],0xb3aea7,2.42)
      for(let d=i+2.134;d<j;d+=2.134)b.box('cement',d,(u+v)/2,.001,v-u,.005,.014,0x847f77)
    })
    b.sweep(archerMaterial(b,'slat'),a,z,[[l,door+.064],[r,door+.064]],0x978c79,1.23)
    b.box('column',(a+z)/2,(l+r)/2,4.272,r-l+.11,.286,z-a+.071,0x575651)
    for(let d=a+1.47;d<z;d+=2.718){
      b.box('steel',d,(l+r)/2,door-.035,r-l,.113,.251,0x524944)
      for(let u=l+.71;u<r-.859;u+=2.274)b.box('lamp',d,u+.359,door-.104,1.297,.042,.124,0xfff4d7)
    }
    for(const k of sides){
      const x=k<0?l:r
      const add=(i:number,j:number,brick:boolean)=>{
        if(brick)pier(b,i,j,x)
        else barred(b,i,j,x)
        blocks.push(rect(i,j,x-(brick?.39:.19),x+(brick?.39:.19)))
      }
      if(north){
        add(a,a+1.14,true);add(a+1.14,-4.04,false)
        add(-4.04,-2.69,true);add(-2.69,5.331,false);add(5.331,z,true)
      }else{
        add(a,150.842,true);add(150.842,153.467,false);add(153.467,155.192,true)
        add(155.192,162.967,false);add(162.967,z,true)
        if(k<0){
          entrance(b,155.192,162.967,x,-1,true)
          b.face(media,164.018,x-.396,2.14,1.671,.381,-HALF)
        }
      }
    }
    const lamp=north?[-13.183,18.526]:[167.758,6.782]
    lantern(b,lamp[0],lamp[1])
    blocks.push(rect(lamp[0]-.168,lamp[0]+.168,lamp[1]-.168,lamp[1]+.168))
    const rng=random(280)
    for(const [d,x] of north?[[-8.894,30.561],[-1.853,14.34],[5.586,32.442]]:[[148.245,6.716],[169.471,25.736]]){
      const y=north?.161:.067
      b.box('cement',d,x,y/2,1.863,y,2.487,0x88827e)
      b.box('base',d,x,y+.002,1.579,.024,2.211,0x503e2d)
      const p=b.coord(d,x,y)
      tree(b,p.x,p.y,p.z,7.118+3*rng(),rng,'mid',7.182)
      blocks.push(rect(d-1.26,d+1.26,x-.935,x+.935))
    }
  })
  g.level(h,[walk],blocks)
}
