import * as T from 'three'
import type {CityHorizon} from './city-horizon.ts'
import {reflectedCamera} from './reflections.ts'

// A planar mirror's image is parameterised by the direction from the
// reflected eye. Using the actual normal keeps bumps, curved trim and
// rippled sheet metal in the reflection. Fade to the filtered environment
// off the edge of the image, including when a ray points behind the eye.
export const projectedReflection=/* glsl */`
  #ifdef USE_ANISOTROPY
    // Derivative of R=2(N.V)N-V for a tilt toward the rough axis.
    // Integrate the excess width along that direction. The mip handles
    // the narrower, isotropic part of the lobe.
    vec3 brushSpread(vec3 n,vec3 v,vec3 t,float excess){
      return (dot(n,v)*t+dot(t,v)*n)*excess*.84;
    }
  #endif
  vec3 reflectedRadiance(sampler2D image,mat4 projection,vec3 ray,float rough,vec3 base,vec3 spread){
    vec4 hit=projection*vec4(ray,0.);
    if(hit.w<=.001)return base;
    vec2 uv=hit.xy/hit.w*.5+.5;
    float border=max(abs(uv.x-.5),abs(uv.y-.5));
    if(border>=.5)return base;
    // Roughness is an angular spread. Convert it to a mip level using
    // the focal length in pixels, independent of resolution and FOV.
    float pixels=float(textureSize(image,0).y)*length(vec3(projection[0][1],projection[1][1],projection[2][1]));
    float lod=log2(1.+rough*rough*pixels*.34);
    vec3 light=textureLod(image,uv,lod).rgb;
    #ifdef USE_ANISOTROPY
      vec4 tilt=projection*vec4(spread,0.);
      vec2 duv=(tilt.xy-hit.xy*(tilt.w/hit.w))*(.5/hit.w);
      light=.5*light+.25*(textureLod(image,uv+duv,lod).rgb+textureLod(image,uv-duv,lod).rgb);
    #endif
    return mix(light,base,smoothstep(.42,.5,border));
  }
`

// Replace the near clip plane with the mirror, in the reflected eye's
// coordinates. The ordinary xy/w projection stays valid for sampling.
// A column between the virtual eye and the sheet must not appear in it.
const plane=new T.Plane(),corner=new T.Vector4()
export function clipMirror(camera:T.PerspectiveCamera,normal:T.Vector3,height:number){
  plane.set(normal,-height).applyMatrix4(camera.matrixWorldInverse)
  const n=plane.normal
  corner.set(Math.sign(n.x),Math.sign(n.y),1,1).applyMatrix4(camera.projectionMatrixInverse)
  const reach=n.x*corner.x+n.y*corner.y+n.z*corner.z+plane.constant*corner.w
  if(reach<.002)return false
  const k=2/reach,p=camera.projectionMatrix.elements
  p[2]=n.x*k;p[6]=n.y*k;p[10]=n.z*k+1;p[14]=plane.constant*k
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  return true
}

