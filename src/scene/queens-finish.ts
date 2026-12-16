// Continental Avenue, Puritan Avenue and Union Turnpike. The local
// station has a two-course band and large inlaid tablets. Only the
// short black-and-white captions repeat along the express track walls.
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {frame,mosaic} from './bmt-ceramic.ts'
import {label} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {postNotices,postPair} from './nyc-sign-placement.ts'

const cell=.1524,black=0x151b1a,white='#f4f0df'
const paint='#161d1d'
export const continentalBeam=0x86bda8,puritanBeam=0x9dca9b,kewBeam=0x3e5495
function ordinal(b:Batch,id:string,big=false){
  const union=id==='F06',local=id==='F07'
  return mosaic(b,id+(big?'-tablet':'-caption'),union?884:big?1216:558,big?268:119,(p,w,h)=>{
    if(big)frame(p,w,h,[[0,'#1c211a'],[6,'#94bd8b'],[35,'#51694b'],[38,paint]])
    else{p.fillStyle=paint;p.fillRect(0,0,w,h)}
    if(union)label(p,'UNION TURNPIKE',w/2,h*.532,94,w-22,white,'center')
    else{
      const x=big?242:75,s=big?1.76:1
      label(p,local?'75':'71',x,h*.532,100*s,124*s,white,'center')
      label(p,local?'TH':'ST',x+121*s,h*.436,61*s,92*s,white,'center')
      p.fillStyle=white;p.fillRect(x+75*s,h*.742,92*s,s*5)
      label(p,big?'AVE.':'AVE',x+(big?351:314)*s,h*.532,s*97,s*(big?286:221),white,'center')
    }
  },big?9:18,'queens-')
}
export function queensWall(w:Wall){
  const {ctx:{id,b,deck,north},line,face,box}=w
  const local=id==='F07',union=id==='F06'
  const base=local?2.317:2.189,top=base+(local?2:3)*cell
  const tile=union?0xe1ae49:local?0x96bb8b:0x91ba89
  line(base-.044,top+.044,black,.016)
  for(let j=0;j<(local?2:3);j++){
    const bottom=base+j*cell
    line(bottom,bottom+cell-.004,tile,.021,'tile',cell*8)
  }
  const caption=ordinal(b,id)
  const tablet=local?ordinal(b,id,true):''
  w.bays(4.572,(d,i,free)=>{
    if(!free)return
    const phase=(6+i%6)%6
    if(local&&(phase===0||phase===3)){
      face(tablet,d,1.792,3.563,.784,.035)
      const end=(d-deck.d)*north>0
      const arrow=(end?1:-1)*north*w.s
      const street=end?'75 RD':'75 AVE'
      const direction=mosaic(b,'75-'+street+'-'+arrow,670,86,(p,width,h)=>{
        p.fillStyle=paint;p.fillRect(0,0,width,h)
        label(p,arrow>0?street+'  →':'←  '+street,width/2,44,68,width-35,white,'center')
      },15,'queens-')
      face(direction,d,1.26,1.366,.176,.041)
      return
    }
    face(caption,d,base-.199,union?1.2192:.761,.1524,.034)
    if(phase===1||phase===4){
      box('column',d,1.072,2.193,1.261,.05,0x353533)
      box('steel',d,1.072,2.129,1.21,.019,0x999b93,.047)
      face('ad'+(i&3),d,1.072,2.107,1.19,.064)
    }else w.name(d,1.418,local?2.03:3.058)
  })
}

export function queensTrackPlate(b:Batch,id:string,d:number,x:number,f:number){
  const local=id==='F07'||id==='G09',union=id==='F06'
  const sign=plate(b,'queens-divider-'+id,local?460:783,165,(p,w,h)=>{
    p.fillStyle='#262d29';p.fillRect(0,0,w,h)
    p.fillStyle='#efe9d5';p.fillRect(6,6,w-12,h-12)
    if(union)label(p,'UNION TPKE',w/2,h*.54,91,w-59,paint,'center')
    else if(local)label(p,id==='G09'?'67TH AVE':'75TH AVE',w/2,h*.54,84,w-53,paint,'center')
    else{
      label(p,'CONTINENTAL AVENUE',w/2,h*.339,61,w-44,paint,'center')
      label(p,'Forest Hills',w/2,h*.766,66,w-68,paint,'center')
    }
  })
  for(const k of [-1,1]){
    const width=local?.793:1.272
    b.box('steel',d,x+k*.152,f+1.248,.035,.28,width+.011,0x393b38)
    b.face(sign,d,x+k*.173,f+1.248,width,.269,k*HALF)
  }
}

