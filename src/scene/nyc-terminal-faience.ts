import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {PI,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {wallMarble} from './city-hall-wall-marble.ts'
import {paintPlatformGlass} from './city-hall-ceiling-glass.ts'
import {lampTiles} from './city-hall-ceramic.ts'
import {oculusGlass} from './city-hall-oculus-design.ts'
import {inscription} from './city-hall-inscription.ts'

type Paint=CanvasRenderingContext2D
type Draw=(p:Paint,w:number,h:number)=>void
const leaf='#456443',cream='#f3e6c7',iron='#453725',gold='#bc7829',ink='#142e46'

// A station owns its prints. The same relief drives highlights on individual
// glazed faces and the baked bounce that remains beyond the local light pool.
export function field(b:Batch,id:string,w:number,h:number,draw:Draw,ambient:number,roughness=.48,bump=.004){
  const key='loop-640-'+id
  b.ownSign(key)
  if(b.kit.has(key))return key
  const t=canvasMap(w,h,draw)
  t.wrapS=t.wrapT=RepeatWrapping
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),bumpMap:t,
    bumpScale:bump,roughness,metalness:.046,emissiveMap:t,emissive:0xffffff,emissiveIntensity:ambient}))
}

function tile(p:Paint,x:number,y:number,w:number,h:number,c:string,bevel=.8){
  p.fillStyle=c;p.fillRect(x+.5,y+.5,w-1,h-1)
  p.fillStyle='#ffffff42'
  p.fillRect(x+.66,y+.62,w-1.2,bevel);p.fillRect(x+.62,y+.6,bevel,h-1.2)
  p.fillStyle='#28140655'
  p.fillRect(x+.66,y+h-.6-bevel,w-1.2,bevel);p.fillRect(x+w-.6-bevel,y+.6,bevel,h-1.2)
}
function speckle(p:Paint,w:number,h:number,seed:number,n:number,size=1.5){
  const rng=random(seed)
  for(let i=0;i<n;i++){
    p.fillStyle=rng()<.56?'#26130825':'#fff9ed24'
    p.fillRect(w*rng(),h*rng(),size*rng()+.6,size*rng()+.6)
  }
}
function shade(p:Paint,w:number,h:number,a:string,z:string){
  p.save();p.scale(w,h)
  const c=p.createRadialGradient(.5,.5,.08,.5,.5,.7)
  c.addColorStop(0,a);c.addColorStop(1,z)
  p.fillStyle=c;p.fillRect(0,0,1,1)
  p.restore()
}

// Broad mottling left by water, plus fine pitting in the glaze. Draw
// with a fixed seed so unloading the station never changes the patina.
function stain(p:Paint,w:number,h:number,seed:number,count:number,strength=.54){
  p.save();p.globalAlpha=strength
  const rng=random(seed)
  for(let i=0;i<count;i++){
    const x=w*rng(),y=h*rng(),r=8+92*rng()
    const c=p.createRadialGradient(x,y,0,x,y,r)
    c.addColorStop(0,rng()<.7?'#2c1f1535':'#ffffe846')
    c.addColorStop(1,'#25190a00')
    p.fillStyle=c;p.fillRect(x-r,y-r,r*2,r*2)
  }
  p.restore()
}
function vault(p:Paint,w:number,h:number,soot=true){
  const rng=random(1904)
  p.fillStyle='#715748';p.fillRect(0,0,w,h)
  // A true interlocking two-to-one herringbone, laid on the diagonal.
  p.save();p.translate(w/2,h/2);p.rotate(PI/4)
  const u=soot?17.4:15.1
  for(let j=-52;j<52;j++)for(let i=-52;i<52;i++){
    const k=(i-j)&3
    if(k===1||k===2)continue
    const v=178+Math.floor(46*rng()),red=Math.floor(rng()*10)
    tile(p,u*i,u*j,k?u:u*2,k?u*2:u,'rgb('+(v+red)+','+(v-9)+','+(v-24-red)+')',.94)
  }
  p.restore()
  stain(p,w,h,18,soot?315:116)
  speckle(p,w,h,79,17500,2)
  shade(p,w,h,'#ffde9510','#1a0903bf')
  if(!soot)return
  // Soot above the pendant and darker joints at the haunches.
  const mark=p.createRadialGradient(w/2,h/2,4,w/2,h/2,81)
  mark.addColorStop(0,'#160f0ab3');mark.addColorStop(1,'#25170900')
  p.fillStyle=mark;p.fillRect(0,0,w,h)
}

