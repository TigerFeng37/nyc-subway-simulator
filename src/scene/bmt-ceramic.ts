// The wall maps are original drawings. Dimensions and photographic references
// for each run are in docs/nyc-stations/BMT.md.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'

type Ctx=CanvasRenderingContext2D
type Draw=(p:Ctx,w:number,h:number)=>void
const pearl='#f4edcf',navy='#242942'

// batch.sweep lays local U across a section, V along the rail. In the bond
// sheet the long dimension of each brick therefore runs down the canvas.
// Like tile and granite, these two sheets belong to the shared surface kit.
export function porcelain(b:Batch,bond=false){
  const key=bond?'bmt-running-bond':'bmt-square-tile'
  if(b.kit.has(key))return key
  const t=canvasMap(768,768,(p,w,h)=>{
    const rng=random(417)
    const dx=bond?32:64
    p.fillStyle='#77766f';p.fillRect(0,0,w,h)
    for(let i=0;i<w/dx;i++){
      const x=i*dx
      for(let y=bond&&i%2?-32:0;y<h;y+=64){
        const value=Math.floor(234+rng()*20)
        const g=p.createLinearGradient(x,y,x+dx,y+64)
        g.addColorStop(0,'rgb('+value+','+value+','+(value-3)+')')
        g.addColorStop(1,'rgb('+(value-6)+','+(value-7)+','+(value-9)+')')
        p.fillStyle=g;p.fillRect(x+.57,y+.57,dx-1.14,62.86)
        p.fillStyle='#45403b55';p.fillRect(x+.84,y+.84,1.16,62)
        p.fillStyle='#ffffffa5';p.fillRect(x+dx-2,y+1,1.09,62)
        for(let j=0;j<5;j++){
          p.fillStyle=rng()>.5?'#b6a79338':'#716a601c'
          p.fillRect(x+.5+rng()*(dx-1),y+rng()*64,rng()*2+.4,rng()*1.8+.4)
        }
      }
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),bumpMap:t,bumpScale:.0037,roughness:.32,metalness:.04}))
  return key
}

function seedOf(name:string){
  let seed=901
  for(const c of name)seed=(seed*33+c.charCodeAt(0))|0
  return seed
}

// The grout cuts through the lettering and border. Vary the joint widths,
// bevel light and glaze of the individual tesserae without applying grain
// to the genuinely large glazed tiles outside the mosaics.
export function mosaic(b:Batch,name:string,w:number,h:number,draw:Draw,pitch=7,prefix='bmt-'){
  const key=prefix+name
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(w,h,(p,w,h)=>{
    draw(p,w,h)
    const rng=random(seedOf(name))
    p.globalCompositeOperation='source-atop'
    const n=Math.round(w/pitch),m=Math.round(h/pitch)
    for(let j=0;j<m;j++){
      const y=j*h/m
      for(let i=0;i<n;i++){
        const x=i*w/n,a=w/n,c=h/m
        const r=rng()
        p.fillStyle=r<.04?'#18151862':r<.5?'#201c1b26':r<.94?'#fce6be1a':'#fff8d447'
        p.fillRect(x+.5,y+.5,a-1,c-1)
        p.fillStyle='#211c1a85';p.fillRect(x,y,a,.5+rng()*.54);p.fillRect(x,y,.45+rng()*.5,c)
        p.fillStyle='#fff9de65';p.fillRect(x+.94,y+.95,a-1.44,.54)
      }
    }
    p.globalCompositeOperation='source-over'
  })
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.34,metalness:.06,
    bumpMap:map,bumpScale:.0036,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.18,alphaTest:.42}))
  return key
}

function octagon(p:Ctx,x:number,y:number,w:number,h:number,color:string){
  p.fillStyle=color
  p.beginPath()
  for(let i=0;i<8;i++){
    const th=(i+.5)*Math.PI/4
    p.lineTo(x+w*Math.cos(th),y+h*Math.sin(th))
  }
  p.fill()
}
export function serif(p:Ctx,word:string,x:number,y:number,size:number,width:number,col=pearl){
  p.font=size+'px Georgia,"Times New Roman",serif'
  p.textBaseline='middle';p.textAlign='center'
  p.fillStyle=col
  p.fillText(word,x,y,width)
  p.lineWidth=.011*size;p.strokeStyle=col
  p.strokeText(word,x,y,width)
}
export function diamond(p:Ctx,x:number,y:number,w:number,h:number,color:string){
  p.beginPath();p.moveTo(x,y-h);p.lineTo(x+w,y);p.lineTo(x,y+h);p.lineTo(x-w,y)
  p.closePath();p.fillStyle=color;p.fill()
}
export function frame(p:Ctx,w:number,h:number,rows:Array<[number,string]>){
  for(const [inset,color] of rows){
    p.fillStyle=color;p.fillRect(inset,inset,w-2*inset,h-2*inset)
  }
}

