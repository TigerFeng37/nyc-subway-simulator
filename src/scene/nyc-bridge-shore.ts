// Retaining edges and the riverside promenades follow the same shoreline
// vertices as the water. Mapped geometry stops at the edge of the water.
// Copings, trees, lamps and other details are scenic, not a parcel survey.
import {Vector3,BoxGeometry,Object3D} from 'three'
import {pointAt} from '../lines.ts'
import {type Span,waterLevel} from '../nyc-land.ts'
import {type Batch,random,tint} from './geometry.ts'
import {tree} from './streetscape.ts'
import {both,center} from './nyc-bridge-steel.ts'
import {bridgeStone,accent} from './shore-finish.ts'
import {marshGrass} from './nyc-bridge-bay.ts'
import {dumboShore} from './dumbo-bank.ts'

const deck=new BoxGeometry()
type Origin={x:number;z:number;y:number}

// Roadbed axes from the two NYC planimetric carriageways. Tower spacing,
// height and arch profile are based on the DOT and HAER descriptions.
function brooklyn(b:Batch,origin:Origin){
  const h=origin.y,midX=origin.x-582.34,midZ=origin.z+3213.95
  const dx=.68976,dz=.724037,angle=Math.atan2(dx,dz)
  const point=(d:number,u:number,y:number)=>new Vector3(midX+dx*d+dz*u,h+y,midZ+dz*d-dx*u)
  const masonry=bridgeStone(b.kit)
  const block=(d:number,u:number,y:number,w:number,t:number,l:number,c:number)=>{
    const p=point(d,u,y)
    b.block(t>.65?masonry:'base',p.x,p.y,p.z,w,t,l,c,angle)
  }
  const stone=0xa38d75,light=0xb39e81,cable=0x716550,iron=0x615346
  const half=1595.5*.3048/2,anchor=526.62,top=84.28
  const road=(d:number)=>43.67-.000091*d*d
  const suspension=(d:number)=>{
    const k=Math.abs(d)
    if(k<=half)return 46.427+(top-46.427)*(d/half)**2
    const t=(k-half)/(anchor-half)
    return top+(21-top)*t-17.92*t*(1-t)
  }
  for(const k of both){
    const d=k*half
    block(d,0,2.69,42.68,9.19,21.56,0x756958)
    block(d,0,18.791,39.82,24.04,17.642,stone)
    block(d,0,32.94,37.64,5.68,16.051,light)
    block(d,0,36.68,38.96,1.882,16.775,stone)
    for(const v of [-1,0,1])for(let i=0;i<5;i++){
      const w=v===0?5.238:6.713
      block(d,v*15.413,41.248+i*7.462,w-.129*i,7.552,15.38-.37*i,i%2?stone:light)
      block(d,v*15.413,37.585+i*7.462,w+.636,1.243,16.083-.37*i,light)
    }
    for(const sign of both)for(const j of both){
      const m=sign*7.432
      const q=(i:number)=>point(d,m+j*(4.821*(1-(i/8)**1.742)+.369),59.113+i*1.758)
      for(let i=0;i<8;i++){
        b.rod('base',q(i),q(i+1),1.095,light,13.536)
        const w=4.998*(i/8)**1.74+.27
        block(d,m+j*(5.31-w/2),59.117+i*1.76,w,1.89,13.169,stone)
      }
    }
    for(const [y,t,w] of [[74.914,4.77,36.873],[78.36,2.28,38.183],[80.984,3.142,35.932],[83.21,1.649,36.463]]){
      block(d,0,y,w,t,13.34,light)
    }
    for(const v of [-1,0,1])block(d,v*15.413,83.166,6.224,3.142,14.44,stone)
    for(const u of [-15.5,0,15.5]){
      const at=point(d,u,84.84)
      accent(b,at.x,at.y,at.z,0xffce83,1.14)
    }
    block(d,0,88.57,.239,9.708,.239,iron)
    block(d,2.133,92.567,4.288,2.243,.069,0x9d4743)
    block(d,.845,93.042,1.661,1.297,.112,0x28425d)
    const u=k*anchor
    block(u,0,12.429,44.662,25.271,46.716,stone)
    block(u,0,24.867,46.114,2.317,49.234,light)
  }
  const tile=new Object3D()
  for(let i=-38;i<38;i++){
    const pitch=anchor/38,a=i*pitch,z=a+pitch
    tile.position.copy(point(a+pitch/2,0,road(a+pitch/2)-1.41))
    tile.scale.set(25.7,3.22,pitch+.644)
    tile.rotation.set(Math.atan2(road(a)-road(z),pitch),angle,0,'YXZ')
    tile.updateMatrix()
    b.add(deck,'base',tile.matrix,iron)
    if(Math.abs(a)>half+70&&i%4===0){
      const height=road(a)-2
      block(a,0,height/2,21.86,height,4.79,stone)
    }
    for(const s of both){
      for(const side of [4.123,12.932]){
        const u=s*side
        b.rod('base',point(a,u,suspension(a)),point(z,u,suspension(z)),.273,cable)
        if(side===4.123||Math.abs(a)>anchor-.5)continue
        const at=point(a,u,suspension(a)+.33)
        accent(b,at.x,at.y,at.z,0xffd28a,.81)
        if(i%2===0){
          const p=point(a,u,road(a)+2.1)
          accent(b,p.x,p.y,p.z,0xffb969,.67)
        }
        b.rod('base',point(a,u,suspension(a)),point(a,u,road(a)+.147),.1,iron)
        if(i%2===0&&Math.abs(Math.abs(a)-half)<139){
          b.rod('base',point(a,u,road(a)),point(Math.sign(a)*half,u,top-1.68),.147,iron)
        }
      }
      b.rod('base',point(a,s*12.739,road(a)+1.474),point(z,s*12.739,road(z)+1.474),.257,iron)
    }
  }
}

