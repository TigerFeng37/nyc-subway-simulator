// The 1924 Canarsie border is a sequence of glazed, irregularly cut pieces,
// distinct from the tiny tesserae around the icons and the white wall tile.
// See docs/nyc-stations/Canarsie-Branch.md for line survey and photo studies.
import {type Batch,random} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'

type Canvas=CanvasRenderingContext2D
type Recipe={letter:string;enamel:string;frame:string;rim:string;grout:string;glaze:string[]}
const cream='#fff4cd'
const colors:Record<string,Recipe>={
  L01:{letter:'8',enamel:'#193e44',frame:'#bf995f',rim:'#315039',grout:'#6d4b38',
    glaze:['#983e2b','#d4a243','#c98143','#6a843f','#2b5749','#dabc80','#eee1bc']},
  L06:{letter:'1',enamel:'#385e8e',frame:'#af9859',rim:'#627977',grout:'#483f36',
    glaze:['#96a79d','#cfad65','#6a8797','#788b6d','#b7ac89','#9daeb3','#777f81','#dccd98']},
  L08:{letter:'B',enamel:'#744535',frame:'#a28057',rim:'#637454',grout:'#492e22',
    glaze:['#b18a5b','#754536','#b08b72','#9c673c','#d4ad76','#75523d','#996756']},
  L10:{letter:'L',enamel:'#50342f',frame:'#ab8d58',rim:'#57656d',grout:'#432d20',
    glaze:['#a28c61','#817356','#7d8c93','#9ba6a4','#af814e','#bda57b','#d2b27e','#d9d0bb']}
}
function serif(p:Canvas,text:string,x:number,y:number,size:number,max:number){
  p.fillStyle=cream
  p.font=size+'px "Times New Roman",Times,serif'
  p.textAlign='center';p.textBaseline='middle'
  p.fillText(text,x,y,max)
  p.lineWidth=1.45;p.strokeStyle=cream;p.strokeText(text,x,y,max)
}
function tile(p:Canvas,x:number,y:number,w:number,h:number,c:string){
  p.fillStyle=c;p.fillRect(x+.61,y+.61,w-1.22,h-1.22)
  p.fillStyle='#fff8da4d';p.fillRect(x+1,y+1,w-2,1.14)
  p.fillStyle='#130b0857';p.fillRect(x+1,y+h-2.27,w-2,1.27)
}
function polygon(p:Canvas,coords:number[],ink:string){
  p.beginPath()
  for(let i=0;i<coords.length;i+=2)p.lineTo(coords[i],coords[i+1])
  p.closePath();p.fillStyle=ink;p.fill()
}

// Lay down a staggered bed of ceramic squares, oblongs and diagonally
// split pieces. Avoid a repeated diamond or a mirrored checkerboard.
function field(p:Canvas,recipe:Recipe,a:number,z:number,top:number,base:number,rng:()=>number){
  const {grout,glaze}=recipe
  const pick=()=>glaze[Math.floor(rng()*glaze.length)]
  p.fillStyle=grout;p.fillRect(a,top,z-a,base-top)
  const n=Math.max(3,Math.round((z-a)/27)),rows=3,dx=(z-a)/n,dy=(base-top)/rows
  const occupied=new Set<number>()
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const index=i+n*j
    if(occupied.has(index))continue
    const x=a+dx*i,y=top+dy*j
    let w=dx,h=dy
    if(j+1<rows&&rng()<.13){occupied.add(index+n);h+=dy}
    else if(i+1<n&&!occupied.has(index+1)&&rng()<.22){occupied.add(index+1);w+=dx}
    tile(p,x,y,w,h,pick())
    if(w!==dx||h!==dy||rng()<.72)continue
    const left=rng()<.5
    const u=x+(left?w-1:1),v=x+(left?1:w-1)
    polygon(p,[u,y+1,v,y+1,v,y+h-1],pick())
    p.beginPath();p.moveTo(u,y+1);p.lineTo(v,y+h-1)
    p.lineWidth=1.53;p.strokeStyle=grout;p.stroke()
  }
}
function upright(p:Canvas,r:Recipe,x:number,h:number){
  tile(p,x-22,0,44,h,r.frame)
  const ink=r.letter==='1'?r.enamel:r.rim
  for(const u of [x-13,x,x+13]){
    p.fillStyle=ink;p.fillRect(u-3.1,32,6.2,h-64)
  }
  tile(p,x-20,4,40,22,r.frame)
  polygon(p,[x-17,15,x,7,x+17,15,x,23],ink)
  tile(p,x-10,h-26,20,20,r.letter==='L'?'#dfa832':r.enamel)
}
function icon(p:Canvas,r:Recipe,x:number,h:number){
  const eight=r.letter==='8'
  const W=eight?75:57,H=eight?68:80,y=h/2
  const inset=eight?W+9:W+22
  p.fillStyle=r.frame;p.fillRect(x-inset,0,inset*2,h)
  for(const k of [-1,1])for(const t of [-1,1]){
    const a=x+k*W,b=y+t*H
    polygon(p,[a,b,a,b-t*14,x+k*12,b],r.rim)
  }
  for(const [n,ink] of [r.grout,r.frame,cream,r.enamel].entries()){
    const w=W-n*2.38,ht=H-n*2.38,q=ht*.736
    polygon(p,[x-w,y-q,x,y-ht,x+w,y-q,x+w,y+q,x,y+ht,x-w,y+q],ink)
  }
  serif(p,r.letter,x,y+6,eight?119:123,eight?101:78)
  if(!eight)for(const k of [-1,1])upright(p,r,x+k*86,h)
}

