import {DoubleSide,MeshStandardMaterial} from 'three'
import {type Batch,HALF} from './geometry.ts'
import {plate,transferFace,gateArrow} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'

// River to River. Small strips of glazed tile break up the grey
// fluting. The two sides have separate arrangements of coloured flags.
function tiles(b:Batch,side:number){
  return plate(b,'broadway-river-'+side,528,927,(p,w,h)=>{
    const red='#a7252d',orange='#e4492a',blue='#6294b6',green='#155744'
    p.fillStyle='#837d71';p.fillRect(0,0,w,h)
    const unit=(x:number,y:number,u:number,v:number,c:string)=>{
      p.fillStyle=c;p.fillRect(x+1,y+1,u-2,v-2)
      p.fillStyle='#ecd8b537';p.fillRect(x+1,y+1,u-2,2)
      p.fillStyle='#312b214c';p.fillRect(x+1,y+v-2,u-2,1)
    }
    for(let i=0;i<27;i++){
      for(const y of [0,h-85])unit(i*w/27,y,w/27,85,i%2?red:orange)
    }
    const flags=[red,green,blue,orange,green,blue]
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=132*j,y=210+211*i
      const face=(i*2+j*5+(side>0?3:1))%6
      if(face===0||face===2){
        unit(x,y,132,85,red)
        p.fillStyle=face===2?green:orange;p.beginPath();p.moveTo(x+1,y+1);p.lineTo(x+131,y+1)
        p.lineTo(x+1,y+84);p.closePath();p.fill()
      }else if(face===1||face===4)unit(x,y,132,85,orange)
      else for(let c=0;c<6;c++){
        if(face===3)unit(x,y+c*85/6,132,85/6,flags[(i+c+j)%6])
        else unit(x+c*22,y,22,85,flags[(i+2*c+j)%6])
      }
    }
  })
}

export function river(b:Batch,d:number,x:number,k:number){
  const board=plate(b,'broadway-holup',460,223,(p,w,h)=>{
    p.fillStyle='#222428';p.fillRect(0,0,w,h)
    p.fillStyle='#efebde';p.font='bold 43px Arial';p.fillText('Wopo Holup',17,54)
    p.font='italic 37px Georgia';p.fillText('River to River',17,119)
    p.font='26px Arial';p.fillText('1991',17,182)
  })
  b.box('base',d,x-k*.038,1.283,.066,1.952,1.15,0x5d554c)
  b.face(tiles(b,k),d,x-k*.073,1.283,1.112,1.93,-k*HALF)
  b.face(board,d-k*.765,x-k*.052,1.596,.368,.177,-k*HALF)
  const ribs='broadway-river-cast'
  b.ownSign(ribs)
  if(!b.kit.has(ribs))b.kit.set(ribs,new MeshStandardMaterial({
    side:DoubleSide,roughness:.891,emissive:0x67645e
  }))
  const cast=[0xc8c3b8,0xb6ac9c,0xc5bdab,0xa8a49b]
  for(let i=0;i<4;i++){
    const start=.495+.4395*i
    for(let j=0;j<18;j++){
      b.ribbon(ribs,cast[(j+i)%4],34,(t,edge)=>{
        const v=d+k*1.112*(t-.5),y=start+.01462*(j+edge)+.0073*Math.sin(t*30+j*.312+i)
        const off=.101+.012*Math.cos((j+edge)*Math.PI)+.004*Math.sin(t*12+i)
        return [b.coord(v,x-k*off,y),t,y,.791+(j%2)*.278]
      })
    }
  }
}

// One sign faces arriving passengers and another faces the exit stairs.
export function valleySigns(b:Batch){
  for(const k of [-1,1]){
    const word=k<0?'Downtown':'Uptown & The Bronx'
    const trains=plate(b,'broadway-125-dir-'+k,1344,218,transferFace(word,'1',-k))
    const exit=gateArrow(b,k<0?'Escalator|West side':'Stairs|East side',k,false)
    for(const d of [-21.203,-13.736]){
      const x=k*1.279
      b.box('rubber',d,x,2.315,2.563,.421,.093,0x131415)
      flushPanel(b,trains,d,x,2.315,2.498,.395,.054)
      flushPanel(b,exit,d,x,2.315,2.498,.395,-.054)
      b.box('column',d,x,2.584,.039,.335,.041,0x243a35)
    }
  }
}
