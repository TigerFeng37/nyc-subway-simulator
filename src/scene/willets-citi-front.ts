import * as T from 'three'
import {canvasMap} from './materials.ts'
import type {Batch} from './geometry.ts'
import {bayFace,line,wall} from './willets-citi-details.ts'

export const rotunda={x:12124.05,z:-2316.81,r:25.24,start:-1.202,end:.722}
const brick=0xa86143,stone=0xd4c4a9,iron=0x333139

// The 160 ft interior is slightly smaller than the outer face of the
// masonry. The curved row of arches meets two straight tangents.
function arcade(b:Batch,w:number,kind:number){
  const round=kind===0,ticket=kind===1
  const recess=round?1.08:.64
  bayFace(b,kind,0,w+.035)
  bayFace(b,kind+3,recess,w+.08)
  b.box('base',6.2,0,17.21,w+.24,28.5,8.22,0x262329)
  b.box('base',1.62,0,1.85,w+.25,3.66,3.33,0x817771)
  b.box('base',-.04,0,12.42,w+.12,.8,.51,stone)
  b.box('base',-.084,0,12.81,w+.13,.113,.62,0xe8ddc2)
  b.box('base',-.067,0,28.85,w+.12,.189,.39,0xa9937b)
  b.box('base',-.062,0,32.48,w+.11,.226,.39,0x665850)
  for(const side of [-1,1]){
    const x=side*w*.5
    b.box('base',.61,x,18.43,w*.19,11.18,1.24,ticket||round?brick:stone)
    b.box('base',.13,x,5.67,w*.193,4.3,.39,brick)
    b.box('base',.08,x,3.97,w*.233,1.17,.42,0x928c7d)
    b.box('base',-.113,x,11.63,.75,.79,.33,stone)
    if(round||ticket){
      b.box('base',-.038,x,23.13,w*.126,2.58,.16,0xa86143)
    }else{
      b.box('base',.288,x,20.31,w*.123,15.94,1.23,stone)
      b.box('base',-.336,x,20.31,w*.149,15.94,.123,0xe5d7bd)
    }
  }
  if(round||ticket){
    const r=2.32*w/6
    // Radial brick returns reveal the thickness of the arched openings
    // as the observer moves onto a tangent to the rotunda.
    for(let i=0;i<10;i++){
      const a=Math.PI*(i+.5)/10
      const x=r*Math.cos(a),y=23.62+2.3*Math.sin(a)
      const angle=Math.atan2(2.3*Math.cos(a),-r*Math.sin(a))
      b.box('base',recess*.49,x,y,.76,.172,recess+.024,i%2?0x88442f:0x85422d,0,0,angle)
    }
  }
  const d=ticket||round?-.15:-.47
  b.face('Citi Field uplights',d,-w*.5,16.66,1.23,7.48,0)
  b.face('Citi Field uplights',-.262,-w*.5,8.4,.98,5.5,0)
  if(!ticket&&!round){
    b.face('Citi Field uplights',-.46,0,28.05,w,1.24,0)
  }
  if(round){
    b.box('base',-.936,0,7.66,w+.53,.28,2.76,0x292b2a)
    b.box('base',-2.251,0,7.83,w+.62,.16,.219,0x605748)
    line(b,-2.08,0,7.71,-.19,0,8.94,.077,iron)
    b.box('Citi Field bulbs',-1.54,0,7.29,.28,.28,.28,0xffdf9b)
  }
}

function rotundaLetters(b:Batch){
  const {x,z,r,start,end}=rotunda
  const geo=new T.PlaneGeometry(18.04,4.06,24,1)
  const pos=geo.getAttribute('position')
  const angle=(start+end)/2
  for(let i=0;i<pos.count;i++){
    const a=angle+pos.getX(i)/r
    pos.setXYZ(i,x+(r+.4)*Math.sin(a),30.91+pos.getY(i),z+(r+.4)*Math.cos(a))
  }
  geo.computeVertexNormals()
  b.ownMesh(geo,b.kit.material('Citi Field letters')).name='Jackie Robinson Rotunda • main sign'
}

function flag(b:Batch){
  const key='Citi Field flag'
  if(!b.kit.has(key)){
    const map=canvasMap(380,200,(p,w,h)=>{
      p.fillStyle='#eee6d6';p.fillRect(0,0,w,h)
      p.fillStyle='#b52e3a'
      for(let i=0;i<13;i+=2)p.fillRect(0,h*i/13,w,h/13)
      p.fillStyle='#283864';p.fillRect(w*.6,0,w*.4,h*7/13)
      p.fillStyle='#fff'
      for(let row=0;row<9;row++)for(let j=0;j<6-row%2;j++){
        p.beginPath();p.arc(w-(1+2*j+row%2)*w/30,(row+1)*h*7/130,3.42,0,Math.PI*2);p.fill()
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.89}))
  }
  const {x,z,start,end}=rotunda
  const a=(start+end)/2
  const radius=24.43
  const u=x+radius*Math.sin(a),v=z+radius*Math.cos(a)
  wall(b,u,v,a,()=>{
    b.box('base',0,0,34.6,.077,5.12,.077,0xc1bba7)
    b.box('base',0,0,37.23,.137,.19,.137,0xcdaa62)
  })
  const g=new T.PlaneGeometry(3.82,2.01,18,6),pos=g.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const d=1.91-pos.getX(i),y=pos.getY(i),wave=.154*d*Math.sin(2.96*d+y*.59)
    pos.setXYZ(i,u-d*Math.cos(a)+wave*Math.sin(a),35.94+y-.36*d,v+d*Math.sin(a)+wave*Math.cos(a))
  }
  g.computeVertexNormals()
  b.ownMesh(g,b.kit.material(key)).name='Jackie Robinson Rotunda • flag'
}

export function homePlate(b:Batch){
  const {x,z,r,start,end}=rotunda
  const turn=(end-start)/9
  for(let i=0;i<9;i++){
    const yaw=start+turn*(i+.5),radius=r*Math.cos(turn/2)
    wall(b,x+radius*Math.sin(yaw),z+radius*Math.cos(yaw),yaw,
      ()=>arcade(b,2*r*Math.sin(turn/2),0))
  }
  rotundaLetters(b)
  flag(b)
  for(const side of [-1,1]){
    const yaw=side>0?end:start
    let distance=0
    for(let i=0;i<23;i++){
      const width=i<7?5.54:7.07
      const d=side*(distance+width/2)
      wall(b,x+r*Math.sin(yaw)+d*Math.cos(yaw),z+r*Math.cos(yaw)-d*Math.sin(yaw),yaw,
        ()=>arcade(b,width,i<7?1:2))
      distance+=width
    }
  }
}
