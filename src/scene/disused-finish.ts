// Original drawings. Keep the writing, mineral deposits and fragments of
// ceramic in a single, streamed sheet per station. No photographs at runtime.
import {MeshStandardMaterial} from 'three'
import type {Relic} from '../nyc-disused.ts'
import {random,type Batch} from './geometry.ts'
import {canvasMap,latin} from './materials.ts'

type Paint=CanvasRenderingContext2D
type Glaze={name:string;shield:string;field:string;band:string;cap:string;plaque:string}
const glaze:Partial<Record<Relic,Glaze>>={
  '18th':{name:'18ᵀᴴ ST',shield:'18',field:'#254e58',band:'#c59b66',cap:'#68445b',plaque:'#405c4b'},
  '91st':{name:'91ˢᵀ ST',shield:'91',field:'#354e73',band:'#39755f',cap:'#cc9b55',plaque:'#713e62'},
  worth:{name:'WORTH ST',shield:'W',field:'#20515a',band:'#bf925a',cap:'#416452',plaque:'#ab7b47'},
  bridge:{name:'BROOKLYN BRIDGE',shield:'BB',field:'#284c44',band:'#af6941',cap:'#792f29',plaque:'#356553'},
  bleecker:{name:'BLEECKER ST',shield:'B',field:'#304d6f',band:'#436083',cap:'#243951',plaque:'#365d8a'}
}
const tile=512,cols=4
const rect=(p:Paint,c:string,x:number,y:number,w:number,h:number)=>{
  p.fillStyle=c;p.fillRect(x,y,w,h)
}
function ceramic(p:Paint,g:Glaze,variant:number,rand:()=>number,late:boolean){
  rect(p,'#7e786b',0,0,tile,tile)
  const step=late?17:34
  for(let y=0;y<25;y++)for(let i=-1;i<32;i++){
    const x=i*step+(!late&&y%2?17:0),v=153+rand()*58
    const c=rand()<.014?'#675b4a':'rgb('+v+','+v*.967+','+v*.885+')'
    rect(p,c,x,y*21,step-1.2,19.9)
    rect(p,'#fffde852',x,y*21,step-1.2,1)
  }
  rect(p,'#52473f',0,412,tile,100)
  for(let j=0;j<5;j++)rect(p,'#877468',j*104,420,102,91)
  for(const [y,h,c] of [[0,40,'#5c5446'],[39,14,g.cap],[53,3,'#e0c78d'],[64,37,g.band],
    [72,20,g.cap],[100,4,'#e4ca90'],[105,4,g.cap],[405,6,g.cap]] as const)
    rect(p,c,0,y,tile,h)
  if(!late)for(let x=6;x<tile;x+=16){
    p.save();p.translate(x,82);p.rotate(Math.PI/4)
    rect(p,'#e0bf8b',-5,-5,10,10);rect(p,g.plaque,-3,-3,6,6)
    p.restore()
  }
  p.textAlign='center';p.textBaseline='middle'
  if(variant%3===0||late&&variant%2===0){
    const width=late?295:255
    const tablet=(n:number,c:string)=>rect(p,c,(tile-width)/2+n,116+n,width-n*2,84-n*2)
    tablet(0,'#4a3a30');tablet(3,'#c6a261');tablet(8,'#e4d1aa');tablet(11,g.band);tablet(15,g.field)
    p.fillStyle='#fff2d8';p.font=late?'bold 32px '+latin:'bold 38px Georgia,serif'
    p.fillText(g.name,256,159,width-46)
    for(const k of [-1,1])for(let i=0;i<3;i++)rect(p,g.cap,256+k*(width/2+8+i*6)-2,149+i*3,4,18-i*6)
  }else if(!late){
    // Moulded escutcheon hung from the cornice.
    const shield=new Path2D('M218 57 H294 L290 120 Q289 139 256 153 Q223 139 222 120 Z')
    p.lineJoin='round';p.lineWidth=11;p.strokeStyle='#59452d';p.stroke(shield)
    p.lineWidth=7;p.strokeStyle='#cda56b';p.stroke(shield)
    p.fillStyle=g.plaque;p.fill(shield)
    p.font='bold 45px Georgia,serif';p.fillStyle='#fff1d5';p.fillText(g.shield,256,101,60)
  }
  for(let y=30;y<208;y+=6){
    rect(p,'#291f1634',0,y,512,1)
    for(let x=0;x<512;x+=6)rect(p,rand()<.53?'#18191c38':'#ffffef16',x,y,5,5)
  }
}