export function canarsieBand(b:Batch,id:string,marked=true){
  const island=id==='L01'||id==='L08',eight=id==='L01'
  // At ten pixels per inch the original band is 185 px high. On the
  // islands its courses terminate against a pilaster or exposed girder.
  const w=island?eight?770:768:1620,h=eight?184:185
  const key=id+'-quilt'+(marked?'-icon':'')
  return mosaic(b,key,w,h,p=>{
    const r=colors[id],rng=random(id.charCodeAt(2)*419+(marked?91:117))
    p.fillStyle=r.grout;p.fillRect(0,0,w,h)
    for(const k of [0,1]){
      const strip=(a:number,z:number,c:string)=>{
        p.fillStyle=c;p.fillRect(0,k?h-z:a,w,z-a)
      }
      strip(0,4,r.rim);strip(4,27,r.frame);strip(27,32,r.rim)
      strip(32,38,r.frame)
      if(!eight){
        const n=Math.round(w/20)
        for(let j=0;j<n;j++)tile(p,w*j/n,k?h-25:5,w/n,20,rng()<.34?r.frame:r.rim)
      }
    }
    if(eight){
      const lo=marked?[22,w/2+100]:[22],hi=marked?[w/2-100,w-22]:[w-22]
      for(let i=0;i<lo.length;i++)field(p,r,lo[i],hi[i],39,h-39,rng)
    }else{
      const n=island?2:4
      for(let j=0;j<n;j++){
        const a=w*j/n,z=w*(j+1)/n
        const left=a+(marked&&j===n/2?109:22),right=z-(marked&&j+1===n/2?109:22)
        field(p,r,left,right,39,h-39,rng)
        if(!marked||j!==n/2)upright(p,r,a,h)
      }
      upright(p,r,w,h)
    }
    if(marked)icon(p,r,w/2,h)
  },6.7)
}

export function canarsieName(b:Batch,id:string){
  const first=id==='L06',r=colors[id]
  const w=first?960:1152,h=240
  return mosaic(b,id+'-tablet',w,h,p=>{
    // The larger border stones form a separate row around the blue or
    // dark chocolate inset. The text occupies four six-inch courses.
    p.fillStyle=r.grout;p.fillRect(0,0,w,h)
    const rng=random(first?482:603)
    for(const k of [0,1]){
      for(let x=0;x<w;x+=48)tile(p,x,k?h-24:0,48,24,r.glaze[Math.floor(rng()*r.glaze.length)])
      for(let y=24;y<h-24;y+=48)tile(p,k?w-24:0,y,24,48,r.rim)
    }
    for(const [i,ink] of [r.grout,r.rim,r.frame,r.enamel].entries()){
      const pad=24+i*6
      p.fillStyle=ink;p.fillRect(pad,pad,w-2*pad,h-2*pad)
    }
    p.letterSpacing='3px'
    if(first)serif(p,'FIRST  AVE',w/2,131,147,w-172)
    else{
      serif(p,'LORIMER',414,131,148,651)
      polygon(p,[771,118,786,104,801,118,786,132],cream)
      serif(p,'ST',950,131,148,224)
    }
  },7)
}

export function mosaicWay(b:Batch,id:string,arrow:number){
  const first=id==='L06',w=first?640:1152,h=first?192:58
  return mosaic(b,id+'-way-'+arrow,w,h,p=>{
    const shaft=first?7:3,y=first?143:28
    if(first){
      const r=colors[id]
      p.fillStyle=r.frame;p.fillRect(0,0,w,h)
      p.fillStyle=r.enamel;p.fillRect(27,27,w-54,h-54)
      serif(p,'TO STREET',320,89,86,530)
    }else{
      p.fillStyle='#181717';p.fillRect(0,0,w,h)
      p.fillStyle=cream;p.letterSpacing='6px'
      p.textBaseline='middle';p.textAlign='center';p.font='48px Helvetica,Arial,sans-serif'
      p.fillText('TO CROSSTOWN LINE',576,30,785)
    }
    for(const s of first?[arrow]:[-1,1]){
      p.save();p.translate(w/2,y);p.scale(s,1)
      const x=first?251:555
      p.fillStyle=cream;p.fillRect(first?-x:399,-shaft,x+(first?x:-399)-23,shaft*2)
      polygon(p,[x,0,x-66,-15,x-53,0,x-66,15],cream)
      p.restore()
    }
  },first?12:9)
}