// Reflect only nearby track, station and rolling stock. Using a camera
// layer keeps all their original transforms, textures and light sources,
// without duplicating or reparenting the streamed geometry.
const layer=1
export class RailReflection{
  readonly projection=new T.Uniform(new T.Matrix4())
  readonly texture=new T.Uniform<T.Texture|null>(null)
  readonly normal=new T.Uniform(new T.Vector3())
  readonly height=new T.Uniform(0)
  readonly enabled=new T.Uniform(false)
  readonly depth=new T.Uniform<T.DepthTexture|null>(null)
  readonly shift=new T.Uniform(new T.Vector3())
  private readonly track:boolean
  private target?:T.WebGLRenderTarget
  private camera=new T.PerspectiveCamera(70,1,.08,2410)
  private last=-Infinity
  private position=new T.Vector3()
  private aim=new T.Quaternion()
  private cityClip=new T.Vector4()
  private fov=0
  private order=0
  private static nextOrder=0
  constructor(kind:'train'|'ground'='train'){
    this.track=kind==='ground'
  }
  get hasTarget(){return !!this.target}
  get capturedAt(){return this.last}
  get captureOrder(){return this.order}
  private marked:T.Object3D[]=[]
  private mark=(o:T.Object3D)=>{
    // A section contains thousands of sub-pixel bolts and clips, all
    // below the running surface. Keep the continuous rail and trackbed.
    if(o instanceof T.Mesh&&o.material.name==='nyc-fastener')return
    if((o instanceof T.Mesh||o instanceof T.Light)&&!o.layers.isEnabled(layer)){
      this.marked.push(o)
      o.layers.enable(layer)
    }
  }
  reset(){
    this.enabled.value=false
    // WebGL forbids binding an attachment to a sampler, even if the
    // branch that samples it is disabled during this render.
    this.texture.value=null
    this.depth.value=null
    this.shift.value.setScalar(0)
  }
  // A rail highlight is much softer than a window reflection. Reproject
  // small movements from the last depth image while the train rolls.
  // Train mirrors tolerate tiny car sway, and can defer one frame when
  // alternating two active 768px views during smooth motion.
  private reuse(eye:T.PerspectiveCamera,normal:T.Vector3,height:number,defer:boolean){
    if(!this.track){
      const aim=defer?.995:.9994,move=defer?2.5:.08,plane=defer?2.5:.02,tilt=defer?.995:.9998
      return Math.abs(this.aim.dot(eye.quaternion))>aim&&
        eye.position.distanceToSquared(this.position)<=move*move&&
        Math.abs(height-this.height.value)<=plane&&
        normal.dot(this.normal.value)>=tilt
    }
    if(Math.abs(this.aim.dot(eye.quaternion))<=.9994||
       eye.position.distanceToSquared(this.position)>.9*.9||
       normal.dot(this.normal.value)<.99999)return false
    const distance=normal.dot(eye.position)-height
    if(Math.abs(distance-(this.normal.value.dot(eye.position)-this.height.value))>.018)return false
    this.shift.value.copy(eye.position).addScaledVector(normal,-2*distance)
      .sub(this.camera.position).divideScalar(this.camera.projectionMatrix.elements[14])
    return true
  }
  capture(r:T.WebGLRenderer,eye:T.PerspectiveCamera,scene:T.Scene,objects:T.Object3D[],
          normal:T.Vector3,height:number,size:number,city?:CityHorizon['mirror'],now=performance.now(),defer=false){
    this.reset()
    const {camera}=this
    const width=Math.max(1,Math.round(size*Math.min(1,eye.aspect)))
    const h=Math.max(1,Math.round(size*Math.min(1,1/eye.aspect)))
    // World-space rays reproject a small in-place turn exactly. Refresh
    // stationary views for moving trains and people. Never reuse after
    // a change of lens, output size or a failed draw.
    if(this.target&&now>=this.last&&now-this.last<80&&this.target.width===width&&this.target.height===h&&
       this.fov===eye.fov&&this.reuse(eye,normal,height,defer)){
      this.texture.value=this.target.texture
      this.depth.value=this.target.depthTexture
      this.enabled.value=true
      return false
    }
    this.last=-Infinity
    this.order=0
    reflectedCamera(camera,eye,normal,height)
    camera.layers.set(layer)
    if(!clipMirror(camera,normal,height+.012))return false
    if(!this.target)this.target=new T.WebGLRenderTarget(width,h,{
      type:r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
      minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
      depthTexture:this.track?new T.DepthTexture(width,h,T.UnsignedIntType):null
    })
    const target=this.target
    target.setSize(width,h)
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    const shadows=r.shadowMap.autoUpdate,dirty=r.shadowMap.needsUpdate
    const parent=city?.parent
    if(city)this.cityClip.copy(city.material.uniforms.reflectingPlane.value)
    try{
      r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
      for(const o of scene.children)if(o instanceof T.Light)this.mark(o)
      for(const o of objects)o.traverseVisible(this.mark)
      if(city){
        this.mark(city)
        if(parent!==scene)scene.add(city)
        city.material.uniforms.reflectingPlane.value.set(normal.x,normal.y,normal.z,-height)
      }
      r.setRenderTarget(target)
      r.render(scene,camera)
      this.projection.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      this.normal.value.copy(normal)
      this.height.value=height
      this.texture.value=target.texture
      this.depth.value=target.depthTexture
      this.enabled.value=true
      this.position.copy(eye.position)
      this.aim.copy(eye.quaternion)
      this.fov=eye.fov
      this.last=now
      this.order=++RailReflection.nextOrder
      return true
    }finally{
      if(city){
        city.material.uniforms.reflectingPlane.value.copy(this.cityClip)
        if(parent!==scene){
          city.removeFromParent()
          parent?.add(city)
        }
      }
      for(const o of this.marked)o.layers.disable(layer)
      this.marked.length=0
      r.shadowMap.autoUpdate=shadows;r.shadowMap.needsUpdate=dirty
      r.setRenderTarget(previous,face,mip)
    }
  }
  dispose(){
    this.reset()
    this.last=-Infinity
    this.order=0
    this.target?.dispose()
    this.target=undefined
  }
}
