import type {BayContext} from './nyc-bay.ts'
import {canvasMap,latin} from './materials.ts'
import {HALF,type Batch,random} from './geometry.ts'
import {ceramic} from './irt-surfaces.ts'

const pitch=4.572,iron=0x3c332d

// The scene on the tablets has vertical hangers only, as on the
// contract drawing. The diagonal stays of the actual bridge are absent.
export function chambersBand(b:Batch,name:boolean){
  const key='old-chambers-'+(name?'name':'bridge')
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(1344,224,(p,w,h)=>{
    const rng=random(name?1913:1907)
    p.fillStyle='#725234';p.fillRect(0,0,w,h)
    p.fillStyle='#d0ad68';p.fillRect(4,5,w-8,h-11)
    p.fillStyle='#794638';p.fillRect(14,19,w-28,h-39)
    p.fillStyle=name?'#935c53':'#bf995d';p.fillRect(22,29,w-44,h-58)
    p.textAlign='center';p.textBaseline='middle'
    if(name){
      p.font='146px Georgia,serif';p.fillStyle='#e4d2aa'
      p.fillText('CHAMBERS ST',w/2,117,823)
    }
    for(const x of [156,w-156]){
      p.save();p.translate(x,h/2)
      p.fillStyle='#8c654c';p.fillRect(-87,-99,174,198)
      p.fillStyle='#dfc17f';p.fillRect(-78,-88,156,176)
      p.rotate(Math.PI*.25)
      for(const [size,c] of [[104,'#813b39'],[83,'#ece0b8'],[63,'#395856']] as const){
        p.fillStyle=c;p.fillRect(-size/2,-size/2,size,size)
      }
      p.restore()
    }
    if(!name){
      const x=w/2
      p.fillStyle='#8d7043';p.fillRect(x-257,4,514,216)
      p.fillStyle='#dec384';p.fillRect(x-246,9,492,206)
      p.fillStyle='#589393';p.fillRect(x-236,15,472,193)
      p.fillStyle='#256063';p.fillRect(x-236,179,472,29)
      for(let i=0;i<94;i++){
        const px=x-235+rng()*446,py=21+rng()*74
        p.fillStyle='#ebe5bd25';p.fillRect(px,py,12+rng()*41,4+rng()*9)
      }
      p.fillStyle='#483c31';p.fillRect(x-236,145,472,11)
      for(let j=-235;j<235;j++){
        const y=124-.00288*j*j+Math.max(0,Math.abs(j)-169)*3.72
        p.fillStyle='#4d372e';p.fillRect(x+j,y,1.5,6)
        if(j%14===0)p.fillRect(x+j,y,2.8,148-y)
      }
      for(const k of [-1,1]){
        const u=x+169*k
        p.fillStyle='#725038';p.fillRect(u-19,29,38,162)
        p.fillStyle='#b08a59';p.fillRect(u-14,31,27,155)
        p.fillStyle='#583e33';p.fillRect(u-23,26,46,12)
        for(const v of [-6,5]){
          p.beginPath();p.moveTo(u+v-3,142);p.lineTo(u+v-3,74);p.lineTo(u+v,61)
          p.lineTo(u+v+4,74);p.lineTo(u+v+4,142);p.fill()
        }
      }
    }
    for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){
      p.fillStyle=rng()<.45?'#f6dfaf2b':'#2b1e1635';p.fillRect(i,j,7,7)
      if(rng()<.006){p.fillStyle='#483226';p.fillRect(i,j,8,8)}
    }
  }),.33)
}

function wallType(b:Batch){
  const key='chambers-west-name'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(704,88,(p,w,h)=>{
    p.fillStyle='#f0dfbf';p.fillRect(0,0,w,h)
    p.font='bold 72px '+latin;p.fillStyle='#201b1b';p.textAlign='center'
    p.fillText('CHAMBERS ST',w/2,70,615)
  }),.534)
}

