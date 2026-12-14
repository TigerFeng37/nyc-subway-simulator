import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {PI,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

const leaf='#45674f',ochre='#ad713d',buff='#d9bc85',iron='#574332'
type Draw=(p:CanvasRenderingContext2D,w:number,h:number)=>void

function field(b:Batch,id:string,w:number,h:number,draw:Draw,ambient:number){
  const key='loop-640-'+id
  b.ownSign(key)
  if(b.kit.has(key))return key
  const t=canvasMap(w,h,draw)
  t.wrapS=t.wrapT=RepeatWrapping
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),bumpMap:t,
    bumpScale:.004,roughness:.48,metalness:.08,emissiveMap:t,emissive:0xffffff,emissiveIntensity:ambient}))
}

function drawVault(p:CanvasRenderingContext2D,w:number,h:number,glass:boolean){
  const rng=random(252)
  p.fillStyle=iron;p.fillRect(0,0,w,h)
  p.save();p.translate(w/2,h/2);p.rotate(PI/4)
  for(let i=-55;i<=55;i++){
    for(let j=-20;j<=20;j++){
      const x=i*15,y=j*39+(i%2)*19.5
      const v=192+Math.floor(40*rng())
      p.fillStyle='rgb('+v+','+(v-9)+','+(v-31)+')'
      p.fillRect(x+.53,y+.53,14.08,38.16)
    }
  }
  p.restore()
  for(const k of [-1,1]){
    p.save();p.translate(w/2,h/2);p.scale(k,k)
    for(const [x,width,color] of [[0,9,iron],[9,7,buff],[16,12,leaf],[28,4,ochre],[33,6,iron]] as const){
      p.fillStyle=color
      p.fillRect(-w/2+x,-h/2,width,h)
      p.fillRect(-w/2,-h/2+x,w,width)
    }
    for(let i=-w/2;i<w/2;i+=17){
      p.fillStyle='#564331';p.fillRect(i,-h/2,1.4,39)
    }
    p.restore()
  }
  if(glass){
    p.save();p.translate(w/2,h/2);p.scale(1,.792)
    for(const [r,color] of [[166,iron],[150,leaf],[133,buff],[124,iron],[116,'#d1ebdc']] as const){
      p.fillStyle=color;p.beginPath();p.arc(0,0,r,0,2*PI);p.fill()
    }
    p.lineWidth=5;p.strokeStyle='#66543a'
    for(let i=0;i<16;i++){
      p.rotate(PI/8);p.beginPath();p.ellipse(69,0,46,12,0,0,2*PI);p.stroke()
      p.beginPath();p.moveTo(0,0);p.lineTo(116,0);p.stroke()
    }
    p.restore()
  }
  const shade=p.createRadialGradient(w*.5,h*.5,18,w*.5,h*.5,h*.65)
  shade.addColorStop(0,'#ffebba2e');shade.addColorStop(1,'#2819123b')
  p.fillStyle=shade;p.fillRect(0,0,w,h)
}

export function cityHallTiles(b:Batch){
  const ordinary=field(b,'vault',896,512,(p,w,h)=>drawVault(p,w,h,false),.304)
  const glass=field(b,'glass',896,512,(p,w,h)=>drawVault(p,w,h,true),.455)
  const wall=field(b,'brick',384,672,(p,w,h)=>{
    const rng=random(853)
    p.fillStyle=iron;p.fillRect(0,0,w,h)
    for(let i=0;i<48;i++)for(let j=-1;j<14;j++){
      const x=i*8,y=j*48+(i%2)*24
      const v=x<151?142:202
      const c=Math.floor(v+rng()*29)
      p.fillStyle='rgb('+c+','+(c-42)+','+(c-71)+')'
      p.fillRect(x+.7,y+.77,7.57,47.34)
    }
    for(const [x,width,color] of [[0,14,iron],[14,15,buff],[148,16,'#e3ceaa'],[163,6,ochre],[170,8,leaf],
      [338,12,buff],[350,16,leaf],[366,18,ochre]] as const){
      p.fillStyle=color;p.fillRect(x,0,width,h)
    }
  },.427)
  const name=field(b,'name',896,192,(p,w,h)=>{
    for(const [i,c] of [iron,buff,leaf,ochre,'#f7ecd7'].entries()){
      p.fillStyle=c;p.fillRect(6*i,6*i,w-12*i,h-12*i)
    }
    p.fillStyle='#1b405f';p.textAlign='center';p.textBaseline='middle'
    p.font='bold 122px Georgia,serif';p.fillText('CITY HALL',w/2,103,w-168)
    for(const k of [-1,1]){
      const x=w/2+k*376
      p.fillStyle=leaf;p.beginPath();p.moveTo(x,96);p.lineTo(x+k*34,56);p.lineTo(x+k*34,136);p.fill()
    }
    p.fillStyle='#34291638'
    for(let i=0;i<w;i+=32)p.fillRect(i,0,1.57,h)
  },.69)
  const stairs=field(b,'stair',512,512,(p,w,h)=>{
    p.fillStyle=iron;p.fillRect(0,0,w,h)
    for(let i=0;i<32;i++)for(let j=0;j<32;j++){
      const band=Math.abs(j-16)
      p.fillStyle=band===7||band===11?leaf:band===8?'#375475':
        band===9?((i%2)?'#426e6d':'#b27834'):band>11?'#92683f':'#efc47a'
      p.fillRect(i*16+.5,j*16+.5,15,15)
    }
  },.237)
  const trim=field(b,'trim',96,96,(p,w,h)=>{
    const rng=random(529)
    p.fillStyle='#815734';p.fillRect(0,0,w,h)
    for(let i=0;i<1756;i++){
      p.fillStyle=rng()<.5?'#5539224c':'#eeeeea24'
      p.fillRect(w*rng(),h*rng(),1,1)
    }
  },.267)
  return {ordinary,glass,wall,name,stairs,trim}
}
