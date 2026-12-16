// The 2018 entrances use a glazed steel canopy, a neighborhood-map
// totem and LED lighting, retained alongside the older iron stairheads.
import {details,type Harlem} from '../nyc-ind-harlem.ts'
import type {Head} from '../nyc-ind-west.ts'
import {PI,HALF,random,type Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {streetName,headAxis,pavement,entry,road,type Title} from './ind-west-street.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {tree} from './streetscape.ts'

export function totem(b:Batch,t:Title){
  return plate(b,'harlem-map-'+t.name+t.entry,320,912,(p,w,h)=>{
    p.fillStyle='#121618';p.fillRect(0,0,w,h)
    p.fillStyle='#47bd75';p.fillRect(0,0,w,22)
    label(p,'Subway',21,54,53,261)
    label(p,t.name,21,113,31,271)
    for(const [i,s] of [...t.routes].entries())drawBullet(p,s,49+i*62,162,27)
    label(p,t.entry??'Uptown & Downtown',22,225,25,274)
    p.fillStyle='#c6bfac';p.fillRect(15,276,290,412)
    p.fillStyle='#fdfaec'
    for(let x=43;x<292;x+=44)p.fillRect(x,276,7,410)
    for(let y=304;y<678;y+=15)p.fillRect(15,y,290,3)
    p.fillStyle='#66aa79';p.fillRect(163,487,142,201)
    p.fillStyle='#1551a3';p.fillRect(147,278,7,398)
    for(const y of [337,477,620]){
      p.beginPath();p.arc(150,y,9,0,PI*2);p.fillStyle='#131a1c';p.fill()
    }
    label(p,'Station information',23,743,27,270)
    for(let i=0;i<3;i++){
      p.fillStyle='#bec8cd';p.fillRect(24,777+i*25,i===2?177:253,9)
    }
  })
}
export function canopy(state:Layout,b:Batch,base:Axis,s:Head,street:number,t:Title){
  if(s.inside)return entry(state,b,base,s,street,t)
  const q={...headAxis(base,s),h:street},sign=streetName(b,t),map=totem(b,t)
  const w=s.width,a=-stairRun(street-base.h),iron=0x21292b,steel=0xb5bdbd
  run(state,b,q,()=>{
    for(const k of [-1,1]){
      const x=k*w/2
      b.box('column',a/2,x,.145,.175,.26,-a,iron)
      b.box('column',a/2,x,1.056,.123,.103,-a,iron)
      const n=Math.ceil(-a/1.679)
      for(let j=0;j<n;j++){
        const u=a*j/n
        b.box('column',u,x,.595,.144,.987,.137,iron)
        b.box('glass',u+a/(2*n),x,.642,.077,.758,-a/n-.106,0x76a3aa)
        b.box('lamp',u+a/(2*n),x-k*.059,1.005,.024,.043,-a/n-.118,0xecf7ff)
      }
      for(const d of [a,-1.852]){
        b.box('column',d,x,1.517,.154,3.039,.174,iron)
        b.box('steel',d,x+k*.083,1.67,.019,2.37,.132,steel)
      }
      b.box('base',a/2,x,3.157,.168,.231,-a+.825,iron)
      b.box('lamp',a/2,x-k*.048,3.036,.043,.03,-a+.39,0xf3f9ff)
    }
    b.box('base',a/2,0,3.162,.108,.22,-a+.825,iron)
    for(let i=0;i<4;i++){
      const z=a-.382+i*(-a+.764)/4
      b.box('column',z,0,3.121,w,.122,.105,iron)
      b.box('glass',z+(-a+.764)/8,0,3.141,w,.073,(-a+.764)/4-.067,0x839b9f)
    }
    b.box('base',.327,0,2.827,w+.228,.752,.181,iron)
    b.face(sign,.426,0,2.832,w+.106,.625,PI)
    b.box('base',a,0,.661,w,1.29,.152,iron)
    for(const k of [-1,1])b.face(sign,a+k*.087,0,.911,w-.024,.619,k>0?PI:0)
    const d=-.376,x=Math.sign(s.x)*(s.angle?-1:1)*(w/2+.182)
    state.blocks.push(box(q,d-.49,d+.49,x-.19,x+.19))
    b.box('column',d,x,1.428,.284,2.848,.984,iron)
    b.box('lamp',d,x,2.826,.301,.101,1.032,0x23d060)
    for(const k of [-1,1])b.face(map,d,x+k*.151,1.442,.957,2.697,k*HALF)
  })
  return box(q,a,0,-w/2,w/2)
}

const mouths:Record<Harlem,number[]>={A10:[-107,-41],A11:[36],A14:[-67,73],A16:[-68],A17:[-51,38]}
export function gardenWall(state:Layout,b:Batch,axis:Axis,a:number,z:number,x:number){
  const k=Math.sign(x),mid=(a+z)/2,rng=random(1449)
  state.blocks.push(box(axis,a,z,x,x+k*1.118))
  b.box('stone',mid,x+k*.719,.831,1.487,1.938,z-a,0x5a554c)
  b.box('stone',mid,x+k*.686,1.799,1.576,.131,z-a+.147,0x958b78)
  b.box('base',mid,x+k*7,.462,12.165,1.798,z-a,0x53703e)
  for(let j=0;j<6;j++)for(let d=a+.341;d<z-.562;){
    const len=.756+rng()*.757
    b.box('stone',d+len/2,x-k*.038,.151+j*.288,.139,.271,len-.017,[0x716858,0x665e4c,0x827c67,0x807764][Math.floor(rng()*4)])
    d+=len
  }
  for(let d=a+.927;d<z;d+=3.11+rng()*2.76){
    const q=b.coord(d,x+k*(1.971+rng()*4.46),1.298)
    tree(b,q.x,q.y,q.z,6.615+rng()*4,rng,true,6.91)
  }
}
export function sidewalk(id:Harlem,state:Layout,b:Batch,base:Axis,upper:Axis){
  const {street,edges,heads,controls,name,routes,modern}=details(id)
  const top={...base,h:street},half=Math.min(...edges.map(q=>Math.min(Math.abs(q.l),Math.abs(q.r))))
  run(state,b,top,()=>road(b,Math.min(...edges.map(q=>q.a))-26,Math.max(...edges.map(q=>q.z))+26,half,mouths[id]))
  for(const [i,q] of edges.entries()){
    const control=controls.find(c=>c.reach===i)
    const axis=control?base:upper
    const entrySide=control?control.k>0?'Uptown & The Bronx':'Downtown & Brooklyn':'Uptown & Downtown'
    const {a,z,l,r}=q,k=Math.sign(r),x=k<0?l:r
    pavement(state,b,axis,street,{name,routes,entry:entrySide},q.heads.map(j=>heads[j]),
      [a,z,l,r],[],modern?canopy:entry)
    run(state,b,top,()=>{
      if(id==='A14'&&k<0||id==='A17'&&k>0)gardenWall(state,b,top,a,z,x)
      else if(id!=='A10'||i!==0){
        const n=Math.min(34.512,z-a-.121)
        broadwayBlock(state,b,top,k>0?a:z,k>0?a+n:z-n,x+k*.081,x+k*14.1,16.951+(i%3)*3.266,id==='A16'&&k<0)
      }
    })
  }
}
