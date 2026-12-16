import * as T from 'three'
import {type Batch,random,tint} from './geometry.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'

export type PlanPoint=[number,number]
export const street=(x:number)=>-2184.63-.3932*(x-12178.14)
const paint=[0xe6e4e1,0x292d31,0x987a6b,0x657988,0x293d52,0x973525,0xc5c4c0,0x494a49,
  0x9ea2a4,0x26292c,0xe3e5e4,0x32383b,0x6c7074,0x16546e,0x505650,0xe7e5e2]
const ellipse=new T.CircleGeometry(1,22).rotateX(-Math.PI/2)
const post=new T.CylinderGeometry(.091,.172,1,8)
const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const torus=new T.TorusGeometry(1,.044,4,24).rotateX(-Math.PI/2)
const shadeKey='Willets light'

export function flat(b:Batch,points:PlanPoint[],y:number,color:number,surface='bed'){
  const path=points.map(([x,z])=>new T.Vector2(x,z))
  const geom=new T.BufferGeometry()
  const ind=T.ShapeUtils.triangulateShape(path,[])
  const uv=points.flatMap(([x,z])=>[(x-12100)/6.52,(z+2100)/6.52])
  const rgb=new T.Color(color)
  geom.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,z]),3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('color',new T.Float32BufferAttribute(points.flatMap(()=>[rgb.r,rgb.g,rgb.b]),3))
  geom.setIndex(ind.flatMap(([i,j,k])=>[i,k,j]))
  geom.computeVertexNormals()
  b.ownMesh(geom,b.kit.material(surface,true))
}

export function oval(b:Batch,x:number,z:number,y:number,w:number,d:number,c:number,yaw=0){
  b.add(ellipse,'base',new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,1,d)).setPosition(x,y,z),c)
}

export function lamp(b:Batch,x:number,z:number,h:number,y:number,yaw=0){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  b.add(post,'paint',new T.Matrix4().makeScale(1,h,1).setPosition(x,y+h/2,z),0x636669)
  b.rod('base',new T.Vector3(x,y,z),new T.Vector3(x,y+.98,z),.32,0x9b9a94)
  b.block('paint',x,y+h,z,.19,.144,2.85,0x535659,yaw)
  for(const k of [-1,1]){
    b.block('base',x+k*sn,y+h+.15,z+k*cs,.86,.251,.87,0x444646,yaw)
    b.block(shadeKey,x+k*sn,y+h-.006,z+k*cs,.8,.095,.79,0xc4bda6,yaw)
  }
}

// Rows use two bearings. The eastern lot is aligned with Roosevelt Ave.
// The western end uses the skewed field-side grid alongside the fan plaza.
function bays(b:Batch,x:number,z:number,yaw:number,n:number,gap:number,y:number,occupied:number,rng:()=>number){
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  for(let j=0;j<=n;j++){
    const a=x+j*gap*cs,d=z-j*gap*sn
    b.add(plane,'base',new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(.101,1,5.34))
      .setPosition(a,y+.008,d),tint(0xd5d4c4,.71+rng()*.29))
    if(j%6===5)b.block('base',a,y+.023,d,.134,.024,5.42,0xc6a85f,yaw)
    if(j===n)continue
    const u=gap*(.5+(rng()-.5)*.118),v=(rng()-.5)*.597
    const px=a+u*cs+v*sn,pz=d-u*sn+v*cs
    if(rng()<occupied){
      const facing=rng()<.38?Math.PI:0
      const far=Math.abs(pz-street(px))>62||Math.abs(px-12178)>222
      parkedCar(b,-pz,px,y+.01,yaw+facing+(rng()-.5)*.093,paint[Math.floor(rng()*paint.length)],rng()<.5,rng(),far)
    }
  }
  b.add(plane,'base',new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(gap*n,1,.108))
    .setPosition(x+gap*n*.5*cs-2.58*sn,y+.018,z-gap*n*.5*sn-2.58*cs),0xe2d9b8)
}

