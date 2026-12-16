import type {Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'
import {porcelain,frame,mosaic,serif,diamond} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate} from './union-signs.ts'

const green='#133e32',umber='#815133',ochre='#b8874d',pearl='#eee5c6'
const trim=0x8c876c,reed=0xae854b,band=2.54

function tablet(b:Batch){
  return mosaic(b,'nevins-tablet',1130,412,(p,w,h)=>{
    p.fillStyle='#efecdf';p.fillRect(0,0,w,h)
    for(const [x,y,v,d,color] of [
      [6,128,w-12,239,umber],[14,138,w-28,221,ochre],
      [314,0,502,h,umber],[329,0,472,h,ochre],
      [38,159,w-76,173,green],[116,351,w-232,19,pearl],
      [337,336,456,64,'#675736'],[350,348,430,40,'#cca469'],
      [404,358,322,23,umber],[518,1,94,83,green],[530,0,70,73,ochre]
    ] as [number,number,number,number,string][]){
      p.fillStyle=color;p.fillRect(x,y,v,d)
    }
    for(const k of [-1,1]){
      for(const t of [-1,1]){
        p.fillStyle=green;p.fillRect(w/2+k*539-17,247+102*t-18,34,36)
        diamond(p,w/2+k*(150+43*t),373,18,16,umber)
      }
      p.save();p.translate(w/2,0);p.scale(k,1)
      p.strokeStyle='#594d2e';p.lineWidth=8
      for(const [x,y] of [[3,81],[73,81],[148,81],[75,16],[150,16]]){
        p.beginPath();p.moveTo(x,y+65);p.lineTo(x,y);p.lineTo(x+61,y)
        p.lineTo(x+61,y+51);p.lineTo(x+17,y+51);p.lineTo(x+17,y+19)
        p.lineTo(x+43,y+19);p.lineTo(x+43,y+34);p.stroke()
      }
      p.restore()
    }
    p.fillStyle=pearl;p.font='500 150px Arial, sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillText('NEVINS ST.',w/2,251,w-137)
  },9,'irt-')
}

export function nevinsWall(w:Wall){
  const {ctx:{f,b,y},line,x,s,a,z}=w
  const letter=mosaic(b,'nevins-letter',234,234,(p,w,h)=>{
    frame(p,w,h,[[0,'#84947a'],[6,'#a1c4ae'],[54,'#163d31']])
    serif(p,'N',w/2,h/2+7,107,108,pearl)
  },13,'irt-')
  const name=tablet(b)
  b.sweep('liner',a,z,[[x,-.48],[x,y]],0x453e37,2.4384)
  line(-.547,band+.275,0xf9f8eb,.022,porcelain(b,true),1.8288)
  for(const [low,high,color] of [[-.148,-.072,trim],[.224,.291,trim],
    [band-.279,band-.214,trim],[band+.034,band+.112,trim],[band+.112,band+.254,reed]]){
    line(low,high,color,.026,porcelain(b),.3048)
  }
  line(-.08,.231,0x4c4231,.031)
  b.sweep(ceramic(b,'warning'),a,z,[[x+s*.038,f+.076+s*.146],[x+s*.038,f+.076-s*.146]],
    0xfffcf8,.376,.93)
  for(let h=-.61;h>-.978;h-=.123)b.pipe('rubber',a,z,x+s*.089,f+h,.049,0x282828)
  w.bays(4.572,(d,i,free,width)=>{
    if(!free)return
    for(const [u,color] of [[-.256,trim],[0,reed],[.256,trim],[-width/2,trim]]){
      const center=d+u
      w.box('tile',center,1.121,.067,3.317,.014,color,.047)
      w.box('tile',center,.079,.067,.305,.012,trim,.052)
    }
    w.face(letter,d,band,.556,.556,.064)
    if(i%3!==1&&i%3!==-2)return
    const at=d+w.ctx.north*2.286
    if(at<a+1.42||at>z-1.42)return
    w.box('tile',at,1.682,2.504,1.146,.015,trim,.062)
    w.box('tile',at,1.697,2.376,1.025,.017,0xfaf8e6,.076)
    w.face(name,at,1.751,2.265,.987,.092)
  })
}

// Original stencil vignettes in the scale and enamel palette of the
// ticket hall frieze. Tools and plants stand in for the original figures.
export function workFrieze(b:Batch,i:number){
  return plate(b,'nevins-frieze-'+i,896,104,(p,w,h)=>{
    const colors=['#aac5c4','#bdccaa','#d5ad6b','#95aeb9'],ink='#282d29'
    frame(p,w,h,[[0,'#45524a'],[3,'#e9d89b'],[7,colors[i%4]]])
    for(let j=0;j<6;j++){
      const x=75+j*149
      p.save();p.translate(x,50)
      p.fillStyle=ink;p.strokeStyle=ink;p.lineWidth=4
      const pattern=(i+j)%4
      if(pattern===0){
        // The trusses and piers of the bridge.
        p.fillRect(-63,19,126,6)
        for(const k of [-1,1]){
          p.fillRect(37*k-4,-27,8,62)
          p.beginPath();p.moveTo(0,9);p.quadraticCurveTo(k*24,6,k*37,-26)
          p.lineTo(k*66,21);p.stroke()
        }
      }else if(pattern===1){
        p.fillRect(-4,-15,8,55)
        for(let n=0;n<7;n++){
          p.beginPath();p.ellipse(Math.cos(n*1.02)*25,-9+Math.sin(n*1.02)*13,24,14,n*.3,0,2*Math.PI);p.fill()
        }
      }else if(pattern===2){
        p.fillRect(-46,2,94,23)
        p.beginPath();p.moveTo(-55,25);p.lineTo(55,25);p.lineTo(43,35);p.lineTo(-43,35);p.fill()
        for(const k of [-1,1])p.fillRect(k*11-6,-23,12,23)
        p.fillStyle=colors[i%4]
        for(let n=-3;n<=3;n++)p.fillRect(11*n,9,5,6)
      }else{
        for(const k of [-1,1]){
          p.beginPath();p.arc(k*34,12,22,0,2*Math.PI);p.stroke()
        }
        p.beginPath();p.moveTo(-34,12);p.lineTo(-11,-16);p.lineTo(26,-16)
        p.lineTo(1,12);p.lineTo(-34,12);p.moveTo(1,12);p.lineTo(-14,-24)
        p.moveTo(34,12);p.lineTo(24,-29);p.lineTo(39,-29);p.stroke()
      }
      p.restore()
    }
  })
}
