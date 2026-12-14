import * as T from 'three'
import data from '../data/nyc-flushing-water.json' with {type:'json'}
import {type Batch,random} from './geometry.ts'
import {tree} from './streetscape.ts'

// Decimetres in survey space, not offsets from the player. Preserve the
// side channels and the island between the expressway carriageways.
export const creekLevel=.074
export function flushingSurface(){
  const ring=(r:number[])=>{
    const points=[]
    for(let i=0;i<r.length;i+=2)points.push(new T.Vector2(.1*r[i],-.1*r[i+1]))
    return points
  }
  const shapes=data.water.map(([edge,...islands])=>{
    const shape=new T.Shape(ring(edge))
    for(const hole of islands)shape.holes.push(new T.Path(ring(hole)))
    return shape
  })
  return new T.ShapeGeometry(shapes).rotateX(-Math.PI/2)
}

export function creekBanks(b:Batch){
  const geom=new T.BufferGeometry(),points=[],colors=[],uv=[]
  const rng=random(6787)
  for(let i=0;i<data.bank.length;i+=3){
    const x=.1*data.bank[i],y=.1*data.bank[i+1],z=.1*data.bank[i+2]
    // Mud at the waterline, a narrow band of riprap and grass on top.
    // The east side under the new buildings has a hardened waterfront.
    const color=y<.1?0x584f42:y<1?0x837968:x>12791&&z< -2270?0x928b7d:0x797844
    const col=new T.Color(color).multiplyScalar(.58+.51*rng())
    points.push(x,y,z)
    uv.push((x-12500)/3.84,(z+2250)/3.84)
    colors.push(col.r,col.g,col.b)
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(data.faces)
  geom.computeVertexNormals()
  b.ownMesh(geom,b.kit.material('bed',true))

  if(!b.kit.has('cityTree'))return
  // Two ribbons of scrub along the west bank. Thin out the stand under
  // Roosevelt and keep it outside the service hall and the LIRR corridor.
  const ribbon=(x:number,z:number,u:number,v:number,n:number,r:number)=>{
    for(let j=0;j<n;j++){
      const t=(j+rng())/n
      const east=x+t*(u-x)+(rng()-.5)*r,south=z+t*(v-z)+(rng()-.5)*r
      if(Math.abs(south+2450+.53*(east-12766))<24)continue
      tree(b,east,1.53,south,5.1+8.2*rng(),rng,'mid')
    }
  }
  ribbon(12531,-2074,12569,-2270,40,21)
  ribbon(12560,-2269,12671,-2400,51,31)
  ribbon(12641,-2421,12712,-2548,33,22)
  ribbon(12701,-2527,12696,-2678,27,23)
  ribbon(12743,-2178,12760,-2241,15,16)
}
