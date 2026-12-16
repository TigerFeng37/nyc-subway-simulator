import * as T from 'three'
import type {Course,Frame} from '../course.ts'
import type {Surfaces} from './materials.ts'
import {softenShadowBoundary} from './sun-shadow.ts'
import {tiledSurface,tileSpan} from './station-wear.ts'
export const PI=Math.PI, HALF=PI/2
export type Shade=string|number|T.Color
export type ProfilePoint=[x:number,y:number,brightness?:number]
type SurfacePoint=[point:T.Vector3,u:number,v:number,brightness?:number]
export type Instance=[T.Matrix4,T.Color]
type Buffer={p:number[],uv:number[],c:number[],i:number[]}
type Projection=(d:number,x:number,p:Frame)=>[u:number,v:number]
type Collection={shape:T.BufferGeometry;key:string;solid:boolean;matrices:number[];colors:number[]}
const white=new T.Color(0xffffff)
const yAxis=new T.Vector3(0,1,0)
const unitBox=new T.BoxGeometry()
const unitTube=new T.CylinderGeometry(.5,.5,1,10,1)
const unitPillar=new T.CylinderGeometry(.5,.5,1,28,1)
// A shallow hemisphere. Its flat back sits flush against a flange.
const rivetHead=new T.SphereGeometry(1,6,2,0,2*PI,0,HALF).rotateZ(-HALF)
const unitPlane=new T.PlaneGeometry()
const closedSolids=new Set<T.BufferGeometry>([unitBox,unitTube,unitPillar,rivetHead])
const tmp=new T.Object3D(),quat=new T.Quaternion(),axis=new T.Vector3(),tmpVec=new T.Vector3(),tmpScale=new T.Vector3(),tmpMat=new T.Matrix4(),tmpColor=new T.Color()
function* iterInstances(matrices:number[],colors:number[]):Generator<Instance>{
  for(let i=0,j=0;i<matrices.length;i+=16,j+=3)
    yield [new T.Matrix4().fromArray(matrices,i),new T.Color(colors[j],colors[j+1],colors[j+2])]
}
export function random(seed:number){
  let n=seed|0
  return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296
}
export const tint=(s:Shade,b:number)=>new T.Color(s).multiplyScalar(b)
export function coord(p:Frame,x:number,y:number){
  return new T.Vector3(p.x-p.dz*x,p.y+y,p.z+p.dx*x)
}
// A painted face can provide a new layout for a differently sized
// opening. Fixed artwork and other scene materials use the original key.
export const faceLayouts=new WeakMap<T.Material,(b:Batch,w:number,h:number)=>string>()
export function fitPanel(b:Batch,key:string,w:number,h:number){
  return faceLayouts.get(b.kit.material(key))?.(b,w,h)??key
}
export class Batch{
  course:Course
  kit:Surfaces
  group=new T.Group()
  private raised?:(d:number)=>number
  private frames=new Map<number,Frame>()
  private alignment?:(d:number)=>Frame
  private collections=new Map<string,Collection>()
  private meshes=new Map<string,Buffer>()
  private ownGeometry:T.BufferGeometry[]=[]
  private instances:T.InstancedMesh[]=[]
  private translation=0
  private signs?:Set<string>
  // Merged district surfaces share one material for a whole route, but
  // the geometry must leave GPU memory with the streaming batch.
  ownMesh(geometry:T.BufferGeometry,material:T.Material){
    const mesh=new T.Mesh(geometry,material)
    this.ownGeometry.push(geometry)
    this.group.add(mesh)
    return mesh
  }
  ownSign(key:string){
    this.signs??=new Set()
    if(!this.signs.has(key)){this.signs.add(key);this.kit.ownSign(key)}
  }
  constructor(course:Course,kit:Surfaces,name='',raised?:(d:number)=>number){
    this.raised=raised
    this.course=course;this.kit=kit;this.group.name=name
  }
  frame(d:number){
    let p=this.frames.get(d)
    if(!p){p=this.alignment?this.alignment(d):this.course.frame(d);this.frames.set(d,p)}
    return this.raised?{...p,y:p.y+this.raised(d)}:p
  }
  // Apply a separate vertical profile to a whole group of sleepers,
  // fasteners and rails without losing instancing or offsetting the train.
  grade(delta:(d:number)=>number,build:()=>void){
    const previous=this.raised
    this.raised=delta
    try{build()}finally{this.raised=previous}
  }
  // A second railway can go round a different corner. Keep that
  // alignment's frame cache separate while sharing material batches.
  onRail(alignment:(d:number)=>Frame,build:()=>void){
    const previous=this.alignment,cache=this.frames
    this.frames=new Map()
    this.alignment=alignment
    try{build()}finally{this.alignment=previous;this.frames=cache}
  }
  coord(d:number,x:number,y:number){return coord(this.frame(d),x,y)}
  /** d = distance along track, x = right, y = railhead height. */
  place(shape:T.BufferGeometry,material:string,d:number,x:number,y:number,w:number,h:number,length:number,color:Shade=white,ry=0,rx=0,rz=0){
    const p=this.frame(d)
    tmp.position.set(p.x-p.dz*x,p.y+y,p.z+p.dx*x)
    tmp.scale.set(w,h,length)
    tmp.rotation.set(rx,p.yaw+ry,rz,'YXZ')
    tmp.updateMatrix()
    this.add(shape,material,tmp.matrix,color)
  }
  add(shape:T.BufferGeometry,key:string,matrix:T.Matrix4,color:Shade){
    const solid=closedSolids.has(shape)&&matrix.determinant()>=0
    const hash=shape.id+'-'+key+(solid?'-1':'')
    let col=this.collections.get(hash)
    if(!col){
      col={shape,key,solid,matrices:[],colors:[]}
      this.collections.set(hash,col)
    }
    const e=matrix.elements
    col.matrices.push(
      e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],
      e[8],e[9],e[10],e[11],e[12],e[13],e[14],e[15]
    )
    tmpColor.set(color)
    col.colors.push(tmpColor.r,tmpColor.g,tmpColor.b)
  }
  box(key:string,d:number,x:number,y:number,w:number,h:number,l:number,c:Shade=white,ry=0,rx=0,rz=0){
    this.place(unitBox,key,d,x,y,w,h,l,c,ry,rx,rz)
  }
  block(key:string,x:number,y:number,z:number,w:number,h:number,l:number,c:Shade=white,yaw=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(0,yaw,0)
    tmp.updateMatrix();this.add(unitBox,key,tmp.matrix,c)
  }
  pole(key:string,d:number,x:number,y:number,r:number,h:number,c:Shade=white){
    this.place(r>.16?unitPillar:unitTube,key,d,x,y,r*2,h,r*2,c)
  }
  rivet(d:number,x:number,y:number,c:Shade,yaw:number,r=.019,depth=.014){
    this.place(rivetHead,'paint',d,x,y,depth,r,r,c,yaw)
  }
  face(key:string,d:number,x:number,y:number,w:number,h:number,yaw:number,c:Shade=white,rx=0){
    this.place(unitPlane,fitPanel(this,key,w,h),d,x,y,w,h,1,c,yaw,rx)
  }
  // Let late fittings clear the signs and piers already in this batch.
  // Inspect the original transforms before finish() uploads the instances.
  *panels(){
    for(const {shape,matrices,colors} of this.collections.values()){
      if(shape===unitPlane||shape===unitBox)yield {flat:shape===unitPlane,instances:iterInstances(matrices,colors)}
    }
  }
  rod(key:string,a:T.Vector3,b:T.Vector3,r:number,color:Shade=white,width=0){
    axis.subVectors(b,a);const len=axis.length()
    if(len<.00001)return
    quat.setFromUnitVectors(yAxis,axis.normalize())
    tmpVec.addVectors(a,b).multiplyScalar(.5)
    tmpScale.set(width||2*r,len,2*r)
    this.add(width?unitBox:unitTube,key,tmpMat.compose(tmpVec,quat,tmpScale),color)
  }
  pipe(key:string,start:number,end:number,x:number,y:number,r:number,color:Shade=white){
    this.rod(key,this.coord(start,x,y),this.coord(end,x,y),r,color)
  }
  // A strip whose two edges can sample different rail frames. This
  // keeps a skew road or painted line on the same grade as the ground
  // without a separate mesh per detail or per intersection.
  ribbon(key:string,color:Shade,steps:number,edge:(t:number,bank:0|1)=>SurfacePoint){
    let buf=this.meshes.get(key)
    if(!buf){buf={p:[],uv:[],c:[],i:[]};this.meshes.set(key,buf)}
    const rgb=new T.Color(color)
    for(let j=0;j<=steps;j++){
      const id=buf.p.length/3
      for(const k of [0,1] as const){
        const [p,u,v,l=1]=edge(j/steps,k)
        buf.p.push(p.x,p.y,p.z)
        buf.uv.push(u,v)
        buf.c.push(rgb.r*l,rgb.g*l,rgb.b*l)
      }
      if(j)buf.i.push(id-2,id-1,id+1,id-2,id+1,id)
    }
  }
  /** Sweep a profile through a curve. UVs in metres keep texture detail constant. */
  sweep(key:string,a:number,b:number,points:ProfilePoint[],color:Shade=white,tile=1,step=3.2,shift?:((d:number)=>number),lum?:((d:number,x:number,y:number)=>number),project?:Projection,width?:(d:number)=>number){
    if(b<=a+.0001)return
    let buf=this.meshes.get(key)
    if(!buf){buf={p:[],uv:[],c:[],i:[]};this.meshes.set(key,buf)}
    const rgb=new T.Color(color),parts=Math.ceil((b-a)/step),span=points.length
    // Stagger the wood grain on adjacent planks without seams when the
    // next track section streams in at a different chainage.
    // Keep millimetre joints precise 50 km into a run. A whole-number
    // shift is invisible to repeating maps.
    const grainOffset=key==='sleeper'?points[0][0]*5.43:
      tiledSurface(key)?-Math.floor(a/tile/tileSpan)*tileSpan:0
    const diffs=[0]
    for(let j=1;j<span;j++)diffs[j]=diffs[j-1]+Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1])
    for(let i=0;i<=parts;i++){
      const d=a+(b-a)*i/parts,p=this.frame(d),offset=shift?shift(d):0
      const w=width?width(d):1
      for(let j=0;j<span;j++){
        const [xx,y,k]=points[j]
        const x=xx*w+offset
        const index=buf.p.length/3
        const brightness=(k??1)*(lum?lum(d,x,y):1)
        buf.p.push(p.x-p.dz*x,p.y+y,p.z+p.dx*x)
        buf.c.push(rgb.r*brightness,rgb.g*brightness,rgb.b*brightness)
        if(project)buf.uv.push(...project(d,x,p))
        else buf.uv.push(diffs[j]/tile,d/tile+grainOffset)
        // Vertical winding also works for the inside of arches with DoubleSide.
        if(i&&j)buf.i.push(index-span-1,index-span,index,index-span-1,index,index-1)
      }
    }
  }
  finish(outdoor=false){
    const light=this.kit.structureLight
    light?.batches.add(this.group)
    for(const {shape,key,solid,matrices,colors} of this.collections.values()){
      const material=this.kit.material(key,false,solid)
      softenShadowBoundary(material,light)
      const mesh=new T.InstancedMesh(shape,material,colors.length/3)
      mesh.receiveShadow=material instanceof T.MeshStandardMaterial
      mesh.castShadow=mesh.receiveShadow&&!material.transparent&&shape!==rivetHead&&material.name!=='nyc-fastener'
      mesh.instanceMatrix.array.set(matrices)
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
      mesh.computeBoundingSphere()
      this.instances.push(mesh)
      this.group.add(mesh)
    }
    this.collections.clear()
    for(const [key,b] of this.meshes){
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
      geom.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
      geom.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
      geom.setIndex(b.i)
      geom.computeVertexNormals();geom.computeBoundingSphere()
      const mesh=new T.Mesh(geom,this.kit.material(key,true))
      softenShadowBoundary(mesh.material,light)
      mesh.receiveShadow=true
      // Roof sheets, bridge decks, walls and handrails are swept rather
      // than instanced. Keep the underground fill light clear of ceilings.
      mesh.castShadow=outdoor&&mesh.material instanceof T.MeshStandardMaterial&&!mesh.material.transparent
      this.ownGeometry.push(geom)
      this.group.add(mesh)
    }
    this.meshes.clear();this.frames.clear()
    return this
  }
  /** Translate all of a gate's leaves along their local Z axes. */
  slide(distance:number){
    // Even at rest these leaves can move before the next cache refresh.
    this.kit.structureLight?.batches.delete(this.group)
    const delta=distance-this.translation
    if(Math.abs(delta)<.00001)return
    this.translation=distance
    for(const mesh of this.instances){
      const values=mesh.instanceMatrix.array
      for(let j=0;j<values.length;j+=16){
        const k=delta/Math.hypot(values[j+8],values[j+10])
        values[j+12]-=k*values[j+8];values[j+14]-=k*values[j+10]
      }
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  dispose(){
    this.group.removeFromParent()
    this.kit.structureLight?.fixtures.remove(this.group)
    this.signs?.forEach(key=>this.kit.dropSign(key));this.signs?.clear()
    this.instances.forEach(m=>m.dispose())
    this.ownGeometry.forEach(g=>g.dispose())
    this.group.clear()
  }
}
