import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three'

// Local centimetres. The front of the casting faces +Z. A single indexed
// mesh per tablet carries both the patinated ground and the chased details.
export type Point=[x:number,y:number]
type Station=[x:number,y:number,radius?:number]
type Moulding=[offset:number,depth:number,value:number]

export function ellipse(x:number,y:number,w:number,h:number,n=20,start=0,sweep=Math.PI*2):Point[]{
  return Array.from({length:n+1},(_,i)=>{
    const a=start+sweep*i/n
    return [x+w*Math.cos(a),y+h*Math.sin(a)]
  })
}
export function box(x:number,y:number,w:number,h:number):Point[]{
  return [[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]]
}

export class Relief{
  private positions:number[]=[]
  private uv:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  width:number
  height:number
  base:number
  constructor(width:number,height:number,base:number){
    this.width=width;this.height=height;this.base=base
  }
  geometry(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    g.setAttribute('uv',new Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    g.setIndex(this.indices)
    g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  private point(x:number,y:number,z:number,value:number){
    this.positions.push(x*.01,y*.01,z*.01)
    this.uv.push(.5+x/this.width,(y-this.base)/this.height)
    this.colors.push(value,value,value)
  }
  // Sweep mouldings along a polyline. Mitre adjacent edges so the thin
  // fillets and recesses meet at corners, even on the stepped cartouches.
  profile(path:Station[],section:Moulding[],closed=false){
    const n=path.length,m=section.length,start=this.positions.length/3
    const tangent=(i:number,j:number)=>{
      const x=path[j][0]-path[i][0],y=path[j][1]-path[i][1],l=Math.hypot(x,y)||1
      return [-y/l,x/l]
    }
    let prev=closed?tangent(n-1,0):tangent(0,1)
    for(let i=0;i<n;i++){
      const next=!closed&&i===n-1?prev:tangent(i,(i+1)%n)
      const [x,y,w=1]=path[i]
      const scale=w/Math.max(.58,1+prev[0]*next[0]+prev[1]*next[1])
      const dx=(prev[0]+next[0])*scale,dy=(prev[1]+next[1])*scale
      for(const [r,z,v] of section)this.point(x+r*dx,y+r*dy,z,v)
      if(i||closed)for(let j=0;j<m-1;j++){
        const a=start+((i+n-1)%n)*m+j,b=start+i*m+j
        this.indices.push(a,b,b+1,a,b+1,a+1)
      }
      prev=next
    }
    // Cap the exposed stroke ends. The thin tips of the leaves taper
    // away, but the shoulders of the inscription read edge-on.
    if(!closed&&m>2&&section[0][1]===section[m-1][1]){
      const end=start+(n-1)*m
      for(let i=1;i<m-1;i++){
        if((path[0][2]??1)>.1)this.indices.push(start,start+i,start+i+1)
        if((path[n-1][2]??1)>.1)this.indices.push(end,end+i+1,end+i)
      }
    }
  }
  plate(path:Point[],z:number,back:number,value=1){
    const offset=this.positions.length/3
    for(const [x,y] of path)this.point(x,y,z,value)
    for(const [i,j,k] of ShapeUtils.triangulateShape(path.map(p=>new Vector2(...p)),[]))
      this.indices.push(offset+i,offset+j,offset+k)
    this.profile(path,[[0,back,.14],[0,z,.57]],true)
  }
  reed(path:Station[],z:number,w:number,lift=w,closed=false,v=1){
    this.profile(path,[[-w,z,.28*v],[-.18*w,z+lift,1.58*v],[w,z,.46*v]],closed)
  }
  oval(x:number,y:number,w:number,h:number,z:number,lift:number,n=10,v=1){
    const edge=ellipse(x,y,w,h,n).slice(0,n)
    const start=this.positions.length/3
    this.point(x,y,z+lift,1.38*v)
    for(const [u,t] of edge){
      this.point(x+.69*(u-x),y+.69*(t-y),z+.76*lift,1.1*v)
      this.point(u,t,z,.46*v)
    }
    for(let i=0;i<n;i++){
      const a=start+i*2+1,b=start+((i+1)%n)*2+1
      this.indices.push(start,a,b,a,a+1,b+1,a,b+1,b)
    }
  }
  // Two folded facets and a high vein make even a small leaf catch
  // moving light. An off-centre tip lets the laurel turn around a curve.
  leaf(x:number,y:number,dx:number,dy:number,w:number,z:number,h:number,bend=0){
    const l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l
    this.reed([[x,y,.045],[x+dx*.4+nx*bend,y+dy*.4+ny*bend],
      [x+dx*.74+nx*bend*.79,y+dy*.74+ny*bend*.79,.69],[x+dx,y+dy,.028]],z,w,h)
  }
}