// The 1960s wall filled in the west platform behind the original
// columns. A strip of floor is still visible along the running road.
export function chambersWest(ctx:BayContext,x:number,s:number,a:number,z:number,roof:number,mat:string){
  const {b,f,north}=ctx
  const face=x+s*.092
  b.sweep('cement',a,z,[[x+s*.695,-.449,.42],[x+s*.695,f-.077,.58],[x+s*.671,f],[x,f]],0x83725d,1.944)
  b.sweep('steel',a,z,[[x+s*.711,f-.158],[x+s*.711,f-.073]],0x4b372c,1)
  b.sweep(ceramic(b,'upright'),a,z,[[face,f,.51],[face,f+.25],[face,f+2.74],[face,roof,.45]],
    0xe4cda3,2.4384,.75)
  b.sweep('paint',a,z,[[face+s*.027,f+1.384],[face+s*.027,f+1.617]],0xf4e3c5,2)
  const label=wallType(b)
  for(let u=1.524,i=0;u<z-a-.2;u+=pitch*2,i++){
    const d=north>0?a+u:z-u
    const v=x+s*(i===0?.107:.282)
    b.box('cement',d,x,(roof+f)/2,Math.abs(v-x)*2-.008,roof-f,.576,0xb39b77)
    b.sweep(mat,d-.291,d+.291,[[v,f+.152,.78],[v,f+2.49],[v,roof,.61]],0xdbceaf,4.8768)
    b.box('cement',d,x+s*.13,f+.124,.348,.248,.609,0x75634d)
    if(u+pitch<z-a-.77)b.face(label,d+north*pitch,face+s*.047,f+1.501,1.461,.194,s*HALF)
    if(i===5||i===13){
      const side=d+north*1.75
      b.box('steel',side,face+s*.062,f+.94,.162,1.876,1.051,0x524a41)
      for(let j=0;j<13;j++)
        b.box('column',side,face+s*.174,f+.316+j*.096,.102,.064,.883,0x373733)
    }
  }
}

// Reverse face of the last column on the Lexington Avenue side.
export function chambersPier(b:Batch,a:number,z:number,northEnd:number,outer:(d:number)=>number,wall:number,roof:number){
  const k=-b.course.dir,d=northEnd+k*4.762
  if(d<a||d>=z)return
  // The utility rack passes in front of the tile facing.
  const s=k,x=outer(d)+s*(wall+.014)
  const face=x-s*.151
  b.box('cement',d,x,roof*.453,.298,roof+.211,.71,0x847260)
  b.sweep(ceramic(b,'square'),d-.349,d+.349,[[face,-.34,.36],[face,1.493,.74],[face,2.51],[face,roof,.354]],
    0xb09770,1.2192)
  b.box('column',d,face-s*.031,2.397,.11,.471,.238,0x453830)
  b.box('steel',d,face-s*.143,2.54,.252,.089,.322,0x60544c)
  b.pole('lamp',d,face-s*.203,2.387,.061,.174,0xffcf96)
  b.face('reflection',d,face-s*.267,2.337,1.356,1.285,-s*HALF,0xffc780)
}

// Old stairs on the center island and at the back of the east platform.
// The locked gates and landing are part of the closed structure only.
export function chambersStair(b:Batch,d:number,x:number,k:number,f:number,roof:number,width:number,mat:string){
  const bottom=d-k*4.982,count=32,run=.284
  const top=bottom+k*run*count,h=(roof-f-.42)/count
  const at=(n:number)=>bottom+k*n*run
  for(let j=0;j<count;j++){
    const y=f+(j+1)*h,t=at(j+.5)
    b.box('cement',t,x,y-.119,width,.238,run+.017,0x53443d)
    b.box('steel',at(j),x,y-.02,width,.044,.054,0x76614a)
  }
  for(const s of [-1,1]){
    const y=x+s*(width/2-.025)
    b.rod('column',b.coord(bottom,y,f+.051),b.coord(top,y,roof-.373),.118,iron,.146)
    b.rod('column',b.coord(bottom,y,f+1.001),b.coord(at(count-5),y,f+.983+h*(count-5)),.047,0x544138)
    for(let i=0;i<count-4;i++){
      b.pole('column',at(i),y,f+i*h+.522,.021,.968,iron)
      if(i%4===0)b.pole('column',at(i),y,f+i*h+.502,.041,1.043,iron)
    }
    // The triangular spandrel underneath the flight is tiled right
    // up to the stringer. Use world height to keep the grout horizontal.
    b.ribbon(mat,0xd5c5a7,18,(t,j)=>{
      const rise=j?Math.max(.017,(roof-f-.62)*t):0
      return [b.coord(at(t*count),y+s*.019,f+rise),rise/4.8768,t*count*run/4.8768,j?.84:.517]
    })
    b.rod('cement',b.coord(bottom,y,f+.053),b.coord(top,y,roof-.65),.197,0x837460,.174)
  }
  b.box('cement',top,x,(roof+f)/2,width,roof-f,.153,0x948c7b)
  const gate=bottom-k*.071
  for(const y of [.12,1.085,2.221])b.box('column',gate,x,f+y,width+.208,.065,.076,iron)
  for(let i=0;i<=14;i++)b.pole('column',gate,x+(width+.103)*(i/14-.5),f+1.148,
    i%7===0?.037:.017,2.298,iron)
  b.box('steel',gate-k*.065,x,f+1.19,.217,.183,.074,0x7b6343)
  for(const s of [-1,1]){
    const u=x+s*width/2
    b.box('cement',top,u,(roof+f)/2,.232,roof-f,.418,0xb0a48c)
  }
}