export function shorelineFeatures(b:Batch,p:Span,area:number[][][],spans:Span[]){
  const course=b.course,d=center(p),frame=course.frame(d)
  const point=pointAt(course.line.path,course.dir>0?d:course.length-d)
  const h=waterLevel(p.kind)
  const origin={x:frame.x-point.x,z:frame.z-point.y,y:h}
  if(p.kind==='manhattan'||p.kind==='williamsburg')brooklyn(b,origin)
  const marsh=p.kind.endsWith('Channel'),canal=p.kind==='gowanus'
  const path=spans.map(q=>{
    const a=course.frame(q.from),z=course.frame(q.to)
    const dx=z.x-a.x,dz=z.z-a.z,length=dx*dx+dz*dz
    return (x:number,y:number)=>{
      const i=x-a.x,j=y-a.z,t=Math.min(1,Math.max(0,(dx*i+dz*j)/length))
      return (i-dx*t)**2+(j-dz*t)**2
    }
  })
  const limit=(marsh?418:canal?244:p.kind==='broadway'?716:1011)**2
  const rng=random(40907)
  for(const polygon of area)for(const [index,ring] of polygon.entries()){
    let sign=0
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length
      sign+=ring[i]*ring[j+1]-ring[i+1]*ring[j]
    }
    sign=Math.sign(sign)*(index===0?-1:1)
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length
      const startX=origin.x+ring[i]*.1,startZ=origin.z+ring[i+1]*.1
      const dx=.1*(ring[j]-ring[i]),dz=.1*(ring[j+1]-ring[i+1])
      const n=Math.ceil(Math.hypot(dx,dz)/57)
      if(!n)continue
      const angle=Math.atan2(dx,dz)
      const length=Math.hypot(dx,dz)/n,nx=-sign*dz/(length*n),nz=sign*dx/(length*n)
      for(let u=0;u<n;u++){
        const at=(u+.5)/n,x=startX+dx*at,z=startZ+dz*at
        const sq=Math.min(...path.map(f=>f(x,z)))
        if(sq>limit||marsh&&sq<12**2)continue
        const east=x-origin.x,south=z-origin.z
        if(p.kind==='manhattan'&&dumboShore(east,south))continue
        if(p.kind==='williamsburg'&&east>1784.9&&east<1917.9&&south>2038.1&&south<2424.8)continue
        const block=(e:number,y:number,w:number,t:number,c:number,material='base')=>
          b.block(material,x+e*nx,h+y,z+e*nz,w,t,length+.246,c,angle)
        if(marsh){
          for(let j=.49;j<length;j+=4.4+rng()*3.65){
            const a=j-length/2,w=1.77+1.87*rng(),height=.34+.71*rng()
            const x0=x+nx*w+sign*nz*a,z0=z+nz*w-sign*nx*a
            if(sq>90**2&&rng()<.66)continue
            b.block(marshGrass(b),x0,h+height*.39,z0,.046,height,6.276,tint(0xa3a05f,.75+.61*rng()),angle+rng()*.481)
            if(sq<293**2&&rng()>.77&&b.kit.has('cityTree'))tree(b,x0+nx*2,h,z0+nz*2,1.578+2.14*rng(),rng)
          }
          continue
        }
        const stone=canal?0x594f44:0x77796c
        block(.282,.481,.783,2.077,stone)
        block(.139,.114,.975,.463,0x494d41)
        block(.264,1.557,1.078,.331,0xb1ab95)
        const width=canal?1.582:p.kind==='broadway'?4.27:7.829
        block(width*.5+.684,.781,width+.36,1.76,0x8c8979)
        if(canal){
          if(length>=6)block(1.76,2.728,.116,2.294,0x515756)
          continue
        }
        block(.32,2.812,.081,.086,0x424b4a)
        block(.32,2.223,.067,.067,0x424b4a)
        for(let v=.87;v<length;v+=3.318){
          const t=v-length/2,a=x+sign*nz*t,c=z-sign*nx*t
          b.block('base',a+.326*nx,h+2.26,c+.326*nz,.101,1.163,.099,0x4b5451)
          if(sq<51**2)continue
          if(v<1&&length>12){
            const w=width-.914,u=a+nx*w,z=c+nz*w
            b.block('base',u,h+3.829,z,.131,4.532,.132,0x464f4b)
            b.block(b.kit.has('cityLamp')?'cityLamp':'strip',u,h+6.324,z,.294,.577,.335,0xffdea1)
            accent(b,u,h+6.324,z,0xffc683,1.05)
            b.block('base',u,h+6.627,z,.507,.099,.505,0x46544a)
          }
          if(rng()>.331||!b.kit.has('cityTree'))continue
          const j=width-1.94+rng()*1.56
          tree(b,a+nx*j,h+1.574,c+nz*j,4.917+6.682*rng(),rng)
        }
      }
    }
  }
}
