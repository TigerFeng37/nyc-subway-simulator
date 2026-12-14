// The circular rooflight, glass-clad truss and separate southern paid
// link are the landmarks one passes between the three Court Sq stops.
import {CylinderGeometry} from 'three'
import {type Batch,HALF} from './geometry.ts'
import {box,corners,run,side,skin,strip} from './hub-room.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {member} from './outdoor-frame.ts'
import {mosaic} from './bmt-ceramic.ts'
import {gate} from './hub-paid.ts'
import {gateArrow,plate,transferFace} from './union-signs.ts'
import {panel} from './mixed-station.ts'
import {booth} from './atlas-stack-gates.ts'
import {soffitLights} from './underdeck-lights.ts'

const gray=0xb9c3bc,dark=0x484e49
const panes=new CylinderGeometry(.208,1,1,48,1,true)
export function courtCeiling(state:Layout,b:Batch,axis:Axis){
  const y=2.466,r=4.904
  const q=box(axis,-13.66,13.66,-11.65,8.826)
  state.rooms.push(q,box(axis,13.36,13.96,-11.65,-.988),box(axis,-13.96,-13.36,-11.65,-.988))
  const form=corners(q),n=48
  const rim=Array.from({length:n},(_,i):[number,number]=>[
    axis.u+r*Math.cos(i*2*Math.PI/n),axis.v+r*Math.sin(i*2*Math.PI/n)])
  skin(state,b,form,axis.h)
  skin(state,b,form,axis.h+y,[],true,.976,[rim])
  for(const k of [-2,2])side(state,b,q,k,y,[[-11.65,-.988]],0)
  side(state,b,q,-1,y,[],0)
  side(state,b,q,1,y,[[-7.807,7.307]],0)
  gate(state,b,state.lines.get('F09')!,axis,-.25,q.r,-1,15.114,'Court Sq & 44 Dr',6,y)
  run(state,b,axis,()=>{
    const p=(i:number,r:number,h:number)=>b.coord(Math.cos(i*2*Math.PI/n)*r,Math.sin(i*2*Math.PI/n)*r,h)
    b.place(panes,'light',0,0,y+.943,r,.977,r,0xb9d7e5)
    b.place(panes,'glass',0,0,y+.904,r,.977,r,0xb1c6ca)
    b.pole('light',0,0,y+1.403,r*.212,.028,0xc5e8ff)
    for(let i=0;i<n;i++){
      for(const [width,depth,R,level,color] of [
        [.245,.621,r+.062,y+.226,gray],[.183,.062,r+.069,y-.121,0xffedda],
        [.186,.092,r+.31,y-.069,gray],[.137,.236,r-.064,y+.508,dark],
        [.161,.085,r*.208,y+1.388,dark],[.235,.109,r*.647,y+.869,gray]]){
        member(b,color===0xffedda?'lamp':'column',p(i,R,level),p(i+1,R,level),width,depth,color)
      }
      if(i%3===0){
        member(b,'column',p(i,r,y+.493),p(i,r*.21,y+1.38),.101,.117,dark)
        b.rod('steel',p(i,r-.088,y+.434),p(i,r-.088,y+.98),.038,gray)
        member(b,'steel',p(i,r-.093,y+.946),p(i+3,r-.093,y+.946),.068,.056,gray)
      }
    }
    for(const x of [-10.101,-7.428,-3.748,-.638,2.377,6.995]){
      const inset=Math.sqrt(Math.max(0,(r+.653)**2-x*x))
      strip(b,-13.621,-10.231,x,y-.008,true)
      strip(b,-9.758,-inset,x,y-.007,true)
      strip(b,inset,10.021,x,y-.007,true)
      strip(b,10.535,13.621,x,y-.008,true)
    }
    const toE=plate(b,'court-44th-ef',1472,218,transferFace('23 St & 44 Dr','EF'))
    const toG=plate(b,'court-44th-g7',1472,218,transferFace('Crosstown, Flushing','G7'))
    booth({...state.lines.get('F09')!.ctx[0],b},-.98,6.943,-1,-.136,'Information')
    state.blocks.push(box(axis,-2.005,.044,6.054,7.994))
    panel(b,-9.989,-6.098,y,3.569,toE,gateArrow(b,'Court Sq & 44 Dr',-1,false,'G7'))
    panel(b,10.282,-6.098,y,3.569,gateArrow(b,'Court Sq & 44 Dr',1,false,'EF'),toG)
  })
}