// Paint over paint. Construct connected outlines and individual flourishes
// instead of repeating one silhouette on every panel.
export function spray(p:Paint,seed:number,strength:number){
  const rand=random(seed)
  const inks=['#dab4a2','#e0ded4','#8d555b','#678494','#a99f63','#945139','#555379','#897493','#768867','#627c8d']
  p.save()
  p.lineJoin=p.lineCap='round'
  p.translate(4,177+rand()*53)
  p.transform(1,-.073+rand()*.15,-.24+rand()*.3,.7+rand()*.56,0,0)
  const scale=strength>.7?1:.58
  p.scale(scale,scale)
  p.beginPath()
  for(let i=0;i<5;i++){
    const x=99*i+20,y=46*rand(),r=36+rand()*32
    p.moveTo(x,y+130)
    if(rand()<.43){
      p.bezierCurveTo(x-46,y+65,x-30,y-30,x+49,y+6)
      p.bezierCurveTo(x+123,y+25,x+r,y+62,x+79,y+106)
      p.bezierCurveTo(x+94,y+189,x+38,y+187,x,y+130)
      p.moveTo(x+30,y+101);p.lineTo(x+37,y+49);p.lineTo(x+52,y+86);p.closePath()
    }else{
      p.lineTo(x-r*.4,y+14);p.lineTo(x+68,y-19);p.lineTo(x+49,y+59)
      p.lineTo(x+79,y+34);p.lineTo(x+102,y+94);p.lineTo(x+73,y+84)
      p.lineTo(x+92,y+142);p.lineTo(x+12,y+161);p.closePath()
    }
  }
  const fill=inks[Math.floor(rand()*inks.length)]
  p.globalAlpha=strength
  for(const [w,c] of [[30,inks[seed%inks.length]],[22,'#1c191b'],[12,'#dcc69b'],[7,'#211e20']] as const){
    p.strokeStyle=c;p.lineWidth=w;p.stroke()
  }
  p.fillStyle=fill;p.fill('evenodd')
  p.lineWidth=3;p.strokeStyle='#e8dcc7aa';p.stroke()
  for(let i=0;i<11;i++)rect(p,'#201514ae',rand()*500,126+rand()*28,1+rand(),59*rand())
  p.restore()
  for(let i=0;i<9;i++){
    const x=rand()*450,y=141+rand()*273
    p.strokeStyle=i%3?'#191615b9':'#efdfc8ba';p.lineWidth=1.4+rand()*4.8
    p.beginPath();p.moveTo(x,y)
    for(let j=0;j<6;j++){
      p.quadraticCurveTo(x+j*19-40+rand()*95,y+rand()*146-74,x+j*16,y+rand()*71-33)
    }
    p.lineTo(x+10,y+38);p.lineTo(x+111,y+8);p.stroke()
  }
}

function age(p:Paint,rand:()=>number){
  const shade=p.createLinearGradient(0,0,0,512)
  shade.addColorStop(0,'#140f0bed');shade.addColorStop(.19,'#2823140e')
  shade.addColorStop(.65,'#291c1309');shade.addColorStop(1,'#1c1612de')
  p.fillStyle=shade;p.fillRect(0,0,512,512)
  for(let n=0;n<30;n++){
    const x=rand()*512,y=rand()*220,h=rand()*340
    for(let j=0;j<14;j++)rect(p,j%4?'#44220a12':'#d2c89b14',x+rand()*28,y,rand()*5,rand()*h)
  }
  for(let j=0;j<1950;j++)rect(p,rand()<.36?'#fff3d430':'#1b100742',rand()*512,rand()*512,rand()*5,rand()*6)
}

export function wornWall(b:Batch,kind:Relic){
  const key='disused-'+kind
  b.ownSign(key)
  if(b.kit.has(key))return key
  const scale=kind==='bridge'?.5:1
  const map=canvasMap(2048*scale,1024*scale,p=>{
    if(scale!==1)p.scale(scale,scale)
    const g=glaze[kind]
    for(let n=0;n<8;n++){
      const seed=913+n*17+kind.charCodeAt(1)*19,rand=random(seed)
      p.save();p.translate(n%cols*tile,Math.floor(n/cols)*tile)
      p.beginPath();p.rect(0,0,tile,tile);p.clip()
      if(g)ceramic(p,g,n,rand,kind==='bleecker'||kind==='worth'&&n>=6)
      else{
        rect(p,kind==='bergen'?'#75716b':'#4b4941',0,0,tile,tile)
        for(let i=0;i<14;i++)rect(p,'#29262749',i*39,0,2,tile)
        for(let j=0;j<47;j++)rect(p,'#4734202a',rand()*512,rand()*430,rand()*71,rand()*118)
      }
      if(kind!=='bleecker'||n%3===2)spray(p,seed,kind==='bleecker'?.25:!g||n%4===1?.66:.99)
      age(p,rand)
      p.restore()
    }
  })
  // A faint baked contribution keeps the tile legible between working
  // lamps. The relief and glaze still respond to passing headlights.
  b.kit.keep(map)
  return b.kit.set(key,new MeshStandardMaterial({map,roughness:.78,emissive:0xffffff,
    emissiveMap:map,emissiveIntensity:.093,bumpMap:map,bumpScale:.024}))
}

// The UV rectangle belongs to the entire historic bay, even when just
// its last few centimetres fall in the next streamed track section.
export function wallUV(index:number,t:number,k:number){
  return [(index%cols+.003+.994*t)/cols,1-(Math.floor(index/cols)+.997-.994*k)/2] as const
}

export function oldPlate(b:Batch,text:string,white=false){
  const key='old-plate-'+text
  b.ownSign(key)
  if(b.kit.has(key))return key
  const vertical=text==='WORTH'
  return b.kit.sign(key,canvasMap(vertical?96:320,vertical?512:128,(p,w,h)=>{
    rect(p,white?'#9d9076':'#272420',0,0,w,h)
    rect(p,white?'#d5c9ac':'#171819',4,4,w-8,h-8)
    p.textAlign='center';p.textBaseline='middle';p.fillStyle=white?'#282325':'#e4decd'
    p.font='bold 76px '+(vertical?'Georgia,serif':latin)
    if(vertical)for(const [j,ch] of [...text].entries())p.fillText(ch,w/2,66+j*95,w-19)
    else p.fillText(text,w/2,h*.52,w-23)
    const rand=random(w)
    for(let j=0;j<320;j++)rect(p,'#39221579',rand()*w,rand()*h,rand()*6,rand()*12)
  }),.245)
}
