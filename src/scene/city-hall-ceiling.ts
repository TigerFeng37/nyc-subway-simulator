import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three'
import {hall} from '../nyc-city-hall.ts'
import {PI,random} from './geometry.ts'
import {spring,wall,trackWall,curved,vaultAxis} from './city-hall-shapes.ts'
import {glazingBars,halfLength,halfWidth} from './city-hall-ceiling-glass.ts'

export const span=(wall-trackWall)/2,mid=vaultAxis,rise=4.08
const sideRise=2.54,pitch=hall.span/hall.bays
const panes=[[.096,.344],[.392,.608],[.656,.904]]
export const clear=pitch/2-.219

// The shell rises over the two lunettes, but follows an elliptical arch
// at each end of the bay. Work locally to retain the millimetre joints
// even twenty-four kilometres from the origin of a Pelham Bay run.
function sail(u:number,s:number,relief=0){
  const c=Math.cos(u*PI),h=1-(s*2/pitch)**2
  const y=spring+Math.sqrt(Math.max(0,rise**2*(1-c*c)+sideRise**2*c**4*h))
  return curved(s,mid-(span-.4*relief)*c,y-relief)
}

// Neighbouring pieces meet at the grout, but retain independent normals.
// Slightly crowned faces catch the pendants one tile at a time.
class Relief{
  positions:number[]=[]
  uv:number[]=[]
  index:number[]=[]
  point(p:number[],u:number,v:number){
    this.positions.push(...p)
    this.uv.push(u,v)
    return this.positions.length/3-1
  }
  tile(center:number,sides:number){
    for(let i=0;i<sides;i++)this.index.push(center,center+1+i,center+1+(i+1)%sides)
  }
  finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    g.setAttribute('uv',new Float32BufferAttribute(this.uv,2))
    g.setIndex(this.index)
    g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
}

function guastavino(){
  const m=new Relief(),rng=random(1904)
  // Invert the 45-degree rotation of the vault print. Each 2:1 tile
  // also needs a joint midway down both long edges so that the next
  // course can terminate there without a crack in the curved ceiling.
  const unit=17.4*Math.SQRT1_2/1536
  const horizontal=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1]]
  const vertical=[[1,0],[1,1],[1,2],[0,2],[0,1],[0,0]]
  // End the field on whole grout joints in both directions. Any piece
  // cut by a rib then has vertices exactly on that rib, including the
  // four corners. The print has a little bleed around this rectangle.
  const nx=61,ny=25
  function point(x:number,y:number,depth=0){
    return m.point(sail(.5+x/(2*nx),-y*pitch/(2*ny),depth),.5+x*unit,.5-y*unit*1536/624)
  }
  for(let j=-52;j<52;j++)for(let i=-52;i<52;i++){
    const k=(i-j)&3
    if(k===1||k===2)continue
    if(Math.abs(i-j)>nx+2||Math.abs(i+j)>ny+3)continue
    const corners=(k?vertical:horizontal).map(([a,b])=>[i-j+a-b,i+j+a+b])
      .filter(([x,y])=>Math.abs(x)<=nx&&Math.abs(y)<=ny)
    const n=corners.length
    if(n<3)continue
    const x=corners.reduce((sum,q)=>sum+q[0],0)/n
    const y=corners.reduce((sum,q)=>sum+q[1],0)/n
    // Keep the most oblique courses against the walls and behind the
    // ribs flush, where the curvature is already tight.
    if(n===6&&(Math.abs(x)>45||Math.abs(y)>ny-4)){
      const a=m.positions.length/3
      for(const [u,v] of corners)point(u,v)
      m.index.push(a,a+1,a+5,a+1,a+4,a+5,a+1,a+2,a+4,a+2,a+3,a+4)
    }else{
      const center=point(x,y,n===6?.003+.006*rng():0)
      for(const [u,v] of corners)point(u,v)
      m.tile(center,n)
    }
  }
  return m.finish()
}

function arch(glazed:boolean){
  const m=new Relief(),rng=random(91)
  const count=glazed?40:96
  const lines=[0,10,50,79,113,142,182,192]
  function point(offset:number,i:number,v:number,relief=0){
    const u=i/count,s=v/192-.5
    const r=.142+relief
    const p=glazed?sail(offset+s*.048,(.5-u)*pitch,.081+relief)
      :curved(s*.445,mid-(span-r)*Math.cos(u*PI),spring+(rise-r)*Math.sin(u*PI))
    return m.point(p,i/16,v/192)
  }
  // The broad tile bands between adjacent lights run parallel to
  // the track. The main arches span the track at right angles to them.
  for(const offset of glazed?[.368,.632]:[0])for(let i=0;i<count;i++)for(let j=0;j+1<lines.length;j++){
    const v=lines[j],end=lines[j+1]
    if(j===0||j===6){
      const a=j===0?.012:0,b=j===6?.012:0
      const k=point(offset,i,v,a)
      point(offset,i,end,b);point(offset,i+1,end,b);point(offset,i+1,v,a)
      m.index.push(k,k+1,k+2,k,k+2,k+3)
      if(glazed){
        // Turn the dark edging back to meet the glass, including at
        // the haunches where the slope changes quickly.
        const edge=j===0?v:end
        const p=point(offset,i,edge,-.118),q=point(offset,i+1,edge,-.118)
        if(j===0)m.index.push(k,k+3,q,k,q,p)
        else m.index.push(k+1,p,q,k+1,q,k+2)
      }
      continue
    }
    const key=j===3||((j===2||j===4)&&i%2===1)
    const center=point(offset,i+.5,(v+end)/2,(key?.008:.005)+.003*rng())
    point(offset,i,v);point(offset,i,end);point(offset,i+1,end);point(offset,i+1,v)
    m.tile(center,4)
  }
  if(glazed)spandrels(m)
  return m.finish()
}

