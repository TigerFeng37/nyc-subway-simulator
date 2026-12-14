import * as T from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {tree} from './streetscape.ts'
import {rotunda} from './willets-citi-front.ts'
import {wall} from './willets-citi-details.ts'

const {x,z,start,end}=rotunda
const stone=0xbab09c,iron=0x383a3d
const orbit=(a:number,r:number)=>[x+Math.sin(a)*r,z+Math.cos(a)*r]

function paving(){
  return canvasMap(192,768,(p,w,h)=>{
    const rng=random(19860408)
    p.fillStyle='#bbaea1';p.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      for(let k=0;k<68;k++)for(let i=0;i<35;i++){
        const v=Math.floor(rng()*28)
        p.fillStyle='rgb('+(133+v)+','+(94+v)+','+(77+v)+')'
        p.fillRect(10+i*4.91,192*j+9+k*2.53,4.71,2.32)
      }
      p.fillStyle='#69564c';p.fillRect(0,192*j,192,1)
      p.fillRect(1,192*j,1,192)
    }
    const shadow=p.createLinearGradient(0,h,0,0)
    shadow.addColorStop(0,'#211718ad');shadow.addColorStop(.16,'#38201935');shadow.addColorStop(.46,'#361f1a00')
    p.fillStyle=shadow;p.fillRect(0,0,w,h)
  })
}

// Raked pavement around the rotunda continues along both ticket wings.
// The pale fan of pavers stops at the curved drop-off lane.
function apron(b:Batch){
  const key='Citi Field pavers'
  if(!b.kit.has(key)){
    const map=b.kit.keep(paving())
    map.wrapS=T.RepeatWrapping
    b.kit.set(key,new T.MeshStandardMaterial({map,roughness:.88}))
  }
  function sweep(a:number,v:number,sections:number){
    const step=(v-a)/sections
    b.sweep(key,a,v,[[23.1,3.83],[32,3.74],[45.74,3.32]],0xffffff,1,step,
      undefined,undefined,(d,r)=>[(d-a)/step,(r-23.1)/22.64])
    b.sweep('cement',a,v,[[45.74,3.32],[46.28,3.32],[46.28,3.15]],stone,2.1,step)
    b.sweep('bed',a,v,[[46.28,3.15],[58.1,3.02]],0x827870,3.81,step)
    b.sweep('cement',a,v,[[58.1,3.02],[58.1,3.15],[61.7,3.15],[61.7,1.6]],stone,2.16,step)
    b.sweep('base',a,v,[[46.38,3.18],[46.54,3.185]],0xf6bd52,1,step)
  }
  b.onRail(d=>({x,z,y:0,dx:Math.cos(d/30),dz:-Math.sin(d/30),yaw:d/30,pitch:0}),
    ()=>sweep(start*30,end*30,15))
  for(const a of [start,end]){
    const dx=Math.cos(a),dz=-Math.sin(a)
    b.onRail(d=>({x:x+dx*d,z:z+dz*d,y:0,dx,dz,yaw:a,pitch:0}),
      ()=>sweep(a<0?-151.9:0,a<0?0:151.9,29))
  }
  // Tie the entrance forecourt to the lower plaza at Roosevelt Avenue.
  const p:number[]=[],uv:number[]=[],indices:number[]=[],colors:number[]=[]
  for(let i=0;i<=24;i++){
    const t=i/24,[u,v]=orbit(-.761+1.472*t,61.46)
    const k=i*2
    for(const [x0,z0,h] of [[u,v,3.181],[12099+64*t,-2235,3.014]]){
      p.push(x0,h,z0);uv.push(x0/2.3,z0/2.3);colors.push(.55,.5,.42)
    }
    if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
  }
  // Close the two edges down to the district ground, including at
  // either side of the lower plaza's shallow ramp.
  for(const i of [0,48]){
    const k=p.length/3
    for(const j of [i,i+1])for(const y of [p[3*j+1],2.16]){
      p.push(p[3*j],y,p[3*j+2]);uv.push(j,y);colors.push(.25,.22,.19)
    }
    indices.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  b.ownMesh(geometry,b.kit.material('cement',true)).name='Seaver Way • forecourt'
}

function apple(b:Batch){
  const x=12124.83,z=-2246.36
  const points=[[0,-.13],[1.04,-.2],[1.45,.17],[1.77,.89],[1.84,1.82],
    [1.72,2.39],[1.46,2.84],[1.12,3.05],[.73,3.14],[.32,2.95],[0,2.9]]
  const geom=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),28)
  geom.translate(x,5.17,z)
  if(!b.kit.has('Shea apple')){
    b.kit.set('Shea apple',new T.MeshStandardMaterial({color:0xbb211b,roughness:.3,metalness:.12}))
    const label=canvasMap(768,96,p=>{
      p.fillStyle='#171922';p.fillRect(0,0,768,96)
      p.fillStyle='#f5ebd7';p.textAlign='center';p.font='bold 68px Arial'
      p.fillText('HOME RUN',384,75,271)
    })
    b.kit.set('Shea hat',new T.MeshStandardMaterial({map:b.kit.keep(label)}))
  }
  b.ownMesh(geom,b.kit.material('Shea apple')).name='Shea Stadium • Home Run Apple'
  const hat=new T.CylinderGeometry(2.13,2.04,1.53,32,1,true,-Math.PI)
  hat.translate(x,4.47,z);b.ownMesh(hat,b.kit.material('Shea hat'))
  wall(b,x,z,-.16,()=>{
    b.pole('base',0,0,5.23,2.37,.16,0x202129)
    b.pole('base',0,0,3.67,2.23,.34,0x83755f)
    b.face('Shea medallion',-1.861,0,6.66,1.79,1.79,0)
    b.face('shadow',0,0,3.581,7.84,7.84,0,0xffffff,-Math.PI/2)
    b.pole('base',0,0,8.12,.107,.68,0x543c21)
    b.box('base',-.19,-.42,8.28,.89,.16,.54,0x466727,.4,0,.17)
  })
}