export function tower(ctx:BayContext,at:number,len:number,caption:string){
  const {b,deck,north,blocks,y,f}=ctx
  const x=(deck.left+deck.right)/2,d=deck.d+north*at
  const half=Math.min(1.276,(deck.right-deck.left)/2-1.81)
  const blue=ctx.id==='F06',color=ctx.id==='F01'?0x475969:blue?0x254674:0x376956,height=y-f
  const name=plate(b,'tower-'+ctx.id,540,96,(p,w,h)=>{
    p.fillStyle='#141919';p.fillRect(0,0,w,h)
    label(p,caption,w/2,h*.53,62,w-37,white,'center')
  })
  b.box('base',d,x,f+.592,2*half,1.184,len,color)
  b.box('rubber',d,x,f+1.745,2*half-.071,1.206,len-.07,0x202328)
  b.box('base',d,x,(y+f+2.297)/2,2*half,height-2.297,len,color)
  for(const k of [-1,1]){
    const side=x+k*half
    b.box('steel',d,side,f+1.133,.19,.086,len,0x9fa296)
    b.box('column',d,side,f+.112,.061,.225,len,0x303733)
    for(let i=0;i<7;i++){
      const u=d-len/2+(i+.5)*len/7
      b.box('glass',u,side,f+1.747,.04,1.09,len/7-.07,i%3?0x345357:0x416562)
      b.box('steel',u-len/14,side,f+1.755,.089,1.227,.064,0xadaca4)
    }
    b.box('steel',d,side,f+2.29,.107,.069,len,0x94978c)
    b.face(name,d,side+k*.062,f+2.56,1.654,.291,k*HALF)
    const end=d+k*len/2
    b.box('glass',end,x,f+1.747,2*half-.08,1.08,.043,0x304d52)
    for(const u of [-half,0,half])b.box('column',end,x+u,f+1.76,.086,1.21,.085,color)
    b.box('steel',end,x,f+1.133,2*half+.19,.078,.142,0xa0a097)
    b.box('column',end,x,f+.102,2*half,.204,.064,0x373c3c)
    b.face(name,end+k*.051,x,f+2.555,1.655,.29,k>0?Math.PI:0)
    b.box('steel',end,x,f+2.291,2*half+.088,.069,.09,0x9da098)
    const cabinet=x+Math.min(.542,.45*half)
    b.box('column',end+k*.042,cabinet,f+.639,.813,.757,.065,0x26362f)
    b.box('steel',end+k*.081,cabinet,f+.638,.751,.704,.022,blue?0x53616b:0x58675c)
    b.box('chrome',end+k*.095,cabinet-.313,f+.636,.038,.13,.022,0xbdbcaa)
    for(let i=0;i<5;i++)b.box('rubber',end+k*.097,cabinet+.041,f+.391+i*.044,.547,.016,.018,0x252c2a)
    b.box('steel',end+k*.055,x-half*.81,f+.626,.044,.878,.052,0xacae9c)
    b.box('steel',end+k*.049,x-half*.81,f+.654,.172,.254,.089,0x788183)
    b.box('rubber',end+k*.098,x-half*.81,f+.654,.112,.162,.015,0x35423f)
  }
  const entry=d+north*(len/2-1.056),jamb=x+north*(half+.079)
  b.box('column',entry,jamb,f+1.127,.09,2.254,1.042,0x1f302b)
  b.box('steel',entry,jamb+north*.049,f+1.096,.031,2.19,.969,color)
  b.box('glass',entry,jamb+north*.078,f+1.605,.035,.742,.607,0x374e54)
  b.box('chrome',entry-.329,jamb+north*.117,f+1.013,.046,.055,.147,0xacb6b4)
  blocks.push({a:d-len/2-.08,z:d+len/2+.08,l:x-half-.17,r:x+half+.17})
}

// Repainted flanges, concrete web and a darker band of old paint at
// paving level. The broad face of each I beam carries the enamel ID.
export function queensColumn(ctx:BayContext,d:number,x:number,i:number,coat?:number){
  const {b,id,f,y,deck,blocks}=ctx
  const paint=coat??(id==='G08'?continentalBeam:id==='F07'?puritanBeam:kewBeam)
  const depth=.389,width=.341,h=y-f-.271
  b.box('base',d,x,f+h/2,.064,h,depth,paint)
  for(const k of [-1,1]){
    b.box('paint',d+k*(depth-.032)/2,x,f+h/2,width,h,.032,paint)
    b.box('column',d+k*.152,x,f+.173,.338,.346,.022,paint)
    b.box('paint',d,x+k*.024,f+.793,.092,1.586,.335,paint)
  }
  b.box('column',d,x,f+.056,width+.034,.112,depth+.033,coat??(id==='F06'?0x293d6b:0x618675))
  b.box('base',d,x,y-.276,width+.078,.109,depth+.132,paint)
  blocks.push({a:d-depth/2-.029,z:d+depth/2+.029,l:x-.173,r:x+.173})
  if(i%2===0)postNotices(b,deck,d,x,f,i/2,depth)
  if(id==='G08'&&i%12===0){
    const key=plate(b,'queens-changes',276,366,(p,w,h)=>{
      p.fillStyle='#ebeadc';p.fillRect(0,0,w,h)
      p.fillStyle='#16191b';p.fillRect(0,0,w,71)
      label(p,'Planned Work',12,17,21,249,white)
      label(p,'Service changes',12,48,29,246,white)
      p.fillStyle='#e8b52d';p.fillRect(9,83,w-18,9)
      label(p,'Queens Blvd',13,117,31,229,'#284941')
      label(p,'Check before you travel',13,151,18,247,'#385346')
      for(let i=0;i<15;i++){
        p.fillStyle=i%5?'#788078':'#242b2a'
        p.fillRect(13,177+11*i,i%5===4?148:i%5?248:210,5)
      }
    })
    postPair(b,key,d,x,f+1.245,depth,.257,.342)
  }
  return true
}
