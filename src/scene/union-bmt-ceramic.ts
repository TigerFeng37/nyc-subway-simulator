import {type Batch,random} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'

type Brush=CanvasRenderingContext2D
type Line='R20'|'L03'

function diamond(p:Brush,x:number,y:number,w:number,h:number,color:string){
  p.fillStyle=color;p.beginPath()
  p.moveTo(x-w,y);p.lineTo(x,y-h);p.lineTo(x+w,y);p.lineTo(x,y+h);p.fill()
}

function fill(p:Brush,path:string,color:string,outline=0){
  const shape=new Path2D(path)
  p.fillStyle=color;p.fill(shape)
  if(!outline)return
  p.strokeStyle='#574535';p.lineWidth=outline;p.stroke(shape)
}

// A small, original interpretation of the road junction in 1828. The
// rooftops, wheel ruts, clouds and trees have a continuous dark lead line,
// distinct from the tiny square mosaic frame around the glazed picture.
function junction(p:Brush){
  const rng=random(1828)
  for(const [i,color] of ['#455046','#829d85','#4c5262','#e0c783','#71807a','#353b45','#9db4ba'].entries()){
    const d=i*6;p.fillStyle=color;p.fillRect(d,d,512-2*d,512-2*d)
  }
  p.save()
  p.beginPath();p.rect(36,36,440,440);p.clip()
  fill(p,'M-12 270L98 175L244 235L352 137L519 211V523H-12Z','#66715b',5)
  fill(p,'M232 34C340 -1 430 39 412 125C371 115 370 164 290 138Q226 108 232 34Z','#e1cc8d',8)
  fill(p,'M43 158C21 127 62 72 100 80C159 -18 323 21 312 109C329 147 272 192 205 182Q133 233 43 158Z','#e5cf87',8)
  fill(p,'M297 212C309 172 366 123 411 164Q498 131 499 203C463 191 445 250 400 223Q351 222 297 212Z','#eaddb7',8)
  fill(p,'M89 329L191 367L463 279L499 315L242 393L386 449L231 497L141 446L6 392L4 351L151 396Z','#ded0ac',7)
  fill(p,'M180 479L232 399L456 363L549 403V539H172Z','#859676',4)
  fill(p,'M-7 395L171 478L280 522H-7Z','#d8ba6f',7)
  for(const [x,y,scale] of [[84,239,.72],[188,240,1.22],[335,283,.61],[43,293,.91]]){
    p.save();p.translate(x,y);p.scale(scale,scale)
    fill(p,'M-17 17L43 -26L122 17L110 98L-16 91Z','#dfcc95',5)
    fill(p,'M31 19H119V94L42 103Z','#a4a395',5)
    fill(p,'M-32 38L2 -41L90 -42L135 32L36 27L6 -20L-20 43Z','#896857',5)
    for(const dx of [3,54,84]){
      p.fillStyle='#353938';p.fillRect(dx,48,13,28);p.fillRect(dx,86,12,10)
    }
    p.restore()
  }
  for(const [x,y,r] of [[64,252,31],[127,262,42],[298,321,23],[382,258,33],[452,246,26],[181,311,28]]){
    p.fillStyle='#594b37';p.fillRect(x-3,y-35,8,61)
    for(let j=0;j<9;j++){
      const size=r*(.43+.22*rng())
      p.fillStyle=['#405c4b','#58634b','#768163','#917446'][j%4]
      p.beginPath();p.arc(x+r*(rng()-.5),y-r*1.51+r*rng(),size,0,7)
      p.fill();p.lineWidth=3;p.strokeStyle='#494936';p.stroke()
    }
  }
  p.restore()
}

// Unlike the sixes and threes further along the line the U occupies the
// central compartment of one five-foot bay. Its hexagon points vertically.
function initial(p:Brush){
  const x=192,y=256
  const glaze=['#90784a','#d1a558','#4b3f30','#e8d2a0','#382b35']
  for(const [i,color] of glaze.entries()){
    const r=189-i*9
    p.fillStyle=color;p.beginPath()
    p.moveTo(x,y-r*1.34);p.lineTo(x+r,y-r);p.lineTo(x+r,y+r)
    p.lineTo(x,y+r*1.34);p.lineTo(x-r,y+r);p.lineTo(x-r,y-r);p.fill()
  }
  p.fillStyle='#efe3c5'
  p.font='normal 348px "Times New Roman",Georgia,serif'
  p.textBaseline='middle';p.textAlign='center';p.fillText('U',x,273,241)
}

function canarsie(p:Brush,w:number,h:number){
  const ink='#34303b',gold='#cca258',cream='#dabc86'
  const rng=random(1930)
  const tiles=['#85998e','#80a3a3','#947750','#7d8d78','#c8aa74','#ad9168','#aec8bf','#655f51','#6c948d']
  const piece=()=>tiles[Math.floor(rng()*tiles.length)]
  p.fillStyle=gold;p.fillRect(0,0,w,h)
  for(const [inset,c] of [[7,ink],[13,cream],[20,ink],[38,gold],[43,'#745443'],[55,cream],[61,ink]] as const){
    p.fillStyle=c;p.fillRect(0,inset,w,h-inset*2)
  }
  for(let j=0;j<9;j++)for(const y of [29,h-29])diamond(p,18+j*124,y,24,11,gold)
  for(let i=0;i<16;i++){
    const x=17+i*62
    for(let j=0;j<3;j++){
      const y=62+j*58
      p.fillStyle=piece();p.fillRect(x,y,59,55)
      if(rng()<.18)continue
      p.fillStyle=piece();p.beginPath();p.moveTo(x+1,y+1);p.lineTo(x+59,y+55)
      if(rng()<.5)p.lineTo(x+1,y+55)
      else p.lineTo(x+59,y+1)
      p.fill()
    }
  }
  for(const x of [327,697]){
    p.fillStyle=gold;p.fillRect(x-8,43,16,h-86)
    p.fillStyle='#725738';p.fillRect(x-4,56,8,h-112)
  }
}

function broadway(p:Brush,w:number,h:number){
  const ink='#3d4257',straw='#b89e61',bronze='#926642',slate='#6d7e7b'
  p.fillStyle=slate;p.fillRect(0,0,w,h)
  for(const [y,th,c] of [[10,48,ink],[15,38,straw],[20,28,ink],[64,143,ink],
    [72,126,straw],[202,10,straw],[212,12,ink]] as const){
    p.fillStyle=c;p.fillRect(0,y,w,th)
  }
  for(const x of [167,857]){
    p.fillStyle=bronze;p.fillRect(x-49,7,98,56)
    diamond(p,x,35,39,26,'#e8cb86');diamond(p,x,35,28,18,'#82967f')
    p.fillStyle=ink;p.fillRect(x-38,72,76,126)
    for(const c of [-1,1]){
      p.fillStyle=ink;p.fillRect(x+c*78-6,74,13,118)
      p.fillStyle=slate;p.fillRect(x+c*108-5,77,10,118)
    }
    diamond(p,x,134,66,62,ink);diamond(p,x,134,52,48,bronze);diamond(p,x,134,38,36,'#cfaf5d')
  }
}

export function unionCeramics(b:Batch,id:Line){
  const local=id==='L03'
  const badge=mosaic(b,id+'-faience',local?384:512,512,local?initial:junction,local?11:10,'union-')
  const band=mosaic(b,id+'-frieze',1024,local?300:224,local?canarsie:broadway,10,'union-')
  return {badge,band}
}
