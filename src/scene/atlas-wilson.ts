// Wilson Avenue occupies one narrow strip along the cemetery. A curved
// cantilever replaces the column row on the open Rockaway Parkway side.
// The inbound platform underneath retains the original steelwork pitch.
import {ExtrudeGeometry,Shape} from 'three'
import {postPair} from './nyc-sign-placement.ts'
import {HALF,PI,tint} from './geometry.ts'
import {fence} from './outdoor-walls.ts'
import type {BayContext} from './nyc-bay.ts'

const green=0x36645b,grey=0x414944,black=0x273332
const bay=4.572
function bracket(){
  const p=new Shape()
  p.moveTo(.03,-2.722);p.lineTo(.03,-.05)
  p.lineTo(4.653,-.05);p.lineTo(4.653,-.223)
  p.lineTo(1.552,-.257)
  p.bezierCurveTo(.891,-.274,.452,-.739,.388,-1.277)
  p.lineTo(.315,-2.722);p.lineTo(.03,-2.722)
  return new ExtrudeGeometry(p,{depth:.079,bevelEnabled:false,curveSegments:15})
}
const curved=bracket()

export function wilsonRoof(ctx:BayContext){
  const {b,deck:{a,z,inward:s,left,right,level},plan,y}=ctx
  const top=level===0,edge=s>0?left:right,rear=s>0?right:left
  const start=top?edge-s*.867:s>0?plan.left:plan.right
  const end=rear+s*.132
  const height=y+(top?.116:0)
  const x=(start+end)/2,w=Math.abs(end-start)
  b.sweep(top?'column':'cement',a,z,
    [[start,height],[end,height],[end,height+.159],[start,height+.159],[start,height]],
    top?0x757c72:0x6d6a5f,2.984)
  if(top){
    for(let j=0;j<=7;j++){
      const u=start+s*w*j/7
      b.sweep('column',a,z,[[u-.041,height],[u-.041,y-.055],[u+.041,y-.055],[u+.041,height]],grey)
    }
    for(const u of [start,end]){
      b.sweep('column',a,z,[[u-s*.06,y+.29],[u-s*.06,y-.233],[u+s*.064,y-.233],[u+s*.064,y+.29]],green)
      b.sweep('steel',a,z,[[u-.071,y+.299],[u+.071,y+.299]],0x777e71)
    }
    for(let d=a+.705;d<z;d+=1.524)b.box('column',d,x,y+.043,w,.117,.098,grey)
  }else{
    // Transverse five-foot sections terminate at the hollow girder over
    // the track. Keep the lowest member above the rolling envelope.
    for(let d=a+.305;d<z;d+=1.524){
      b.box('column',d,x,y-.116,w,.235,.059,grey)
      b.box('column',d,x,y-.24,w,.049,.207,black)
    }
    for(const u of [edge+s*1.113,rear-s*.133]){
      b.sweep('column',a,z,[[u-.144,y-.193],[u-.144,y-.51],[u+.144,y-.51],[u+.144,y-.193]],grey)
    }
  }
  const strip=edge+s*.571
  b.sweep('column',a,z,[[strip-.136,y-.224],[strip-.136,y-.496],
    [strip+.136,y-.496],[strip+.136,y-.224]],black)
  for(let d=a;d<z-.117;d+=1.524){
    const span=Math.min(1.524,z-d),v=d+span/2
    for(const k of [-1,1])b.box('lamp',v,strip+k*.054,y-.519,.092,.052,span-.06,0xfff8e5)
    b.box('column',d,strip,y-.414,.301,.236,.057,grey)
  }
  for(const u of [edge+s*.86,edge+s*1.62,rear-s*.128]){
    for(let j=0;j<3;j++)b.pipe('rubber',a,z,u+s*j*.081,y-.291,.035,0x302e2c)
  }
}

