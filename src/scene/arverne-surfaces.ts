import * as T from 'three'
import {Batch,random,tint,type Shade} from './geometry.ts'
import {canvasMap} from './materials.ts'

export type Point=[number,number,number]
export type Path=[number,number][]
type Sheet={p:number[],uv:number[],color:number[],index:number[]}
const rgb=new T.Color(),pose=new T.Object3D()
const patch=new T.PlaneGeometry().rotateX(-Math.PI/2)
const windows='arverne-windows'

// The low terrain and the long strips of paving use vertex color. Keep
// each graded strip continuous through its bends to avoid cracks.
export class ShoreBatch extends Batch{
  private sheets=new Map<string,Sheet>()
  quad(a:Point,b:Point,c:Point,d:Point,paint:Shade,key='base',u=1,v=1){
    let layer=this.sheets.get(key)
    if(!layer){
      layer={p:[],uv:[],color:[],index:[]}
      this.sheets.set(key,layer)
    }
    const i=layer.p.length/3
    layer.p.push(...a,...b,...c,...d)
    layer.uv.push(0,0,u,0,u,v,0,v)
    rgb.set(paint)
    for(let j=0;j<4;j++)layer.color.push(rgb.r,rgb.g,rgb.b)
    layer.index.push(i,i+1,i+2,i,i+2,i+3)
  }
  path(nodes:Path,width:number,y:number|((x:number,z:number)=>number),paint:Shade){
    const at=(x:number,z:number):Point=>[x,typeof y==='number'?y:y(x,z),z]
    let last:Point[]=[]
    for(let i=0;i<nodes.length;i++){
      const [x,z]=nodes[i],a=nodes[Math.max(0,i-1)],b=nodes[Math.min(i+1,nodes.length-1)]
      const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
      const dx=width*.5*Math.sin(yaw),dz=width*.5*Math.cos(yaw)
      const next=[at(x-dx,z+dz),at(x+dx,z-dz)]
      if(i)this.quad(last[0],next[0],next[1],last[1],paint)
      last=next
    }
  }
  bar(a:Point,b:Point,width:number,paint:Shade){
    this.rod('base',new T.Vector3(...a),new T.Vector3(...b),width*.5,paint,width)
  }
  shade(x:number,y:number,z:number,w:number,l:number,yaw=0){
    pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.set(w,1,l)
    pose.updateMatrix()
    this.add(patch,'shadow',pose.matrix,0xffffff)
  }
  glow(a:Point,b:Point,c:Point,d:Point,paint:Shade){
    if(!this.kit.has(windows))this.kit.set(windows,new T.MeshBasicMaterial({
      blending:T.AdditiveBlending,transparent:true,opacity:0,depthWrite:false}))
    this.ownSign(windows)
    this.quad(a,b,c,d,paint,windows)
  }
  lights(night:number){
    this.kit.material(windows,true).opacity=.84*T.MathUtils.smoothstep(night,.18,.82)
  }
  finish(){
    for(const [key,sheet] of this.sheets){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(sheet.p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(sheet.uv,2))
      g.setAttribute('color',new T.Float32BufferAttribute(sheet.color,3))
      g.setIndex(sheet.index)
      g.computeVertexNormals()
      this.ownMesh(g,this.kit.material(key,true)).name='Arverne • '+key
    }
    this.sheets.clear()
    return super.finish()
  }
}

// Share the generated maps while both directions are loaded.
type Draw=Parameters<typeof canvasMap>[2]
export function finishMap(b:ShoreBatch,key:string,w:number,h:number,draw:Draw){
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(w,h,draw))
    map.wrapS=map.wrapT=T.RepeatWrapping
    b.kit.set(key,new T.MeshStandardMaterial({map,roughness:.8}))
  }
  b.ownSign(key)
  return b.kit.material(key,true) as T.MeshStandardMaterial
}

export function beachMaterial(b:ShoreBatch){
  return finishMap(b,'coastal-sand',256,256,(g,w,h)=>{
    const rng=random(36)
    g.fillStyle='#e2e3e3';g.fillRect(0,0,w,h)
    for(let i=0;i<20500;i++){
      g.fillStyle=rng()>.36?'#ffffff63':'#483f2c4f'
      g.fillRect(rng()*w,rng()*h,rng()*1.86+.32,rng()*1.48+.42)
    }
    for(let i=0;i<1650;i++){
      const x=rng()*w,y=rng()*h
      g.fillStyle=rng()>.47?'#342c2013':'#ffffff29'
      g.fillRect(x,y,2.31+rng()*17,1.18+rng()*4.34)
    }
  })
}

export function facade(b:ShoreBatch,key:string,seed:number){
  return finishMap(b,key,256,256,(g,w,h)=>{
    const rng=random(seed),wood=key==='arverne-cedar'
    const rows=wood?1:32,cols=wood?18:12
    const step=w/cols,dy=h/rows
    g.fillStyle=wood?'#473728':'#745b50';g.fillRect(0,0,w,h)
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
      const c=tint(wood?0xc38e5e:0x945341,.59+.61*rng())
      g.fillStyle='#'+c.getHexString()
      const x=(i+.5*(j%2))*step
      g.fillRect(x,j*dy,step-1.16,dy-(wood?0:.82))
      if(wood)for(let n=0;n<26;n++){
        g.fillStyle=rng()>.37?'#5333192a':'#ffffff30'
        g.fillRect(x+step*rng(),h*rng(),.94,4+62*rng())
      }
    }
  })
}
