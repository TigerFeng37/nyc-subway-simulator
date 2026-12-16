import type {Layout,Room} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import {at,box,line,run,skin,balustrade} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {wayfinding} from './union-stairs.ts'
import {label,plate} from './union-signs.ts'
import {arrow,bullets} from './nyc-sign-graphics.ts'
import {connector} from './union-gallery-signs.ts'
import {panel} from './mixed-station.ts'
import {beltA,beltW,beltX,beltZ,edge,footprint,front,gallery,hall,high,ivory,metal,rear,shaftD,
  shaftX,shaftLength,shaftWidth,side,stairX,street,top} from './wyckoff-plan.ts'
import {shaft} from './wyckoff-lift.ts'
import {limit} from './wyckoff-halls.ts'

export const gatesAt=51.09

export function control(state:Layout,b:Batch,stair:Room){
  const slot=box(hall,beltA,22.96,limit,limit+beltW)
  skin(state,b,footprint,street,[stair,shaft,slot],false,1.16)
  convex(state,[at(hall,front,gatesAt+.64),at(hall,front,side),edge(side),edge(gatesAt+.64)],street)
  // The escalators continue through the street floor without a landing.
  state.blocks.push(box(hall,beltA-.051,beltZ+.167,limit-.092,limit+beltW+.092))
  run(state,b,hall,()=>{
    const v=high-street-.125
    // At this landing the exit is to the left. The M connection goes
    // straight up, past the suspended pair of fluorescent fixtures.
    const junction=plate(b,'wyckoff-street-junction',1448,222,(p,w,h)=>{
      p.fillStyle='#101215';p.fillRect(0,0,w,h)
      p.fillStyle='#d52c27';p.fillRect(0,0,244,h)
      p.fillStyle='white';p.fillRect(0,4,w,5);p.fillRect(1015,12,3,h)
      label(p,'Exit',16,63,99,218)
      arrow(p,117,161,45,-1)
      label(p,'Myrtle Av &',272,58,89,662)
      label(p,'Wyckoff Av',272,155,89,662)
      arrow(p,1128,118,78)
      bullets(p,'M',1341,117,91)
    })
    panel(b,top-.376,stairX,v,2.874,junction,connector(b,'to-L17',0,true))
    for(const x of [limit,limit+beltW])balustrade(b,beltA,23.827,x,0)
    for(const d of [beltA,beltZ]){
      b.box('steel',d,beltX,.596,beltW,.111,.053,metal)
      b.box('glass',d,beltX,.556,beltW,1.082,.068,0xaabcb7)
      b.box('steel',d,beltX,1.118,beltW,.056,.079,metal)
    }
  })
}

export function balcony(state:Layout,b:Batch,stair:Room){
  const atHeight=(d:number,x:number)=>at(gallery,d,x)
  const x=52.293,a=18.564,l=56.238,v=21.098
  const lip=[atHeight(a,x),atHeight(a,l),atHeight(v,l),atHeight(v,limit),
    atHeight(beltZ,limit),atHeight(beltZ,side)]
  skin(state,b,[...lip,edge(side),edge(x)],high,[shaft,stair],false,1.15)
  // Register three overlapping sections of the stepped balcony. The
  // slanted back follows the face of the elevated transfer passage.
  for(const [u,w,d] of [[x,l+.253,a],[l-.253,limit+.253,v],[limit-.253,side,beltZ]]){
    convex(state,[atHeight(d,u),atHeight(d,w),edge(w),edge(u)],high,d===beltZ?[0]:[])
  }
  for(let i=1;i<lip.length;i++){
    const opening=i===lip.length-1
    line(state,b,lip[i-1],lip[i],high,len=>{
      b.box('steel',len/2,0,-.163,.149,.326,len,metal)
      if(opening)return
      const n=Math.ceil(len/.134)
      for(let j=0;j<=n;j++)b.box('steel',len*j/n,0,.581,.034,1.022,.024,metal)
      for(const y of [.064,1.1])b.box('steel',len/2,0,y,.082,.073,len,metal)
    })
  }
  run(state,b,gallery,()=>{
    // A white soffit follows the clipped diagonal opening. Keep the
    // same reveals as the landing so no joist crosses the stair.
    function soffit(u:number,w:number,start:number,end=0){
      b.ribbon('paint',ivory,1,(t,k)=>{
        const x=u+t*(w-u)
        return [b.coord(k?end||rear(x):start,x,-.145),t,k]
      })
    }
    const sl=shaftX-shaftWidth/2,sr=shaftX+shaftWidth/2
    soffit(x,sl,a);soffit(sl,sr,a,shaftD);soffit(sl,sr,shaftD+shaftLength);soffit(sr,l,a)
    soffit(l,stair.l,v);soffit(stair.l,stair.r,v,stair.a);soffit(stair.l,stair.r,stair.z)
    soffit(stair.r,limit,v);soffit(limit,side,beltZ)
    for(const x of [stair.l-.177,stair.r+.177]){
      const length=rear(x)-v
      b.box('column',v+length/2,x,-.152,.205,.321,length,ivory)
    }
    const h=high-street
    for(const d of [v+4.63,v+9.585]){
      b.box('column',d,54.592,-.229,4.18,.173,.22,ivory)
      b.box('steel',d,54.592,-.358,3.337,.129,.218,metal)
      b.box('lamp',d,54.592,-.43,3.199,.036,.121,0xffefd9)
    }
    for(const d of [31.927,34.771,37.922]){
      const x=Math.max(58.2,60+(d-37)*1.07)
      b.box('column',d,(x+side)/2,-.223,side-x,.179,.248,ivory)
      b.box('paint',d,(x+side)/2,-h+.007,side-x,.014,.144,0x827966)
    }
    const y=3.175,lower=connector(b,'to-L17',0,true)
    panel(b,beltZ+.561,beltX-.876,y,1.476,connector(b,'to-M08'),wayfinding(b,'No Entry'))
    panel(b,beltZ+.561,beltX+.876,y,1.476,connector(b,'to-M08'),lower)
    panel(b,stair.z+.482,stairX,y,3.5,connector(b,'to-M08'),wayfinding(b,'Exit Wyckoff Av','L','',true))
    panel(b,25.173,54.546,y,2.653,connector(b,'to-M08'),wayfinding(b,'Street & L mezzanine','','EL396'))
  })
}
