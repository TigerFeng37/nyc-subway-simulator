// All dimensions in metres. Looking forward (-Z), +X is starboard.
// A single indexed surface per vessel keeps the railings, fittings and
// window frames out of the scene graph. Only continuous skins share normals.
import * as T from 'three'

export type XYZ=[x:number,y:number,z:number]
export type Decal=[left:number,top:number,width:number,height:number]
export const atlasWidth=1536,atlasHeight=768
export const part={enamel:0,metal:1,glazing:2,bridge:3,lamp:4,board:5,name:6,scanner:7,seat:8}
export const white=0xecefeb,blue=0x163777,black=0x171e24,rail=0xb2babb,deck=0x70797e
export const sides=[-1,1]

export class FerryMesh{
  private positions:number[]=[]
  private colors:number[]=[]
  private parts:number[]=[]
  private uv:number[]=[]
  private index:number[]=[]

  strip(rows:XYZ[][],color:number,finish=0,decal?:Decal){
    const rgb=new T.Color(color),n=rows.length,w=rows[0].length
    for(let i=0;i<n;i++)for(let j=0;j<w;j++){
      const k=this.positions.length/3
      this.positions.push(...rows[i][j])
      this.colors.push(rgb.r,rgb.g,rgb.b)
      this.parts.push(finish)
      if(decal){
        const [x,y,a,b]=decal
        this.uv.push((x+a*i/(n-1))/atlasWidth,1-(y+b*(1-j/(w-1)))/atlasHeight)
      }else this.uv.push(-1,-1)
      if(i&&j)this.index.push(k-w-1,k-1,k,k-w-1,k,k-w)
    }
  }
  quad(a:XYZ,b:XYZ,c:XYZ,d:XYZ,color:number,finish=0,decal?:Decal){
    this.strip([[a,d],[b,c]],color,finish,decal)
  }
  flank(x:number,z:number,y:number,l:number,h:number,c:number,f=0,art?:Decal){
    const a=z+(x>0?1:-1)*l/2,b=2*z-a
    this.quad([x,y-h/2,a],[x,y-h/2,b],[x,y+h/2,b],[x,y+h/2,a],c,f,art)
  }
  end(z:number,x:number,y:number,w:number,h:number,c:number,f=0,art?:Decal){
    const a=x-(z>0?1:-1)*w/2,b=2*x-a
    this.quad([a,y-h/2,z],[b,y-h/2,z],[b,y+h/2,z],[a,y+h/2,z],c,f,art)
  }
  floor(y:number,x:number,z:number,w:number,l:number,c:number,f=0){
    const a=x-w/2,b=x+w/2,u=z-l/2,v=z+l/2
    this.quad([a,y,v],[b,y,v],[b,y,u],[a,y,u],c,f)
  }
  box(x:number,y:number,z:number,w:number,h:number,l:number,c:number,f=0){
    for(const s of sides){
      this.flank(x+s*w/2,z,y,l,h,c,f)
      this.end(z+s*l/2,x,y,w,h,c,f)
      this.floor(y+s*h/2,x,z,w,l,c,f)
    }
  }
  // Closed profile extruded along a side, for the raked funnels, spray
  // deflectors and deckhouse. Corners are hard creases in painted plate.
  plate(x:number,width:number,profile:[z:number,y:number][],color:number,finish=0){
    const l=x-width/2,r=x+width/2
    const face=profile.map(([z,y])=>new T.Vector2(z,y))
    for(let i=0;i<profile.length;i++){
      const [u,a]=profile[i],[v,b]=profile[(i+1)%profile.length]
      this.quad([l,a,u],[r,a,u],[r,b,v],[l,b,v],color,finish)
    }
    const triangles=T.ShapeUtils.triangulateShape(face,[])
    const rgb=new T.Color(color)
    for(const offset of [l,r]){
      const first=this.positions.length/3
      for(const [z,y] of profile){
        this.positions.push(offset,y,z)
        this.colors.push(rgb.r,rgb.g,rgb.b)
        this.parts.push(finish);this.uv.push(-1,-1)
      }
      for(const [a,b,c] of triangles)this.index.push(first+a,first+b,first+c)
    }
  }
  tube(from:XYZ,to:XYZ,r:number,c=rail,f:number=part.metal,n=6,r1=r){
    const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a).normalize()
    const u=new T.Vector3(Math.abs(d.y)>.92?1:0,Math.abs(d.y)>.92?0:1,0).cross(d).normalize()
    const v=d.clone().cross(u)
    const rows:XYZ[][]=[]
    for(let i=0;i<=n;i++){
      const t=i*2*Math.PI/n
      const dx=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
      rows.push([a.clone().addScaledVector(dx,r).toArray(),b.clone().addScaledVector(dx,r1).toArray()])
    }
    this.strip(rows,c,f)
  }
  build(){
    const g=new T.BufferGeometry()
    g.name='Incat Crowther 26 • IC16019'
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setAttribute('fitting',new T.Uint8BufferAttribute(this.parts,1))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setIndex(this.index)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}