function lamp(b:Batch,x:number,z:number,angle:number,h:number){
  wall(b,x,z,angle,()=>{
    b.box('base',0,0,h+2.94,.118,5.94,.118,iron)
    b.box('base',0,0,h+.44,.29,.88,.29,iron)
    b.box('base',0,0,h+5.24,1.42,.122,.123,iron)
    for(const x of [-.62,.62]){
      b.box('Citi Field bulbs',0,x,h+5.55,.34,.54,.34,0xffedbd)
      b.box('base',0,x,h+5.84,.54,.11,.55,0x826e55)
    }
    b.face('shadow',0,0,h+.054,1.83,1.91,0,0xffffff,-Math.PI/2)
    b.box('base',.04,.67,h+4.21,1.18,.072,.068,iron)
    b.box('base',.04,.67,h+2.08,1.18,.072,.068,iron)
    b.box('base',.04,.67,h+3.14,.96,2.07,.024,0x203669)
    b.box('base',.032,.67,h+2.24,.96,.132,.061,0xe76d40)
    b.face('Shea medallion',-.012,.67,h+3.34,.87,.87,0)
  })
}

export function plaza(b:Batch){
  apron(b)
  const rng=random(19640417)
  for(const a of [-.99,-.72,-.467,-.079,.179,.443,.666]){
    const [u,v]=orbit(a,42.13)
    lamp(b,u,v,a,3.43)
  }
  for(const a of [start,end]){
    for(let i=0;i<10;i++){
      const t=(i+.5)*14.74*Math.sign(a)
      const [u,v]=orbit(a,38.77)
      const east=u+t*Math.cos(a),south=v-t*Math.sin(a)
      lamp(b,east,south,a,3.54)
      if(b.kit.has('cityTree')){
        const tx=east+6*Math.cos(a),tz=south-6*Math.sin(a)
        tree(b,tx,3.48,tz,5.57+2*rng(),rng,'mid')
        wall(b,tx,tz,a,()=>b.face('shadow',0,0,3.606,7.7,6.4,0,0xffffff,-Math.PI/2+.028))
      }
    }
  }
  for(let j=0;j<24;j++){
    const [u,v]=orbit(-1.16+.078*j,44.98)
    b.block('base',u,3.96,v,.185,1.25,.185,0x555859)
  }
  for(const a of [-.47,-.239,.012,.245,.47]){
    const [u,v]=orbit(a,70.44)
    const big=Math.abs(a)<.02
    wall(b,u,v,a,()=>{
      const radius=big?5.6:2.33
      b.pole('base',0,0,2.91,radius,1.11,0xc4b498)
      b.pole('base',0,0,3.429,radius+.075,.12,0xe4d1ac)
      b.pole('base',0,0,3.48,radius-.17,.12,0x525935)
      b.face('shadow',0,0,3.168,radius*3.26,radius*3.26,0,0xffffff,-Math.PI/2+.008)
    })
    if(!big&&b.kit.has('cityTree')&&a!==.245)tree(b,u,3.42,v,6.56,rng,'mid')
  }
  apple(b)
}
