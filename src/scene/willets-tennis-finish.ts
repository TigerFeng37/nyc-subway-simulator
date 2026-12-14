import * as T from 'three'
import {random} from './geometry.ts'
import {canvasMap,latin} from './materials.ts'
import {skin,type TennisBatch} from './willets-tennis-shell.ts'

type Draw=Parameters<typeof canvasMap>[2]

// Overlapping terra-cotta blades on the two ends of Louis Armstrong.
// A bay of the screen is baked at full blade pitch. The mip chain keeps
// the horizontal courses stable through the windows of a moving train.
const louvers:Draw=(g,w,h)=>{
  const rng=random(3507),n=94,m=12,dx=w/m,dy=h/n
  g.fillStyle='#2e2521';g.fillRect(0,0,w,h)
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const x=i*dx,y=j*dy,l=37+9*rng()+(j>66?-4:0)
    g.fillStyle='hsl('+(16+6*rng())+' 54% '+l+'%)';g.fillRect(x,y,dx,dy*.72)
    g.fillStyle='#ffc296ac';g.fillRect(x,y,dx,1.17)
    g.fillStyle='#39190faa';g.fillRect(x,y+dy*.49,dx,dy*.24)
  }
  for(let i=0;i<m;i++){
    g.fillStyle='#462e28a6';g.fillRect(i*dx,0,4,h)
    g.fillStyle='#d0c6ae';g.fillRect(i*dx,0,1.81,h)
  }
  const dim=g.createLinearGradient(0,0,0,h)
  dim.addColorStop(0,'#1716197d');dim.addColorStop(.13,'#15172700')
  dim.addColorStop(.62,'#23191b24');dim.addColorStop(1,'#160f0d66')
  g.fillStyle=dim;g.fillRect(0,0,w,h)
}
const uplight:Draw=(g,w,h)=>{
  g.fillStyle='#040403';g.fillRect(0,0,w,h)
  for(const x of [w/6,w/2,w*5/6]){
    g.save();g.translate(x,h*.63);g.scale(1,3.4)
    const fog=g.createRadialGradient(0,0,0,0,0,w*.18)
    fog.addColorStop(0,'#ffe3b1');fog.addColorStop(.31,'#c09364')
    fog.addColorStop(.82,'#643e25');fog.addColorStop(1,'#210f06')
    g.fillStyle=fog;g.fillRect(-w/6-.5,-h,w/3+1,2*h);g.restore()
  }
  g.fillStyle='#0e0603bc'
  for(let j=0;j<94;j++)g.fillRect(0,(j+.63)*h/94,w,h*.35/94)
}
const fabric:Draw=(g,w,h)=>{
  const rng=random(457)
  const grad=g.createLinearGradient(0,0,w,0)
  for(const [i,color] of ['#c3c8cd','#e5e8e9','#f6f6f6','#ecedee','#cbd0d4'].entries())
    grad.addColorStop(i/4,color)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  g.fillStyle='#263f5d3a';g.fillRect(0,0,2,h)
  for(let i=0;i<410;i++){
    g.fillStyle=rng()>.63?'#29384609':'#ffffff19'
    g.fillRect(rng()*w,rng()*h,1+4*rng(),4+24*rng())
  }
}
// Lettering follows the curved textile itself, seen from the 7 on the
// north face and from the park on the south face.
const canopyEnd:Draw=(g,w,h)=>{
  for(let i=0;i<13;i++){
    g.save();g.translate(i*w/13,0);fabric(g,w/13,h);g.restore()
  }
  g.fillStyle='#172035';g.font='800 116px '+latin
  g.textBaseline='middle';g.textAlign='center';g.fillText('CHASE',w*.45,h*.49)
  g.save();g.translate(w*.715,h*.486);g.fillStyle='#10599a'
  for(let i=0;i<4;i++){
    g.beginPath();g.moveTo(-42,25);g.lineTo(-42,-16);g.lineTo(-19,-39)
    g.lineTo(-19,25);g.closePath();g.fill();g.rotate(Math.PI/2)
  }
  g.restore()
}
const tiers:Draw=(g,w,h)=>{
  for(let j=0;j<21;j++){
    const y=h*j/21,dh=h/21
    g.fillStyle='#d1cdbf';g.fillRect(0,y,w,dh)
    g.fillStyle='#4b4944';g.fillRect(0,y,w,dh*.22)
    g.fillStyle='#fff7db';g.fillRect(0,y+dh*.86,w,dh*.14)
  }
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#141f29bc');grad.addColorStop(.39,'#47423500')
  grad.addColorStop(.9,'#2f2d311d');grad.addColorStop(1,'#0e171c82')
  g.fillStyle=grad;g.fillRect(0,0,w,h)
}
const seatRows:Draw=(g,w,h)=>{
  const rng=random(1185)
  g.fillStyle='#212635';g.fillRect(0,0,w,h)
  for(let j=0;j<24;j++)for(let i=0;i<33;i++){
    g.fillStyle='hsl(218 27% '+(21+17*rng())+'%)'
    g.fillRect(i*w/33,j*h/24,w/33-1,h/24-2)
  }
  g.fillStyle='#9f9c93';g.fillRect(w*.08,0,w*.061,h)
}
const masonry:Draw=(g,w,h)=>{
  const rng=random(219)
  g.fillStyle='#392822';g.fillRect(0,0,w,h)
  for(let j=0;j<36;j++)for(let i=-1;i<8;i++){
    g.fillStyle='hsl('+(14+6*rng())+' 46% '+(36+13*rng())+'%)'
    g.fillRect((i+j%2*.5)*w/8,j*h/36,w/8-.94,h/36-.74)
  }
}
const windows:Draw=(g,w,h)=>{
  const rng=random(2320)
  g.fillStyle='#252c31';g.fillRect(0,0,w,h)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=i*w/3+2,y=j*h/3+2
    const grad=g.createLinearGradient(0,y,0,y+h/3)
    grad.addColorStop(0,j===2?'#627887':'#a6baca');grad.addColorStop(1,j<2?'#e2eef5':'#38434d')
    g.fillStyle=grad;g.fillRect(x,y,w/3-4,h/3-4)
    g.fillStyle='rgba(22,26,34,'+(.37*rng())+')';g.fillRect(x,y,w/3-4,h/3-4)
  }
}
const lettering:Draw=(g,w,h)=>{
  g.fillStyle='#233c47';g.fillRect(0,0,w,h)
  g.font='600 40px '+latin;g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff9e5'
  g.fillText('L O U I S   A R M S T R O N G    S T A D I U M',w*.5,h*.519,w*.97)
}

