import * as T from 'three'
import type {CityHorizon} from './city-horizon.ts'

// Reflect a pinhole camera in a plane. Mirroring its forward AND up axes
// keeps the film upright as the eye pitches over the water or rolls on a
// curve. The projection is also used to reproject the rippled rays.
const direction=new T.Vector3()
export function reflectedCamera(out:T.PerspectiveCamera,eye:T.PerspectiveCamera,n:T.Vector3,height:number){
  out.position.copy(eye.position).addScaledVector(n,2*(height-eye.position.dot(n)))
  out.up.set(0,1,0).applyQuaternion(eye.quaternion).reflect(n)
  direction.set(0,0,-1).applyQuaternion(eye.quaternion).reflect(n)
  out.lookAt(direction.add(out.position))
  out.fov=Math.min(124,eye.fov+19)
  out.aspect=eye.aspect
  out.updateProjectionMatrix()
  out.updateMatrixWorld()
}

// The reflected scene consists of one instanced city draw, and, for
// water, one silhouetted bridge draw. Alpha means a ray hit solid scenery.
// Gaps and the sky still come from the filtered daylight environment.
export class CityReflection{
  readonly projection=new T.Uniform(new T.Matrix4())
  readonly texture=new T.Uniform<T.Texture|null>(null)
  readonly normal=new T.Uniform(new T.Vector3())
  readonly height=new T.Uniform(0)
  readonly enabled=new T.Uniform(false)
  private target:T.WebGLRenderTarget
  private scene=new T.Scene()
  private camera=new T.PerspectiveCamera(70,1,.12,2410)
  private clear=new T.Color()
  private sun=new T.Vector3()
  private check=new T.Matrix4()
  private count=-1
  constructor(width:number){
    this.target=new T.WebGLRenderTarget(width,Math.round(width*.5625),{
      minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:true
    })
  }
  capture(r:T.WebGLRenderer,eye:T.PerspectiveCamera,fog:T.Scene['fog'],mirror:CityHorizon['mirror'],
    normal:T.Vector3,height:number,shore?:T.InstancedMesh){
    const {scene,camera,target}=this
    reflectedCamera(camera,eye,normal,height)
    this.check.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const {reflectingPlane,sun}=mirror.material.uniforms
    if(this.check.equals(this.projection.value)&&this.sun.distanceToSquared(sun.value)<.000002&&
      this.count===mirror.geometry.instanceCount&&this.normal.value.equals(normal)&&this.height.value===height){
      this.enabled.value=true
      return
    }
    this.enabled.value=false
    this.count=-1
    const previous=r.getRenderTarget(),alpha=r.getClearAlpha()
    const face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    r.getClearColor(this.clear)
    try{
      scene.fog=fog
      scene.add(mirror)
      if(shore)scene.add(shore)
      reflectingPlane.value.set(normal.x,normal.y,normal.z,-height)
      r.setClearColor(0,0)
      r.setRenderTarget(target)
      r.render(scene,camera)
      this.projection.value.copy(this.check)
      this.sun.copy(sun.value)
      this.count=mirror.geometry.instanceCount
      this.normal.value.copy(normal)
      this.height.value=height
      this.texture.value=target.texture
      this.enabled.value=true
    }finally{
      scene.clear()
      reflectingPlane.value.set(0,0,0,1)
      r.setRenderTarget(previous,face,mip)
      r.setClearColor(this.clear,alpha)
    }
  }
  dispose(){
    this.texture.value=null
    this.target.dispose()
  }
}

// Keep just the larger bridge members, quays and promenade lights. The
// matrices already include their true bearings, slopes and heights.
export function shoreSilhouette(group:T.Group,uniforms:CityHorizon['mirror']['material']['uniforms']){
  const poses:T.Matrix4[]=[],colors:T.Color[]=[]
  const scale=new T.Vector3(),pose=new T.Matrix4(),color=new T.Color()
  for(const mesh of group.children){
    if(!(mesh instanceof T.InstancedMesh)||!mesh.instanceColor)continue
    if(mesh.instanceMatrix.usage===T.DynamicDrawUsage||mesh.geometry instanceof T.PlaneGeometry&&mesh.material.name!=='bridge-lamps')continue
    const lamp=mesh.material.name==='strip'||mesh.material.name==='bridge-lamps'
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,pose)
      scale.setFromMatrixScale(pose)
      if(!lamp&&(Math.max(scale.x,scale.y,scale.z)<2.7||scale.x*scale.y*scale.z<.75))continue
      mesh.getColorAt(i,color)
      if(lamp){color.multiplyScalar(4);pose.scale(scale.set(4.2,2.6,4.2))}
      poses.push(pose.clone());colors.push(color.clone())
    }
  }
  if(!poses.length)return
  const material=new T.ShaderMaterial({uniforms,vertexShader:`
    uniform float daylight,night;
    varying vec3 shade;
    void main(){
      vec4 world=instanceMatrix*vec4(position,1.);
      if(instanceColor.r>1.&&night<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
      shade=instanceColor.r>1.?instanceColor*vec3(.195,.142,.112)*night:instanceColor*mix(.036,.59,daylight);
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,fragmentShader:`
    varying vec3 shade;
    void main(){gl_FragColor=vec4(shade,1.);}`})
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,poses.length)
  for(let i=0;i<poses.length;i++){
    mesh.setMatrixAt(i,poses[i]);mesh.setColorAt(i,colors[i])
  }
  mesh.frustumCulled=false
  return mesh
}
