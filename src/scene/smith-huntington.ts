// 300 Huntington Street, NYC Footprints object 1088825. The canal wing
// steps down to three storeys. A single oriented rectangle would carry
// the upper floors straight across the sightline to Lower Manhattan.
import * as T from 'three'
import {Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {tree} from './streetscape.ts'

function wallFinish(b:Batch){
  const key='Huntington Street • brick'
  if(!b.kit.has(key)){
    const map=canvasMap(768,512,(g,w,h)=>{
      const rng=random(300),bw=w/157,bh=h/287
      g.fillStyle='#aca8a2';g.fillRect(0,0,w,h)
      for(let i=0;i<287;i++)for(let j=-1;j<157;j++){
        g.fillStyle='hsl(26 8% '+(77+18*rng())+'%)'
        g.fillRect((j+(i%2)*.5)*bw,i*bh,bw-.28,bh-.19)
      }
      for(let i=0;i<114;i++){
        g.fillStyle='rgba(45,38,33,'+rng()*.133+')'
        g.fillRect(w*rng(),0,rng()*5,h*.7*rng())
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.9}))
  }
  b.ownSign(key)
  return key
}

// The upper corner beside the railway is a masonry screen above a
// band of recessed grilles and two glazed bays. Preserve the much
// finer coursing of the dark face than on the long brick façades.
function screenFinish(b:Batch){
  const key='Huntington Street • screen'
  if(!b.kit.has(key)){
    const map=canvasMap(768,512,(g,w,h)=>{
      const rng=random(33144),dx=w/48,dy=h/133
      g.fillStyle='#706f69';g.fillRect(0,0,w,h)
      for(let j=0;j<133;j++)for(let i=-1;i<48;i++){
        g.fillStyle='hsl('+(26+rng()*16)+' 5% '+(60+23*rng())+'%)'
        g.fillRect((i+(j%2)*.5)*dx,j*dy,dx-.62,dy-.58)
      }
      for(let j=0;j<4;j++){
        g.fillStyle='#24201c40';g.fillRect(j*w/4,0,2,h)
        g.fillStyle='#fff8ea22';g.fillRect(j*w/4+2,0,1,h)
      }
      const shade=g.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#241b1485');shade.addColorStop(.068,'#241b140d')
      shade.addColorStop(.36,'#33291f03');shade.addColorStop(1,'#322b2257')
      g.fillStyle=shade;g.fillRect(0,0,w,h)
      for(let j=0;j<96;j++){
        g.fillStyle='rgba(27,28,27,'+rng()*.09+')'
        g.fillRect(rng()*w,0,1+rng()*13,rng()**3*h*.41)
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.91}))
  }
  b.ownSign(key)
  return key
}

function windowFinish(b:Batch,lit:boolean){
  const key='Huntington Street • '+(lit?'occupied':'offices')
  if(!b.kit.has(key)){
    const map=canvasMap(192,192,(g,w,h)=>{
      const wash=g.createLinearGradient(0,0,0,h)
      wash.addColorStop(0,'#4d6471');wash.addColorStop(.49,'#b9c8cd')
      wash.addColorStop(.53,'#57656a');wash.addColorStop(1,'#26363d')
      g.fillStyle=wash;g.fillRect(0,0,w,h)
      const rng=random(lit?9334:2873)
      for(let i=0;i<32;i++){
        const x=rng()*w,y=h*(.18+.57*rng())
        g.fillStyle='rgba(38,40,36,'+(.1+.38*rng())+')'
        g.fillRect(x,y,rng()*39,h-y)
      }
      for(const [y,c] of [[0,'#141616'],[.081,'#a4aaa5'],[.785,'#474c4c'],[.91,'#282a29']] as const){
        g.fillStyle=c;g.fillRect(0,y*h,w,4)
      }
      g.fillStyle='#192126';g.fillRect(93,0,6,h)
      for(const x of [0,186])g.fillRect(x,0,6,h)
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.264,metalness:.38,
      emissive:lit?0xffd29b:0,emissiveMap:lit?map:null,emissiveIntensity:0}))
  }
  b.ownSign(key)
  return key
}

