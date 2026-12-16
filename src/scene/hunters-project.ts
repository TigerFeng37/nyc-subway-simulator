// A small original glass-tile study of transit, wheels and wiring for
// the end walls beside the platform stairs. See the Keightley credit in
// docs/nyc-stations/Hunters-Point.md for the installed mosaic cycle.
import {type Batch,HALF} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import {plate,label} from './union-signs.ts'

function project(b:Batch,i:number){
  return mosaic(b,'hunters-transit-'+i,908,628,(p,w,h)=>{
    const ink='#1e2829'
    p.fillStyle='#f2f0e6';p.fillRect(0,0,w,h)
    p.fillStyle=i?'#dde4ce':'#bdced6';p.fillRect(45,114,w-92,h-185)
    p.strokeStyle=ink;p.lineWidth=7;p.strokeRect(45,114,w-92,h-185)
    p.fillStyle=i?'#8aa199':'#719aab';p.fillRect(49,341,w-99,209)
    for(let j=0;j<4;j++){
      const x=201+i*143+j*97,y=451+j*22
      p.fillStyle=['#c4b771','#64756e','#654454','#4c5446'][j]
      p.beginPath();p.moveTo(49,y);p.quadraticCurveTo(x,y-152,w-49,y);p.lineTo(w-49,552);p.lineTo(49,552);p.fill()
      p.strokeStyle=ink;p.lineWidth=6;p.stroke()
    }
    for(const [x,y,n,r] of [[271+i*327,203,23,177],[664-i*353,391,11,135]]){
      p.save();p.translate(x,y)
      for(let j=0;j<n;j++){
        p.rotate(2*Math.PI/n)
        const len=r-4*Math.cos(j*1.52)
        p.fillStyle=n>20?'#b8bfb7':'#f3e7cc'
        p.beginPath();p.moveTo(-6,40);p.lineTo(n>20?-9:-22,len);p.lineTo(n>20?7:22,len-3);p.lineTo(4,38);p.closePath()
        p.fill();p.lineWidth=3;p.stroke()
      }
      for(const [j,c] of ['#eee5c5','#c78431','#ad3e29','#ead5c1'].entries()){
        p.fillStyle=c;p.beginPath();p.arc(0,0,53-12*j,0,2*Math.PI);p.fill();p.stroke()
      }
      p.restore()
    }
    for(const j of [0,1,2]){
      const u=24+j*93,v=622-j*134
      p.beginPath();p.moveTo(u,129+j*38);p.lineTo(71+u,501-j*79)
      p.lineTo(721-v/2,519-59*j);p.lineTo(626+23*j,487-j*23)
      p.lineTo(w-32,284-j*62)
      p.strokeStyle=ink;p.lineWidth=22;p.stroke()
      p.strokeStyle=['#b94226','#ebbd64','#b6ab74'][j];p.lineWidth=14;p.stroke()
    }
  },5.9)
}

export function installation(b:Batch,d:number,x:number,k:number,i:number){
  const key=plate(b,'hunters-art-credit',393,414,(p,w,h)=>{
    p.fillStyle='#292b2d';p.fillRect(0,0,w,h)
    label(p,'Tricia Keightley',26,65,42,349)
    label(p,'Hunters Point Avenue Project',26,173,31,336)
    label(p,'Glass Mosaic',26,224,27,301)
    label(p,'MTA Arts & Design',26,362,25,297)
  })
  b.face(project(b,i),d,x+k*.024,1.487,3.29,2.276,k*HALF)
  b.face(key,d+k*1.884,x+k*.026,1.538,.29,.317,k*HALF)
}
