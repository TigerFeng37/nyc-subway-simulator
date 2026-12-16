import * as T from 'three'
import {unzip} from '../city.ts'
import {fitImage} from '../ios.ts'
import {CommuterRig,type Motion} from './commuter-rig.ts'
import {softenShadowBoundary} from './sun-shadow.ts'
import {CommuterItems,uploadInstances} from './commuter-items.ts'

type Body={rig:CommuterRig;geometry:T.BufferGeometry[]}
type Wardrobe={bodies:Body[];sheet:T.Texture}

// The source packs, fitting, joint order and precision live in
// scripts/nyc-stations/commuters.py and commuters.mjs. The four draw
// distances reuse the same vertex arrays with different index buffers.
export function readCommuters(data:ArrayBuffer):Body[]{
  const header=new Uint8Array(data,0,8)
  if(header[0]!==78||header[1]!==89||header[2]!==67||header[3]!==1||
    header[5]!==20||header[6]!==4)throw Error('Unrecognized commuter geometry')
  let p=8
  const bodies:Body[]=[]
  for(let i=0;i<header[4];i++){
    const [n,...sizes]=new Uint32Array(data,p,5);p+=20
    const rig=new CommuterRig(new Float32Array(data,p,60));p+=240
    const source=new Int16Array(data,p,n*3);p+=n*6
    const position=new T.BufferAttribute(Float32Array.from(source,x=>x/16384),3)
    const packed=new Int8Array(data,p,n*4);p+=n*4
    const normal=new T.InterleavedBuffer(packed,4)
    const uv=new T.BufferAttribute(new Uint16Array(data,p,n*2),2,true);p+=n*4
    const joints=new T.BufferAttribute(new Uint8Array(data,p,n*4),4);p+=n*4
    const weights=new T.BufferAttribute(new Uint8Array(data,p,n*4),4,true);p+=n*4
    rig.fitSeat(position.array as Float32Array,joints.array as Uint8Array,weights.array as Uint8Array,packed)
    const geometry=sizes.map(size=>{
      const mesh=new T.BufferGeometry()
      mesh.setAttribute('position',position)
      mesh.setAttribute('normal',new T.InterleavedBufferAttribute(normal,3,0,true))
      mesh.setAttribute('cloth',new T.InterleavedBufferAttribute(normal,1,3))
      mesh.setAttribute('uv',uv)
      mesh.setAttribute('joints',joints)
      mesh.setAttribute('weights',weights)
      mesh.setIndex(new T.BufferAttribute(new Uint16Array(data,p,size),1))
      p+=2*size
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.91,0),1.21)
      return mesh
    })
    bodies.push({rig,geometry})
    p=(p+3)&~3
  }
  if(p!==data.byteLength)throw Error('Commuter geometry length mismatch')
  return bodies
}

export async function loadCommuters():Promise<Wardrobe>{
  const [bodies,sheet]=await Promise.all([
    unzip(T.DefaultLoadingManager.resolveURL('/models/commuters.bin')).then(readCommuters),
    new T.TextureLoader().loadAsync('/models/commuters.webp')
  ])
  fitImage(sheet)
  sheet.colorSpace=T.SRGBColorSpace
  sheet.anisotropy=4
  return {bodies,sheet}
}

const skin=/* glsl */`
attribute vec4 joints, weights;
attribute float cloth;
uniform highp sampler2D people;
mat3x4 bone(float joint){
  ivec2 t = ivec2(int(joint) * 3, int(instanceColor.x));
  return mat3x4(texelFetch(people, t, 0),
    texelFetch(people, t+ivec2(1,0), 0),
    texelFetch(people, t+ivec2(2,0), 0));
}
mat3x4 pose(){
  mat3x4 p = bone(joints.x)*weights.x;
  if(weights.y>0.0) p += bone(joints.y)*weights.y;
  if(weights.z>0.0) p += bone(joints.z)*weights.z;
  if(weights.w>0.0) p += bone(joints.w)*weights.w;
  return p;
}
`
const tint=/* glsl */`
varying vec4 wardrobeColor;
varying float presence;
varying float saloonLight;
`
const look=/* glsl */`
  // Use garment luminance as the base of the dye, retaining weave,
  // lapels and folds. Eyes, hands and faces keep their original materials.
  vec3 base = diffuseColor.rgb;
  float value = dot(base,vec3(.26,.62,.12));
  diffuseColor.rgb = mix(base, value * wardrobeColor.rgb, wardrobeColor.a);
  if(presence<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>presence) discard;
`
// A still photo needs the same articulated pose as the GPU skinning pass.
// Copy only the requested row so the snapshot cannot mutate the live rig.
const poseSheets=new WeakMap<T.Material,T.DataTexture>()
export function snapshotPose(material:T.Material,row:number){
  const sheet=poseSheets.get(material)
  if(sheet)return (sheet.image.data as Float32Array).slice(row*256,(row+1)*256)
}

