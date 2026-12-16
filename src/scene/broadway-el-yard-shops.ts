// Brick shops seen from the 1. Each bay carries recessed industrial
// windows with wired lights and a limestone sill below a stepped parapet.
import {MeshStandardMaterial} from 'three'
import {HALF,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {plate} from './union-signs.ts'

function bay(b:Batch,kind:number){
  const name='bway-el-window-'+kind
  b.ownSign(name)
  if(!b.kit.has(name)){
    const rng=random(kind+229)
    const map=b.kit.keep(canvasMap(512,512,(p,w,h)=>{
      const rect=(x:number,y:number,w:number,h:number,s:string)=>{
        p.fillStyle=s;p.fillRect(x,y,w,h)
      }
      rect(0,0,w,h,'#866653')
      for(let i=0;i<103;i++)for(let j=-1;j<35;j++)
        rect(j*15+i%2*7.5,i*5,14,4,['#844d3a','#834d39','#754636','#874931','#815242'][Math.floor(rng()*5)])
      rect(0,0,w,12,'#ada595')
      rect(0,12,w,6,'#574036')
      for(let i=0;i<2;i++){
        const y=61+i*221
        rect(38,y-1,430,156,'#39342e')
        rect(43,y+6,422,148,'#262b2b')
        for(let j=0;j<15;j++)for(let k=0;k<6;k++){
          const t=rng()*.81+(kind%3)*.089
          rect(45+j*28,y+7+k*24,26,22,t<.16?'#374042':t<.5?'#434d4b':t<.96?'#59645e':'#c1b881')
        }
        for(let j=0;j<4;j++)rect(41+j*140,y+4,6,149,'#312e29')
        rect(34,y+153,438,8,'#bbb097')
        rect(34,y+161,438,7,'#593b31')
      }
      rect(0,491,w,21,'#715f50')
    }))
    b.kit.set(name,new MeshStandardMaterial({map,roughness:.86}))
  }
  return name
}

export function shop(b:Batch,a:number,z:number,l:number,r:number,h:number,ends=true){
  const d=(a+z)/2,x=(l+r)/2,w=r-l,len=z-a
  const roof=0x77746a
  b.box('base',d,x,h/2-.47,w,h+1.01,len,0x7d4939)
  b.box('cement',d,x,h+.157,w+.348,.25,len+.31,0xb1a791)
  b.box('grime',d,x,h+.3,w-.594,.104,len-.676,roof)
  const n=Math.ceil(len/10.9),step=len/n
  for(const k of [-1,1]){
    const edge=x+k*(w/2+.033)
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*step
      b.face(bay(b,i%3),u,edge,h/2-.106,step+.015,h+.184,k*HALF)
      b.box('base',u-step/2,edge,h/2-.06,.362,h+.071,.503,0x814f40)
    }
    if(ends){
      const count=Math.ceil(w/10.92),span=w/count
      for(let i=0;i<count;i++){
        const u=l+(i+.5)*span
        b.face(bay(b,i%3),d+k*(len/2+.027),u,h/2-.106,span+.015,h+.184,k<0?0:Math.PI)
      }
    }
  }
  for(let u=a+7;u<z-4;u+=14){
    b.box('column',u,x,h+.862,w*.712,1.06,3.683,0x626157)
    b.box('paint',u,x,h+1.069,w*.728,.714,3.775,0x556264)
    b.box('steel',u,x,h+1.618,w*.749,.365,4.066,0x88867d)
    for(const k of [-1,1])b.box('steel',u,x+k*w*.362,h+1.829,1.067,1.28,1.131,0x6f6e63)
  }
}

export function shopPlate(b:Batch,caption:string){
  const number=caption.length<=2
  return plate(b,'irt-bb-shops-'+caption,number?192:1072,128,(p,w,h)=>{
    p.fillStyle=number?'#293630':'#ebebe1';p.fillRect(0,0,w,h)
    p.fillStyle=number?'#dec887':'#223a3c';p.fillRect(5,5,w-10,h-10)
    p.fillStyle=number?'#222824':'#ffffff';p.font='bold '+(number?98:91)+'px Arial, sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillText(caption,w/2,h*.54,w-41)
    p.fillStyle='#a2a19a'
    for(const x of [11,w-11])for(const y of [13,h-13])p.fillRect(x-3,y-3,6,6)
  })
}

export function shopFront(b:Batch,v:number,l:number,r:number,height:number){
  const len=r-l,x=(l+r)*.5
  for(const h of [5.863,height-2.02,height-.963])
    b.box('cement',v-.097,x,h,len,.164,.291,0xb1a993)
  b.box('paint',v-.056,x,height-1.47,len-.417,.903,.176,0x465459)
  const n=Math.floor(len/.923)
  for(let i=0;i<=n;i++)
    b.box('column',v-.154,l+i*len/n,height-1.47,.067,.988,.133,0x383d39)
  for(const edge of [l+.257,r-.257]){
    b.box('base',v-.163,edge,height/2,.486,height,.463,0x88513d)
    b.box('cement',v-.197,edge,.726,.674,1.502,.58,0xa1957d)
  }
}

export function shopDoor(b:Batch,v:number,x:number,track:number,open=false){
  b.box('base',v+.061,x,2.742,3.635,6.012,.076,0x854e39)
  b.box('steel',v-.41,x,4.74,3.53,.102,1.033,0x79807a)
  b.box('paint',v-.792,x,4.652,1.189,.133,.162,0xcccaac)
  b.box('column',v,x,2.211,3.51,4.94,.232,0x3c3b31)
  b.box('rubber',v-.127,x,2.095,3.169,4.53,.146,open?0x161718:0x625e54)
  const bottom=open?3.951:.135
  for(let y=bottom;y<4.195;y+=.208)b.box('steel',v-.203,x,y,3.148,.061,.104,0x929082)
  if(!open)for(let i=-1;i<=1;i++)b.box('paint',v-.223,x+i*.915,2.335,.739,.457,.057,0x454f4c)
  for(const k of [-1,1]){
    b.box('paint',v-.518,x+k*1.58,.417,.149,1.389,.167,0xe8ae26)
    b.box('column',v-.247,x+k*1.61,3.123,.151,.459,.131,0x25251f)
    b.box(k>0?'red':'paint',v-.322,x+k*1.61,3.18,.109,.11,.06,k>0?0xaa3019:0x4c6447)
  }
  b.face(shopPlate(b,String(track)),v-.179,x,5.221,1.164,.665,0)
}
