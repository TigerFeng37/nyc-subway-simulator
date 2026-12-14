import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {random} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {person} from './commuter-platform.ts'
import type {PlaceActor} from './commuter-car.ts'
import {ferryCourse,type FerryReach} from './nyc-ferry-course.ts'
import {FerryMesh} from './ferry-mesh.ts'
import {ferryHull} from './nyc-ferry-hull.ts'
import {ferryDeck,seatX,seatZ} from './nyc-ferry-deck.ts'
import {ferryMarks,ferryPaint,vessels} from './nyc-ferry-paint.ts'

function build(){
  const mesh=new FerryMesh()
  ferryHull(mesh)
  ferryDeck(mesh)
  return mesh.build()
}

function riders(seed:number){
  const rng=random(seed)
  const seats=[]
  for(const z of seatZ)for(const x of seatX){
    if(rng()>.38)continue
    seats.push({rider:person(rng,Math.floor(16*rng()),.457),
      local:new T.Matrix4().makeRotationY(Math.PI).setPosition(x,4.455,z)})
  }
  return seats
}

const here=new T.Vector3(),past=new T.Vector3(),world=new T.Matrix4()
type Origin={x:number,y:number,z:number}

// One set of geometry and markings for the pair. The sites share the
// simulator water material. Only the active site may supply its wake data.
export class FerryTraffic{
  private hull=build()
  private atlas:T.Texture
  private boats:{mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,controls:T.Vector3,
    seats:ReturnType<typeof riders>}[]=[]
  private track
  private origin:Origin
  private reach:FerryReach
  private water:T.ShaderMaterial
  private motion=[new T.Vector4(),new T.Vector4()]
  private bends=[new T.Vector4(),new T.Vector4()]
  constructor(reach:FerryReach,origin:Origin,kit:Surfaces,water:T.ShaderMaterial,parent:T.Object3D){
    this.reach=reach;this.origin=origin;this.water=water
    this.track=ferryCourse(reach)
    this.atlas=ferryMarks(reach)
    for(const [i,name] of vessels[reach].entries()){
      const controls=new T.Vector3(0,0,i)
      const mesh=new T.Mesh(this.hull,ferryPaint(kit,this.atlas,controls))
      mesh.name=reach==='coney'?'Coney Island ferry':'East River ferry'
      mesh.userData.vessel=name
      mesh.receiveShadow=true
      parent.add(mesh)
      this.boats.push({mesh,controls,seats:riders(16019+i)})
    }
    if(!water.defines.RIVER_FERRIES){
      water.defines.RIVER_FERRIES=1
      water.uniforms.ferries={value:this.motion}
      water.uniforms.ferryBends={value:this.bends}
      water.needsUpdate=true
    }
  }
  set visible(value:boolean){
    for(const {mesh} of this.boats)mesh.visible=value
  }
  update(seconds:number,night:number){
    const {origin,water,track,reach}=this
    water.uniforms.ferries.value=this.motion
    water.uniforms.ferryBends.value=this.bends
    const sea=reach==='coney'
    for(const [i,{mesh,controls}] of this.boats.entries()){
      const t=seconds+(sea?10.8:0)+i*track.period*(sea?.438:.266)
      track.position(t,here)
      track.position(t-.01,past)
      const dx=100*(here.x-past.x),dz=100*(here.z-past.z),speed=Math.hypot(dx,dz)
      const x=origin.x+here.x,z=origin.z+here.z
      this.motion[i].set(x,z,dx,dz)
      // Signed transverse offsets of the wake at four ages. Sampling
      // the track also works immediately after seeking or unpausing.
      const bend=this.bends[i]
      for(let j=0;j<4;j++){
        track.position(t-4*(j+1),past)
        bend.setComponent(j,((past.z-here.z)*dx-(past.x-here.x)*dz)/speed)
      }
      const wave=sea?1.46:1
      const heave=.049*Math.sin(t*1.54)+.025*Math.sin(t*2.31)
      const trim=.0011*speed+.0042*wave*Math.sin(t*1.41+.3)
      const heel=.0082*wave*Math.cos(t*1.84)+.0043*Math.sin(t*.62)+.0019*bend.x
      mesh.position.set(x,origin.y+wave*heave,z)
      mesh.rotation.set(trim,Math.atan2(-dx,-dz),heel,'YXZ')
      controls.set((t%2.5)*Math.PI*.8,smoothstep(.14,.83,night),i)
    }
  }
  passengers(eye:T.Vector3,paint:PlaceActor){
    for(const {mesh,seats} of this.boats){
      if(mesh.position.distanceToSquared(eye)>165*165)continue
      mesh.updateMatrix()
      for(const {local,rider} of seats)paint(rider,world.multiplyMatrices(mesh.matrix,local))
    }
  }
  dispose(){
    for(const {mesh} of this.boats){mesh.removeFromParent();mesh.material.dispose()}
    this.hull.dispose();this.atlas.dispose()
  }
}
