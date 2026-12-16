import {type Batch,PI,random} from './geometry.ts'
import {type Layout,local,position} from './hub-plan.ts'
import {at,line,run} from './hub-room.ts'
import {entranceFace,label,plate} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {cornice,edge,front,hall,high,iron,ivory,mHigh,mLow,metal,navy,nose,rear,side,sideOfEl,
  street,upper} from './wyckoff-plan.ts'
import {lantern} from './wyckoff-light.ts'
import {fareArray} from './wyckoff-control.ts'

const sill=4.205,lintel=6.327,roof=cornice+.522,blue=0x25464e

// All returns use a continuous buff course after three rows of brick.
// The other face of the same wall is white tile in the paid area.
function finish(b:Batch,x:number,s:number){
  const sheet=porcelain(b,true)
  function frame(a:number,z:number,bottom:number,top:number,c:number){
    b.box('column',(a+z)/2,x,(bottom+top)/2,.273,top-bottom,z-a+.021,c)
  }
  function brick(a:number,z:number,bottom:number,top:number){
    frame(a,z,bottom,top,0x974f3c)
    b.sweep(sheet,a,z,[[x-s*.147,bottom],[x-s*.147,top]],0xb35f42,1.953)
    b.sweep(porcelain(b),a,z,[[x+s*.147,bottom],[x+s*.147,top]],0xfffced,1.8288)
    for(let v=Math.ceil((bottom+.044)/.328)*.328;v<top-.041;v+=.328)
      b.box('paint',(a+z)/2,x-s*.149,v,.034,.081,z-a+.029,0xdca877)
    if(bottom===0){
      b.box('base',(a+z)/2,x,.22,.34,.44,z-a+.019,0x43484a)
      for(const h of [.21,1.168,2.273])b.box('tile',(a+z)/2,x+s*.158,h,.038,.151,z-a+.014,navy)
    }
  }
  function windows(a:number,z:number,bottom=sill,top=lintel,n=Math.ceil((z-a)/1.111),doors=false){
    const span=(z-a)/n,v=(top+bottom)/2
    b.box('glass',(a+z)/2,x,v,.079,top-bottom,z-a,doors?0x99b3b6:0xb9d6d5)
    for(let j=0;j<=n;j++)b.box('steel',a+span*j,x,v,.147,top-bottom,.084,metal)
    const bars=doors?[.068,.39,.77,.978]:[0,.365,.702,1]
    for(const p of bars)b.box('steel',(a+z)/2,x,bottom+p*(top-bottom),.136,.082,z-a+.051,metal)
    if(doors)for(let j=0;j<n;j++){
      const d=a+(j+.5)*span
      b.box('steel',d,x,bottom+.128,.158,.256,span-.068,metal)
      for(const k of [-1,1]){
        const u=x+k*.143
        b.pipe('chrome',d-.351,d+.351,u,1.087,.026,ivory)
        for(const sign of [-1,1])b.box('steel',d+sign*.315,u-k*.057,1.087,.116,.061,.041,metal)
      }
    }
  }
  function parapet(a:number,z:number){
    brick(a,z,lintel,roof)
    frame(a,z,lintel-.034,lintel+.189,blue)
    b.box('cement',(a+z)/2,x,roof,.394,.126,z-a+.069,0xb29d7d)
  }
  return {frame,brick,windows,parapet}
}

function canopy(b:Batch){
  // The green glass marquise undulates three times above the arcade.
  const a=39.763,z=56.927,w=z-a,n=54
  const crest=(t:number)=>3.492-.331*Math.cos(6*PI*t)
  const point=(i:number,k:number,h=0)=>b.coord(front-3.085*k,a+w*i/n,crest(i/n)+h)
  b.ribbon('glass',0x81c4c2,n,(t,k)=>[b.coord(front-3.085*k,a+w*t,crest(t)),t,k])
  for(let i=0;i<n;i++){
    for(const k of [0,.53,1]){
      b.rod('column',point(i,k),point(i+1,k),.083,blue,.182)
      if(k===1)b.rod('chrome',point(i,k,.097),point(i+1,k,.097),.026,0xa5c0bd,.18)
    }
    if(i%3===0)b.rod('column',point(i,0),point(i,1),.053,blue,.086)
    if(i%18===0||i===n-1){
      const x=a+w*i/n
      b.rod('column',b.coord(front-.195,x,4.097),point(i,.902,.109),.034,iron)
      b.box('column',front-.192,x,4.029,.182,.327,.246,metal)
    }
  }
  const board=plate(b,'wyckoff-house',2160,212,entranceFace('Myrtle–Wyckoff Avs','LM',true))
  for(const [x,len] of [[48.4,5.677],[37.86,2.977]]){
    b.box('base',front-.194,x,2.875,len,.442,.208,navy)
    b.face(board,front-.306,x,2.875,len-.043,.416,0)
    b.face(board,front+.173,x,2.875,len-.043,.416,PI)
  }
}

