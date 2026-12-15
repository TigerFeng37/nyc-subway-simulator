import * as T from 'three'
import {softCore,sunTan} from './soft-shadows.ts'

// A small sun shadow map around the eye inside the occupied train car.
// The 68 m view map has 3 cm texels and a 1.4 cm normal bias, so a panel
// that stands 3 cm off a wall casts nothing. This 6 m map has 6 mm
// texels and a few millimetres of bias. Only the car's own casters are
// drawn, once per frame, and receivers inside it use the same
// contact-hardening filter as the sun, fading into the wide map over the
// outer 15% of the box.
const half=3,depth=30,layer=7

// Fixed to the car: the box is snapped to texels in the car's own frame,
// so fittings don't crawl as the train moves or turns.
export const nearSunShader=/* glsl */`
  ${softCore}
  uniform highp sampler2D nearSunDepth;
  uniform mat4 nearSunView;
  uniform vec3 nearSunParams;
  // Cheap part, evaluated once per fragment: how much the cabin map governs this point.
  float nearSunWeight(vec3 point,vec3 n){
    if(nearSunParams.x<=0.)return 0.;
    vec3 q=(nearSunView*vec4(point+n*.003,1.)).xyz*.5+.5;
    vec3 e=abs(q-.5);
    return nearSunParams.x*(1.-smoothstep(.425,.5,max(max(e.x,e.y),e.z)));
  }
  // The filter itself: only for fragments that face the sun and have weight.
  float nearSunLit(vec3 point,vec3 n){
    vec3 q=(nearSunView*vec4(point+n*.003,1.)).xyz*.5+.5;
    q.z-=.004/${depth}.;
    vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0)));
    mat3 view=mat3(nearSunView)*.5;
    return orthoShadow(nearSunDepth,q,softSlope(view*t,view*cross(n,t)),nearSunParams.y,1.3,.12,nearSunParams.z>.5);
  }
`
// Evaluated once per fragment, ahead of the light loop. The shared chunk
// carries it behind NEAR_SUN, which a material defines when it also
// declares nearSunShader (see softenShadowBoundary).
const nearSunSetup=`
#ifdef NEAR_SUN
  vec3 nearPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec3 nearFace=nonPerturbedNormal*mat3(viewMatrix);
  float nearW=nearSunWeight(nearPoint,nearFace);
#endif
`
// A face turned away from a light (N.L <= 0) receives nothing from it, whatever its shadow
// says, so the filter is skipped: the call stays (its screen derivatives need every pixel of
// a quad) but gets a shadow intensity of zero. A clearcoat has its own normal: keep it exact.
export const facing=`
  float shadowFacing=1.;
#ifndef USE_CLEARCOAT
  shadowFacing=dot( geometryNormal, directLight.direction )>0.?1.:0.;
#endif
`
// Wrap the directional shadow lookup of lights_fragment_begin.
export function nearSunBlend(chunk:string){
  let hit=false
  const out=nearSunSetup+chunk.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap\[ i \][^\n]*?\)) : 1\.0;/,(_,raw:string)=>{
    hit=true
    const call=raw.replace('directionalLightShadow.shadowIntensity,','directionalLightShadow.shadowIntensity*shadowFacing,')
    return `
  if( directLight.visible && receiveShadow ){
    ${facing}
    float sunShadow;
#ifdef NEAR_SUN
    float nearL=1.;
    if(nearW>0.&&shadowFacing>0.)nearL=nearSunLit(nearPoint,nearFace);
    sunShadow=nearL;
    if(nearW<.999)sunShadow=mix(${call},nearL,nearW);
#else
    sunShadow=${call};
#endif
    directLight.color*=sunShadow;
  }
  `
  })
  if(!hit)throw new Error('near-sun: directional getShadow call not found in lights_fragment_begin')
  return out
}

function depthMap(size:number){
  return new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:new T.DepthTexture(size,size)})
}

/** Is the eye inside this car's body? (dimensions from the train fleet) */
export function insideCar(car:T.Object3D,eye:T.Vector3,f:{width:number,length:number,height:number,floor:number}){
  const local=car.worldToLocal(inside.copy(eye))
  return Math.abs(local.x)<f.width/2&&Math.abs(local.z)<f.length/2&&local.y>f.floor&&local.y<f.height
}
const inside=new T.Vector3()

