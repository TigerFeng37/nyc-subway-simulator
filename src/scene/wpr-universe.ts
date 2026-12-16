// Freehand ceramic street scenes for The Hub. Each panel has its own
// skyline, orbit and pair of profiles, made from small square tesserae.
import type {Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'
import {frame,mosaic,porcelain} from './bmt-ceramic.ts'

const wine=0x7f292b,green=0x5b796b
const colors=['#233658','#a72e25','#5e9e99','#db9a43','#386a9d','#eed691','#51273f']
function hub(b:Batch,n:number){
  return mosaic(b,'hub-'+n,768,312,(p,w,h)=>{
    const hue=(i:number)=>colors[(i+n)%7]
    frame(p,w,h,[[0,'#292433'],[4,hue(3)],[18,'#343149']])
    p.save()
    p.beginPath();p.rect(22,22,w-44,h-44);p.clip()
    p.fillStyle=hue(2);p.fillRect(0,0,w,h)
    function oval(x:number,y:number,rx:number,ry:number,color:string){
      p.fillStyle=color
      p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill()
    }
    const x=187+(n*91)%416
    // Bands of sky radiate from a different point above each street.
    for(let i=10;i>0;i--)oval(x,119,i*46,i*46,hue(i+1))
    for(let i=0;i<10;i++){
      const y=110+Math.round(49*Math.sin(i*9.572+n*2.162))
      const u=i*91-32
      p.fillStyle=hue(i+4);p.fillRect(u,y,92,h-y)
      p.fillStyle=hue(i+2);p.fillRect(u,y-12,91,14)
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const a=u+13+j*24,c=y+27+k*49
        oval(a+8,c,8,9,hue(i))
        p.fillStyle=hue(i);p.fillRect(a,c,16,27)
        p.fillStyle=hue(i+2);p.fillRect(a+5,c,5,19)
      }
    }
    // Circular faces either side of the elevated viaduct.
    for(const s of [-1,1]){
      const u=x+s*212,y=146+s*(n%4)*6
      const j=s>0?0:3
      oval(u,y,102,109,hue(j+2));oval(u,y,89,97,hue(j+1))
      p.fillStyle=hue(j+6)
      p.beginPath();p.arc(u,y,92,s<0?1.1:3.55,s<0?4.96:7.74);p.fill()
      p.beginPath();p.moveTo(u,y-18)
      p.lineTo(u-47*s,y+18);p.lineTo(u,y+17);p.fill()
      oval(u+s*42,y-28,34,23,hue(5));oval(u+s*33,y-28,13,17,hue(0))
      oval(u+s*32,y-35,6,6,'#edecdb')
      oval(u-s*21,y+54,32,11,hue(j+4))
    }
    for(let j=0;j<8;j++){
      const u=j*104+13
      p.lineWidth=11;p.strokeStyle=hue(5)
      p.beginPath();p.arc(u,302,51,Math.PI,Math.PI*2);p.stroke()
      p.fillStyle=hue(0);p.fillRect(u-57,234,11,65)
    }
    p.fillStyle=hue(0);p.fillRect(0,225,w,12)
    for(let i=0;i<58;i++){
      p.fillStyle=i%2?hue(3):hue(5)
      p.fillRect(i*14,228,9,5)
    }
    p.restore()
    for(let j=0;j<37;j++){
      p.fillStyle=hue(j);p.fillRect(j*20+20,6,14,10);p.fillRect(j*20+20,h-16,14,10)
    }
  },6,'wpr-')
}

export function melroseWall(w:Wall){
  const {ctx:{b,y,f,deck,north},x,s,a,z,illumination}=w
  const tile=porcelain(b)
  b.sweep(tile,a,z,[[x,f,.731],[x,f+.814],[x,f+2.544],[x,y,.791]],
    0xfff8e8,1.829,1,undefined,illumination)
  w.line(0,.183,0x463e3b,.014)
  for(const [l,r,c] of [[.183,.587,wine],[.587,.761,green],[.761,.842,wine],[2.819,2.937,wine]])
    w.line(l,r,c,.023,tile)
  const light=x+s*.221
  b.sweep('steel',a,z,[[x,y-.293],[light+s*.109,y-.293],[light+s*.109,y-.421],[light+s*.088,y-.421]],0x47463e)
  for(let d=a+.012;d<z-.111;d+=2.4384){
    const len=Math.min(z-d,2.4384)
    b.box('lamp',d+len*.5,light,y-.393,.143,.056,len-.067,0xfff6df)
    b.box('steel',d,light,y-.386,.182,.098,.051,0x898984)
  }
  const pictures=deck.uptown?[-31.242,-22.098,24.384,33.528]:[-21.336,23.622,32.766]
  pictures.forEach((v,i)=>{
    const d=deck.d+north*v
    if(d<a+2.06||d>z-2.06)return
    w.box('cement',d,1.749,3.901,1.609,.039,0xd4bea2)
    w.face(hub(b,i+(deck.uptown?0:4)),d,1.749,3.858,1.562,.046)
  })
  for(const v of [-72.974,-56.388,-41.148,42.672,57.912,73.152]){
    const d=deck.d+north*v
    if(d>a+1.47&&d<z-1.47)w.name(d,1.719,2.76)
  }
}
