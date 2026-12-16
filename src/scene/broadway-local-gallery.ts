// Forty original neighborhood vignettes in the footprint of Westside
// Views at 86 St. Share one glazed atlas between the two platforms.
import {BufferGeometry,Float32BufferAttribute,MeshStandardMaterial} from 'three'
import {canvasMap} from './materials.ts'
import {random,type Batch} from './geometry.ts'
import type {Wall} from './atlas-wall.ts'

function draw(p:CanvasRenderingContext2D,i:number){
  const r=random(421+i*73),ink='#281e24',cream='#f6d995',red='#b23f29',blue='#347d97'
  const colors=[cream,red,blue,'#d48754','#578258','#afd1db','#c3a8b1','#d8ae4b']
  const pick=()=>colors[Math.floor(r()*colors.length)]
  const sky=colors[[2,3,5,6,7][Math.floor(i/8)]]
  const rect=(x:number,y:number,w:number,h:number,c:string)=>{
    p.fillStyle=c;p.fillRect(x,y,w,h);p.strokeRect(x,y,w,h)
  }
  const dot=(x:number,y:number,v:number,c:string)=>{
    p.beginPath();p.arc(x,y,v,0,Math.PI*2);p.fillStyle=c;p.fill();p.stroke()
  }
  const poly=(color:string,...points:[number,number][])=>{
    p.beginPath();for(const [x,y] of points)p.lineTo(x,y)
    p.closePath();p.fillStyle=color;p.fill();p.stroke()
  }
  p.lineWidth=1.74;p.strokeStyle=ink
  rect(0,0,208,184,sky)
  dot(33+r()*135,28+r()*22,19,cream)
  for(let k=0;k<7;k++){
    const x=k*31-4,y=32+r()*60
    rect(x,y,34,101,pick())
    rect(x-1,y-2,36,6,'#86503a')
    for(let n=0;n<4;n++)for(const a of [6,18])rect(x+a,y+9+n*16,7,10,r()>.6?ink:cream)
  }
  rect(0,119,208,68,'#a48d7f')
  const tree=(x:number,y:number)=>{
    rect(x-4,y-47,9,49,'#70412a')
    for(let j=0;j<8;j++)dot(x+r()*29-14,y-41-r()*21,11+r()*12,j%2?'#5b7d37':'#92973f')
  }
  const person=(x:number,y:number)=>{
    const c=pick(),skin=colors[[0,3,7][Math.floor(3*r())]]
    for(const s of [-1,1])rect(x+6*s-3,y-25,7,26,ink)
    poly(c,[x-14,y-20],[x+14,y-20],[x+9,y-53],[x-9,y-53])
    dot(x,y-58,10,skin);rect(x-11,y-67,21,5,ink)
  }
  const kind=i%8
  if(kind<2){
    rect(0,102,208,82,blue)
    for(let j=0;j<30;j++)rect(r()*198,106+r()*78,12+r()*11,2,pick())
    for(let j=0;j<2;j++){
      const x=19+88*j+r()*17,y=124+r()*35
      poly(pick(),[x,y],[x+74,y],[x+59,y+16],[x+17,y+16])
      rect(x+32,y-84,3,84,ink)
      poly(cream,[x+30,y-76],[x+30,y-5],[x+1,y-5])
      poly(kind?red:pick(),[x+37,y-69],[x+37,y-5],[x+68,y-5])
    }
  }else if(kind<4){
    tree(198,138)
    const c=kind===2?red:'#e8dbbd'
    rect(17,81,154,68,c);rect(17,121,154,8,kind===2?cream:blue)
    for(let j=0;j<5;j++)rect(25+24*j,89,19,25,'#253442')
    for(const x of [41,146]){dot(x,150,15,ink);dot(x,150,7,'#95867e')}
    if(kind===2){
      rect(25,71,134,8,cream);dot(146,64,7,red)
      for(let j=0;j<8;j++)rect(28+14*j,70,5,11,'#a9844d')
    }else rect(147,87,17,45,blue)
    person(187,163)
  }else if(kind===4){
    for(const x of [2,192])tree(x,137)
    rect(38,85,132,62,'#bd7554')
    poly('#366854',[25,95],[44,64],[78,62],[106,37],[136,64],[167,64],[181,95])
    for(const x of [63,103,143]){dot(x,112,14,ink);rect(x-13,112,26,34,ink)}
    person(47+r()*62,179)
  }else if(kind===5){
    rect(7,69,193,18,'#f1e1c8')
    for(let j=0;j<12;j++)rect(8+16*j,67,15,24,j%2?red:cream)
    person(64+r()*56,155)
    rect(9,128,184,58,'#945437')
    for(let j=0;j<30;j++)dot(18+r()*164,122+r()*37,7+r()*6,pick())
  }else{
    for(const x of [17,72,133,186])tree(x,125+r()*21)
    for(const x of [29,77,134,183])person(x,144+r()*32)
    dot(112,166,12,kind===6?red:cream)
  }
  p.strokeStyle='#fceac0';p.lineWidth=3;p.strokeRect(4,4,200,176)
  p.strokeStyle=ink;p.strokeRect(1,1,206,182)
}

function glaze(b:Batch){
  const key='broadway-86-neighborhood'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(208*8,184*5,p=>{
      for(let i=0;i<40;i++){
        p.save();p.translate((i%8)*208,Math.floor(i/8)*184)
        p.beginPath();p.rect(0,0,208,184);p.clip()
        draw(p,i);p.restore()
      }
    }))
    b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.012,
      roughness:.29,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.17}))
  }
  return b.kit.material(key)
}

export function gallery(w:Wall){
  const {x,s,ctx:{deck,b,f,north}}=w
  const points:number[]=[],uv:number[]=[],index:number[]=[]
  for(let i=0;i<20;i++){
    const offset=deck.uptown?-1.92+i*4.249:i<7?-1.92+4.22*i:34.12+(i-7)*3.929
    const d=deck.d+offset*north
    if(d<w.a+.724||d>w.z-.724)continue
    const j=i+(deck.uptown?20:0)
    w.box('steel',d,1.892,1.184,1.107,.083,0x141516)
    w.box('column',d,1.892,1.052,.981,.108,0x242123)
    const start=points.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const point=b.coord(d+(u-.5)*s*.985,x+s*.119,f+1.892+(v-.5)*.88)
      points.push(point.x,point.y,point.z)
      uv.push((j%8+.008+.984*u)/8,1-(Math.floor(j/8)+.992-.984*v)/5)
    }
    for(const v of [0,1,2,0,2,3])index.push(start+v)
  }
  if(index.length){
    const mesh=new BufferGeometry()
    mesh.setAttribute('position',new Float32BufferAttribute(points,3))
    mesh.setAttribute('uv',new Float32BufferAttribute(uv,2))
    mesh.setIndex(index);mesh.computeVertexNormals()
    b.ownMesh(mesh,glaze(b))
  }
}