// The forecourt on Wyckoff is pedestrianised. A line of planted pots
// frames the sight line from the fare gates to the two street corners.
function plaza(b:Batch){
  const rnd=random(630)
  b.box('cement',front-2.4,50.764,-.069,31.438,.135,4.809,0xc1b8a5)
  for(let i=0;i<21;i++)b.box('base',front-2.4,35.201+i*1.554,-.003,.014,.006,4.802,0x7f796c)
  for(let i=1;i<=3;i++)b.box('base',front-i*1.592,50.764,-.003,31.455,.006,.014,0x7f796c)
  for(const [d,x] of [[4.234,36.726],[2.356,39.843],[.026,42.717],
    [-1.28,55.84],[1.287,60.621],[3.686,64.893]]){
    b.pole('cement',d,x,.352,.64,.718,0x948f84)
    b.pole('cement',d,x,.693,.682,.114,0xb2a997)
    b.pole('base',d,x,.744,.581,.043,0x544338)
    for(let i=0;i<45;i++){
      const a=i*2.41,r=.26+rnd()*.453,h=.834+rnd()*.434
      const u=d+Math.cos(a)*r,v=x+Math.sin(a)*r
      b.rod('paint',b.coord((d+u)/2,(x+v)/2,.749),b.coord(u,v,h),
        .039,[0x739742,0x486d32,0x5e8739,0x86ab45][i%4],.097)
      if(i%5===0)b.box('paint',u,v,h,.115,.086,.106,i%3?0xcf5162:0xecc65f,a)
    }
  }
  const d=6.442,x=36.494
  b.pole('column',d,x,2.062,.056,4.186,iron)
  b.pole('column',d,x,.364,.111,.759,iron)
  for(const k of [-1,1]){
    const key=plate(b,'wyckoff-plaza-'+k,909,188,(p,w,h)=>{
      p.fillStyle='#166342';p.fillRect(0,0,w,h)
      p.strokeStyle='white';p.lineWidth=7;p.strokeRect(7,7,w-14,h-14)
      label(p,k<0?'WYCKOFF AV':'MYRTLE AV',w/2,h/2,121,w-47,'white','center')
    })
    const h=3.576+.19*k,t=k<0?0:.8035
    b.box('base',d,x,h,1.511,.322,.06,0x195242,t)
    for(const s of [-1,1])
      b.face(key,d-s*.036*Math.cos(t),x+s*.036*Math.sin(t),h,1.494,.315,s>0?t:t+PI)
  }
}

function shell(state:Layout,b:Batch){
  for(let i=1;i<nose.length;i++)line(state,b,nose[i-1],nose[i],street,len=>{
    const {brick,windows,parapet}=finish(b,0,1)
    windows(0,len,0,2.714,1,true)
    brick(0,len,2.713,sill)
    windows(0,len,sill,lintel,1)
    parapet(0,len)
  })
  // On the avenue frontage x increases towards Gates. The glass
  // entrance occupies the central bay, below three tiers of lights.
  const facade={...hall,s:hall.c,c:-hall.s}
  run(state,b,facade,()=>{
    const {brick,windows,frame,parapet}=finish(b,-front,-1)
    const first=37.089,l=39.763,r=56.927
    brick(first,l,0,lintel)
    brick(r,side,0,lintel)
    const step=(r-l)/3
    for(let i=0;i<3;i++){
      const a=l+i*step,z=a+step
      windows(a+.151,z-.151,i===1?0:.38,2.678,5,i===1)
      if(i!==1)frame(a,z,0,.379,0x464b4e)
      frame(a,z,2.672,sill,ivory)
      windows(a+.151,z-.151,sill,lintel,5)
      frame(a-.158,a+.158,0,lintel,ivory)
    }
    frame(r-.159,r+.159,0,lintel,ivory)
    parapet(first,side)
  })
  run(state,b,hall,()=>{
    canopy(b)
    plaza(b)
    const {brick,windows,parapet}=finish(b,side,-1),z=rear(side)
    brick(front,z,0,sill)
    brick(front,front+6.772,sill,lintel)
    windows(front+6.772,z-1.469)
    brick(z-1.469,z,sill,lintel)
    parapet(front,z)
  })
  const back={...upper,h:street}
  const a=local(upper,{u:nose.at(-1)![0],v:nose.at(-1)![1],h:street}).d
  const z=local(upper,position(hall,rear(side),side)).d
  run(state,b,back,()=>{
    const {brick,windows,parapet}=finish(b,sideOfEl,1)
    brick(a,z,0,high-street)
    for(const [u,v] of [[a,mLow],[mHigh,z]]){
      const step=(v-u)/Math.ceil((v-u)/6.221)
      for(let d=u;d<v-.01;d+=step){
        brick(d,d+.422,high-street,lintel)
        windows(d+.422,d+step,high-street)
      }
      parapet(u,v)
    }
    brick(mLow,mHigh,high-street+2.871,roof)
    // The bridge floor crosses the upper opening at the same datum.
    b.box('column',(mLow+mHigh)/2,sideOfEl,high-street-.143,.531,.281,mHigh-mLow+.39,metal)
  })
  line(state,b,edge(side),at(hall,front,side),street,len=>{
    for(let d=2;d<len;d+=5.98)b.box('column',d,.284,cornice/2,.226,cornice,.347,ivory)
  })
}

export function stationHouse(state:Layout,b:Batch){
  shell(state,b)
  lantern(state,b)
  fareArray(state,b)
}