// The green head course follows the shallow arc of the metal frame.
// Cut the triangular cream-tiled infill back to the steeper wall arch.
function spandrels(m:Relief){
  const n=38
  for(const side of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const green=j===0||Math.abs(i+.5-n/2)<8||i===0||i===n-1
    function point(u:number,v:number,bevel=0){
      const s=((i+u)/n-.5)*clear*2
      const a=sideAngle(s),h=1-(s*2/pitch)**2
      const c=Math.cos(a*PI)
      const top=spring+Math.sqrt(rise**2*(1-c*c)+sideRise**2*c**4*h)
      const bottom=spring+sideRise*Math.sqrt(h)-.026
      const band=Math.min(.67,.122/(top-bottom))
      const t=j?band+(1-band)*(j-1+v)/3:v*band
      const x=mid+side*(span*c*(1-t)+(span-.19)*t-bevel)
      const y=top+(bottom-top)*t-bevel
      return m.point(curved(s,x,y),(i%16+u)/16,(green?.06:.42)+v*.16)
    }
    const k=point(.5,.5,.006)
    point(0,0);point(1,0);point(1,1);point(0,1)
    m.tile(k,4)
  }
}

const sideAngle=(s:number)=>panes[0][0]+.04*(s/clear)**2

// The side lights follow the two lunettes. Ease the spacing towards
// equal horizontal distances at the haunches, where a constant angular
// step would otherwise compress a row of panes into a sliver.
function panelPoint(panel:number,x:number,y:number,relief=0){
  const s=clear*x/halfLength
  const a=panel===0?sideAngle(s):panes[panel][0]
  const b=panel===2?1-sideAngle(s):panes[panel][1]
  const t=(y/halfWidth+1)*.5
  const chord=Math.cos(a*PI)*(1-t)+Math.cos(b*PI)*t
  const u=a+(b-a)*t
  const angle=u+(Math.acos(chord)/PI-u)*(1-(s*2/pitch)**2)
  return sail(angle,s,relief)
}

function glazing(){
  const m=new Relief()
  function point(panel:number,x:number,y:number){
    const v=(y/halfWidth+1)*.5,u=Math.min(1,Math.max(0,(x/halfLength+1)*.5))
    const inside=Math.abs(x)<halfLength&&Math.abs(y)<halfWidth
    const offset=inside?(Math.cos(x*3.75+y*4.8)+Math.sin(x*6.72-y*2.23))*.0013:0
    const p=panelPoint(panel,x,y,offset)
    return m.point(p,u,1-(panel+v)/3)
  }
  // Individual facets pick up slightly different reflections. Neighbours
  // share the same edge positions and have their own face normals.
  const end=halfLength*pitch/(2*clear)
  const columns=[-end,...Array.from({length:halfLength*2+1},(_,i)=>i-halfLength),end]
  for(let i=1;i<columns.length;i++){
    const x=columns[i-1],next=columns[i]
    for(let panel=0;panel<3;panel++)for(let y=-halfWidth;y<halfWidth;y++){
      const k=point(panel,x,y)
      point(panel,next,y);point(panel,next,y+1);point(panel,x,y+1)
      m.index.push(k,k+1,k+2,k,k+2,k+3)
    }
    // Join adjoining sheets behind the ceramic ribs. Share their
    // exact edge positions all the way to each wall and springing.
    for(let r=0;r<4;r++)for(let j=0;j<4;j++){
      const k=m.positions.length/3
      for(const [q,y] of [[x,j],[next,j],[next,j+1],[x,j+1]]){
        const s=clear*q/halfLength
        const a=r===0?0:r===3?1-sideAngle(s):panes[r-1][1]
        const b=r===3?1:r===0?sideAngle(s):panes[r][0]
        m.point(sail(a+(b-a)*y/4,s),0,0)
      }
      m.index.push(k,k+1,k+2,k,k+2,k+3)
    }
  }
  return m.finish()
}

// Sweep each lead section in the normal plane of the curved glass.
// Narrow joints have a triangular crown. On the stronger bars, a flat
// ridge between bevels picks up the warm lights on the platform.
function tracery(){
  const m=new Relief()
  const narrow=[[-1,-.35],[0,1],[1,-.35]],round=[[-1,-.31],[-.62,1],[.62,1],[1,-.31]]
  for(let panel=0;panel<3;panel++){
    const at=(x:number,y:number)=>new Vector3(...panelPoint(panel,x,y))
    for(const {points,width,depth,closed} of glazingBars()){
      const profile=width<.012?narrow:round,row=profile.length
      const path=points.map(([x,y])=>at(x,y)),n=path.length-1
      for(let i=0;i<=n;i++){
        const next=i<n?i+1:closed?1:n,prev=i>0?i-1:closed?n-1:0
        const tangent=path[next].clone().sub(path[prev]).normalize()
        const [x,y]=points[i]
        const across=at(x,y+.002).sub(at(x,y-.002))
        const along=at(x+.002,y).sub(at(x-.002,y))
        const side=tangent.clone().cross(along.cross(across)).normalize()
        const normal=side.clone().cross(tangent)
        for(const [a,b] of profile){
          const p=path[i].clone().addScaledVector(side,width*.5*a).addScaledVector(normal,depth*b)
          const k=m.point(p.toArray(),i/n,a)
          if(i&&a!==-1)m.index.push(k-row-1,k-row,k,k-row-1,k,k-1)
        }
      }
    }
  }
  return m.finish()
}

function shapes(){
  return {
    tiles:guastavino(),rib:arch(false),lead:tracery(),divider:arch(true),
    glass:glazing()
  }
}
let shared:ReturnType<typeof shapes>|undefined
export function ceilingShapes(){return shared??=shapes()}