// A new tessellated composition draws on the passage's saturated
// turquoise, coral and ochre palette. No sampled photographs or decals.
export function courtMural(b:Batch){
  const n=12,len=68.42/n
  for(let i=0;i<n;i++){
    const key=mosaic(b,'court-square-band-'+(i%4),1152,256,(p,w,h)=>{
      const corner=Math.PI*i*.5
      for(let x=0;x<w;x++){
        const u=corner+x/w*Math.PI*.5,t=Math.sin(u*5)*.196+Math.cos(3*u)*.169
        const y=(.53+t)*h,a=.131*h*(1+.65*Math.cos(11*u))
        p.fillStyle='#27a6bd';p.fillRect(x,0,1,h)
        p.fillStyle='#53c3b7';p.fillRect(x,y-a-53,1,2*a+105)
        p.fillStyle='#df8369';p.fillRect(x,y-a-18,1,2*a+36)
        p.fillStyle='#ca492d';p.fillRect(x,y-a,1,2*a)
        p.fillStyle='#fbad5d';p.fillRect(x,y-.52*a,1,.65*a)
      }
      for(let j=0;j<4;j++){
        const x=w*(.166+.233*j),r=j%2?18:30
        const y=(Math.sin((x/w+corner)*11)+1)*.289*h+h*.178
        for(const [s,c] of [[1,'#91522d'],[.83,'#ffbd50'],[.43,'#ffda77']] as const){
          p.fillStyle=c;p.beginPath();p.arc(x,y,s*r,0,Math.PI*2);p.fill()
        }
      }
    },5.01)
    b.face(key,-36+(i+.5)*len,-11.608,1.376,len+.008,1.248,HALF)
  }
  for(const h of [.713,2.043])b.box('steel',-1.79,-11.592,h,.096,.067,68.42,0xa5a498)
  // The old moving sidewalk was removed. The replaced pavement runs
  // beneath the original cross-beams at a contrasting joint spacing.
  for(let d=-35.72;d<32;d+=2.733){
    const end=-Math.max(1.047,Math.sqrt(Math.max(0,5.439**2-d*d)))
    b.box('column',d,(end-11.57)/2,2.432,end+11.57,.071,.326,0xb6b4a7)
    b.box('base',d,-6.281,.001,1.791,.002,.012,0x716e60)
  }
}

export function courtHouse(state:Layout,b:Batch,axis:Axis){
  run(state,b,axis,()=>{
    const a=-101.74,z=-47.106,mid=(a+z)/2
    b.box('cement',mid,.982,-.254,23.262,.499,z-a,0x867f71)
    for(const s of [-1,1])b.box('column',mid,s*3.15,2.931,.417,.172,z-a+.219,0x7a786b)
    for(const k of [-1,1]){
      const x=k<0?-10.443:12.493
      for(let i=0;i<25;i++){
        const d=a+(i+.5)*(z-a)/25
        if(d< -90.322&&d> -98.972&&k>0)continue
        if(d< -86.292&&d> -98.996&&k<0)continue
        b.box('column',d,x,1.323,.097,2.999,2.207,0x9d9e8d)
        b.box('column',d-1.089,x+k*.093,1.412,.143,3.128,.14,dark)
        b.box('glass',d,x+k*.123,1.604,.037,1.564,1.872,0x809599)
      }
      for(const h of [-.429,.734,2.486]){
        const stop=k<0?-87.423:-91.527
        b.box('steel',(z+stop)/2,x+k*.134,h,.228,.151,z-stop,0x5d655f)
      }
    }
    for(let i=0;i<5;i++){
      const d=-100.67+i*11.988
      b.box('column',d,.82,-.659,23.592,.549,.476,0x4a615c)
      if(i<4)soffitLights(b,d+5.994,.82,-.504,4.5-axis.h)
      for(const x of [-8.735,9.391]){
        if(i===1&&x>0)continue
        b.kit.structureLight?.fixtures.column(b.group,b.coord(d,x,-3.64),.255)
        b.box('column',d,x,-2.693,.427,4.217,.414,0x455953)
        b.box('cement',d,x,-3.641,.91,.933,.953,0x908d7e)
        for(const k of [-1,1])member(b,'column',b.coord(d,x,-2.34),b.coord(d,x+k*1.67,-.784),.231,.263,0x455953)
      }
    }
    b.box('column',-94.6,-13.386,-.247,6.892,.386,3.806,0x5e6d6e)
    for(const k of [-1,1]){
      b.box('steel',-94.6+k*1.83,-13.393,1.729,6.853,.16,.214,dark)
      b.box('glass',-94.6+k*1.83,-13.393,1.387,6.794,2.727,.061,0x65888b)
    }
    b.box('column',-94.6,-13.385,2.931,6.766,.237,4.023,0x6e766f)
    // Low plinth and sill around the slot in the Jackson Avenue paving.
    // Leave the tread landings and both escalators entirely clear.
    for(const k of [-1,1]){
      b.box('cement',-94.6+k*4.62,20.124,-4.087,19.134,.263,3.107,0xa19884)
      b.box('cement',-94.6+k*3.284,19.87,-3.786,16.125,.43,.487,0xa3977d)
      for(const x of [12.828,26.117]){
        b.box('column',-94.6+k*3.356,x,-3.623,.237,.849,.237,0x545957)
      }
    }
    b.box('cement',-94.6,28.556,-4.049,4.98,.172,6.559,0x8e8778)
  })
}
