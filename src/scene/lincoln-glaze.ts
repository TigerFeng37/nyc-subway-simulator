// Glazed name tablets, cornice reliefs, the overlapping Lincoln Center
// initials and the surviving plain 1904 numerals. Dimensions are metric.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {PI,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {dot,type Ctx,type Paint} from './nyc-sign-graphics.ts'

const clay='#9b7455',coffee='#624330',green='#30584a',cream='#f4e5bd',sky='#405174'
const dark='#302f32'
const glaze=(b:Batch,name:string,w:number,h:number,draw:Paint,repeat=false,luminous=.132)=>{
  const key='lincoln-'+name
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(w,h,draw)
  if(repeat)map.wrapT=map.wrapS=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.298,metalness:.039,
    bumpMap:map,bumpScale:.0047,emissiveMap:map,emissive:0xffffff,emissiveIntensity:luminous}))
  return key
}

function relief(p:Ctx,s:string,x:number,y:number,width:number,h:number,col=cream,roman=false){
  p.save()
  p.textAlign='center';p.textBaseline='middle'
  p.font=(roman?'600 ':'700 ')+h+'px '+(roman?'"Times New Roman",serif':'Georgia,serif')
  p.shadowColor='#211b18';p.shadowBlur=6;p.shadowOffsetY=3
  p.fillStyle=dark;p.fillText(s,x+1.5,y+2,width)
  p.shadowBlur=0;p.shadowOffsetY=0
  p.fillStyle=col;p.fillText(s,x,y,width)
  p.restore()
}

function flower(p:Ctx,x:number,y:number,r:number,c:string){
  p.save();p.translate(x,y);p.fillStyle=c
  p.shadowOffsetX=2;p.shadowOffsetY=3;p.shadowColor='#2e2219';p.shadowBlur=5
  for(let i=0;i<8;i++){
    p.rotate(PI/4)
    p.beginPath();p.ellipse(0,-r*.628,r*.197,r*.476,0,0,2*PI);p.fill()
  }
  dot(p,0,0,r*.31,c)
  p.restore()
}

function joints(p:Ctx,w:number,h:number,dx:number,dy=dx){
  for(let i=0;i<w;i+=dx){
    p.fillStyle='#30221d91';p.fillRect(i,0,2,h)
    p.fillStyle='#f8edca6b';p.fillRect(i+2,0,1.5,h)
  }
  for(let i=0;i<h;i+=dy){
    p.fillStyle='#241712a6';p.fillRect(0,i,w,2)
    p.fillStyle='#f9fab56a';p.fillRect(0,i+2,w,1.4)
  }
}

function rim(p:Ctx,n:number,w:number,h:number,c:string){
  p.fillStyle=c
  p.fillRect(n,n+58,w-2*n,h-2*n-116)
  p.fillRect(n+57,n,w-2*n-114,h-2*n)
}

export function tablet(b:Batch,lc:boolean,recent:boolean){
  return glaze(b,'tablet-'+(lc?'66':'50')+(recent?'-later':''),936,324,(p,w,h)=>{
    if(!lc&&recent){
      p.fillStyle=green;p.fillRect(0,0,w,h)
      p.fillStyle='#2e4264';p.fillRect(78,54,780,216)
      for(const x of [0,858])for(const y of [0,270]){
        p.fillStyle='#933e24';p.fillRect(x,y,78,54)
      }
      for(const [text,x,width,height,y] of [
        ['50',268,231,206,176],['TH',453,131,104,132],['ST',681,227,196,176]
      ] as const)relief(p,text,x,y,width,height,'#f0ddad',true)
      joints(p,w,h,78,54)
      return
    }
    p.fillStyle=lc?coffee:'#453528';p.fillRect(0,0,w,h)
    rim(p,2,w,h,lc?clay:green)
    rim(p,21,w,h,'#452f29')
    rim(p,24,w,h,lc?'#b3a671':'#c9aa71')
    rim(p,38,w,h,lc?sky:'#383d47')
    const base=lc&&recent?146:177
    const paint=recent?cream:'#dece9e'
    relief(p,lc?'66':'50',264,base,237,170,paint,!lc)
    relief(p,'TH',471,base-28,122,89,paint,true)
    p.fillStyle=paint;p.fillRect(407,base+8,125,10)
    relief(p,'ST.',700,base,238,163,paint,true)
    if(lc&&recent){
      relief(p,'L I N C O L N',303,249,288,51,cream,true)
      relief(p,'C E N T E R',624,249,249,51,cream,true)
    }
    joints(p,w,h,104,108)
  })
}