export function centerSurfaces(b:TennisBatch){
  const kit=b.kit,lamps:{material:T.MeshStandardMaterial,power:number}[]=[]
  function use(key:string,w:number,h:number,draw?:Draw,emission=0,power=0,light?:Draw){
    if(!kit.has(key)){
      const map=draw?kit.keep(canvasMap(w,h,draw)):null
      if(map)map.wrapS=map.wrapT=T.RepeatWrapping
      const extra=light?canvasMap(w,h,light):null
      const mat=new T.MeshStandardMaterial({map,roughness:key===skin.glass?.35:.79,
        emissive:emission,emissiveMap:extra??(power?map:null),emissiveIntensity:0})
      if(extra)mat.addEventListener('dispose',()=>extra.dispose())
      kit.set(key,mat)
    }
    b.ownSign(key)
    if(power)lamps.push({material:kit.material(key,key!==skin.lamp) as T.MeshStandardMaterial,power})
  }
  use(skin.roof,128,256,fabric,0x83b4dd,.32)
  use(skin.end,1024,512,canopyEnd,0x83b4dd,.32)
  use(skin.soffit,128,336,tiers,0xffe1a9,.95)
  use(skin.seats,256,256,seatRows)
  use(skin.fins,384,564,louvers,0xffc487,.58,uplight)
  use(skin.clay,256,256,masonry)
  use(skin.glass,96,96,windows,0xffdfad,.47)
  use(skin.shade,96,96,windows)
  use(skin.sign,1024,64,lettering,0xeceeff,.59)
  use(skin.lamp,0,0,undefined,0xe6f3ff,2.23)
  return (night:number)=>{
    const flood=T.MathUtils.smoothstep(night,.065,.75)
    for(const {material,power} of lamps)material.emissiveIntensity=power*flood
  }
}
