import * as T from 'three'
import type {Course} from '../course.ts'
import {Batch,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {axis,type Axis} from './outdoor-frame.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'

// East 161st Street, north curb at River Avenue. Coordinates in metres
// east and south, height relative to street level at the IRT station.
const start=new T.Vector3(5405.3,0,-10365.6),end=new T.Vector3(5292.9,0,-10412.9)
const west=end.clone().sub(start).normalize()
const lamps='Gate 6 lanterns',pavers='Gate 6 pavement'
export function inYankeePlaza(x:number,z:number){
  const dx=x-start.x,dz=z-start.z
  const d=dx*west.x+dz*west.z,v=dx*west.z-dz*west.x
  return d>3&&d<111&&v> -29&&v<57
}

function forecourt({b,at,box}:Axis,rng:()=>number){
  const {kit}=b
  if(!kit.has(pavers)){
    const map=kit.keep(canvasMap(1024,384,p=>{
      const noise=random(131)
      p.fillStyle='#70685e';p.fillRect(0,0,1024,384)
      for(let i=0;i<86;i++)for(let j=0;j<32;j++){
        const v=151+Math.floor(11*noise())
        p.fillStyle='rgb('+v+','+(v-8)+','+(v-19)+')'
        p.fillRect(i*12,j*12,11.8,11.8)
      }
      for(let i=0;i<9000;i++){
        p.fillStyle=i%2?'#564d4314':'#ffe8c211'
        p.fillRect(noise()*1024,noise()*384,2,1.4)
      }
      // Broad contact shading survives mipmapping at platform distance.
      const edge=p.createLinearGradient(0,112,0,228)
      edge.addColorStop(0,'#30261b00');edge.addColorStop(1,'#30261b5f')
      p.fillStyle=edge;p.fillRect(0,0,1024,384)
      for(let i=0;i<12;i++){
        const x=(8+7.9*i)*8.53
        const shade=p.createRadialGradient(x,18,0,x,18,31)
        shade.addColorStop(0,'#28231693');shade.addColorStop(1,'#28231600')
        p.fillStyle=shade;p.fillRect(x-31,0,62,51)
      }
    }))
    map.anisotropy=4
    kit.set(pavers,new T.MeshStandardMaterial({map,roughness:.9}))
  }
  if(!kit.has(lamps))kit.set(lamps,new T.MeshBasicMaterial())
  b.ownSign(pavers);b.ownSign(lamps)
  // The forecourt rises from the curb to the measured 9.77 m entrance.
  const level=(v:number)=>.2-.17*Math.max(-1,v/22)
  const outline=[[6,0],[112,0],[112,-25],[51,-28],[24,-35],[6,-44]]
  const slab=new T.ShapeGeometry(new T.Shape(outline.map(([d,v])=>new T.Vector2(d,v))))
  const {position,uv}=slab.attributes
  for(let i=0;i<position.count;i++){
    const d=position.getX(i),v=position.getY(i),p=at(d,v,level(v))
    position.setXYZ(i,p.x,p.y,p.z);uv.setXY(i,d/120,1+v/45)
  }
  slab.computeVertexNormals()
  b.ownMesh(slab,kit.material(pavers))

  const dark=0x363737
  for(let i=0;i<12;i++){
    const d=8+7.9*i
    box('base',d,-2,.249,1.99,.092,2.02,0x504942)
    if(kit.has('cityTree')){
      const p=at(d,-2,.11)
      tree(b,p.x,p.y,p.z,5.7+2.33*rng(),rng,'mid',5.6)
    }
    if(i%2===0){
      for(const k of [-1,1]){
        box('base',d+k*1.05,-4.3,.44,.53,.42,.135,dark)
        box('base',d+k*1.05,-4.56,.78,.098,.84,.11,dark)
      }
      for(let j=0;j<5;j++)box('base',d,-4.54+.115*j,.674,.099,.069,2.44,0x805a3c)
      for(let j=0;j<3;j++)box('base',d,-4.6,.905+.134*j,.091,.107,2.44,0x755039)
    }
  }
  // Stagger the two rows of lamps and the steel bollards along the
  // approach. Leave the opening in front of the central doors.
  for(let i=0;i<38;i++){
    const d=8+i*2.58
    if(d>25&&d<36)continue
    b.rod('steel',at(d,-6.36,.21),at(d,-6.36,1.265),.144,0xa6a6a4)
  }
  for(const [d,v] of [[12,-5],[27,-13],[44,-15],[58,-5],[74,-14],[91,-5],[105,-14]]){
    const p=level(v)
    b.rod('base',at(d,v,p),at(d,v,p+1.37),.194,dark)
    b.rod('base',at(d,v,p+1.37),at(d,v,p+6.75),.077,dark)
    for(const k of [-1,1]){
      const u=d+k*.678
      b.rod('base',at(d,v,p+6.54),at(u,v,p+6.978),.054,dark)
      box('base',u,v,p+6.963,.433,.145,.499,dark)
      box(lamps,u,v,p+6.697,.315,.391,.317,0xffe7b5)
      box('base',u,v,p+6.483,.372,.055,.376,dark)
    }
  }
}

export function yankeePlaza(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'East 161st Street • Gate 6')
  const street=axis(b,start,end),{box,at}=street
  const rng=random(1614)
  const asphalt=0x515055,curb=0xaaa59b,white=0xe2decf
  // The approach fans out to form two staging areas. Leave the
  // station's own sidewalk, transfers and River Avenue lanes intact.
  for(const [v,w,length] of [[4.65,9.3,107],[24.5,11.7,96],[44.6,9.7,86]]){
    box('base',7+length/2,v,-.29,w,.82,length,asphalt)
    for(let i=0;i<length-15;i+=8)box('paint',13+i,v,.132,.135,.018,3.7,white)
    for(const k of [-1,1])box('base',7+length/2,v+k*(w/2+.126),.15,.28,.22,length,curb)
  }
  for(const [v,width,length] of [[13.985,9.43,80],[35.075,9.45,76]]){
    box('base',7+length/2,v,-.31,width,.94,length,0x615e58)
    for(let i=0;i<length-1;i+=2.82)box('paint',7+i,v,.18,width-.34,.018,.113,white)
  }
  // The red bus lane follows the center roadway past the crosswalk.
  box('base',51.5,28.51,.13,3.45,.016,89,0x934c46)
  for(let i=0;i<34;i++)box('paint',88.8,i*1.413+.63,.197,.604,.016,7.52,white)
  for(let i=0;i<14;i++)box('paint',12+i*5.36,26.7,.143,.094,.014,5.28,white)
  const palette=[0x2a313f,0xa7abb0,0xd8d6cb,0xcfd0cb,0x444849,0x27364a,0x7d342c,0x232a2e]
  b.onRail(d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0}),()=>{
    for(const v of [13.985,35.075])for(let i=0;i<26;i++){
      if(rng()<.38)continue
      const p=at(8.41+i*2.82,v+3*rng()-1.5,.16)
      parkedCar(b,-p.z,p.x,p.y,-.398+(rng()<.5?Math.PI:0),
        palette[Math.floor(rng()*palette.length)],rng()<.45,rng())
    }
  })
  forecourt(street,rng)
  b.finish()
  for(const mesh of b.group.children){mesh.castShadow=false;mesh.receiveShadow=false}
  return {group:b.group,update(_seconds:number,night:number){
    kit.material(lamps).color.setScalar(.68+night*5.4)
  },dispose(){b.dispose()}}
}