export function seal(b:Batch,lc:boolean,recent:boolean){
  const name=lc?'66':'50'
  return glaze(b,'seal-'+name+(recent?'-later':''),356,356,(p,w,h)=>{
    p.fillStyle=lc?clay:green;p.fillRect(0,0,w,h)
    if(recent&&!lc){
      p.fillStyle=sky;p.fillRect(33,35,290,287)
      for(const x of [1,305])for(const y of [0,305]){
        p.fillStyle='#b14027';p.fillRect(x,y,51,51)
      }
      relief(p,name,178,191,236,176,cream,true)
      joints(p,w,h,51)
      return
    }
    p.fillStyle='#e5b98b';p.fillRect(84,7,187,277)
    p.fillStyle=lc?sky:'#383f46';p.fillRect(89,11,177,270)
    if(lc&&recent){
      relief(p,'L',175,169,167,279,'#8699b0',true)
      relief(p,'C',155,81,139,139,'#788eb7',true)
      relief(p,name,178,185,161,118)
    }else relief(p,name,178,151,164,141,'#dec994',true)
    const c=lc?'#b97950':'#43624e'
    for(const x of [42,314]){
      p.fillStyle='#cfa674';p.fillRect(x-36,7,72,68)
      p.save();p.translate(x,41);p.rotate(PI/4)
      p.fillStyle='#65744a';p.fillRect(-24,-24,48,48);p.restore()
      for(let j=0;j<4;j++)flower(p,x,107+j*48,18-j*2,c)
    }
    for(let i=0;i<5;i++)flower(p,90+i*44,317,22,c)
    joints(p,w,h,89,71)
  })
}

export function cornice(b:Batch,lc:boolean,plaster=false){
  return glaze(b,plaster?'plaster':lc?'ochre':'viridian',432,94,(p,w,h)=>{
    const color=plaster?'#eadabc':lc?'#ae805e':'#567160'
    p.fillStyle=plaster?'#cbbb9b':lc?'#916045':green;p.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      const x=i*108+53
      p.strokeStyle=color;p.lineWidth=5
      p.shadowColor='#302117';p.shadowBlur=6;p.shadowOffsetY=3
      p.strokeRect(x-47,7,95,81)
      if(plaster||i%2)flower(p,x,47,30,color)
      else{
        p.beginPath();p.moveTo(x-34,28);p.bezierCurveTo(x-5,27,x-37,73,x+9,67)
        p.bezierCurveTo(x+47,59,x+12,14,x,47);p.stroke()
      }
    }
    joints(p,w,h,108,94)
  })
}

// The broad buff brick has a much longer aspect ratio than the white
// running bond in the underpass. The platform insets are opalescent
// at 66, and conventional six-inch-long ceramic at 50.
export function field(b:Batch,kind:'norman'|'opal'|'cement'){
  const brick=kind==='norman'
  return glaze(b,kind,528,528,(p,w,h)=>{
    const rng=random(804)
    if(kind==='cement'){
      p.fillStyle='#c5bdaa';p.fillRect(0,0,w,h)
      for(let i=0;i<3600;i++){
        p.fillStyle=rng()<.541?'#6156441b':'#fbf4df20'
        p.fillRect(w*rng(),h*rng(),1+rng()*4,rng()*2)
      }
      joints(p,w,h,264,66)
      return
    }
    const a=brick?22:8,b=brick?132:8
    p.fillStyle=brick?'#817061':'#a49c90';p.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=a)for(let y=-(x/a%2)*b*.5;y<h;y+=b){
      const c=Math.round(rng()*(brick?29:19))
      p.fillStyle=brick?'rgb('+(170+c)+','+(119+c)+','+(75+c)+')':
        'rgb('+(231+c)+','+(228+c)+','+(216+c)+')'
      const pad=brick?1.3:.67
      p.fillRect(x+pad,y+pad,a-pad,b-pad)
      p.fillStyle=brick?'#fffff453':'#fffaf1b5'
      p.fillRect(x+pad,y+pad,.73,b-pad)
    }
  },true,brick?.156:kind==='cement'?.32:.129)
}
