import * as T from 'three'
import yard from '../data/nyc-sunnyside.json' with {type:'json'}
import {random,tint,type Batch} from './geometry.ts'
import {level} from './sunnyside-ground.ts'
import type {YardLight} from './yard-light.ts'

// A light scenic model shared by the commuter train and all ten storage
// roads. Small fittings, recessed glazing and air handlers share a draw.
function coach(){
  const box=new T.BoxGeometry(),positions:number[]=[],normals:number[]=[],colors:number[]=[],lit:number[]=[],indices:number[]=[]
  const {position,normal}=box.attributes
  const paint=new T.Color()
  const part=(x:number,y:number,z:number,w:number,h:number,l:number,color:number,light=0,shoulder=0)=>{
    const offset=positions.length/3
    paint.set(color)
    for(let i=0;i<position.count;i++){
      const t=position.getY(i)+.5
      positions.push(x+position.getX(i)*(w-t*shoulder),y+(t-.5)*h,z+position.getZ(i)*l)
      const nx=normal.getX(i),ny=normal.getY(i)+Math.abs(nx)*shoulder/(2*h),nz=normal.getZ(i)
      const k=1/Math.hypot(nx,ny,nz)
      normals.push(nx*k,ny*k,nz*k)
      const shade=.73+.27*t
      colors.push(shade*paint.r,shade*paint.g,shade*paint.b);lit.push(light)
    }
    for(const i of box.index!.array)indices.push(offset+i)
  }
  part(0,.158,0,4,.089,25.71,0x231f1b)
  part(0,1,0,2.44,.76,25.84,0x302f30)
  part(0,2.34,0,3.13,2.29,25.42,0xbdbfc1)
  part(0,2.78,0,3.173,.94,24.86,0x232931)
  part(0,2.24,0,3.184,.141,24.86,0x274e76)
  part(0,2.132,0,3.184,.067,24.86,0xab3e32)
  part(0,3.593,0,3.13,.38,25.32,0xb2b6b9,0,.66)
  part(0,3.828,0,2.48,.114,25.25,0xa6a8aa,0,.37)
  for(let i=0;i<3;i++)part(0,1.52+.17*i,0,3.167,.072,24.72,0xacaeb2)
  for(const s of [-1,1]){
    part(0,.62,s*8.9,2.94,.86,3.18,0x282725)
    part(0,3.974,s*7.82,1.95,.334,3.52,0x7b8186)
    part(0,4.156,s*7.82,1.76,.048,2.85,0x43484d)
    part(0,2.41,s*11.37,3.23,2.20,1.12,0xafb1b3)
    part(0,2.85,s*11.37,3.255,.727,.51,0x23323c)
    part(0,2.36,s*12.737,1.22,2.26,.281,0x35393b)
    part(0,2.89,s*12.734,2.79,.764,.083,0x263441)
  }
  for(let k=-5;k<=5;k++)part(0,2.806,k*1.932,3.19,.719,1.56,0x455464,k%3===0?.18:.37)
  box.dispose()
  const g=new T.BufferGeometry()
  for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors,lit}))
    g.setAttribute(key,new T.Float32BufferAttribute(data,key==='lit'?1:3))
  g.setIndex(indices)
  return g
}

const stock=coach(),pitch=25.91
function fleet(b:Batch,key:string){
  if(!b.kit.has(key)){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.42})
    const light=b.kit.material(b.kit.has('cityLamp')?'cityLamp':'base').color
    m.customProgramCacheKey=()=>key
    m.onBeforeCompile=shader=>{
      shader.uniforms.lamps={value:light}
      shader.vertexShader='attribute float lit; varying float cabin;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n cabin=lit;')
      shader.fragmentShader='uniform vec3 lamps; varying float cabin;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          totalEmissiveRadiance+=vec3(.96,.87,.64)*cabin*smoothstep(.46,3.7,lamps.r);`)
    }
    b.kit.set(key,m);m.side=T.FrontSide
  }
  return b.kit.material(key)
}

// Sample the trucks independently so the car spans the chord on bends.
function alignment(paths:number[][]){
  let length=0,nearest=Infinity,storage=0
  const p:{x:number;z:number;s:number}[]=[]
  for(const row of paths)for(let i=1;i<row.length;i+=2){
    const x=row[i]*.1,z=row[i+1]*.1,last=p.at(-1)
    if(last){
      const dx=x-last.x,dz=z-last.z,l=Math.hypot(dx,dz)
      if(l<.01)continue
      const t=T.MathUtils.clamp(((4880-last.x)*dx+(-1560-last.z)*dz)/(l*l),0,1)
      const d=Math.hypot(last.x+dx*t-4880,last.z+dz*t+1560)
      if(d<nearest){nearest=d;storage=length+l*t}
      length+=l
    }
    p.push({x,z,s:length})
  }
  function sample(s:number){
    let i=1
    while(i<p.length-1&&p[i].s<s)i++
    const a=p[i-1],b=p[i],t=(s-a.s)/(b.s-a.s)
    return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z)}
  }
  function pose(s:number){
    const a=sample(s-8.9),z=sample(s+8.9)
    const x=(a.x+z.x)*.5,y=(a.z+z.z)*.5
    const yaw=Math.atan2(z.x-a.x,z.z-a.z)
    return {x,z:y,yaw,m:new T.Matrix4().makeRotationY(yaw).setPosition(x,level(x),y)}
  }
  return {length,storage,pose}
}

export function trains(b:Batch,rows:number[][],light:YardLight){
  const key='yard-steel'
  const parked=fleet(b,key)
  for(const [j,row] of rows.entries()){
    const road=alignment([row]),rng=random(15491+j*367)
    const count=Math.min(Math.floor(road.length/pitch),6+Math.floor(4*rng()))
    const first=T.MathUtils.clamp(road.storage-count*pitch*.5+24*rng()-12,0,road.length-count*pitch)
    for(let i=0;i<count;i++){
      const {x,z,yaw,m}=road.pose(first+(i+.5)*pitch)
      light.boxes.push([x,z,3.23,25.72,yaw,4.03])
      b.add(stock,key,m,tint(j%2?0xfff8ec:0xf0f5ff,.75+.28*rng()))
    }
  }

  // A passing train stays on the same connected through track. Nothing
  // in this scenery controls or depends on the player's signalling.
  const route=alignment(yard.through.map(k=>yard.tracks[k]))
  const cars=new T.InstancedMesh(stock,parked,8)
  cars.instanceMatrix.setUsage(T.DynamicDrawUsage)
  cars.name='Sunnyside through train'
  b.group.add(cars)
  return {update(seconds:number){
    const front=(seconds*16.1+1770)%(route.length+840)-210
    cars.count=0
    for(let i=0;i<8;i++){
      const s=front-i*pitch
      if(s>=pitch*.5&&s<route.length-pitch*.5)cars.setMatrixAt(cars.count++,route.pose(s).m)
    }
    cars.visible=!!cars.count
    if(cars.visible){cars.instanceMatrix.needsUpdate=true;cars.computeBoundingSphere()}
  },dispose(){cars.dispose()}}
}
