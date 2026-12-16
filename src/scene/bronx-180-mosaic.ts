// Botanical glass, mirror surrounds, stone and the small-animal niches.
// Original geometric motifs for the fifteen positions in Station Villa.
import {PI,random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import type {Ctx} from './nyc-sign-graphics.ts'

const leaf=['#86a069','#77753f','#afc36f','#285449','#5c796b']
const petals=['#d84854','#f2b933','#cc6a9d','#fce4bf','#c27951','#aadce7']

function motif(p:Ctx,i:number){
  const rng=random(i*849+187),glass=i>=3&&i<7,mirror=i>=7&&i<10
  const fill=(color:string,x:number,y:number,w:number,h:number,theta=0)=>{
    p.fillStyle=color;p.beginPath()
    p.ellipse(x,y,w,h,theta,0,2*PI);p.fill()
  }
  const stroke=(ink:string,w:number,...points:number[])=>{
    p.lineWidth=w;p.lineCap='round';p.strokeStyle=ink;p.beginPath()
    p.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)p.lineTo(points[j],points[j+1])
    p.stroke()
  }
  const flower=(x:number,y:number,r:number)=>{
    const c=petals[Math.floor(rng()*petals.length)]
    for(let j=0;j<7;j++){
      const a=2*PI*(j/7+.3)
      fill(c,x+r*.59*Math.cos(a),y+r*.59*Math.sin(a),r*.55,r*.27,a)
    }
    fill('#e8c155',x,y,r*.29,r*.29);fill('#794031',x+1,y-1,r*.14,r*.14)
  }
  const g=p.createLinearGradient(0,0,62,260)
  g.addColorStop(0,glass?'#a0d3e3':mirror?'#698691':i<3?'#16263e':'#ede5d9')
  g.addColorStop(.63,glass?'#ffeed1':mirror?'#dbddd6':i<3?'#3e3844':'#c2d8d1')
  g.addColorStop(1,glass?'#719578':mirror?'#9da9ad':i<3?'#675845':'#e6e0cd')
  p.fillStyle=g;p.fillRect(0,0,256,256)
  if(i>=12){
    for(let j=0;j<37;j++){
      const x=rng()*256,y=26+rng()*219
      fill(['#6b6860','#93a39b','#898475','#cbc5ae','#506159'][j%5],
        x,y,6+rng()*27,5+rng()*13,-.5+rng()*.34)
    }
  }else{
    const stems=i<3?17:11
    for(let n=0;n<stems;n++){
      const theta=2*PI*n/stems
      const x=i<3?122+(rng()-.5)*(i===1?196:104):mirror||glass?129+116*Math.cos(theta):48+rng()*155
      const y=i<3?41+rng()*141:mirror||glass?157+126*Math.sin(theta):37+rng()*95
      const dx=mirror||glass?(x>128?243:13):128
      stroke('#4d7754',2+rng()*3,dx,219,x,y)
      for(let j=1;j<5;j++){
        const t=j/6
        fill(leaf[(n+j)%leaf.length],x*(1-t)+dx*t+(j%2?8:-8),y*(1-t)+219*t,12,4.8,j%2?-.81:.81)
      }
      flower(x,y,7+rng()*18)
    }
    if(i===0){
      // Antlers over the left doors.
      fill('#9f7144',62,173,43,23,.32);fill('#8c5838',22,152,15,14,.24)
      for(const k of [-1,1]){
        const x=75+k*25
        stroke('#e3d3a5',5,84,173,x,111,x-k*6,76)
        for(let n=0;n<3;n++)stroke('#e3d3a5',3,x,126-n*14,x+k*(29-n*6),101-n*17)
      }
      fill('#170f0e',82,166,4,4)
    }else if(i===2){
      fill('#9b9392',202,151,33,49,-.3);fill('#706b75',216,154,25,32)
      stroke('#9d9693',15,188,162,177,197,153,214,122,202,117,183)
      stroke('#e5d5ae',5,184,175,158,180,139,163)
      fill('#17150d',186,145,4,4)
    }else if(i===10||i===11){
      const x=i===10?106:150
      fill('#966743',x,174,41,39);fill('#7e4931',x,140,50,9);fill('#ca994f',x,208,36,6)
      fill('#719592',x,176,21,21);flower(x,176,13)
      const v=i===10?192:61
      fill('#f6e5d0',v,208,27,20);fill('#ebceae',v-9,189,16,18)
      for(const k of [-1,1])fill('#f9e2c9',v-8+6*k,166,5,21,k*.36)
      fill('#382d27',v-15,186,3,3)
    }
  }
  // Irregular joints remain distinct at arm's length.
  for(let y=0;y<256;y+=5)for(let x=-3;x<256;x+=6){
    p.fillStyle=rng()>.52?'#ffffff20':'#1621261a'
    const u=x+y%2*3
    p.fillRect(u,y,5,4)
    p.fillStyle='#15242733'
    p.fillRect(u,y+4,6,.84);p.fillRect(u+5,y,.87,4)
  }
}

function atlas(b:Batch){
  return plate(b,'east-180-flora',1024,1024,p=>{
    for(let i=0;i<15;i++){
      p.save();p.translate((i%4)*256,Math.floor(i/4)*256)
      p.beginPath();p.rect(0,0,256,256);p.clip();motif(p,i);p.restore()
    }
  })
}

// Panels share a single texture. Shape the semicircular crown in mesh
// space so the mosaic never covers a stone moulding or a doorway.
export function inlay(b:Batch,i:number,d:number,x:number,y:number,w:number,h:number,
  side:number,arch=0,transverse=false){
  b.ribbon(atlas(b),0xffffff,arch?36:1,(t,k)=>{
    const v=k?h-arch+arch*Math.sqrt(Math.max(0,1-(2*t-1)**2)):0
    const dx=(t-.5)*w*side
    const p=transverse?b.coord(d,x-dx,y+v):b.coord(d+dx,x,y+v)
    return [p,(i%4+.01+.98*t)/4,1-(Math.floor(i/4)+.99-.98*v/h)/4]
  })
}
