import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'
import {porcelain,mosaic} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'

function number(b:Batch,ind:boolean){
  return mosaic(b,'circle-'+(ind?'express':'local'),416,304,(p,w,h)=>{
    const field=ind?'#263f96':'#334b3a'
    p.fillStyle=field;p.fillRect(0,0,w,h)
    p.fillStyle='#fbfaf1';p.font='bold 339px Helvetica,Arial,sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillText('59',208,172,349)
  },ind?101:76,'atlas-')
}

function tablet(b:Batch){
  return mosaic(b,'circle-letters',1392,355,(p,w,h)=>{
    const green='#284637',dark='#505343',stone='#94907f',grey='#807f71',pearl='#e6dcc1'
    for(const [i,tone] of [grey,pearl,stone,pearl,dark,pearl,green,pearl,green].entries()){
      const t=[0,13,24,30,66,71,81,86,93][i]
      p.fillStyle=tone;p.fillRect(t,t,w-2*t,h-2*t)
    }
    p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#f3eddc';p.font='bold 169px Helvetica,Arial,sans-serif'
    p.fillText('COLUMBUS CIRCLE',w/2,h/2+12,w-215)
    for(const y of [47,308])for(let x=53;x<w-31;x+=44){
      p.beginPath();p.moveTo(x-20,y);p.lineTo(x,y+16);p.lineTo(x+20,y);p.lineTo(x,y-16)
      p.closePath();p.fillStyle=dark;p.fill()
      p.beginPath();p.arc(x,y,6,0,Math.PI*2);p.fillStyle=pearl;p.fill()
    }
    for(const x of [47,w-47])for(let y=86;y<h-72;y+=42){
      p.fillStyle=dark;p.fillRect(x-5,y-21,10,42)
      p.beginPath();p.arc(x,y,14,0,Math.PI*2);p.fill()
    }
  },8,'atlas-')
}

export function circleTile(w:Wall){
  const {ctx:{id,b,y,f},bays,box,line,face}=w
  const ind=id==='A24',tile=porcelain(b),mark=number(b,ind)
  if(ind){
    line(2.05,2.595,0x16191c,.021,tile)
    line(2.095,2.552,0x273f91,.028,tile)
    bays(4.572,(d,i,free)=>{
      if(!free)return
      if(i%3===0)face(mark,d,2.3235,.626,.457,.053)
      face(blockTile(b,w.stop,'59',true),d,1.622,.305,.1524,.055)
    })
    return
  }
  if(w.track)return
  const arch=porcelain(b,true),stone=0xa6a096,glaze=0x354f3d
  line(.01,.801,0xbd884b,.03,arch,1.83)
  line(.807,.973,stone,.052,'stone')
  line(.973,2.634,0xfbf9ec,.025,arch,1.83)
  line(2.634,y-f-.023,0xefe8d2,.028,arch,1.83)
  line(2.633,2.987,glaze,.041,tile)
  line(2.61,2.641,0x242c20,.055)
  line(2.967,3.012,0x2b4433,.057)
  const name=tablet(b)
  bays(4.572,(d,i,free)=>{
    if(!free)return
    if(i%2===0){
      box(arch,d,1.333,.432,2.662,.02,0xc8a363,.045)
      for(const h of [.109,2.552])box('stone',d,h,.479,.106,.095,stone)
      face(mark,d,2.803,.491,.361,.089)
    }else{
      box('stone',d,2.078,3.116,.945,.057,stone,.071)
      face(name,d,2.078,2.938,.748,.108)
    }
  })
}
