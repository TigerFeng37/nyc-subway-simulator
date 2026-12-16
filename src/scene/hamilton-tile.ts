// The broad brown name tablets have a yellow frame, the small tile captions
// spell PKWAY without a period, and repaired parts of the stripe are orange.
import {random,type Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import type {Wall} from './atlas-wall.ts'

const tile=.1524
function tablet(b:Batch,direction=false){
  const title=direction?'CONEY ISLAND':'FT. HAMILTON PKWAY.'
  return plate(b,'greenwood-'+title,direction?693:1440,direction?171:207,(p,w,h)=>{
    const noise=random(2601)
    p.fillStyle='#75392c';p.fillRect(0,0,w,h)
    if(direction){
      label(p,title,w/2,67,84,w-82,'#fffbe9','center')
      p.fillStyle='#fffbea'
      p.fillRect(99,118,w-168,8)
      p.fillRect(83,114,37,16)
      p.beginPath();p.moveTo(98,105);p.lineTo(59,122);p.lineTo(98,139);p.fill()
    }else{
      p.strokeStyle='#feb533';p.lineWidth=54;p.strokeRect(0,0,w,h)
      label(p,title,w/2,111,128,w-175,'#fffae8','center')
    }
    for(let y=0;y<h;y+=9)for(let x=0;x<w;x+=9){
      p.fillStyle=(noise()>.47?'rgba(248,213,123,':'rgba(27,9,5,')+noise()*.162+')'
      p.fillRect(x,y,9,9)
      p.fillStyle='#16140980';p.fillRect(x,y,.7,9);p.fillRect(x,y,9,.7)
      p.fillStyle='#ffefbe56';p.fillRect(x+1,y+.8,7,.74)
    }
  })
}

export function coneyIsland(b:Batch,d:number,x:number){
  b.face(tablet(b,true),d,x,1.949,1.982,.489,0)
  b.box('column',d-.027,x,.908,1.383,1.413,.057,0x242b2d)
  b.face('ad1',d-.059,x,.908,1.336,1.361,0)
}

export function hamiltonWall({ctx:{b,deck},line,stop,band,border,bays,box,face}:Wall){
  const q=porcelain(b),under=15*tile
  line(under-.5*tile,under+2.5*tile,border,.015,q)
  line(under,under+2*tile,band,.024,q)
  bays(4.572,(d,i,free)=>{
    if(!free)return
    const k=(i+36)%4
    if((i+42)%7===1){
      const h=under+(i%2?.5:1.5)*tile
      box(q,d+.62,h,tile,tile,.016,0xee4819,.031)
      if(i>0)box(q,d+.62+tile,h,tile,tile,.016,0xfa7220,.031)
    }
    if(k===0){
      face(tablet(b),d,1.716,4.267,.613,.042)
      const street=i>=0?'PROSPECT AV':'FT HAMILTON PKWY'
      const left=deck.uptown===(i>=0)
      const caption=left?'← '+street:street+' →'
      face(blockTile(b,stop,caption),d,1.174,caption.length*tile,tile,.033)
      return
    }
    const text='FT HAMILTON PKWAY'
    face(blockTile(b,stop,text),d,2.062,text.length*tile,tile,.041)
    if(k!==2)return
    for(const j of [-1,1]){
      const v=d+j*.664
      box('column',v,1.186,1.309,1.388,.067,0x353735)
      face('ad'+Math.abs((i+j)%4),v,1.186,1.249,1.335,.075)
    }
  })
}