function rib(p:Paint,w:number,h:number){
  const rng=random(91)
  p.fillStyle='#695138';p.fillRect(0,0,w,h)
  for(let i=0;i<16;i++){
    const x=i*w/16,s=w/16
    const white=rng()<.35?'#ecd9b5':cream,green=rng()<.38?'#324e35':leaf
    // White quoins alternate with a small centre key on the green field.
    tile(p,x,0,s,10,iron)
    tile(p,x,10,s,40,green)
    tile(p,x,50,s,29,i%2?white:green)
    tile(p,x,79,s,34,white)
    tile(p,x,113,s,29,i%2?white:green)
    tile(p,x,142,s,40,green)
    tile(p,x,182,s,10,iron)
  }
  stain(p,w,h,39,35)
  speckle(p,w,h,47,3500)
}
function glazed(p:Paint,w:number,h:number){
  const rng=random(409)
  p.fillStyle='#877350';p.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(let i=0;i<16;i++){
    const v=Math.floor(rng()*30)
    tile(p,i*w/16,j*h/4,w/16,h/4,'rgb('+(184+v)+','+(186+v)+','+(145+v)+')',1.45)
  }
  speckle(p,w,h,918,4900)
  stain(p,w,h,39,28)
}
function brick(p:Paint,w:number,h:number){
  const rng=random(183)
  p.fillStyle='#836c59';p.fillRect(0,0,w,h)
  for(let j=0;j<32;j++)for(let i=-1;i<10;i++){
    const v=Math.floor(rng()*28),x=(i+j%2*.5)*w/10
    tile(p,x,j*h/32,w/10,h/32,'rgb('+(188+v)+','+(154+v)+','+(125+v)+')',.72)
  }
  stain(p,w,h,31,119,.42)
  for(let i=0;i<90;i++){
    p.fillStyle='#5f301818';p.fillRect(w*rng(),h*rng(),1+rng()*4,rng()*60)
  }
  speckle(p,w,h,85,13000)
}
function pavement(p:Paint,w:number,h:number){
  const rng=random(642)
  p.fillStyle='#a39884';p.fillRect(0,0,w,h)
  stain(p,w,h,16,384,.315)
  speckle(p,w,h,840,65000,2)
  // A pair of cold joints in each bay, with staggered patches and
  // fine hairline cracks. Bake these thin lines to keep mipmaps stable.
  for(let i=0;i<2;i++){
    const x=w*i/2
    for(let j=0;j<4;j++){
      const y=j*h/4
      p.fillStyle=rng()<.5?'#34241612':'#fff7e909';p.fillRect(x,y,w/2,h/4)
      p.strokeStyle='#342b2393';p.lineWidth=1.5;p.strokeRect(x,y,w/2,h/4)
      p.strokeStyle='#fff2d643';p.lineWidth=1;p.strokeRect(x+1.7,y+1.8,w/2-3.4,h/4-3.6)
    }
    p.strokeStyle='#513e2ca2';p.lineWidth=.95
    for(let n=0;n<7;n++){
      let a=x,y=rng()*h
      p.beginPath();p.moveTo(a,y)
      for(let j=0;j<27;j++){
        a+=rng()*6-1;y+=rng()*12-6;p.lineTo(a,y)
      }
      p.stroke()
    }
  }
}
function yellow(p:Paint,w:number,h:number){
  const rng=random(640)
  p.fillStyle='#eab442';p.fillRect(0,0,w,h)
  speckle(p,w,h,91,9500)
  for(let i=0;i<267;i++){
    const x=w*rng(),y=i%3?rng()*h:0
    p.fillStyle=i%4?'#92734778':'#836748ac'
    p.fillRect(x,y,1+rng()*13,1+rng()*6)
  }
}
function subway(p:Paint,w:number,h:number){
  const rng=random(230)
  p.fillStyle='#937f62';p.fillRect(0,0,w,h)
  for(let j=0;j<12;j++)for(let i=-1;i<7;i++){
    const v=218+Math.floor(28*rng())
    tile(p,(i+.5*(j%2))*w/7,j*h/12,w/7,h/12,'rgb('+v+','+(v-6)+','+(v-22)+')',1.45)
  }
  speckle(p,w,h,851,3000)
}

function name(p:Paint,w:number,h:number){
  for(const [inset,c] of [iron,leaf,'#c2c799',leaf,cream,gold,'#dfa14c'].entries()){
    const d=inset*5;p.fillStyle=c;p.fillRect(d,d,w-2*d,h-2*d)
  }
  for(const [inset,c] of [leaf,cream,ink,'#ffefd2'].entries()){
    const d=inset*4;p.fillStyle=c;p.fillRect(128+d,37+d,w-256-2*d,h-74-2*d)
  }
  p.save();p.translate(w/2,h/2)
  for(const k of [-1,1]){
    p.save();p.scale(k,1)
    for(const [inset,c] of [leaf,cream,leaf,'#fff0cf'].entries()){
      const pad=inset*6
      p.fillStyle=c;p.beginPath()
      p.moveTo(w/2-140+pad,0);p.lineTo(w/2-46-pad/2,68-pad);p.lineTo(w/2-46-pad/2,-68+pad)
      p.closePath();p.fill()
    }
    p.restore()
  }
  inscription(p)
  p.restore()
  for(let i=0;i<=13;i++){
    const x=w/2+(i-6.5)*79
    p.fillStyle='#492d1859';p.fillRect(x,0,2,h)
    p.fillStyle='#fff8d661';p.fillRect(x+2,0,1.1,h)
  }
  stain(p,w,h,4321,45,.3)
  speckle(p,w,h,432,5600)
  shade(p,w,h,'#ffeedd00','#4020103f')
}

export function cityHallTiles(b:Batch){
  return {
    ordinary:field(b,'vault',1536,624,vault,.174,.35,.013),
    dome:field(b,'dome',768,512,(p,w,h)=>vault(p,w,h,false),.21,.38,.018),
    glass:field(b,'glass',960,1536,paintPlatformGlass,2.58,.28,.0036),
    wall:field(b,'brick',768,512,brick,.1,.59,.012),
    trim:field(b,'rib',768,192,rib,.44,.29,.009),
    border:field(b,'border',768,192,glazed,.24,.29,.015),
    name:field(b,'name',1024,216,name,.48,.29,.017),
    floor:field(b,'concrete',768,768,pavement,.067,.59,.016),
    edge:field(b,'edge',768,64,yellow,.18,.63,.008),
    stone:field(b,'marble',768,96,wallMarble,.265,.4,.0022),
    white:field(b,'subway',512,512,subway,.31,.32),
    crown:field(b,'crown',624,240,lampTiles,.71,.51,.0042),
    oculus:field(b,'oculus',768,768,oculusGlass,1.87,.34,.0023)
  }
}

export type CityHallTiles=ReturnType<typeof cityHallTiles>
