import {HALF,PI,type Batch} from './geometry.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate} from './union-signs.ts'
import {green} from './broadway-el-plan.ts'

const stone=0xb2a893,border=0x426755,buff=0xc99961
// Semicircular brick and concrete returns. All seven west lights share
// their springing height with the double arch on Nagle Avenue.
export function light(b:Batch,d:number,x:number,r:number,h:number,height:number,door=false){
  const spring=h+r,top=spring+.235
  const depth=door?.522:.344,n=22
  if(!door){
    b.box('cement',d,x,.473,2*r,.946,depth,stone)
    b.box('glass',d,x,(h+.946)/2,2*r,h-.946,.047,0x7ba199)
    for(const y of [.957,h-1.14,h])b.box('column',d,x,y,2*r,.081,.105,green)
    for(let i=-2;i<=2;i++)b.box('column',d,x+r*i/3,(h+.947)/2,.053,h-.947,.096,green)
  }else{
    for(const t of [-1,1]){
      // Glazed leaves stand clear of each entrance.
      b.box('column',d-.574,x+t*(r-.113),1.25,.13,2.495,1.304,green)
      b.box('glass',d-.566,x+t*(r-.193),1.761,.036,1.011,1.158,0x8aabae)
      b.box('steel',d-.631,x+t*(r-.227),1.105,.041,.057,1.104,0xbcbcb4)
    }
    b.box('column',d,x,h-.108,r*2,.211,.233,green)
  }
  for(const t of [-1,1]){
    const u=x+t*(r+.088)
    b.box('cement',d,u,h/2,.176,h,depth,stone)
    b.box('column',d,x+t*r,h/2,.076,h,depth+.063,green)
    b.box('paint',d-.018,u,h/2,.151,h,depth+.063,border)
    b.box('cement',d+.037,u,h,.289,.164,depth+.155,0xd3c7b0)
  }
  const v=(a:number)=>[x+Math.cos(a)*r,h+Math.sin(a)*r]
  for(let j=0;j<n;j++){
    const a=j*PI/n,t=(j+.5)*PI/n,z=(j+1)*PI/n
    const [l]=v(a),[u]=v(z),[m,y]=v(t)
    b.box('glass',d,m,.5*(h+y),l-u+.013,y-h+.026,.065,0x6a8b8a)
    b.box('cement',d,m,(height+y)/2,l-u+.016,height-y,depth,stone)
    b.box('cement',d,m+.087*Math.cos(t),y+.087*Math.sin(t),.269,r*PI/n+.018,depth+.161,0xc7bba5,0,0,t)
    b.box('paint',d-.106,m+.061*Math.cos(t),y+.061*Math.sin(t),.161,r*PI/n+.017,depth+.031,border,0,0,t)
    b.box('column',d,m,y,.049,r*PI/n+.018,depth+.179,green,0,0,t)
  }
  for(let j=1;j<8;j++){
    const [m,y]=v(j*PI/8)
    b.rod('column',b.coord(d-.042,x,h),b.coord(d-.042,m,y),.027,green)
  }
  for(const t of [-1,1])b.box('cement',d,x+t*(r+.083),(height+h)/2,.178,height-h,depth,stone)
  b.box('cement',d+.058,x,top-.084,.266,.368,depth+.195,0xd3c7b5)
}

// A field of small white glazed tile over Roman brick. Tile coordinates
// are in metres so adjacent piers and the two-sided doorway match.
export function dado(b:Batch,a:number,z:number,x:number,k:number,height:number){
  b.sweep(ceramic(b,'brick'),a,z,[[x,0],[x,1.221]],buff,1.12)
  b.sweep(ceramic(b,'subway'),a,z,[[x,1.221],[x,height]],0xddd8c7,1.528)
  const d=(a+z)/2
  for(const [y,t,c] of [[.131,.261,0x584f48],[1.196,.093,0x996f48],
    [height-.432,.041,0x979373],[height-.269,.284,border],[height-.083,.069,0xb7a672]]){
    b.box('paint',d,x-k*.01,y,.065,t,z-a,c)
  }
  const count=Math.floor((z-a)/.274)
  for(let j=0;j<count;j++)
    b.box('paint',d+(j-(count-1)/2)*.274,x-k*.043,height-.261,.025,.097,.097,0xc0b475,0,.785)
}

// Original ceramic relief study of flock and moon, in muted cobalt,
// warm ochre and white on the southern wall facing the gate bank.
export function flock(b:Batch,d:number,x:number){
  const image=plate(b,'dyckman-flight',1300,476,(p,w,h)=>{
    p.fillStyle='#e0d4b2';p.fillRect(0,0,w,h)
    p.fillStyle='#d5a046';p.fillRect(0,77,w,308)
    p.fillStyle='#bbb7a5';p.beginPath();p.arc(931,221,175,0,2*PI);p.fill()
    p.lineWidth=16;p.strokeStyle='#f7ead1';p.stroke()
    for(let i=0;i<27;i++){
      const v=47+i*45.6,u=202+74*Math.sin(i*.575)+23*Math.cos(i*3.52)
      p.save();p.translate(v,u);p.rotate(Math.cos(i*2.139)*.67)
      p.scale(.44+.52*Math.cos(i*.734)**2,.61+.339*Math.sin(i*4.01)**2)
      for(const [dy,c] of [[4,'#766149'],[-3,'#faf2d8'],[0,i%4?'#4e5b68':'#c6bda7']] as const){
        p.beginPath();p.moveTo(-52,-18+dy);p.quadraticCurveTo(-9,-9+dy,0,15+dy)
        p.quadraticCurveTo(13,-11+dy,53,-27+dy);p.quadraticCurveTo(23,5+dy,8,29+dy)
        p.lineTo(-6,33+dy);p.quadraticCurveTo(-15,4+dy,-52,-18+dy)
        p.fillStyle=c;p.fill()
      }
      p.restore()
    }
    for(let i=0;i<h;i+=34)for(let j=0;j<w;j+=34){
      p.lineWidth=1.1;p.strokeStyle='#897e6c';p.strokeRect(j,i,34,34)
    }
  })
  b.box('column',d,x,2.041,7.141,2.691,.13,green)
  b.face(image,d+.073,x,2.041,6.992,2.557,PI)
}

export function dyckmanTile(b:Batch,d:number,x:number){
  const tablet=plate(b,'dyckman-portal-name',1008,221,(p,w,h)=>{
    p.fillStyle='#354d3e';p.fillRect(0,0,w,h)
    for(const [i,c] of ['#866949','#829779','#a29769','#ded5b8','#488079','#427b88','#245771'].entries()){
      const border=5+i*5
      p.fillStyle=c;p.fillRect(border,border,w-2*border,h-2*border)
    }
    p.font='bold 113px Georgia,serif';p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#e6dfca';p.fillText('DYCKMAN ST',w/2,h/2+7,w-131)
    for(let j=0;j<h;j+=9)for(let i=0;i<w;i+=9){
      p.strokeStyle='#23251e67';p.lineWidth=.78;p.strokeRect(i,j,9,9)
      p.fillStyle=(i+3*j)%7<3?'#cdbd9821':'#141e2017';p.fillRect(i,j,9,9)
    }
  })
  b.box('cement',d,x,1.724,.194,1.106,4.579,0x887d68)
  b.face(tablet,d,x-.103,1.724,4.421,.977,-HALF)
}