function garden(b:Batch){
  const rng=random(408344)
  const plants=(x:number,z:number,h:number,focus:boolean|'mid'=false)=>{
    if(b.kit.has('cityTree'))tree(b,x,2.999,z,h,rng,focus)
    if(b.kit.has('shadow'))b.add(plane,'shadow',new T.Matrix4().makeScale(h*1.42,1,h*1.1)
      .setPosition(x-.75,3.067,z+.32),0xffffff)
  }
  flat(b,[[12091,-2235],[12163,-2235],[12171,-2198],[12105,-2171]],3.012,0x9e875f)
  flat(b,[[12092,-2236],[12125,-2236],[12149,-2202],[12128,-2182],[12101,-2172]],3.03,0x84965e)
  flat(b,[[12099,-2237],[12113,-2237],[12119,-2222],[12137,-2202],[12125,-2194],[12106,-2214]],3.051,0xb56245)
  // Garden path, two curving shrub beds and the gap framing the rotunda.
  for(const k of [-1,1])for(let j=0;j<23;j++){
    const x=12122+.43*j-13*Math.sin(.105*j)+k*(7.9+2.5*Math.cos(.231*j))
    const z=-2187-2.11*j
    oval(b,x,z,3.077+j*.001,3.7,3.47,j%3===1?0x645c32:0x52602e)
    for(let m=0;m<2;m++){
      const h=1.79+1.53*rng()
      if(b.kit.has('cityTree'))tree(b,x+rng()*4.4-2,2.91,z+rng()*3.8-1.9,h,rng,false)
    }
  }
  for(const [x,z,h] of [[12105,-2194,10.1],[12132,-2205,11.3],[12124,-2218,7.09],
    [12121,-2231,8.22],[12105,-2228,8.42],[12101,-2214,6.85],[12104,-2211,8.67],[12131,-2212,9.2],
    [12085,-2185,11.1],[12080,-2175,13.1],[12128,-2198,14.81],[12133,-2199,12.74],
    [12141,-2209,13.8],[12184,-2224,13.45]])plants(x,z,h,true)
  for(let i=0;i<39;i++){
    const x=11801+i*17.55+rng()*5
    if(x>12081&&x<12198||x>12235&&x<12288)continue
    // The east ramp comes down on the station side of this planting strip.
    plants(x,street(x)-(x>12198&&x<12235?32:20)-rng()*5.5,8.6+rng()*7.4,Math.abs(x-12178)<181?'mid':false)
  }
  // One edge of a broad concrete promenade south of the home run apple.
  for(let i=0;i<8;i++)for(const k of [-1,1]){
    const x=12142+(i-3)*.86+k*8.7,z=-2233.8+i*4.11
    b.rod('paint',new T.Vector3(x,3,z),new T.Vector3(x,4.09,z),.14,0x606669)
    b.block('base',x,3.84,z,.28,.075,.274,0xc6af69)
  }
}

// The parking plaza is recessed under the ballpark forecourt. Preserve
// the rail-side planting strip and keep the Passerelle landing clear.
export function parking(b:Batch){
  if(!b.kit.has(shadeKey))b.kit.set(shadeKey,new T.MeshStandardMaterial({roughness:.55,emissive:0xffd8a6}))
  b.ownSign(shadeKey)
  const glow=b.kit.material(shadeKey) as T.MeshStandardMaterial
  const rng=random(5160164),lot=b.kit.has('asphalt')?'asphalt':'bed'
  const north=(left:number,right:number,w:number)=>{
    flat(b,[[left,street(left)-15],[left,street(left)-w],[right,street(right)-w],[right,street(right)-15]],
      2.967,0x98969a,lot)
  }
  north(11779,12076,242);north(12076,12176,107);north(12176,12520,158)
  flat(b,[[11776,street(11776)+15],[12495,street(12495)+15],[12495,street(12495)+98],
    [12231,-2104],[12108,-2053],[12024,-2021],[11829,-1950]],2.974,0x999697,lot)
  b.onRail(d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0}),()=>{
    // Western lots
    for(let i=0;i<16;i++){
      const x=12098-(i%2)*5.39-Math.floor(i/2)*17
      const z=street(x)-35
      const count=Math.floor((104+Math.max(0,12056-x)*.25)/2.88)
      bays(b,x,z,1.841,count,2.88,2.97,i<6?.60:.31,rng)
    }
    for(let i=0;i<6;i++){
      const d=30+Math.floor(i/2)*17+(i%2)*5.8
      bays(b,12187,street(12187)-d,.375,67,2.88,2.97,i%3?.29:.56,rng)
    }
    for(let i=0;i<8;i++){
      const d=22.6+Math.floor(i/2)*16.8+(i%2)*5.75
      const east=i<4?12214:12227
      bays(b,east,street(east)+d,.375,[62,63,64,65,62,62,64,64][i],2.92,2.98,i%3?.24:.55,rng)
      const start=12096+(i>3?8:0),count=i<4?26:29
      bays(b,start,street(start)+d,.375,count,2.92,2.98,.46,rng)
    }
    for(let i=0;i<6;i++){
      const d=25+Math.floor(i/2)*18+(i%2)*5.62
      bays(b,11919,street(11919)+d,.375,i===3?50:53,2.84,2.98,.34,rng)
    }
  })
  for(const x of [11989,12041,12254,12307,12366,12448]){
    for(const k of [-1,1]){
      if(x===12448&&k>0)continue
      const z=street(x)+(k===1?(x>12150?50.61:54.91):-58.81)
      lamp(b,x,z,12.5,2.98,.38)
      b.add(torus,'base',new T.Matrix4().makeScale(1.14,.29,1.14).setPosition(x,3.012,z),0xcda340)
    }
  }
  garden(b)
  return (night:number)=>glow.emissiveIntensity=night*2.36
}
