import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {CommuterRig,Motion} from './commuter-rig.ts'

class Parts{
  pieces:T.BufferGeometry[]=[]
  add(g:T.BufferGeometry,rgb:number,x:number,y:number,z:number){
    const color=new T.Color(rgb),n=g.getAttribute('position').count
    const attr=new T.BufferAttribute(new Float32Array(3*n),3)
    for(let i=0;i<n;i++)attr.setXYZ(i,color.r,color.g,color.b)
    g.setAttribute('color',attr)
    g.translate(x,y,z)
    this.pieces.push(g.index?g.toNonIndexed():g)
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
    this.add(new T.BoxGeometry(w,h,d),c,x,y,z)
  }
  build(){return mergeGeometries(this.pieces)}
}
function phone(){
  const p=new Parts()
  p.add(new RoundedBoxGeometry(.076,.154,.011,1,.005),0x343940,0,0,0)
  p.box(0x0f1216,0,0,-.0058,.071,.15,.001)
  p.box(0xe6f2ff,0,-.001,-.0064,.068,.142,.001)
  p.box(0x4287cc,0,.062,-.007,.068,.013,.001)
  p.box(0xbec6d6,0,-.063,-.007,.058,.007,.001)
  for(let i=0;i<6;i++){
    p.box(i%2?0x539ee7:0x99a9b4,i%2?-.007:.008,.042-i*.015,-.007,.041,.011,.001)
  }
  for(let i=0;i<2;i++)
    p.add(new T.CylinderGeometry(.006,.006,.003,9).rotateX(Math.PI/2),0x0d0f12,.024,.061-i*.014,.006)
  return p.build()
}
function carryall(){
  const p=new Parts()
  p.add(new RoundedBoxGeometry(.111,.305,.358,1,.021),0xd9c6a4,0,-.256,0)
  p.box(0x615548,0,-.105,0,.094,.004,.298)
  for(const s of [-1,1]){
    const a=.044*s
    p.add(new T.TorusGeometry(.091,.008,4,12,Math.PI).rotateY(Math.PI/2),
      0xbba78c,a*.62,-.091,0)
    for(const k of [-1,1])p.box(0xa69279,a,-.134,.091*k,.016,.092,.025)
    p.box(0x766d60,s*.055,-.285,0,.004,.025,.329)
    p.box(0xa88c6b,s*.055,-.326,0,.004,.046,.329)
  }
  return p.build()
}
function headphones(){
  const p=new Parts()
  // Ear cups straddle the coronal plane. The band passes above the hair.
  p.add(new T.TorusGeometry(.1,.008,4,16,Math.PI).scale(1,1.48,1.7),0x202127,0,.048,0)
  for(const s of [-1,1]){
    p.add(new T.CylinderGeometry(.043,.043,.022,14).rotateZ(Math.PI/2),0x202327,s*.091,.048,0)
    p.add(new T.CylinderGeometry(.034,.036,.013,14).rotateZ(Math.PI/2),0x55565a,s*.108,.048,0)
  }
  return p.build()
}
function contact(){
  const n=32,rgba=new Uint8Array(4*n*n).fill(255)
  for(let i=0;i<n*n;i++){
    const radius=((i%n+.5)/n-.5)**2+((Math.floor(i/n)+.5)/n-.5)**2
    rgba[4*i+3]=Math.round(189*Math.max(0,1-4*radius)**3)
  }
  const texture=new T.DataTexture(rgba,n,n)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  return new T.MeshBasicMaterial({map:texture,color:0x141110,transparent:true,depthWrite:false,toneMapped:false})
}
const matrix=new T.Matrix4(),item=new T.Matrix4()
const fabric=[0x847969,0xf2ebdd,0x42444b,0x48637f,0x734843,0x516043]
const color=new T.Color()

/** Upload only the active prefix of dynamic instanced attributes. */
export function uploadInstances(b:T.InstancedMesh){
  b.visible=b.count>0
  if(!b.visible)return
  b.instanceMatrix.clearUpdateRanges()
  b.instanceMatrix.addUpdateRange(0,b.count*16)
  b.instanceMatrix.needsUpdate=true
  if(b.instanceColor){
    b.instanceColor.clearUpdateRanges()
    b.instanceColor.addUpdateRange(0,b.count*3)
    b.instanceColor.needsUpdate=true
  }
}

/** Small items follow posed wrists and head joints, never the camera. */
export class CommuterItems{
  private finish=new T.MeshStandardMaterial({roughness:.64,vertexColors:true})
  private shade=contact()
  private devices:T.InstancedMesh
  private bags:T.InstancedMesh
  private phones:T.InstancedMesh
  private shadows:T.InstancedMesh
  private all:T.InstancedMesh[]
  constructor(group:T.Group,capacity:number){
    this.devices=new T.InstancedMesh(phone(),this.finish,capacity)
    this.bags=new T.InstancedMesh(carryall(),this.finish,capacity)
    // Compile the coloured variant with the rest of the wardrobe.
    this.bags.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage)
    this.phones=new T.InstancedMesh(headphones(),this.finish,capacity)
    this.shadows=new T.InstancedMesh(new T.PlaneGeometry(1.12,.88).rotateX(-Math.PI/2),this.shade,capacity)
    this.all=[this.devices,this.bags,this.phones,this.shadows]
    for(const b of this.all){
      b.count=0
      b.frustumCulled=false
      b.instanceMatrix.setUsage(T.DynamicDrawUsage)
      group.add(b)
    }
    this.shadows.renderOrder=1
  }
  begin(){for(const b of this.all)b.count=0}
  add(rig:CommuterRig,move:Motion,model:number,world:T.Matrix4,lod:number){
    if(lod>2)return
    matrix.makeTranslation(0,.014,move.seat?.426:.027)
    this.shadows.setMatrixAt(this.shadows.count++,matrix.premultiply(world))
    if(lod===2)return
    if(move.phone){
      matrix.makeRotationX(.62).setPosition(rig.phone)
      this.devices.setMatrixAt(this.devices.count++,matrix.premultiply(world))
    }
    if(move.bag){
      matrix.makeRotationX(.14*move.pace*Math.cos(move.stride*2*Math.PI)).setPosition(rig.bag)
      this.bags.setColorAt(this.bags.count,color.setHex(fabric[Math.floor(move.seed*29)%fabric.length]))
      this.bags.setMatrixAt(this.bags.count++,matrix.premultiply(world))
    }
    if(move.seed<.18&&![2,4,7,10,12,14].includes(model)){
      rig.head(item)
      this.phones.setMatrixAt(this.phones.count++,matrix.multiplyMatrices(world,item))
    }
  }
  end(){for(const b of this.all)uploadInstances(b)}
  dispose(){
    for(const b of this.all){b.geometry.dispose();b.dispose()}
    this.finish.dispose()
    this.shade.map!.dispose()
    this.shade.dispose()
  }
}
