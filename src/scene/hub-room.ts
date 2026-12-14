// Floors and walls share their openings with the walker. The outline of
// a lobby can combine a street grid with diagonal railway platforms.
import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {HALF,type Batch} from './geometry.ts'
import {roomFrame,street,local,position,type Axis,type Room,type Point} from './hub-plan.ts'
import type {Rect} from './nyc-bay.ts'
import type {Layout as Plan} from './hub-plan.ts'
import {across} from './nyc-sign-placement.ts'

export type XY=[number,number]
export function at(q:Axis,d:number,x:number):XY{
  const {u,v}=position(q,d,x)
  return [u,v]
}
export function corners(q:Room):XY[]{
  const {a,z,l,r,axis}=q
  return [at(axis,a,l),at(axis,z,l),at(axis,z,r),at(axis,a,r)]
}
export function box(axis:Axis,a:number,z:number,l:number,r:number):Room{
  return {axis,a:Math.min(a,z),z:Math.max(a,z),l:Math.min(l,r),r:Math.max(l,r)}
}
export function block(state:Plan,q:Room,pad=0){
  state.blocks.push({...q,a:q.a+pad,z:q.z-pad,l:q.l+pad,r:q.r-pad})
}

// Fit floor and roof triangles to an arbitrary outer return and rectangular
// stair openings. Triangulation takes place in street coordinates so that
// the joints continue straight on both sides of a diagonal column row.
export function skin(state:Plan,b:Batch,points:XY[],h:number,holes:Room[]=[],roof=false,tone=1,loops:XY[][]=[]){
  const to=([u,v]:XY)=>new Vector2(u,v)
  const form=points.map(to),cuts=[...holes.map(corners),...loops].map(q=>q.map(to))
  const triangles=ShapeUtils.triangulateShape(form,cuts)
  const v:number[]=[],colors:number[]=[],uv:number[]=[]
  const axis=street(h),tile=roof?2.4384:1.8288
  for(const {x:u,y:n} of [...form,...cuts.flat()]){
    const p=state.frame(axis,u)
    v.push(p.x+p.dz*n,p.y,p.z-p.dx*n)
    uv.push(u/tile,n/tile)
    const c=tone*(roof?.729:.693)
    colors.push(c,c*.945,c*.83)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(v,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(triangles.flatMap(([a,z,d])=>roof?[a,d,z]:[a,z,d]))
  geometry.computeVertexNormals();geometry.computeBoundingSphere()
  const mesh=b.ownMesh(geometry,b.kit.material(roof?'cement':ceramic(b,'granite'),true))
  mesh.receiveShadow=true
}

export function room(state:Plan,b:Batch,q:Room,y:number,holes:Room[]=[],above:Room[]=[],tone=1){
  const points=corners(q)
  state.rooms.push(q)
  skin(state,b,points,q.axis.h,holes,false,tone)
  skin(state,b,points,q.axis.h+y,above,true)
}

export function run(state:Plan,b:Batch,q:Axis,build:()=>void){
  b.onRail(d=>state.frame(q,d),build)
}
export function line(state:Plan,b:Batch,start:XY,end:XY,h:number,build:(length:number,axis:Axis)=>void){
  const [x,y]=start,u=end[0]-x,v=end[1]-y
  const axis=roomFrame(x,y,h,Math.atan2(u,v))
  const len=Math.hypot(u,v)
  if(len>.001)run(state,b,axis,()=>build(len,axis))
}

export function wall(state:Plan,b:Batch,start:XY,end:XY,h:number,y:number,band=0x436578){
  line(state,b,start,end,h,len=>{
    b.sweep(porcelain(b),0,len,[[0,0,.58],[0,1.44,1.155],[0,y,.764]],0xf1eee1,1.8288)
    b.box('base',len/2,0,.096,.076,.192,len,0x544d42)
    if(band){
      const level=Math.min(y-.392,2.48)
      b.box('paint',len/2,0,level,.039,.219,len,band)
      for(const k of [-1,1])b.box('paint',len/2,0,level+k*.124,.046,.027,len,0xb4a17d)
    }
  })
}

export function side(state:Plan,b:Batch,q:Room,k:number,y:number,cuts:[number,number][]=[],band?:number){
  const {a,z,l,r,axis}=q
  const s=k<0?l:r
  const p=(d:number)=>Math.abs(k)===1?at(axis,d,s):at(axis,k<0?a:z,d)
  let lo=Math.abs(k)===1?a:l
  const hi=Math.abs(k)===1?z:r
  for(const [u,v] of cuts.toSorted((a,b)=>a[0]-b[0])){
    if(u>lo)wall(state,b,p(lo),p(u),axis.h,y,band)
    lo=Math.max(lo,v)
  }
  if(hi>lo)wall(state,b,p(lo),p(hi),axis.h,y,band)
}

export function strip(b:Batch,a:number,z:number,x:number,y:number,warm=false){
  if(z-a<.207)return
  const n=Math.ceil((z-a)/3.048),span=(z-a)/n
  b.box('column',(a+z)*.5,x,y-.058,.266,.117,z-a,0x463e3d)
  for(let i=0;i<n;i++){
    const d=a+span*(i+.5)
    for(const k of [-1,1])b.box('lamp',d,x+k*.061,y-.134,.093,.035,span-.036,warm?0xffedd1:0xfff8ec)
    b.face('reflection',d,x,y-.155,.494,span,0,0xfff4da,HALF)
  }
}

export function balustrade(b:Batch,a:number,z:number,x:number,h:number){
  const n=Math.ceil((z-a)/1.12)
  if(n<1)return
  for(const v of [.126,.468,.775,1.094])b.pipe('steel',a,z,x,h+v,v>1?.033:.022,0xb0b0aa)
  for(let i=0;i<=n;i++){
    const d=a+i*(z-a)/n
    b.pole('steel',d,x,h+.55,.031,1.1,0xb0b0aa)
    b.pole('chrome',d,x,h+.064,.058,.125,0xafafa8)
  }
}

export function blade(b:Batch,d:number,x:number,y:number,width:number,front:string,back:string){
  const height=Math.min(.431,width*.206)
  across(b,{d,x,roof:y,floor:0,width,height,clearance:Math.min(2.18,y-height-.043)},front,back)
}

export function near(q:Room,p:Point,pad=.23){
  const {d,x}=local(q.axis,p)
  return d>q.a-pad&&d<q.z+pad&&x>q.l-pad&&x<q.r+pad
}

export const endPad=(q:Rect,dir:number):Rect=>({...q,
  a:q.a+(dir<0?.28:0),z:q.z-(dir>0?.28:0)})
