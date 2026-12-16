// New tile drawings for the two 161 Street installations. The projecting
// walls have real returns and a different depth from the artwork behind.
import {random} from './geometry.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {type Axis} from './outdoor-frame.ts'
import {plate} from './union-signs.ts'

type Point=[number,number]

export function panel({at,b}:Axis,key:string,depth:number,lo:Point,ro:Point,ri:Point,li:Point,
                      edge=0x857b6a,back=.035){
  const corners=[lo,ro,ri,li]
  b.ribbon(key,key==='rubber'?edge:0xffffff,1,(y,x)=>[at(depth,...corners[y?3-x:x]),x,y])
  for(const [i,p] of corners.entries()){
    const q=corners[(i+1)%4]
    b.ribbon('base',edge,1,(y,x)=>[at(y?depth:back,...(x?q:p)),x,y])
  }
}

export function grout(p:Ctx,w:number,h:number,pitch:number,ink='#50443223'){
  p.fillStyle=ink
  for(let x=0;x<w;x+=pitch)p.fillRect(x,0,1.2,h)
  for(let y=0;y<h;y+=pitch)p.fillRect(0,y,w,1.2)
}

function frieze(p:Ctx,w:number,h:number){
  p.fillStyle='#faf6ed';p.fillRect(0,0,w,h)
  for(const [k,color] of ['#29374b','#df9e36','#29374b','#fcf8ef'].entries()){
    const u=28+k*9
    p.fillStyle=color;p.fillRect(u,u,w-2*u,h-2*u)
  }
  for(const x of [41,w-41])for(const y of [41,h-41]){
    p.save();p.translate(x,y);p.rotate(Math.PI/4)
    p.fillStyle='#26364c';p.fillRect(-16,-16,32,32)
    p.fillStyle='#a34335';p.fillRect(-8,-8,16,16)
    p.restore()
  }
  grout(p,w,h,26)
}

// An invented view through the window. Branches run behind the metal
// mullions. Tile courses on the sill converge beyond the far parapet.
function canopy(p:Ctx,w:number,h:number){
  const rng=random(414161)
  const sky=p.createLinearGradient(0,0,0,207)
  sky.addColorStop(0,'#66979e');sky.addColorStop(.71,'#bddbea');sky.addColorStop(1,'#f5efd7')
  p.fillStyle=sky;p.fillRect(0,0,w,h)
  const leaves=['#1a4c45','#437453','#7d9953','#91aa5a','#1c5447','#bcc367','#778545','#548582']
  for(let i=0;i<42;i++){
    const x=(i+.5)*w/42,y=97+62*Math.cos(x*.018)
    for(let j=0;j<89;j++){
      p.fillStyle=leaves[Math.floor(rng()*leaves.length)]
      p.beginPath()
      p.ellipse(x+135*(rng()-.5),y+149*rng(),4+rng()*12,3+rng()*5,rng()*2,0,Math.PI*2)
      p.fill()
    }
  }
  function branch(x:number,y:number,t:number,n:number){
    const reach=n*7+rng()*34
    const u=x+Math.sin(t)*reach,v=y-Math.cos(t)*reach
    for(const k of [0,1]){
      p.beginPath();p.moveTo(x+k*n*.65,y);p.lineTo(u+k*n*.42,v)
      p.strokeStyle=k?'#bd9554':'#333828';p.lineWidth=k?n*.58:n*2.13;p.stroke()
    }
    if(n>1)for(const k of [-1,1])branch(u,v,t+k*(rng()*.56+.18),n-1)
    if(n<=2)for(let i=0;i<12;i++){
      p.fillStyle=leaves[Math.floor(rng()*leaves.length)]
      p.fillRect(u+68*(rng()-.5),v+51*(rng()-.5),3+rng()*11,4+rng()*4)
    }
  }
  for(let i=0;i<10;i++)branch(168+203*i,219,rng()-.51,5)
  for(const x of [332,914,1484,1773]){
    p.fillStyle='#172b2f';p.fillRect(x,0,11,218)
    p.fillStyle='#c5bd89';p.fillRect(x,0,3,218)
  }
  for(const [y,color] of ['#e6d4a5','#3b3730','#75858a'].entries()){
    p.fillStyle=color;p.fillRect(0,203+y*5,w,h)
  }
  p.fillStyle='#956a35';p.fillRect(0,263,w,h)
  const vanishingX=w*.38,rows=[263,278,298,325,361,410,h]
  for(let j=1;j<rows.length;j++){
    const left=(i:number,y:number)=>vanishingX+i*78*(y-161)/102
    const y=rows[j-1],z=rows[j]
    for(let i=-11;i<17;i++){
      p.beginPath();p.moveTo(left(i,y),y);p.lineTo(left(i+1,y),y)
      p.lineTo(left(i+1,z),z);p.lineTo(left(i,z),z);p.closePath()
      p.fillStyle='hsl('+(35+rng()*10)+' 64% '+(43+14*rng())+'%)';p.fill()
      p.strokeStyle='#f8f2dd';p.lineWidth=2+j*.84;p.stroke()
    }
  }
  // Mixed-size tesserae and glass highlights leave the broad forms
  // legible from the ticket barrier at the other end of the room.
  for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=5+Math.floor(5*rng())){
    p.fillStyle=rng()<.61?'#f1e9d327':'#3138262f'
    p.fillRect(x,y,6,5)
  }
  grout(p,w,h,7,'#f6ecd433')
}

export function landscape(a:Axis){
  const {b,box,sign}=a
  const art=plate(b,'outdoor-414-gallery',2048,444,canopy)
  const white=plate(b,'river-mosaic-frame',376,468,frieze)
  const top=plate(b,'river-mosaic-beam',704,234,(p,w,h)=>{
    p.fillStyle='#f6f2ec';p.fillRect(0,0,w,h)
    p.fillStyle='#18283b';p.fillRect(0,h-76,w,30)
    p.fillStyle='#d49138';p.fillRect(0,h-68,w,14)
    grout(p,w,h,26)
  })
  box('paint',0,0,1.34,10.887,2.672,.163,0xe5dfd6)
  sign(art,.095,0,1.443,10.598,2.31,1)
  box('cement',.148,0,.124,10.893,.253,.194,0x91897f)
  box('paint',.171,0,.264,10.896,.091,.111,0x202836)
  // Skewed shoulders and blocks sliding in different directions expose
  // one continuous horizon. The dropped piece continues into the floor.
  panel(a,white,.195,[-5.391,.31],[-4.17,.31],[-3.89,2.646],[-5.391,2.646])
  panel(a,white,.211,[-2.275,.31],[-1.271,.31],[-1.448,2.646],[-2.483,2.646])
  panel(a,white,.179,[4.277,.31],[5.391,.31],[5.391,2.646],[4.637,2.646])
  panel(a,white,.382,[-4.372,.012],[-2.164,.012],[-2.437,1.344],[-3.926,1.676])
  panel(a,top,.375,[1.674,1.357],[4.688,1.536],[4.707,2.652],[1.274,2.652])
  for(const s of [-1,1]){
    box('column',.211,s*5.422,1.322,.088,2.656,.231,0x264c43)
    box('lamp',.491,s*2.607,2.479,4.725,.074,.158,0xfff6dd)
    box('steel',.497,s*2.607,2.556,4.81,.074,.264,0x808178)
  }
}