// The nycsubway.org Canarsie tile survey gives an 18½-inch height,
// a 13½-foot icon pitch and irregularly cut square and triangular field pieces.
function canarsie(p:Ctx,w:number,h:number,third:boolean){
  const tones=third?
    ['#743c33','#607759','#ba904d','#829ba6','#ece4c9','#84734c','#4d7285','#52473b']:
    ['#4b6453','#7f855d','#977c53','#486181','#bda073','#a99e78','#70553e','#93a586']
  const rng=random(third?3:6)
  const choose=()=>tones[Math.floor(rng()*tones.length)]
  const base=third?'#c1a65c':'#a58958',rim=third?'#887343':'#796b50'
  p.fillStyle=rim;p.fillRect(0,0,w,h)
  for(let k=0;k<2;k++){
    const y=k?h-30:4
    for(let x=0;x<w;x+=24){p.fillStyle=choose();p.fillRect(x,y,24,22)}
    p.fillStyle='#dac895';p.fillRect(0,k?h-34:26,w,6)
    p.fillStyle=navy;p.fillRect(0,k?h-39:32,w,6)
  }
  // Three vertical bars separate consecutive numbers. Each mosaic window
  // has its own mix of broken tile, as in the original cut ceramic frieze.
  for(let j=0;j<4;j++){
    const x=w*j/4
    const left=j===2?x+79:x+24,right=j===1?x+w/4-79:x+w/4-24
    const width=(right-left)/9,ht=(h-78)/4
    for(let i=0;i<9;i++)for(let row=0;row<4;row++){
      const u=left+i*width,v=39+row*ht
      p.fillStyle=choose();p.fillRect(u,v,width,ht)
      if(rng()>.66)continue
      p.fillStyle=choose();p.beginPath()
      p.moveTo(u,v);p.lineTo(u+width,v+ht);p.lineTo(rng()>.5?u+width:u,rng()>.5?v+ht:v)
      p.closePath();p.fill()
    }
    for(const cx of j===2?[x-98,x+98]:j===0?[0,w]:[x]){
      p.fillStyle=base;p.fillRect(cx-24,0,48,h)
      for(const u of [-14,0,14]){
        p.fillStyle=navy;p.fillRect(cx+u-4,36,8,h-72)
      }
      diamond(p,cx,15,14,10,navy);diamond(p,cx,h-15,10,9,'#975341')
    }
  }
  p.fillStyle=base;p.fillRect(w/2-82,0,164,h)
  for(const [i,col] of [navy,'#cbab58','#eee2b6',third?'#2d253b':'#343946'].entries()){
    const x=w/2,y=h/2,r=74-i*5.4
    p.fillStyle=col;p.beginPath()
    p.moveTo(x,y-1.34*r);p.lineTo(x+r,y-r);p.lineTo(x+r,y+r)
    p.lineTo(x,y+1.34*r);p.lineTo(x-r,y+r);p.lineTo(x-r,y-r);p.fill()
  }
  serif(p,third?'3':'6',w/2,h*.492,153,105)
}

