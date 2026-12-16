import {ExtrudeGeometry,Shape} from 'three'
import type {Wall} from './atlas-wall.ts'
import {HALF,type Batch} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import {blockTile,ceramicName} from './atlas-tiles.ts'

// One intrados and the solid spandrel above it. The porcelain follows the
// recessed wall plane, leaving the 3-D returns visible from an arriving cab.
const head=new Shape()
head.moveTo(-1.143,0)
head.lineTo(-1.143,1.119)
head.lineTo(1.143,1.119)
head.lineTo(1.143,0)
head.lineTo(.933,0)
head.absellipse(0,0,.933,.798,0,Math.PI,false,0)
head.lineTo(-1.143,0)
head.closePath()
const niche=new ExtrudeGeometry(head,{depth:.169,bevelEnabled:false,curveSegments:13})
niche.translate(0,0,-.0845)

export function alcoves(w:Wall){
  const {x,s,face,box,bays,stop,ctx:{id,b,f,y}}=w
  const tone=id==='A05'?0xb7ae9e:0xd1c7b8
  bays(2.286,(d,i,free,width)=>{
    if(width<2.285)return
    b.place(niche,'cement',d,x+s*.089,f+1.84,1,1,1,tone,s*HALF)
    for(const k of [-1,1]){
      const u=d+k*1.037
      box('cement',u,.916,.212,1.855,.174,tone)
      box('cement',u,.073,.212,.146,.195,0x8a8173)
      box('column',u,1.84,.213,.062,.192,0x99948b)
      if(i%4===2)box('steel',u,1.06,.048,2.087,.041,0x777572,.195)
    }
    box('cement',d,(2.94+y-f)/2,2.287,y-f-2.94,.189,tone)
    if(!free)return
    if(i%4===0)face(ceramicName(b,stop),d,1.824,1.42,.691,.028)
    else if(i%2===0)face(blockTile(b,stop,id==='A05'?'190':'181'),d,1.709,.459,.151,.029)
  })
}

// Original small fossil motifs for the museum station. This is a new set
// of drawings. No scan of the public artwork is used as a texture.
export function fossil(b:Batch,which:number){
  return mosaic(b,'A21-fossil-'+which,1016,514,(p,w,h)=>{
    p.fillStyle='#343831';p.lineCap='round';p.lineJoin='round'
    const oval=(x:number,y:number,rx:number,ry:number,a=0)=>{
      p.beginPath();p.ellipse(x,y,rx,ry,a,0,Math.PI*2);p.fill()
    }
    if(which===0){
      // Ammonite with a diminishing spiral and fine radial ribs.
      p.translate(w/2,h/2)
      oval(0,0,242,232)
      p.fillStyle='#6e6a56';p.strokeStyle='#181e18'
      for(let j=0;j<46;j++){
        const a=j*2*Math.PI/46
        oval(177*Math.cos(a),177*Math.sin(a),48,3.8,a+.22)
      }
      p.beginPath()
      for(let j=0;j<204;j++){
        const a=j*.104,r=226*Math.exp(-a*.143)
        p.lineTo(r*Math.cos(a),r*Math.sin(a))
      }
      p.lineWidth=12;p.stroke()
    }else if(which===1){
      // School of bony fishes.
      for(let j=0;j<3;j++){
        p.save()
        p.translate([173,484,815][j],[359,129,308][j]);p.rotate(j%2?.31:-.122)
        oval(0,0,111,44)
        for(const k of [-1,1]){
          oval(113,21*k,51,15,k*.613)
          oval(14,39*k,46,12,k*.34)
        }
        p.fillStyle='#e0d8ba';oval(-73,-11,8,8);p.restore()
      }
    }else{
      // A trail of three-toed tracks, alternating left and right.
      for(let j=0;j<5;j++){
        p.save()
        p.translate(121+192*j,258+(j%2?92:-92));p.rotate(j%2?.23:-.19)
        oval(0,0,29,36)
        for(let i=-1;i<=1;i++)oval(32,i*39,65,12,.57*i)
        oval(-41,0,23,9,.061)
        p.restore()
      }
    }
  },8,'atlas-')
}

export function queensBands(b:Batch){
  return mosaic(b,'F01-crossing',1920,72,(p,w,h)=>{
    p.fillStyle='#dbcdb7';p.fillRect(0,0,w,h)
    // Two broad ribbons occupy the same three courses of replacement
    // tile. Alternate which passes in front at each of the two folds.
    const stripe=(s:number)=>{
      p.strokeStyle=s>0?'#34578b':'#d76231'
      p.lineWidth=35.4
      p.beginPath();p.moveTo(-2,36-18*s);p.lineTo(409,36-18*s)
      p.lineTo(493,36+18*s);p.lineTo(1361,36+18*s)
      p.lineTo(1445,36-18*s);p.lineTo(w+2,36-18*s);p.stroke()
    }
    stripe(1);stripe(-1)
    p.save();p.beginPath();p.rect(1190,0,520,h);p.clip();stripe(1);p.restore()
  },24,'atlas-')
}

export function cityHall(b:Batch){
  return mosaic(b,'R24-cupola',348,348,(p,w,h)=>{
    // Clock tower vignette set into the five-foot frieze.
    p.fillStyle='#a48244';p.fillRect(0,0,w,h)
    p.fillStyle='#55817c';p.fillRect(12,12,w-24,h-24)
    p.fillStyle='#e1bd79';p.fillRect(18,18,w-36,h-36)
    p.fillStyle='#5c8494';p.fillRect(27,27,w-54,h-54)
    p.fillStyle='#42493c'
    for(let i=0;i<11;i++)p.fillRect(29+i*26,247-17*Math.cos(i),29,72)
    p.fillStyle='#d8c295';p.fillRect(33,262,282,55);p.fillRect(95,226,158,69)
    p.fillRect(130,153,88,81);p.fillRect(124,141,100,13);p.fillRect(145,112,58,35)
    p.beginPath();p.arc(174,113,29,Math.PI,2*Math.PI);p.fill()
    p.fillRect(171,57,6,36)
    for(let j=0;j<4;j++){
      p.fillStyle='#403c2c';p.fillRect(136+j*21,161,11,54)
    }
    p.fillStyle='#4a5a53';p.beginPath();p.arc(174,118,14,0,Math.PI*2);p.fill()
    p.fillStyle='#e6d6ab';p.fillRect(173,106,3,13);p.fillRect(173,117,8,3)
    for(let j=0;j<11;j++){
      p.fillStyle='#383a33';p.fillRect(40+j*25,272,11,29)
    }
  },8,'atlas-')
}
