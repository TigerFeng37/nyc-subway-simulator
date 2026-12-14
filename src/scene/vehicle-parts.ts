import * as T from 'three'
import {stencilUV,stamp} from './vehicle-livery.ts'
import {type Kind,warning} from './road-fleet.ts'

export type Point=[number,number,number]
export const trim=0x181d20,alloy=0xb8bfc0,paint=0xffffff,glass=0x22303e
export const panel={
  plain:0,paint:1,head:2,tail:3,glass:4,chrome:5,wheel:6,window:7,door:8,cargo:9,
  roofLight:10,brake:11,indicator:12,daytime:13,beaconA:14,beaconB:15,stencil:16,
  plate:17,marker:18,rubber:19,steelWheel:20,farWindow:21,vanWindow:22
}

// One indexed mesh per design. Continuous rows give the outer skin smooth
// normals. Parts which meet at a hard fold use their own row at the joint.
export class Coachwork{
  private vertices:number[]=[]
  private tints:number[]=[]
  private uv:number[]=[]
  private panels:number[]=[]
  private indices:number[]=[]

  sheet(c:number,finish:number,rows:Point[][],decal?:number){
    const rgb=new T.Color(c),stride=rows[0].length
    for(let i=0;i<rows.length;i++)for(let j=0;j<stride;j++){
      const n=this.vertices.length/3
      this.vertices.push(...rows[i][j])
      this.tints.push(rgb.r,rgb.g,rgb.b)
      this.panels.push(decal===undefined?finish:decal===stamp.plates?panel.plate:
        decal===stamp.roofLight?panel.roofLight:panel.stencil)
      const u=i/(rows.length-1),v=j/(stride-1)
      if(decal===undefined)this.uv.push(u,v)
      else this.uv.push(...stencilUV(decal,u,v))
      if(i&&j)this.indices.push(n-stride-1,n-1,n,n-stride-1,n,n-stride)
    }
  }
  face(c:number,finish:number,a:Point,b:Point,p:Point,q:Point,decal?:number){
    this.sheet(c,finish,[[a,q],[b,p]],decal)
  }
  end(x:number,y:number,z:number,w:number,h:number,c:number,finish=0,decal?:number,dir=z<0?-1:1){
    const r=dir*w/2,l=x-r,a=y-h/2,b=y+h/2
    this.face(c,finish,[l,a,z],[x+r,a,z],[x+r,b,z],[l,b,z],decal)
  }
  side(x:number,y:number,z:number,l:number,h:number,c:number,finish=0,decal?:number){
    const r=(x<0?1:-1)*l/2,a=y-h/2,b=y+h/2
    this.face(c,finish,[x,a,z-r],[x,a,z+r],[x,b,z+r],[x,b,z-r],decal)
  }
  top(x:number,y:number,z:number,w:number,l:number,c:number,finish=0,decal?:number){
    const a=x-w/2,b=x+w/2,u=z-l/2,v=z+l/2
    this.face(c,finish,[a,y,v],[b,y,v],[b,y,u],[a,y,u],decal)
  }
  box(x:number,y:number,z:number,w:number,h:number,l:number,c:number,finish=0){
    for(const s of [-1,1]){
      this.end(x,y,z+s*l/2,w,h,c,finish)
      this.side(x+s*w/2,y,z,l,h,c,finish)
      this.top(x,y+s*h/2,z,w,l,c,finish)
    }
  }
  build(kind:Kind){
    const mesh=new T.BufferGeometry()
    mesh.name=kind
    mesh.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(this.tints,3))
    mesh.setAttribute('panel',new T.Float32BufferAttribute(this.panels,1))
    mesh.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    mesh.setIndex(this.indices)
    mesh.computeVertexNormals()
    stationary(mesh,warning(kind))
    return mesh
  }
}

// Moving pools replace this constant attribute with an instanced buffer.
// A parked utility keeps its warning lights even with the ignition off.
export function stationary(g:T.BufferGeometry,mode:number){
  const a=new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count*4),4)
  if(mode)for(let i=0;i<a.count;i++)a.setW(i,mode)
  g.setAttribute('drive',a)
}

export function wheel(g:Coachwork,s:number,w:number,z:number,r:number,distant:boolean){
  const x=w-.031
  // The sidewall and hub live on a circular face. UVs stay centred on
  // the axle and the shader rotates just the alloy, never the tyre.
  const face=s*(x+.004)
  g.face(paint,r>.363?panel.steelWheel:panel.wheel,[face,0,z-r],[face,0,z+r],[face,r*2,z+r],[face,r*2,z-r])
  if(distant){
    g.end(s*(x-.102),r*.52,z,.216,r,trim)
    return
  }
  const rows=Array.from({length:25},(_,i)=>{
    const a=i*Math.PI/12
    const edge=(u:number,radius:number):Point=>[s*(x-u),r+radius*Math.sin(a),z+radius*Math.cos(a)]
    return [edge(.001,r*.915),edge(.022,r),edge(.219,r),edge(.237,r*.915),edge(.237,0)]
  })
  g.sheet(0x161819,panel.rubber,rows)
}
