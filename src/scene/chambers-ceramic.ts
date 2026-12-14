// Chambers Street's public rooms have a rose dado, yellow mosaic ribbons
// and tile-faced piers. The stone lintel survives over a sealed doorway.
import {HALF,type Batch} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {roof} from './downtown-access.ts'

function tiles(b:Batch,north:boolean){
  return plate(b,'chambers-wain-'+north,960,868,(p,w,h)=>{
    p.fillStyle='#827a65';p.fillRect(0,0,w,h)
    let seed=98
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>16)/65536
    for(let j=0;j<21;j++)for(let i=0;i<24;i++){
      const x=i*40,y=j*41.4
      const value=Math.round(random()*11)
      p.fillStyle=j>12?'rgb('+(197+value)+','+(147+value)+','+(131+value)+')':
        north?'rgb('+(226+value)+','+(199+value)+','+(125+value)+')':'rgb('+(224+value)+','+(209+value)+','+(183+value)+')'
      p.fillRect(x+.9,y+.8,38.6,40.15)
      p.fillStyle='#fff6d251';p.fillRect(x+1,y+1,38,1.2)
      p.fillStyle='#4d422524';p.fillRect(x+1,y+40,38,1.05)
    }
    for(const [y,t,c] of [[0,7,'#755137'],[8,23,'#a87d3c'],[32,101,'#e0ba5c'],[134,7,'#625441'],
      [142,8,'#8d622c'],[524,9,'#6d4b38'],[534,11,'#995e4b'],[546,6,'#dcb46a'],[h-6,6,'#4b403e']] as const){
      p.fillStyle=c;p.fillRect(0,y,w,t)
    }
    for(let i=0;i<8;i++){
      p.save();p.translate(i*120+60,81.5);p.rotate(Math.PI/4)
      p.fillStyle='#8c6133';p.fillRect(-27,-27,54,54)
      p.fillStyle='#eed59b';p.fillRect(-21,-21,42,42)
      p.fillStyle='#748d82';p.fillRect(-12,-12,24,24)
      p.restore()
    }
    for(let i=0;i<120;i++)for(let j=0;j<16;j++){
      p.fillStyle=random()>.5?'#4a3f2928':'#fff8d745';p.fillRect(i*8+.6,j*8+10,7.1,7.1)
    }
  })
}

function offices(b:Batch,d:number,x:number,sealed:boolean){
  const stone=0xaca28e
  b.box('column',d,x-.069,1.208,.168,2.416,1.479,0x453b30)
  b.box('paint',d,x-.172,1.146,.068,2.292,1.311,sealed?0x755c49:0x4d5951)
  for(const s of [-1,1]){
    b.box('cement',d+s*.813,x-.126,1.23,.254,2.46,.201,stone)
    if(sealed)for(const h of [.685,1.716]){
      b.box('paint',d+s*.304,x-.224,h,.048,.87,.511,0x5e493b)
      b.box('paint',d+s*.304,x-.252,h,.02,.769,.415,0x705b48)
    }
  }
  b.box('steel',d-.431,x-.251,1.024,.082,.243,.089,0x9b7547)
  b.box('cement',d,x-.166,2.488,.35,.324,2.064,stone)
  b.box('cement',d,x-.18,2.682,.428,.075,2.143,0xc5b699)
  b.box('cement',d,x-.18,2.731,.404,.042,2.112,0x846f50)
  if(sealed){
    const key=plate(b,'chambers-lintel',864,140,(p,w,h)=>{
      p.fillStyle='#a8997d';p.fillRect(0,0,w,h)
      p.textAlign='center';p.textBaseline='middle';p.font='bold 77px Georgia,serif'
      p.letterSpacing='12px'
      p.fillStyle='#efdfb5';p.fillText('WOMEN',w/2+2,h/2+3)
      p.fillStyle='#514536';p.fillText('WOMEN',w/2,h/2)
    })
    b.face(key,d,x-.345,2.489,1.873,.294,-HALF)
  }else{
    b.box('base',d,x-.219,1.744,.037,.555,.848,0x202320)
    for(let i=0;i<9;i++)b.box('steel',d,x-.247,1.491+i*.063,.028,.023,.83,0x515246)
  }
}

export function publicRoom(state:Layout,b:Batch,q:Room,north:boolean){
  run(state,b,q.axis,()=>{
    const n=Math.round((q.z-q.a)/3.34)
    const tile=tiles(b,north)
    for(let i=0;i<n;i++){
      const d=q.a+(i+.5)*(q.z-q.a)/n
      b.face(tile,d,q.r-.036,1.715,(q.z-q.a)/n,3.062,-HALF)
      if(north||Math.abs(d+1.889)>5)
        b.face(tile,d,q.l+.036,1.715,(q.z-q.a)/n,3.062,HALF)
    }
    for(const d of north?[75.619,106.817,118.214]:[-28.448,-17.226,-4.058,10.541,21.717]){
      offices(b,d,q.r,!north&&d===-4.058)
      state.blocks.push({axis:q.axis,l:q.r-.27,r:q.r,a:d-.92,z:d+.92})
    }
  })
}

// The stair markers stand clear of the pier lines and the ticket arrays.
export function bents(state:Layout,b:Batch,q:Room,rows:number[],xs:number[],masonry:boolean){
  run(state,b,q.axis,()=>{
    for(const d of rows){
      const mid=(q.l+q.r)/2
      b.box('column',d,mid,roof-.167,q.r-q.l,.287,.218,0x897d69)
      b.box('paint',d,mid,roof-.333,q.r-q.l,.047,.342,0xb2a284)
      for(const x of xs){
        const pig=masonry?0xeadac0:0x315043
        b.box('base',d,x,1.544,.462,3.086,.486,pig)
        if(masonry){
          b.box('paint',d,x,.595,.498,1.19,.514,0xb78474)
          for(const h of [1.174,2.804])b.box('paint',d,x,h,.511,.091,.532,0x9b733f)
          for(let j=1;j<20;j++)b.box('paint',d,x,.149*j,.47,.011,.493,0x887963)
        }else{
          for(const side of [-1,1])b.box('column',d+.243*side,x,1.544,.518,3.088,.056,0x334536)
        }
        b.box('base',d,x,.137,.534,.274,.556,0x67594a)
        b.box('column',d,x,2.988,.599,.257,.612,masonry?0xc3ad86:0x554d40)
        b.box('paint',d,x,3.091,.692,.088,.708,0x8e7c5d)
        state.blocks.push({axis:q.axis,a:d-.279,z:d+.279,l:x-.275,r:x+.275})
      }
    }
    if(masonry){
      const d=rows[1],x=xs.at(-1)!-.485
      helpPoint(b,d,x,0,-1)
      state.blocks.push({axis:q.axis,a:d-.207,z:d+.207,l:x-.194,r:x+.194})
    }
  })
}
