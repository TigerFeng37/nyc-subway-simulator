// Atlantic's 1908 local-platform tablets are set on two lines. The blue
// and buff scheme of the separate Brighton station follows a 5 ft module.
import {diamond,frame,mosaic,serif} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {HALF,type Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {glassBlocks} from './times-inlays.ts'

const pink='#be8778',buff='#ceac6e',navy='#263f57',cream='#fff4d6',green='#416158'
const bay=4.572
function tablet(b:Batch,irt:boolean){
  return mosaic(b,irt?'atlantic-irt':'atlantic-brighton',1104,irt?466:192,(p,w,h)=>{
    frame(p,w,h,irt?[[0,pink],[31,'#654c3f'],[39,buff],[61,green],[67,'#dbbc87'],[72,'#672f2e']]:
      [[0,navy],[7,buff],[18,cream],[24,navy]])
    if(irt){
      for(const y of [50,h-50])for(let i=0;i<32;i++){
        const x=54+i*(w-108)/31
        diamond(p,x,y,16,11,green)
        diamond(p,x,y,5,9,cream)
      }
      for(const x of [49,w-49])for(let i=0;i<12;i++){
        const y=51+i*(h-102)/11
        diamond(p,x,y,12,16,green)
        diamond(p,x,y,8,6,cream)
      }
      p.font='132px Helvetica, Arial, sans-serif';p.textAlign='center';p.textBaseline='middle'
      p.fillStyle=cream
      for(const [i,name] of ['ATLANTIC','AVENUE'].entries())p.fillText(name,w*.5,174+135*i,w-191)
    }else serif(p,'ATLANTIC AVENUE',w/2,h*.545,116,w-108)
  },8)
}

function crest(b:Batch,irt:boolean){
  return mosaic(b,irt?'atlantic-tulips':'atlantic-initial',irt?464:268,268,(p,w,h)=>{
    frame(p,w,h,irt?[[0,pink],[8,'#856244'],[12,buff],[21,'#cab16c']]:[[0,buff],[14,navy],[22,cream],[33,navy]])
    if(irt){
      for(const k of [-1,1]){
        p.save();p.translate(w*.5,h*.5);p.scale(k,1)
        p.lineWidth=9;p.strokeStyle=green
        p.beginPath();p.moveTo(72,64);p.bezierCurveTo(180,126,231,-10,158,-19)
        p.bezierCurveTo(103,-22,159,73,157,12);p.stroke()
        p.beginPath();p.moveTo(104,71);p.quadraticCurveTo(198,70,126,-76);p.stroke()
        for(const j of [-1,0,1])diamond(p,126+j*21,-57+Math.abs(j)*6,18,36,'#8e5241')
        p.restore()
      }
      p.fillStyle=green;p.beginPath();p.ellipse(w*.5,h*.5,85,101,0,0,Math.PI*2);p.fill()
      p.lineWidth=6;p.strokeStyle='#f6d29b';p.stroke()
    }
    serif(p,'A',w*.5,h*.559,irt?159:181,151,cream)
  },irt?14:8)
}

export function atlanticTile(w:Wall){
  const {ctx:{b,id},line,bays,box,face}=w
  const irt=id==='235'
  line(2.402,2.816,irt?0xb78370:0x344c63)
  if(irt){
    line(.604,.701,0xa55f59,.016)
    line(2.612,2.811,0xcba668,.016)
    line(2.792,2.863,0xe9d19a,.023)
    line(2.516,2.604,0xfff9de,.022)
  }else{
    line(2.437,2.755,0xc6a467,.015)
    line(2.51,2.675,0xe8d4a6,.017)
  }
  const border=mosaic(b,irt?'atlantic-florals':'atlantic-squares',720,146,(p,width,h)=>{
    p.fillStyle=irt?'#ba955a':buff;p.fillRect(0,0,width,h)
    for(let i=0;i<8;i++){
      const x=45+i*90
      diamond(p,x,h/2,44,55,irt?'#906c3c':navy)
      diamond(p,x,h/2,39,47,irt?'#dbb879':cream)
      diamond(p,x,h/2,16,21,irt?green:navy)
      if(irt)for(const k of [-1,1])diamond(p,x+27*k,h*.49,9,28,green)
    }
  },6)
  bays(1.524,(d,i,free,width)=>{
    face(border,d,irt?2.716:2.597,width+.001,irt?.191:.297,.035)
    if(free&&((i%3+3)%3===1)&&(!irt||Math.floor(i/3)%4!==0))
      face(crest(b,irt),d,2.521,irt?.851:.459,irt?.492:.459,.058)
  })
  bays(bay,(d,i,free)=>{
    if(!free)return
    const slot=(i%4+4)%4
    if(!slot){
      const width=irt?2.785:2.367,h=irt?1.176:.411,y=irt?1.939:1.959
      if(irt)box('base',d,y,width+.059,h+.061,.06,0x9a685a)
      face(tablet(b,irt),d,y,width,h,.084)
    }else if(!irt&&i===-14){
      const key=plate(b,'atlantic-BAM',1080,168,(p,w,h)=>{
        p.fillStyle='#fcf8df';p.fillRect(0,0,w,h)
        p.strokeStyle=navy;p.lineWidth=8;p.strokeRect(8,8,w-16,h-16)
        p.fillStyle=navy;p.font='bold 65px Helvetica,Arial,sans-serif';p.textAlign='center'
        p.fillText('BROOKLYN ACADEMY OF MUSIC',w/2,108,w-78)
      })
      face(key,d,1.743,2.457,.382,.078)
    }
  })
}

export function atlanticVaultLights({b,deck,f,north}:BayContext){
  if(!deck.island)return
  const mid=(deck.left+deck.right)/2
  // Glass pavement at the narrow break in the express stair group.
  for(const v of [15.007,16.089]){
    const d=deck.d+north*v
    b.box('steel',d,mid,f+.006,2.081,.012,1.074,0x4b4d49)
    b.face(glassBlocks(b),d,mid,f+.015,2.041,1.027,0,0xc6d4cc,-HALF)
  }
}

// Original small city studies for the rotating passage exhibition. Each
// panel is drawn once on a translucent backlit frame, below the lamps.
export function cityStudy(b:Batch,scene:number){
  return plate(b,'atlantic-window-'+scene,704,440,(p,w,h)=>{
    const hue=['#b56445','#7b90a3','#88988c','#8d6170'][scene]
    const gradient=p.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,hue);gradient.addColorStop(.62,'#f9e7c6')
    gradient.addColorStop(1,'#6b6e72')
    p.fillStyle=gradient;p.fillRect(0,0,w,h)
    p.fillStyle='#f3d6a0';p.beginPath();p.arc(373+57*scene,138,48,0,Math.PI*2);p.fill()
    for(let i=0;i<20;i++){
      const x=i*41,y=191+53*Math.sin(i*17+scene*.74)
      p.fillStyle='#44465389';p.fillRect(x,y,41,h-y)
      p.fillRect(x+11,y-18,14,23)
    }
    for(let i=0;i<7;i++){
      const x=i*110-31,y=248+64*Math.sin(i*91+scene*3.14)
      p.fillStyle=['#484144','#353745','#604c47'][(i+scene)%3]
      p.fillRect(x,y,109,h-y);p.fillRect(x-4,y-9,117,12)
      for(let u=x+12;u<x+100;u+=30)for(let v=y+22;v<h;v+=42){
        p.fillStyle=Math.sin(v*u)>0?'#ecb67b':'#252630';p.fillRect(u,v,21,32)
      }
      if(i%2===1){
        p.fillStyle='#393538'
        p.fillRect(x+18,y-79,43,61)
        for(const k of [28,48])p.fillRect(x+k,y-43,6,49)
        p.beginPath();p.moveTo(x+13,y-76);p.lineTo(x+37,y-96);p.lineTo(x+66,y-76);p.fill()
      }
    }
    p.strokeStyle='#282738';p.lineWidth=17
    const y=123+scene*27
    p.beginPath();p.moveTo(0,y);p.lineTo(w,y+83);p.stroke()
    for(let x=74;x<w;x+=179){
      const top=y+83*x/w
      p.fillStyle='#282738';p.fillRect(x,top,21,h-top)
      p.beginPath();p.moveTo(x-42,top-6);p.lineTo(x+12,top+58);p.lineTo(x+68,top+7);p.stroke()
    }
  })
}
