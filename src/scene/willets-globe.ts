// 1964–65 World's Fair. Dimensions from LP-1925. Site, three orbit planes
// and the rotation of the graticule fitted to USGS New York City returns.
// Axes are east, up, south. The metal panels are curved in three dimensions.
import * as T from 'three'
import sheets from '../data/nyc-unisphere.json' with {type:'json'}
import type {Batch} from './geometry.ts'

const tau=Math.PI*2,deg=tau/360,foot=.3048
const origin=new T.Vector3(12225.12,31.216,-1268.17)
export const unisphereCenter=origin
export const globeRadius=60*foot
export const satelliteRings=[
  [-.119,.881,-.457,23.43],
  [.513,.851,-.111,22.78],
  [.005,.962,.274,22.21]
]
const rotation=new T.Matrix4().makeRotationY(-92.33*deg)
  .multiply(new T.Matrix4().makeRotationX(-23.5*deg))
  .multiply(new T.Matrix4().makeRotationY(31.53*deg))

export function globePoint(lon:number,lat:number,r=globeRadius){
  const a=lon*deg,b=lat*deg,h=r*Math.cos(b)
  return new T.Vector3(-Math.sin(a)*h,r*Math.sin(b),-Math.cos(a)*h).applyMatrix4(rotation)
}

// The graticule, orbit rings and cable stays are one indexed draw. Each
// parallel has its own centre. All the meridians meet at the tilted poles.
function steelwork(b:Batch,mat:T.Material){
  const xyz:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
  const rgb=new T.Color()
  function hoop(center:T.Vector3,axis:T.Vector3,r:number,gauge:number,color:number,n:number,depth=gauge){
    const v=axis.clone().normalize()
    const a=new T.Vector3().crossVectors(v,Math.abs(v.y)<.98?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize()
    const h=v.clone().cross(a)
    const start=xyz.length/3
    const sides=6
    rgb.set(color)
    for(let j=0;j<n;j++){
      const angle=j*tau/n
      const u=a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(h,Math.sin(angle))
      for(let k=0;k<sides;k++){
        const t=k*tau/sides,cs=Math.cos(t),sn=Math.sin(t)
        const p=center.clone().addScaledVector(u,r+cs*depth).addScaledVector(v,sn*gauge)
        const norm=u.clone().multiplyScalar(cs*gauge).addScaledVector(v,sn*depth).normalize()
        xyz.push(p.x,p.y,p.z);normals.push(norm.x,norm.y,norm.z)
        colors.push(rgb.r,rgb.g,rgb.b)
        const i=start+j*sides,w=start+(j+1)%n*sides,q=(k+1)%sides
        indices.push(i+k,w+k,w+q,i+k,w+q,i+q)
      }
    }
    return (j:number)=>center.clone().addScaledVector(a,r*Math.cos(j)).addScaledVector(h,r*Math.sin(j))
  }
  const o=new T.Vector3(),pole=globePoint(0,90,1)
  for(let i=0;i<12;i++)hoop(o,globePoint(i*15+90,0,1),globeRadius,.084,0xc3c8c9,80,.18)
  for(let j=-80;j<=80;j+=10){
    const center=pole.clone().multiplyScalar(globeRadius*Math.sin(j*deg))
    hoop(center,pole,globeRadius*Math.cos(j*deg),j?.089:.162,0xcad0d0,Math.abs(j)>60?36:72,.155)
  }
  const hub=new T.Vector3(-.056,-.219,.112)
  for(const [x,y,z,r] of satelliteRings){
    const normal=new T.Vector3(x,y,z).normalize()
    const at=hoop(hub,normal,r,.164,0xf6f8f6,112)
    for(let i=0;i<10;i++){
      const q=at(i*tau/10)
      const u=q.clone().normalize()
      for(const k of [-1,1]){
        const h=u.clone().addScaledVector(normal,k*.144).setLength(globeRadius)
        b.rod('steel',q.clone().add(origin),h.add(origin),.026,0x969faa)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  const m=b.ownMesh(g,mat)
  m.position.copy(origin);m.name='Graticule & orbital rings'
}

// Shallow overlapping contours imply the major mountain belts on the
// stainless-steel plates. Natural Earth outlines are in tenths of a degree.
function continents(b:Batch,mat:T.Material){
  const pos:number[]=[],normal:number[]=[],colors:number[]=[]
  const {xy,idx}=sheets
  for(let i=0;i<xy.length;i+=2){
    const lon=xy[i]*.1,lat=xy[i+1]*.1
    const ridge=(x:number,y:number,w:number,h:number)=>Math.exp(-(((lon-x)/w)**2+((lat-y)/h)**2))
    const relief=ridge(-72,-20,5,31)+ridge(-111,47,8,21)+ridge(89,33,25,7)
      +ridge(12,46,10,3)+ridge(39,1,6,14)+ridge(102,50,9,12)
    const band=Math.min(3,Math.floor(relief*4))
    const n=globePoint(lon,lat,1),r=globeRadius+.082+.108*band
    const shine=.71+band*.065+.034*Math.sin(lon*1.56+lat*.83)
    pos.push(n.x*r,n.y*r,n.z*r);normal.push(n.x,n.y,n.z)
    colors.push(shine*.991,shine,shine*1.022)
  }
  const sheet=new T.BufferGeometry()
  sheet.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  sheet.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  sheet.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  // Orient front faces outwards, including the triangles at the date line.
  const a=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),faces:number[]=[]
  for(let i=0;i<idx.length;i+=3){
    const [j,k,l]=[idx[i],idx[i+1],idx[i+2]]
    a.fromArray(pos,j*3);u.fromArray(pos,k*3).sub(a);v.fromArray(pos,l*3).sub(a)
    if(u.cross(v).dot(a)>0)faces.push(j,k,l)
    else faces.push(j,l,k)
  }
  sheet.setIndex(faces)
  const m=b.ownMesh(sheet,mat)
  m.position.copy(origin);m.name='Continental plates'
}

export function unisphere(b:Batch){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.32,metalness:.43,emissive:0xa5bfea,emissiveIntensity:0})
  steelwork(b,mat);continents(b,mat)
  const floor=origin.y-80*foot
  const point=(angle:number,r:number,height:number)=>new T.Vector3(origin.x+Math.cos(angle)*r,floor+height,origin.z+Math.sin(angle)*r)
  for(let j=0;j<3;j++){
    const a=2.73+j*tau/3
    b.rod('steel',point(a,1.03,.2),point(a,7.93,8.10),1.28,0x9b9fa3,2.23)
    b.rod('base',point(a,1.87,.01),point(a,1.87,.78),.98,0x656a71,2.39)
  }
  // 310 ft pool. At rail viewing distances use unresolved pairs of nozzles.
  const r=155*foot
  const water=new T.MeshStandardMaterial({color:0x778f93,metalness:.26,roughness:.33})
  const pool=b.ownMesh(new T.CircleGeometry(r,96),water)
  pool.rotation.x=-Math.PI/2;pool.position.set(origin.x,floor+.082,origin.z)
  for(let j=0;j<96;j++){
    const a=j*tau/96
    b.rod('base',point(a,r,.22),point(a+tau/96,r,.22),.34,0xa3a3a1,.65)
    const k=(j%2?139:130)*foot
    b.rod('steel',point(a,k,.07),point(a,k,.53),.169,0x848681)
  }
  return {update(night:number){mat.emissiveIntensity=night*.51},
    dispose(){water.dispose();mat.dispose()}}
}