function surface(sheet:T.Texture,poses:T.DataTexture){
  const material=new T.MeshStandardMaterial({map:sheet,side:T.DoubleSide,alphaTest:.34,roughness:.91,metalness:0})
  poseSheets.set(material,poses)
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:sheet,alphaTest:.34,side:T.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.uniforms.people={value:poses}
    shader.vertexShader=skin+tint+shader.vertexShader
      .replace('#include <color_vertex>',`
        int piece = int(cloth);
        wardrobeColor = piece>0?texelFetch(people,ivec2(59+piece,int(instanceColor.x)),0):vec4(0.);
        presence = instanceColor.y;
        saloonLight = instanceColor.z;
      `)
      .replace('#include <beginnormal_vertex>','mat3x4 deform=pose(); vec3 objectNormal=vec4(normal,0.0)*deform;')
      .replace('#include <begin_vertex>','vec3 transformed=vec4(position,1.0)*deform;')
    shader.fragmentShader=tint+shader.fragmentShader.replace('#include <color_fragment>',look)
      .replace('#include <opaque_fragment>',`
        // The car's ceiling strips are emissive meshes. Approximate
        // their broad diffuse fill independently of the outside sun.
        outgoingLight = mix(outgoingLight,outgoingLight*.42 + diffuseColor.rgb*(.49+.15*normal.y),saloonLight);
        #include <opaque_fragment>
      `)
  }
  depth.onBeforeCompile=shader=>{
    shader.uniforms.people={value:poses}
    shader.vertexShader=skin+shader.vertexShader
      .replace('#include <begin_vertex>','vec3 transformed=vec4(position,1.)*pose();')
  }
  softenShadowBoundary(material)
  return {material,depth}
}

// Linear RGB dye strengths, relative to each garment's luminance.
const coats=[
  [.38,.59,.88],[.64,.64,.66],[.17,.21,.26],[.54,.29,.23],[.43,.56,.4],
  [1.18,.28,.19],[.24,.55,.59],[1.7,1.34,.93],[.78,1.08,1.48],[.22,.31,.51],
  [.39,.48,.49],[.18,.18,.21],[1.47,.78,.21],[.68,.39,.53],[.79,.9,.91],[.33,.17,.22]
]
const pants=[[.36,.42,.57],[.52,.58,.62],[.21,.22,.26],[.93,.7,.48],[.35,.43,.63],[.29,.32,.34]]
const hair=[[.52,.35,.23],[.2,.17,.17],[.82,.55,.32],[.46,.37,.31],[.31,.26,.19],[1.23,1.12,.98]]
export type Appearance={model:number;coat:number;pants:number;hair:number}
const color=new T.Color()
type Batch=T.InstancedMesh<T.BufferGeometry,T.MeshStandardMaterial>

export class CommuterModels{
  readonly group=new T.Group()
  private batches:(Batch|undefined)[]=[]
  private data:Float32Array
  private poses:T.DataTexture
  private surface:ReturnType<typeof surface>
  private library:Wardrobe
  private max:number
  private count=0
  private items:CommuterItems
  constructor(library:Wardrobe,capacity=256){
    this.library=library
    this.max=capacity
    this.data=new Float32Array(this.max*256)
    this.poses=new T.DataTexture(this.data,64,this.max,T.RGBAFormat,T.FloatType)
    this.surface=surface(library.sheet,this.poses)
    this.items=new CommuterItems(this.group,capacity)
    this.group.name='Commuters'
  }
  prepare(renderer:T.WebGLRenderer){
    // The film precompiles the scene before departure. A single empty
    // batch supplies the shared skinning program even at an empty stop.
    const representative=this.batches[3]??this.create(3,0,3)
    representative.visible=representative.count>0
    renderer.initTexture(this.library.sheet)
  }
  private create(key:number,model:number,lod:number){
    const mesh=new T.InstancedMesh(this.library.bodies[model].geometry[lod],this.surface.material,this.max)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*this.max),3).setUsage(T.DynamicDrawUsage)
    mesh.name='Commuter '+model+' / '+lod
    mesh.count=0
    mesh.frustumCulled=false
    mesh.castShadow=lod<=1
    mesh.receiveShadow=true
    mesh.customDepthMaterial=this.surface.depth
    this.group.add(mesh)
    this.batches[key]=mesh
    return mesh
  }
  begin(){
    this.items.begin()
    for(const b of this.batches)if(b)b.count=0
    this.count=0
  }
  draw(a:Appearance,motion:Motion,time:number,matrix:T.Matrix4,lod:number,alpha=1,cabin=0){
    if(this.count>=this.max)return
    const rig=this.library.bodies[a.model].rig
    const row=this.count++
    rig.pose(this.data,row,motion,time)
    let i=row*256+240
    const dye=(rgb:number[],amount:number)=>{
      this.data[i++]=rgb[0];this.data[i++]=rgb[1];this.data[i++]=rgb[2];this.data[i++]=amount
    }
    dye(hair[a.hair%hair.length],.73)
    dye(coats[a.coat%coats.length],a.coat%7===0?.19:.88)
    dye(pants[a.pants%pants.length],.69)
    dye(pants[(a.coat+a.hair)%pants.length],.33)
    const key=4*a.model+lod,mesh=this.batches[key]??this.create(key,a.model,lod)
    mesh.setColorAt(mesh.count,color.setRGB(row,alpha,cabin))
    mesh.setMatrixAt(mesh.count++,matrix)
    this.items.add(rig,motion,a.model,matrix,lod)
    return rig
  }
  end(){
    this.items.end()
    for(const b of this.batches)if(b)uploadInstances(b)
    // Three r187 DataTexture updateRanges only supports height=1 single-row
    // sub-uploads, so one full upload avoids N texSubImage2D calls per frame.
    if(this.count)this.poses.needsUpdate=true
  }
  dispose(){
    this.group.removeFromParent()
    this.items.dispose()
    for(const b of this.batches)b?.dispose()
    for(const {geometry} of this.library.bodies)for(const g of geometry)g.dispose()
    this.library.sheet.dispose()
    this.surface.material.dispose()
    this.surface.depth.dispose()
    this.poses.dispose()
  }
}
