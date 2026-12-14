// The courts, folded fabric and seating bowls share indexed panels.
// The heavier frames, stairs and light towers use Batch's instances.
import * as T from 'three'
import {Batch,type Shade} from './geometry.ts'

export type XY=[number,number]
export type Point=[number,number,number]
type Sheet={xyz:number[],rgb:number[],uv:number[],triangles:number[]}
export const steel=0x30404a,iron=0x4e5b64,cream=0xd4cec0,brick=0x86473b
export const skin={
  roof:'USTA canopy',end:'USTA canopy ends',seats:'USTA seats',soffit:'USTA soffit',glass:'USTA windows',
  shade:'USTA shaded glass',fins:'USTA louvers',lamp:'USTA lamps',clay:'USTA rainscreen',sign:'USTA fascia'
} as const

const rgb=new T.Color()
export class TennisBatch extends Batch{
  private sheets=new Map<string,Sheet>()
  panel(a:Point,b:Point,c:Point,d:Point|undefined,color:Shade,key='base',u=1,v=1,u0=0,v0=0){
    let layer=this.sheets.get(key)
    if(!layer){
      layer={xyz:[],rgb:[],uv:[],triangles:[]}
      this.sheets.set(key,layer)
    }
    const i=layer.xyz.length/3
    layer.xyz.push(...a,...b,...c)
    layer.uv.push(u0,v0,u,v0,u,v)
    layer.triangles.push(i,i+1,i+2)
    if(d){
      layer.xyz.push(...d)
      layer.uv.push(u0,v)
      layer.triangles.push(i,i+2,i+3)
    }
    rgb.set(color)
    for(let j=0;j<(d?4:3);j++)layer.rgb.push(rgb.r,rgb.g,rgb.b)
  }
  floor(x:number,z:number,w:number,d:number,y:number,col:Shade){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
    this.panel([a,y,e],[b,y,e],[b,y,c],[a,y,c],col)
  }
  spar(a:Point,b:Point,width:number,col:Shade=steel,round=false){
    this.rod('base',new T.Vector3(...a),new T.Vector3(...b),width*.5,col,round?0:width)
  }
  finish(){
    for(const [key,sheet] of this.sheets){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(sheet.xyz,3))
      g.setAttribute('color',new T.Float32BufferAttribute(sheet.rgb,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(sheet.uv,2))
      g.setIndex(sheet.triangles)
      g.computeVertexNormals()
      g.computeBoundingSphere()
      this.ownMesh(g,this.kit.material(key,true)).name=key==='base'?'USTA • envelope':key
    }
    this.sheets.clear()
    return super.finish()
  }
}

export function octagon(x:number,z:number,w:number,d:number,bevel:number):XY[]{
  return [[x-w+bevel,z-d],[x+w-bevel,z-d],[x+w,z-d+bevel],[x+w,z+d-bevel],
    [x+w-bevel,z+d],[x-w+bevel,z+d],[x-w,z+d-bevel],[x-w,z-d+bevel]]
}

// Connect like-indexed contours to form risers, fascias and concourses.
export function band(b:TennisBatch,lower:XY[],y0:number,upper:XY[],y1:number,col:Shade,key='base',u=1){
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length,a=lower[i],p=lower[j],c=upper[j],d=upper[i]
    b.panel([a[0],y0,a[1]],[p[0],y0,p[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],col,key,u)
  }
}

export function court(b:TennisBatch,x:number,z:number,y:number){
  b.floor(x,z,17.98,35.1,y,0x475d4c)
  b.floor(x,z,11.06,23.86,y+.048,0x245588)
  for(const s of [-1,1]){
    for(const d of [4.115,5.485])b.floor(x+s*d,z,.078,23.84,y+.08,0xe2e2d5)
    b.floor(x,z+s*11.885,11.04,.094,y+.08,0xe2e2d5)
    b.floor(x,z+s*6.4,8.3,.069,y+.08,0xe2e2d5)
  }
  b.floor(x,z,.073,12.83,y+.08,0xe2e2d5)
  b.block('base',x,y+.54,z,12.81,.91,.072,0x333b3e)
  b.block('base',x,y+1.034,z,12.81,.076,.118,0xd4d5cf)
}
