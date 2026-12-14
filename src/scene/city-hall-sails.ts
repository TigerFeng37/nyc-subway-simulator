import {BufferGeometry,Float32BufferAttribute} from 'three'
import {stairHall} from './city-hall-shapes.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {field,type CityHallTiles} from './nyc-terminal-faience.ts'

const {radius,centre,sill,dome}=stairHall
const rim=1.42
const high=(r:number)=>sill+dome*Math.sqrt(Math.max(0,1-.5*(r/radius)**2))

// A small atlas of individual two-to-one tiles. Dark pools under the
// glaze, mineral specks and worn edges sit over the pale bedding mortar.
function glaze(p:CanvasRenderingContext2D,w:number,h:number){
  const rng=random(1904),dx=w/4,dy=h/8
  p.fillStyle='#90816c';p.fillRect(0,0,w,h)
  for(let i=0;i<32;i++){
    const x=i%4*dx,y=Math.floor(i/4)*dy
    const a=73+Math.floor(46*rng())
    p.fillStyle='rgb('+(a-5)+','+(a-8)+','+(a-17)+')'
    p.fillRect(x+1.4,y+1.4,dx-2.8,dy-2.8)
    p.save()
    p.beginPath();p.rect(x+1,y+1,dx-2,dy-2);p.clip()
    for(let j=0;j<18;j++){
      const u=x+dx*rng(),v=y+dy*rng(),r=3+42*rng()
      const pool=p.createRadialGradient(u,v,0,u,v,r)
      pool.addColorStop(0,j%3?'#2826281d':'#fbf3dc13')
      pool.addColorStop(1,'#39383300')
      p.fillStyle=pool;p.fillRect(u-r,v-r,2*r,2*r)
    }
    p.strokeStyle=i%3?'#35272066':'#e0c58f36';p.lineWidth=1.1;p.strokeRect(x+2,y+2,dx-4,dy-4)
    for(let j=0;j<16;j++){
      p.fillStyle=j%2?'#e5c58d4f':'#1d120a70'
      p.fillRect(x+dx*rng(),y+(rng()<.5?0:dy-3),1+4*rng(),1+3*rng())
    }
    p.restore()
  }
  for(let j=0;j<16400;j++){
    p.fillStyle=j%3?'#170e0b40':'#efd2a135'
    p.fillRect(w*rng(),h*rng(),.65+rng()*1.4,.65+rng()*1.4)
  }
}

// Use the two diagonal ribs as lattice axes. The square room cuts the
// field at i+j=36. A midpoint on each long edge meets the short tile
// ending there so both pieces follow the same chord on the dome.
const span=36,unit=radius/span,tile=unit*Math.SQRT2
const horizontal=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1]]
const vertical=[[1,0],[1,1],[1,2],[0,2],[0,1],[0,0]]

function tileCorners(i:number,j:number,across:boolean){
  const polygon=(across?horizontal:vertical).map(([a,b])=>[i+a,j+b])
    .filter(([x,y])=>x>=0&&y>=0&&x+y<=span)
  if(polygon.length<3)return []
  // Cut the inner course at the circular ring. Each crossing is on an
  // axis-aligned edge here, including the shared midpoint of long edges.
  // Allow for the chord between cut ends. The dark circular bed below
  // carries the final few millimetres of the curve to the glass collar.
  const inner=((rim+.012)/tile)**2,cut:number[][]=[]
  for(let k=0;k<polygon.length;k++){
    const [x,y]=polygon[k],[a,b]=polygon[(k+1)%polygon.length]
    const keep=x*x+y*y>=inner
    if(keep)cut.push([x,y])
    if(keep!==(a*a+b*b>=inner))cut.push(x===a?[x,Math.sqrt(inner-x*x)]:[Math.sqrt(inner-y*y),y])
  }
  // At the springings the height is almost vertical. Extra points
  // spaced by squared distance keep the final course behind the rib.
  const corner=([x,y]:number[])=>x+y===span&&x*y===0
  if(!cut.some(corner))return cut
  const result:number[][]=[]
  for(let k=0;k<cut.length;k++){
    const p=cut[k],q=cut[(k+1)%cut.length]
    result.push(p)
    if(!corner(p)&&!corner(q))continue
    for(let i=1;i<6;i++){
      const t=corner(p)?(i/6)**2:1-(1-i/6)**2
      result.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
    }
  }
  return result
}

export function domeSails(b:Batch,_t:CityHallTiles){
  const rng=random(81),positions:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
  const finish=field(b,'sails',512,512,glaze,.238,.219,.005)
  for(let side=0;side<4;side++){
    const c=Math.cos(side*HALF),s=Math.sin(side*HALF)
    for(let i=-1;i<span;i++)for(let j=-1;j<span-i;j++){
      const k=(i-j)&3
      if(k===1||k===2)continue
      const corners=tileCorners(i,j,k===0),n=corners.length
      if(n<3||corners.every(([x])=>x===0)||corners.every(([,y])=>y===0))continue
      const x=corners.reduce((v,a)=>v+a[0],0)/n,y=corners.reduce((v,a)=>v+a[1],0)/n
      const sample=Math.floor(32*rng()),tilt=.012*(rng()-.5),lean=.011*(rng()-.5)
      const depth=.009+rng()*.003
      const point=(a:number,z:number,h:number,l:number)=>{
        const p=unit*(a+z),q=unit*(a-z),r=Math.hypot(p,q)
        positions.push(c*p-s*q,high(r)-h,-(s*p+c*q))
        const u=k===0?(a-i)/2:(z-j)/2,v=k===0?z-j:a-i
        uv.push((sample%4+u)/4,(Math.floor(sample/4)+v)/8)
        const occlusion=Math.min(1,.34+1.6*(r-rim),.16+1.8*(radius-p),.08+.52*Math.min(a,z))
        const shade=l*occlusion
        colors.push(shade,shade,shade)
      }
      const start=positions.length/3
      for(const [a,z] of corners)point(a,z,0,sample%5?.58:.92)
      // Separate normals at the top of the bevel keep the broad highlights
      // on the fired face independent of its four much steeper edges.
      for(let q=0;q<2;q++)for(const [a,z] of corners){
        point(a+.051*(x-a),z+.051*(y-z),depth+tilt*(a-x)+lean*(z-y),1)
      }
      point(x,y,depth+.0008+.0012*rng(),1)
      for(let r=0;r<n;r++){
        const a=start+r,z=start+(r+1)%n
        indices.push(a,z,z+n,a,z+n,a+n,a+2*n,z+2*n,start+3*n)
      }
    }
  }
  // A narrow, dark circular mortar bed closes the cut ends. Keep it
  // in the same coordinate frame as the tiles to preserve the clearance.
  const count=768
  for(let i=0;i<=count;i++){
    const a=i*4*HALF/count,start=positions.length/3
    for(const r of [rim,rim+.074]){
      positions.push(r*Math.cos(a),high(r)+.009,-r*Math.sin(a))
      colors.push(.16,.14,.13);uv.push(.125,.15)
    }
    if(i)indices.push(start-2,start-1,start+1,start-2,start+1,start)
  }
  // Set all four sails in the stair's tangent frame, keeping the bevels
  // and mortar joints in local coordinates until the final draw.
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=b.ownMesh(g,b.kit.material(finish,true))
  mesh.position.copy(b.coord(0,centre,0))
  mesh.rotation.y=b.frame(0).yaw
  mesh.name='Old City Hall • four herringbone sails'
}