const plane=new T.PlaneGeometry()
export function huntington(b:Batch){
  const brick=wallFinish(b),glazing=windowFinish(b,false),warm=windowFinish(b,true)
  const rng=random(10379),tmp=new T.Object3D()
  const charcoal=0x453e39,trim=0x42423e,roof=0x807d72
  const banner='Huntington Street • number'
  if(!b.kit.has(banner)){
    const map=canvasMap(384,256,(g,w,h)=>{
      const wash=g.createLinearGradient(0,0,w,h)
      wash.addColorStop(0,'#77ac9b');wash.addColorStop(.55,'#86bfac')
      wash.addColorStop(1,'#518677')
      g.fillStyle=wash;g.fillRect(0,0,w,h)
      g.fillStyle='#193530';g.textAlign='center'
      g.font='bold 78px Arial';g.fillText('300',96,102,162)
      g.font='bold 22px Arial';g.fillText('HUNTINGTON',96,130,171)
      g.fillStyle='#1c2929';g.fillRect(w/2-4,0,8,h)
      g.fillStyle='#c5d7ca66';g.fillRect(w/2+4,0,2,h)
    })
    b.kit.set(banner,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.73}))
  }
  b.ownSign(banner)
  const wing=(x:number,z:number,yaw:number,w:number,l:number,n:number,color:number,western=false)=>{
    const cs=Math.cos(yaw),sn=Math.sin(yaw)
    const h=n===6?30.02:17.63
    const part=(key:string,u:number,y:number,v:number,a:number,t:number,d:number,c:number)=>{
      b.block(key,x+cs*u+sn*v,y,z-sn*u+cs*v,a,t,d,c,yaw)
    }
    const face=(key:string,u:number,y:number,v:number,a:number,t:number,c:number,rot=0)=>{
      tmp.position.set(x+cs*u+sn*v,y,z-sn*u+cs*v)
      tmp.rotation.set(0,yaw+rot,0)
      tmp.scale.set(a,t,1);tmp.updateMatrix()
      b.add(plane,key,tmp.matrix,c)
    }
    part(brick,0,h*.5-3,0,w,h+6,l,color)
    part('cement',0,h+.051,0,w-.22,.11,l-.22,roof)
    for(const k of [-1,1]){
      const edge=k*l/2
      part('column',0,h+.31,edge,w+.2,.65,.167,trim)
      part('column',0,h+.645,edge,w+.26,.073,.265,0x797870)
      part('column',k*w/2,h+.31,0,.18,.63,l,trim)
      part('column',k*w/2,h+.631,0,.27,.077,l,0x797870)
      const cols=Math.max(4,Math.round(w/3.54)),step=(w-1.34)/cols
      for(let j=0;j<cols;j++)for(let i=0;i<n;i++){
        const a=-w/2+.67+step*(j+.5),y=i?9.144+(i-.5)*(h-9.144)/(n-1):6.385
        const width=step*(j%4===1?.8:j%3===0?.65:.72),height=i?2.696:3.65
        if(western&&j<3&&i>=n-2&&k>0)continue
        const light=rng()<.26
        face(light?warm:glazing,a,y,edge+k*.068,width,height,tint(0xe7edef,.37+rng()*.61).getHex(),k<0?Math.PI:0)
        part('column',a,y-height*.5,edge+k*.078,width+.12,.115,.307,charcoal)
        part('column',a,y+height*.5,edge+k*.089,width+.12,.15,.171,trim)
      }
      if(western&&k===1){
        const screen=-w/2+5.49
        part(screenFinish(b),screen,h-3.26,edge+.071,11.316,12.27,.306,0x777571)
        part('column',screen,h+2.896,edge+.083,11.52,.137,.48,0x5a574f)
        part('steel',screen,h+2.974,edge+.159,11.5,.041,.337,0xbdbbb2)
        const center=h-3.17
        part('base',screen,center,edge+.231,10.527,3.442,.06,0x252c2a)
        face(banner,screen,center,edge+.285,3.84,3.15,0xffffff)
        for(const side of [-1,1]){
          const grille=screen+side*2.61
          part('base',screen+side*4.214,center,edge+.285,1.82,3.16,.061,0x86352a)
          for(let i=0;i<21;i++)
            part('column',grille,center-1.48+i*.149,edge+.321,1.182,.083,.112,0x797974)
          part('steel',screen,center+side*1.733,edge+.315,10.69,.111,.229,0x585956)
          for(const offset of [1.946,3.217,5.19])
            part('steel',screen+side*offset,center,edge+.343,.081,3.32,.134,0x3b3f3d)
        }
      }
      const ends=Math.floor(l/3.59)
      for(let i=0;i<n;i++)for(let j=0;j<ends;j++){
        const v=(j+.5-ends/2)*(l-1.39)/ends,y=i?9.144+(i-.5)*(h-9.144)/(n-1):6.385
        face(rng()<.28?warm:glazing,k*(w/2+.075),y,v,2.546,2.64,0x97a7aa,k*Math.PI/2)
        part('column',k*(w/2+.071),y-1.338,v,.248,.132,2.62,trim)
      }
    }
    if(n===6){
      const u=western?-2.6:1.816
      part('column',u,h+1.21,-1.11,w*.43,2.439,l*.446,0x514e49)
      for(let j=0;j<10;j++)part('base',u,h+.072+j*.231,l*.223-1.06,w*.437,.084,.108,0x2f2e2b)
      part('steel',u,h+2.54,-1.12,w*.45,.212,l*.481,0x847773)
      for(let i=0;i<3;i++){
        part('column',u+3.12*(i-1),h+.582,l*.342,2.82,1.124,2.083,0x888881)
        part('base',u+3.12*(i-1),h+1.157,l*.342,1.86,.08,1.72,trim)
      }
    }else{
      part('base',0,h+.16,1,w-.49,.145,l-2.73,0xb38f6f)
      for(let i=0;i<4;i++)part('column',i*4.32-w*.32,h+.446,-.77,1.375,.561,1.419,0xb9b9a8)
    }
  }
  // West loft, kink towards the east and low terrace facing Ninth Street.
  wing(-576.37,6673.76,-.354,40.34,19.18,6,0x9d5039,true)
  wing(-546.03,6680.64,-.567,32.43,21.54,6,0xb4a598)
  wing(-553.41,6709.74,-.567,19.71,24.86,3,0x666261)
  if(b.kit.has('cityTree'))for(let i=0;i<7;i++)
    tree(b,-546+i*4.38,2.1,6726-i*6.77,6.11+rng()*3,rng)
  const lights=b.kit.material(warm) as T.MeshStandardMaterial
  return (night:number)=>{lights.emissiveIntensity=night*1.46}
}