const local:Record<string,[string,string,string,string]>={
  R17:['34','#494a71','#b89561','#79503a'],
  R18:['28','#2c4058','#dac294','#376459'],
  R19:['23','#233859','#c2b47d','#757842'],
  R21:['8','#244745','#b09b71','#815a38'],
  R22:['P','#273957','#b8ac7c','#5d7052']
}
function broadway(p:Ctx,w:number,h:number,id:string){
  const [mark,field,buff,edge]=local[id]
  p.fillStyle=edge;p.fillRect(0,0,w,h)
  p.fillStyle=field;p.fillRect(0,12,w,h-24)
  p.fillStyle=buff;p.fillRect(0,18,w,h-36)
  const dividers=id==='R17'?3:4
  for(let j=0;j<dividers;j++){
    const cx=j*w/dividers
    for(const x of j?[cx]:[0,w]){
      p.fillStyle=edge;p.fillRect(x-25,0,50,h)
      p.fillStyle='#b18b49';p.fillRect(x-16,9,32,h-18)
      p.fillStyle=field;p.fillRect(x-10,9,20,h-18)
      for(const y of [h*.22,h*.5,h*.78])diamond(p,x,y,7,10,buff)
    }
  }
  // A deeper 34 medallion is mounted separately below the cornice.
  if(id==='R17')return
  p.save();p.translate(w/2-93,0)
  frame(p,186,h,[[0,edge],[6,buff],[12,edge],[17,field]])
  serif(p,mark,93,h*.54,116,134)
  p.restore()
  for(const x of [w/2-105,w/2+105]){
    if(id==='R22'){
      p.fillStyle=field;p.fillRect(x-23,24,46,96)
      p.fillStyle=buff;p.fillRect(x-17,30,34,84)
    }
    diamond(p,x,h/2,26,38,edge);diamond(p,x,h/2,16,24,buff);diamond(p,x,h/2,8,13,field)
  }
}

// Restoration palette seen on the upper and lower Canal platforms.
// The red and green bases reverse by direction, independent of service.
function chinatown(p:Ctx,w:number,h:number){
  const pale='#92c8bd',blue='#40588a'
  p.fillStyle='#913e3c';p.fillRect(0,0,w,h)
  for(const [k,color] of [blue,'#5a84a4','#debb69',pale].entries()){
    const y=8+k*9
    p.fillStyle=color;p.fillRect(0,y,w,h-2*y)
  }
  for(let i=1;i<=7;i+=2){
    const x=i*w/8
    diamond(p,x,h/2,53,50,'#8e4637')
    diamond(p,x,h/2,44,41,'#e3b95f')
    diamond(p,x,h/2,34,33,blue)
    diamond(p,x,h/2,23,22,pale)
  }
  for(let i=0;i<=4;i+=2){
    const x=i*w/4
    p.fillStyle='#e5b74b';p.fillRect(x-21,h*.5-22,42,44)
    p.fillStyle='#993c36';p.fillRect(x-14,h*.5-15,28,30)
    p.fillStyle='#d6b97b';p.fillRect(x-6,h*.5-7,12,14)
  }
}

export function frieze(b:Batch,id:string){
  const l=id[0]==='L',canal=id==='Q01'||id==='R23'
  return mosaic(b,(canal?'Canal':id)+'-frieze',l?1536:1800,l?192:144,(p,w,h)=>{
    if(l)canarsie(p,w,h,id==='L05')
    else if(canal)chinatown(p,w,h)
    else broadway(p,w,h,id)
  },6)
}

export function monogram(b:Batch,id:string){
  return mosaic(b,id+'-monogram',384,384,(p,w,h)=>{
    if(id==='R17'){
      frame(p,w,h,[[0,'#855b45'],[16,'#51716d'],[24,'#c4a476'],[36,'#91654c'],[48,'#46496d']])
      serif(p,'34',192,204,267,248,'#e7ce8d')
      return
    }
    // A glazed double loop with flared tips atop a contrasting square.
    frame(p,w,h,[[0,'#693529'],[7,'#d0a677'],[12,id==='R23'?'#872d2b':'#19233e']])
    p.lineCap='round'
    for(const [width,ink] of [[44,'#0b383a'],[34,'#34938e'],[8,'#9cd5c3']] as const){
      p.lineWidth=width;p.strokeStyle=ink
      for(const y of [132,252]){
        p.beginPath();p.ellipse(192,y,94,82,0,0,2*Math.PI);p.stroke()
        for(const s of [-1,1]){
          p.beginPath();p.moveTo(192+s*82,y-32)
          p.quadraticCurveTo(192+s*169,y-43,192+s*144,y+24)
          p.quadraticCurveTo(192+s*125,y+34,192+s*126,y+10);p.stroke()
        }
      }
    }
    octagon(p,192,124,32,27,'#ce392c')
    p.fillStyle='#cb3a2c';p.fillRect(159,245,66,43)
    p.fillStyle='#771e1a';p.fillRect(180,260,24,28)
  },17)
}

