// Original glass-tile studies in the three north-mezzanine art bays.
// Gold and cobalt waves carry through from the yola to the two portraits.
import {type Batch,HALF,PI,random} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {mosaic} from './bmt-ceramic.ts'

type Paint=CanvasRenderingContext2D
const gold='#eab63e',lemon='#ffe67c',sky='#cfdaad',teal='#539095',blue='#155785',deep='#102d58',dark='#131f33'
function shape(p:Paint,c:string,coords:number[]){
  p.beginPath();p.moveTo(coords[0],coords[1])
  for(let j=2;j<coords.length;j+=2)p.lineTo(coords[j],coords[j+1])
  p.closePath();p.fillStyle=c;p.fill()
}
function oval(p:Paint,x:number,y:number,w:number,h:number,c:string,tilt=0){
  p.beginPath();p.ellipse(x,y,w,h,tilt,0,2*PI)
  p.fillStyle=c;p.fill()
}
function water(p:Paint,w:number,y:number,rows:number){
  const inks=[sky,teal,blue,deep,gold,lemon]
  for(let i=0;i<rows;i++){
    p.beginPath();p.moveTo(0,y)
    for(let x=0;x<=w;x+=3){
      const t=x*.014+i*.191
      p.lineTo(x,y+i*8+14*Math.sin(t)+3*Math.cos(t*3.8))
    }
    p.strokeStyle=inks[(i+i%3)%6];p.lineWidth=i%4===1?5:12;p.stroke()
  }
}
function yola(p:Paint,w:number,h:number){
  const rng=random(1715)
  p.fillStyle=gold;p.fillRect(0,0,w,h)
  oval(p,452,151,143,143,lemon);oval(p,1288,153,105,105,sky)
  for(let j=0;j<32;j++){
    const x=841+j*23.194,y=68+rng()*109
    p.fillStyle=j%2?'#bd852c':'#c29147';p.fillRect(x,y,23.41,229-y)
    if(j%3===1)for(let r=0;r<5;r++)p.fillRect(x+8,y-r*2,8,3)
  }
  water(p,w,221,26)
  for(let j=0;j<58;j++){
    const x=78+675*rng(),y=159+58*rng()+.000291*(x-412)**2
    const shift=rng()*9-4.5
    const c=[blue,teal,deep,dark,sky,deep][Math.floor(rng()*6)]
    shape(p,c,[x-17,y+13,x-5,y+2,x+14,y+7,x+28,y+61,x-30,y+54])
    oval(p,x+shift,y-10,12.8,15.9,dark,rng()*.3)
    oval(p,x+shift-4,y-6,6.1,8.7,c,-.3)
  }
  shape(p,dark,[44,206,244,253,484,261,708,234,818,192,749,266,634,323,442,351,183,326,89,269])
  for(let j=0;j<4;j++){
    const y=249+j*13
    shape(p,[sky,teal,gold,blue][j],[83+j*16,y-13,323,y+31,622,y+17,773-j*23,y-24,617,y+29,314,y+43])
  }
  shape(p,blue,[960,285,1214,252,1411,251,1536,213,1536,323,963,353])
  shape(p,deep,[1190,165,1232,163,1266,278,1163,276])
  oval(p,1211,147,19,23,dark)
  water(p,w,322,9)
}
function portrait(p:Paint,w:number,h:number,east:boolean){
  p.fillStyle=east?sky:gold;p.fillRect(0,0,w,h)
  for(let i=8;i>0;i--)oval(p,185,217,116+i*32,115+i*26,i%2?lemon:gold)
  water(p,w,297,21)
  p.save();p.translate(east?391:235,195);p.scale(east?-1:1,1)
  shape(p,dark,[-177,243,-112,102,-55,61,-43,6,19,22,32,86,106,131,157,245])
  oval(p,-14,-59,101,113,dark,-.34)
  oval(p,18,-32,73,108,teal,-.064)
  shape(p,deep,[-15,-131,19,-126,8,-62,39,-47,13,-22,36,3,2,19,0,49,-34,13,-51,-23])
  shape(p,sky,[49,-91,75,-68,68,-43,84,-8,68,3,67,26,32,58,9,39,38,12,44,-18])
  shape(p,lemon,[-68,-89,-7,-113,58,-105,84,-85,22,-160,-71,-143])
  for(let j=0;j<18;j++)oval(p,-84+j*7,-116-Math.sin(j*.21)*31,8,14,deep,.6)
  for(const x of [-3,54])oval(p,x,-52,11,5,dark,-.077)
  oval(p,26,19,17,4,dark)
  shape(p,blue,[-60,64,-8,127,41,74,82,104,47,247,-69,244,-103,153])
  p.restore()
  if(!east){
    p.save();p.translate(412,216);p.rotate(-.116)
    p.fillStyle=sky;p.fillRect(-7,-7,238,197)
    p.strokeStyle=deep;p.lineWidth=5;p.strokeRect(2,2,221,182)
    p.fillStyle=blue;p.font='bold 21px Helvetica';p.fillText('ORIGINAL',53,36)
    for(let i=0;i<9;i++)p.fillRect(22,53+9*i,184,3)
    oval(p,52,149,24,23,gold);p.restore()
  }
}

export function ridgeGlass(state:Layout,b:Batch,mezz:Axis){
  run(state,b,mezz,()=>{
    const panel=mosaic(b,'ridge-yola',1536,384,yola,6,'atlas-')
    // The west wall looks across the upper landing to the fare line.
    b.box('base',75.472,-8.021,1.282,.164,2.416,9.333,0x55442f)
    b.face(panel,75.472,-7.929,1.282,9.226,2.314,HALF)
    b.box('lamp',75.472,-7.68,2.581,.142,.063,8.917,0xfff4d5)
    for(const k of [-1,1]){
      const tile=mosaic(b,'ridge-stair-'+k,666,432,(p,w,h)=>portrait(p,w,h,k>0),6,'atlas-')
      b.box('base',59.766,k*8.037,.491,.134,2.127,3.248,0x675234)
      b.face(tile,59.766,k*7.957,.491,3.158,2.038,-k*HALF)
      b.box('lamp',59.766,k*7.756,1.614,.109,.06,3.005,0xfff2d5)
    }
  })
}
