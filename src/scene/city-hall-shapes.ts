import {BufferGeometry,Float32BufferAttribute} from 'three'
import {hall} from '../nyc-city-hall.ts'

export const floor=1.097,spring=2.29,wall=6.19,trackWall=-2.56
export const vaultAxis=(wall+trackWall)/2

// The entrance is a short straight stair tangent to the central skylit bay.
const first=6.155,tread=.296,step=.159,steps=10,radius=3.69
const top=floor+steps*step,left=first+steps*tread
export const stairHall={front:5.91,half:2.044,rise:1.57,rim:.458,
  first,tread,step,steps,top,left,
  radius,centre:left+radius,sill:top+1.197,dome:3.21}

export function curved(d:number,x:number,y:number){
  const a=d/hall.radius,r=hall.radius+x
  return [r*Math.cos(a)-hall.radius,y,-r*Math.sin(a)]
}

export function grid(n:number,m:number,point:(u:number,v:number)=>number[]){
  const verts:number[]=[],uv:number[]=[],indices:number[]=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const [x,y,z,u,v]=point(i/n,j/m)
    verts.push(x,y,z);uv.push(u,v)
    const k=i*(m+1)+j
    if(i&&j)indices.push(k-m-2,k-m-1,k,k-m-2,k,k-1)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(verts,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}
