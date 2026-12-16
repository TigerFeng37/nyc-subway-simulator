import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {canvasMap} from './materials.ts'
import {type Batch,HALF,random} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {caption} from './hoyt-ceramic.ts'

// Water has left large pale islands in the dark coating above the two
// middle tracks. A single periodic texture covers both stains and chips.
export function peeling(b:Batch){
  const key='hoyt-flaking'
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const rng=random(22311)
    p.fillStyle='#373639';p.fillRect(0,0,w,h)
    for(let j=0;j<23;j++){
      const x=78+rng()*(w-156),y=78+rng()*(h-156)
      const r=18+44*rng()
      p.fillStyle=j%3?'#93816a':'#756956'
      p.beginPath()
      for(let i=0;i<49;i++){
        const k=i*Math.PI/24,t=r*(.44+rng()*.83)
        p.lineTo(x+Math.cos(k)*t,y+Math.sin(k)*t*.56)
      }
      p.fill()
      for(let i=0;i<148;i++){
        const u=x+(rng()-.5)*r*2.184,v=y+(rng()-.5)*r*1.313
        p.fillStyle=i%4?'#413f416e':'#d5c4a861'
        p.fillRect(u,v,.5+rng()*6,.9+rng()*3)
      }
    }
    for(let i=0;i<7908;i++){
      p.fillStyle=i%3?'#1f1e1c35':'#d7c0a02f'
      p.fillRect(rng()*w,rng()*h,1+2*rng(),2.6)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.97}))
  return key
}

// The one-word black captions are separate from the long enamel
// names over the unused platforms. Three pale green six-inch courses
// sit between narrow dark green rules. At the east end the band steps.
export function hoytWall({b,deck,f,north,y}:BayContext,x:number,s:number,a:number,z:number){
  const tile=porcelain(b),key=caption(b),south=s*north>0
  const strip=(start:number,end:number,lo:number,hi:number,c:number,depth:number)=>{
    const u=x+s*depth
    b.sweep(tile,Math.max(a,start),Math.min(z,end),[[u,f+lo],[u,f+hi]],c,1.8288)
  }
  b.sweep('liner',a,z,[[x,-.451,.23],[x,f,.49],[x,y,.47]],0x8a877f)
  strip(a,z,.008,.6096,0x393a3a,.012)
  strip(a,z,.6096,y-f,0xe8e3d7,.012)
  const step=deck.d-north*71.323
  for(const mark of [false,true]){
    const left=mark===(north>0)
    const lo=left?a:step,hi=left?step:z
    const base=mark?2.1336:1.9812
    strip(lo,hi,base,base+.0762,0x34564b,.027)
    strip(lo,hi,base+.0762,base+.5334,mark?0x9fb99d:0xa5bfaf,.027)
    strip(lo,hi,base+.5334,base+.6096,0x34564b,.027)
  }
  const rng=random(south?1552:1872)
  for(let i=-53;i<=53;i++){
    const d=deck.d+north*i*1.8288
    if(d<a+.346||d>z-.346)continue
    const base=i<-39?2.1336:1.9812
    if(!south||i%11!==-3&&i%17!==4)
      b.face(key,d,x+s*.046,f+base-.2286,.6096,.1524,s*HALF,0xe8e5dc)
    if(i%3===0){
      const u=x+s*.037
      for(const k of [-1,1])b.box('base',d+k*.541,u,f+.763,.047,1.52,.024,0x89847c)
      b.box('base',d,u,f+1.516,.046,.021,1.109,0x908982)
    }
    if(rng()<.79)continue
    const rows=Math.floor(rng()*6)+1
    for(let j=0;j<rows;j++){
      const len=.1524*(Math.floor(rng()*5)+1)
      strip(d-len*.5,d+len*.5,2.286+j*.1524,2.4384+j*.1524,0x806e58,.041)
      const u=d+.1524*Math.round((rng()-.5)*4)
      b.box('base',u,x+s*.046,f+.35+1.6*rng(),.018,.162+rng()*.631,.022,0xa59c8b)
    }
  }
  for(const h of [.299,.552,y-.374,y-.262])
    b.pipe('column',a,z,x+s*.118,h,.049,h>2?0x473d35:0x262423)
}