// Fence base and cable trough line up with the upper interstation guide.
export function wilsonWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,deck,f,y}=ctx
  if(s===deck.inward){
    const u=x+s*.2
    b.sweep('cement',a,z,[[u+s*.35,-.408],[u+s*.35,-.101],[u-s*.222,-.101],
      [u-s*.222,-.78],[u,-.78],[u,-5.992]],0x908980,2.71)
    fence(b,a,z,u,-.111,3.15,0x404f49,true)
    for(const v of [-.051,.059,.169])b.pipe('rubber',a,z,u+s*.26,v,.05,0x40362f)
    for(let d=a+.37;d<z;d+=3.048)b.box('column',d,u+s*.27,.041,.086,.382,.077,grey)
    return
  }
  b.sweep('cement',a,z,[[x,f-.287],[x,f+.31,.84],[x,f+1.92,1.19],[x,y+.182,.74],
    [x-s*.231,y+.182],[x-s*.231,-.687]],0xbdb39f,2.648)
  b.sweep('base',a,z,[[x+s*.051,f-.013],[x+s*.051,f+.164],[x,f+.164]],0x625e52)
  for(let j=Math.ceil((a-deck.d)/bay-.5);deck.d+(j+.5)*bay<z;j++){
    const d=deck.d+(j+.5)*bay
    b.box('base',d,x+s*.012,f+1.699,.025,3.398,.034,0x9c9381)
    if(d<a+1.7||d>z-1.7||j%3!==0)continue
    b.box('column',d,x+s*.069,f+1.771,.123,.604,2.834,black)
    b.face(deck.panels.name,d,x+s*.136,f+1.771,2.791,.578,s*HALF)
  }
}

export function wilsonDetails(ctx:BayContext){
  const {b,f,y,deck:{left,right,inward:s,a,z,d,level,panels}}=ctx
  const rear=s>0?right:left,edge=s>0?left:right
  const top=level===0
  for(let i=Math.ceil((a+.51-d)/bay);d+i*bay<z-.455;i++){
    const v=d+bay*i
    if(top){
      // The C brackets are carried behind the open stair recess.
      const gap=ctx.openings.some(q=>Math.abs(v-(q.a+q.z)/2)<9.96)
      if(gap){
        b.box('column',v,(rear+edge)/2,y-.104,right-left,.207,.187,green)
        continue
      }
      const x=rear-s*.181
      b.box('cement',v,x,f+.472,.452,.944,.502,0x74786c)
      b.box('column',v,x,f+1.647,.318,1.647,.227,green)
      const yaw=s>0?PI:0
      for(const k of [-1,1]){
        b.place(curved,'column',v+k*.081,rear,y,1,1,1,green,yaw)
        for(let j=0;j<5;j++)b.pole('steel',v+k*.163,x,f+.914+j*.112,.028,.042,0x707973)
      }
      b.box('steel',v,rear-s*2.401,y-.245,4.536,.039,.278,tint(green,.91))
      b.box('column',v,rear-s*.813,y-.121,1.541,.178,.213,green)
      ctx.blocks.push({a:v-.26,z:v+.26,l:x-.227,r:x+.227})
    }else{
      const x=edge+s*1.112,h=y-.396-f
      b.box('column',v,x,f+h/2,.282,h,.045,green)
      for(const k of [-1,1]){
        const u=x+k*.144
        b.box('column',v,u,f+h/2,.042,h,.334,green)
        for(let j=0;j<11;j++)for(const side of [-1,1]){
          b.box('paint',v+side*.11,u+k*.019,f+.667+j*.183,.023,.028,.031,0x568679)
        }
      }
      if(i%2===0)postPair(b,panels.pole,v,x,f+1.683,.334,.332,.348)
      b.box('cement',v,x,f+.28,.531,.56,.569,0x6a806e)
      b.box('paint',v,x,f+.584,.516,.052,.556,0xe4ba3d)
      b.box('column',v,x,y-.534,.432,.251,.496,green)
      ctx.blocks.push({a:v-.286,z:v+.286,l:x-.267,r:x+.267})
    }
  }
  for(const i of [-13,-3,2,9]){
    const v=d+i*bay+bay*.5
    if(v-1.7<a||v+1.7>z||ctx.openings.some(q=>Math.abs(v-(q.a+q.z)/2)<11.5))continue
    const x=rear-s*.669
    // Slatted timber, steel brackets and the two concrete feet.
    for(let j=0;j<5;j++){
      b.box('base',v,x+s*(j-2)*.096,f+.468,.079,.056,2.457,0x855c3e)
      b.box('base',v,x+s*(.244+.011*j),f+.563+.097*j,.048,.079,2.457,0x855c3e)
    }
    for(const k of [-1,1]){
      b.box('cement',v+k*.913,x,f+.208,.48,.416,.151,0x736d5e)
      b.box('column',v+k*.913,x+s*.31,f+.657,.053,.619,.085,black)
    }
    ctx.blocks.push({a:v-1.246,z:v+1.246,l:x-.256,r:x+.361})
  }
}