export class NearSun{
  readonly uniforms={
    nearSunDepth:new T.Uniform<T.DepthTexture|null>(null),
    nearSunView:new T.Uniform(new T.Matrix4()),
    nearSunParams:new T.Uniform(new T.Vector3())
  }
  private camera=new T.OrthographicCamera(-half,half,half,-half,.1,depth+.1)
  private solid=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  // A scene whose child list points at the car without reparenting it.
  private proxy=new T.Scene()
  private target?:T.WebGLRenderTarget
  private casters:T.Mesh[]=[]
  private owner?:T.Object3D
  private age=0
  private pose=new T.Matrix4()
  private inverse=new T.Matrix4()
  private v=[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()]

  // The opaque casters of the car. Their castShadow flags change only as
  // the viewer moves between cars, so the list is kept for a while.
  private collect(car:T.Object3D){
    for(const o of this.casters)o.layers.disable(layer)
    this.casters.length=0
    car.traverseVisible(o=>{
      if(!(o instanceof T.Mesh)||!o.castShadow)return
      const m=o.material as T.Material
      if(m.transparent||m.alphaTest>0)return
      o.layers.enable(layer);this.casters.push(o)
    })
    this.owner=car;this.age=0
  }

  /** car: the occupied car, or undefined outside one. strength: 0..1. */
  update(r:T.WebGLRenderer,car:T.Object3D|undefined,eye:T.Vector3,sun:T.Vector3,strength:number,high:boolean){
    const u=this.uniforms,p=u.nearSunParams.value
    if(!car||strength<=0){p.x=0;return}
    const size=high?1024:512
    if(this.target?.width!==size){
      this.target?.dispose()
      this.target=depthMap(size)
    }
    if(this.owner!==car||++this.age>20)this.collect(car)
    // The car's parts still carry last frame's world matrices, which agree
    // with car.matrixWorld. Draw with those, and map this frame's world
    // points into the car's frame with its pose for this frame.
    const stored=car.matrixWorld
    car.updateMatrix()
    this.pose.copy(car.parent?.matrixWorld??this.inverse.identity()).multiply(car.matrix)
    this.inverse.copy(this.pose).invert()
    const [right,up,centre,dir]=this.v
    dir.copy(sun).transformDirection(this.inverse)
    right.set(dir.z,0,-dir.x)
    if(!right.normalize().lengthSq())right.x=1
    up.crossVectors(dir,right)
    centre.copy(eye).applyMatrix4(this.inverse)
    const step=2*half/size
    for(const axis of [right,up]){
      const x=centre.dot(axis)
      centre.addScaledVector(axis,Math.round(x/step)*step-x)
    }
    // Camera in the stored frame: the same local box.
    const camera=this.camera
    centre.applyMatrix4(stored)
    camera.up.copy(up).transformDirection(stored)
    camera.position.copy(centre).addScaledVector(dir.transformDirection(stored),depth*.5+.1)
    camera.lookAt(centre)
    camera.layers.set(layer)

    this.proxy.children=[car]
    this.proxy.matrixWorldAutoUpdate=false
    this.proxy.overrideMaterial=this.solid
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    const auto=r.shadowMap.autoUpdate,dirty=r.shadowMap.needsUpdate
    try{
      r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
      r.setRenderTarget(this.target)
      r.render(this.proxy,camera)
    }finally{
      this.proxy.children=[]
      r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=dirty
      r.setRenderTarget(previous,face,mip)
    }
    // world (this frame) -> car frame -> stored frame -> light clip space
    u.nearSunView.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      .multiply(stored).multiply(this.inverse)
    u.nearSunDepth.value=this.target.depthTexture
    p.set(strength,sunTan(sun.y)*depth/(2*half),high?1:0)
  }

  dispose(){for(const o of this.casters)o.layers.disable(layer);this.casters.length=0;this.owner=undefined;this.target?.dispose();this.target=undefined;this.uniforms.nearSunDepth.value=null;this.uniforms.nearSunParams.value.x=0}
}
export const nearSun=new NearSun()