function canalTitle(p:Ctx,w:number,h:number){
  // The characters flank the English text as 華 on the left and 埠 on
  // the right. Draw the strokes so offline builds need no CJK webfont.
  frame(p,w,h,[[0,'#963931'],[9,'#c58041'],[15,'#fbd976']])
  for(const [i,x] of [113,w-113].entries()){
    p.save();p.translate(x,h/2)
    p.fillStyle='#ad513f';p.fillRect(-102,-h/2,204,h)
    p.fillStyle='#8cc4b6';p.fillRect(-79,-h*.46,158,h*.92)
    for(const s of [-1,1]){
      p.strokeStyle='#21497c';p.lineWidth=6;p.beginPath()
      p.moveTo(-64,s*85);p.bezierCurveTo(-21,s*40,19,s*115,61,s*78);p.stroke()
    }
    p.fillStyle='#315786'
    const glyph=i?
      'M-70 -26H-26V-15H-70ZM-55 -52H-44V27L-27 20V31L-71 48V34L-55 30Z M9 -61H27L17 -47H60V-14H-6V-7H64V27H27V35H70V46H27V64H14V46H-35V35H14V27H-18V-47H2ZM-6 -37V-24H46V-37ZM-6 3V16H51V3Z':
      'M-65 -50H-31V-63H-20V-50H20V-63H31V-50H65V-40H31V-34H20V-40H-20V-34H-31V-40H-65ZM-60 -28H60V-17H40V-4H69V7H40V19H59V30H7V39H63V50H7V66H-7V50H-63V39H-7V30H-59V19H-40V7H-69V-4H-40V-17H-60ZM-28 -17V-4H-7V-17ZM-28 7V19H-7V7ZM7 -17V-4H28V-17ZM7 7V19H28V7Z'
    p.fill(new Path2D(glyph),'evenodd')
    for(const s of [-1,1])for(let j=-3;j<=3;j++)diamond(p,90*s,29*j,8,16,'#97d1c7')
    p.restore()
  }
  serif(p,'CANAL ST.',w/2,h*.55,161,w-490,'#243e64')
}

export function tablet(b:Batch,id:string){
  const canal=id==='Q01'||id==='R23'
  return mosaic(b,id+'-tablet',1280,canal?216:288,(p,w,h)=>{
    if(canal){canalTitle(p,w,h);return}
    const third=id==='L05'
    const [mark,field,buff,edge]=third?['3','#352842','#d5b86c','#80693b']:local[id]
    frame(p,w,h,[[0,edge],[21,buff],[29,field],[38,'#d1ad6a'],[46,field]])
    if(third)serif(p,'THIRD AVE',w/2,h*.54,209,w-173)
    else if(id==='R22'){
      serif(p,'PRINCE',440,158,214,700)
      diamond(p,836,146,19,13,pearl)
      serif(p,'ST.',1039,158,218,293)
    }else{
      const a=mark==='8'?197:294,rd=id==='R19'
      serif(p,mark,a-86,157,222,mark==='8'?128:232)
      serif(p,rd?'RD':'TH',a+115,104,92,137)
      for(const u of [-1,1])diamond(p,a+114+u*37,161,15,13,pearl)
      if(id==='R21'){p.fillStyle=pearl;p.fillRect(a+53,152,122,16)}
      else diamond(p,a+203,148,15,14,pearl)
      const start=a+232
      serif(p,'STREET',(w-73+start)/2,155,211,w-73-start)
    }
  },8)
}

export function direction(b:Batch,id:string,label:string,right:boolean){
  return mosaic(b,id+'-'+label+(right?'-right':'-left'),768,192,(p,w,h)=>{
    frame(p,w,h,[[0,'#997e47'],[15,'#d9bd75'],[23,id==='R21'?'#293e37':navy]])
    serif(p,label,w/2,84,91,w-100)
    p.save();p.translate(w/2,142);if(!right)p.scale(-1,1)
    p.fillStyle=pearl;p.fill(new Path2D('M-293 -9H-225L-196 -4H213V-16L293 0L213 16V4H-196L-225 9H-293L-281 0Z'))
    p.restore()
  })
}

export function lettering(b:Batch,words:string){
  return mosaic(b,'inlay-'+words,words==='34'?144:1024,144,(p,w,h)=>{
    p.fillStyle='#211e26';p.fillRect(0,0,w,h)
    p.fillStyle='#f7f3e2';p.font='bold 92px Helvetica,Arial,sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillText(words,w/2,78,w-31)
  },words==='34'?19:14)
}
