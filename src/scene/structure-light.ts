import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {StreetLamps} from './street-lamps.ts'
import {StreetLighting} from './street-lighting.ts'
import {softCore,sunTan} from './soft-shadows.ts'
import {WindowSpill} from './window-spill.ts'

// Keep the small, moving shadow map for the train, passengers and nearby
// rail detail. Static structures can share a much wider projection, even
// across turns of the head and the reflected views of the same platform.
const width=320,depth=512,layer=2
const half=width/2

// Raw depth, read without comparison so that a blocker search can
// estimate the penumbra (see soft-shadows.ts).
function depthMap(size:number){
  const texture=new T.DepthTexture(size,size)
  return new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:texture})
}

// The top view records the highest solid surface. Estimate the angle of
// the skyline in eight directions at three distances. For a horizontal
// receiver, sin²(elevation) is the cosine-weighted fraction below that
// horizon. Start beyond the contact shadows handled by screen-space AO.
// Pack 16 height samples (2 m apart) into four RGBA quadrants. This
// keeps the work off the main draw and allows different light on a deck,
// on the platform above it and on the pavement underneath both.
const skyField=/* glsl */`
  uniform highp sampler2D heights;
  varying vec2 uvField;
  vec4 horizon(vec2 p,vec2 stepUV,float distance,vec4 levels){
    float y=${depth}. * (.5-textureLod(heights,p+stepUV*distance,0.).r);
    vec4 h=max(vec4(0.),y-levels);
    return h*h/(h*h+distance*distance);
  }
  void main(){
    vec2 quadrant=floor(uvField);
    vec2 p=fract(uvField);
    vec4 levels=vec4(-16.,-8.,0.,8.)+2.*(quadrant.x+quadrant.y*2.)+.35;
    vec4 cover=vec4(0.);
    vec2 dir=vec2(.92387953,.38268343)/${width}.;
    const mat2 rotate=mat2(.70710678,.70710678,-.70710678,.70710678);
    for(int i=0;i<8;i++){
      vec4 a=horizon(p,dir,1.45,levels);
      vec4 b=horizon(p,dir,3.8,levels);
      vec4 c=horizon(p,dir,10.5,levels);
      // A roof seen only on the inner ring may be an overhang. Keep
      // some low-angle sky through its open sides. A continuous wall
      // or a broad deck still fills the outer rings.
      cover+=max(.64*a,max(.86*b,c));
      dir=rotate*dir;
    }
    gl_FragColor=cover*.125;
  }
`

// Access from both the standard Three materials and the custom building
// shader. The moving fade is inside the cached extent even just before a
// refresh. Position and normal are in the renderer's local world space.
export const structureShader=/* glsl */`
  ${softCore}
  uniform highp sampler2D structureDepth;
  uniform float structureSize;
  uniform sampler2D skyCover;
  uniform mat4 structureView;
  uniform vec3 coverOrigin,coverEye;
  uniform vec2 coverStrength;
  float structureRange(vec3 point){
    vec3 d=point-coverEye;
    return 1.-smoothstep(78.*78.,126.*126.,dot(d,d));
  }
  float structureSun(vec3 point,vec3 n,float fallback){
    float amount=coverStrength.x*structureRange(point);
    if(amount<=0.)return fallback;
    // Compare in the light's frame, using a geometric normal so that
    // rust, grout and normal maps can't move a cast shadow.
    vec2 texel=1./vec2(textureSize(structureDepth,0));
    vec3 q=(structureView*vec4(point+n*(${width}. * texel.x*1.22),1.)).xyz*.5+.5;
    q.z-=.047/${depth}.;
    // Receiver plane in the map, from two tangents of the face.
    vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0)));
    mat3 view=mat3(structureView)*.5;
    vec2 slope=softSlope(view*t,view*cross(n,t));
    float lit=orthoShadow(structureDepth,q,slope,structureSize*${depth}./${width}.,.9,.25,textureSize(structureDepth,0).x>1500);
    return mix(fallback,lit,amount);
  }
  float coverSlice(vec2 uv,float index){
    vec2 tile=vec2(mod(index,2.),mod(floor(.5*index),2.));
    vec4 values=textureLod(skyCover,(uv+tile)*.5,0.);
    return values[int(floor(index*.25))];
  }
  float structureSky(vec3 point,vec3 n){
    // Fade against the moving eye, never the snapped field origin.
    // Its last height sample is at +14 m, with up to 4 m of travel.
    float amount=coverStrength.y*structureRange(point)*(1.-smoothstep(6.,10.,point.y-coverEye.y));
    if(amount<=0.)return 0.;
    vec3 p=point-coverOrigin;
    // Sample out from the face to avoid mistaking its own walls for
    // neighbouring buildings. Upper surfaces fall back to open sky.
    vec2 uv=.5+(p.xz+n.xz*1.16)*vec2(1.,-1.)/${width}.;
    float y=clamp((p.y+.46*n.y)*.5+8.,0.,15.);
    float shade=mix(coverSlice(uv,floor(y)),coverSlice(uv,min(15.,floor(y)+1.)),fract(y));
    return shade*amount*(.8+.2*n.y);
  }
`

export class StructureLight{
  readonly lamps=new StreetLamps()
  readonly fixtures=new StreetLighting()
  readonly spill=new WindowSpill()
  readonly uniforms={
    structureDepth:new T.Uniform<T.DepthTexture|null>(null),
    structureView:new T.Uniform(new T.Matrix4()),
    structureSize:new T.Uniform(sunTan(1)),
    skyCover:new T.Uniform<T.Texture|null>(null),
    coverOrigin:new T.Uniform(new T.Vector3()),
    coverEye:new T.Uniform(new T.Vector3()),
    coverStrength:new T.Uniform(new T.Vector2())
  }
  // Only completed scenery batches can cast. Never cache a moving train,
  // pedestrian or a translucent window as part of a station canopy.
  readonly batches=new WeakSet<T.Object3D>()
  private camera=new T.OrthographicCamera(-half,half,half,-half,.1,depth+.1)
  private solid=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  private key=new T.Vector3()
  private sun?:T.WebGLRenderTarget
  private top?:T.WebGLRenderTarget
  private field?:T.WebGLRenderTarget
  private filter?:FullScreenQuad
  private marked:T.Mesh[]=[]

  private captureSun(r:T.WebGLRenderer,scene:T.Scene,eye:T.Vector3,sun:T.Vector3,size:number){
    // An interrupted capture must not leave a stale projection or a
    // disposed depth attachment marked as usable on the next frame.
    this.uniforms.structureDepth.value=null
    if(this.sun?.width!==size){
      this.sun?.dispose()
      this.sun=depthMap(size)
    }
    const camera=this.camera,step=width/size
    // Snap along both axes perpendicular to the light. Recentring the
    // map then leaves the texels of a fixed building exactly in place.
    const right=new T.Vector3(sun.z,0,-sun.x).normalize()
    if(!right.lengthSq())right.x=1
    const up=new T.Vector3().crossVectors(sun,right)
    const center=eye.clone()
    for(const axis of [right,up]){
      const x=center.dot(axis)
      center.addScaledVector(axis,Math.round(x/step)*step-x)
    }
    camera.position.copy(center).addScaledVector(sun,depth*.5+.1)
    camera.up.copy(up);camera.lookAt(center)
    r.setRenderTarget(this.sun)
    r.render(scene,camera)
    const u=this.uniforms
    u.structureSize.value=sunTan(sun.y)
    u.structureView.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    u.structureDepth.value=this.sun.depthTexture
    this.key.copy(sun)
  }

  private captureSky(r:T.WebGLRenderer,scene:T.Scene,eye:T.Vector3){
    this.uniforms.skyCover.value=null
    this.top??=depthMap(width*2)
    this.field??=new T.WebGLRenderTarget(width*2,width*2,{depthBuffer:false})
    this.filter??=new FullScreenQuad(new T.ShaderMaterial({
      uniforms:{heights:{value:this.top.depthTexture}},depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 uvField; void main(){uvField=uv*2.;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:skyField
    }))
    const camera=this.camera
    camera.up.set(0,0,-1)
    camera.position.copy(eye).y+=depth*.5+.1
    camera.lookAt(eye)
    r.setRenderTarget(this.top)
    r.render(scene,camera)
    r.setRenderTarget(this.field)
    this.filter.render(r)
    this.uniforms.skyCover.value=this.field.texture
  }

  update(r:T.WebGLRenderer,scene:T.Scene,eye:T.Vector3,sun:T.Vector3,direct:number,ambient:number,high:boolean,exterior=1){
    const u=this.uniforms
    u.coverStrength.value.set(direct,ambient)
    u.coverEye.value.copy(eye)
    this.lamps.uniforms.lampPower.value=this.lamps.power*exterior
    if(!direct&&!ambient)return
    const origin=u.coverOrigin.value
    const moved=Math.abs(eye.y-origin.y)>4||eye.distanceToSquared(origin)>26*26
    const size=high?2048:1280
    const refreshSun=direct>0&&(moved||!u.structureDepth.value||this.sun?.width!==size||this.key.dot(sun)<.999998)
    const refreshSky=ambient>0&&(moved||!u.skyCover.value)
    if(!refreshSun&&!refreshSky)return
    if(moved||!u.structureDepth.value&&!u.skyCover.value){
      origin.set(Math.round(eye.x),2*Math.round(eye.y/2),Math.round(eye.z))
      u.structureDepth.value=null;u.skyCover.value=null
    }
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    const auto=r.shadowMap.autoUpdate,dirty=r.shadowMap.needsUpdate,override=scene.overrideMaterial
    try{
      r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
      scene.overrideMaterial=this.solid
      this.camera.layers.set(layer)
      scene.traverseVisible(o=>{
        if(!(o instanceof T.Mesh)||!o.castShadow||!o.parent||!this.batches.has(o.parent))return
        if(o.material.transparent||o.material.alphaTest>0||o.material.name==='nyc-fastener'||o.layers.isEnabled(layer))return
        o.layers.enable(layer);this.marked.push(o)
      })
      if(refreshSun)this.captureSun(r,scene,origin,sun,size)
      if(refreshSky)this.captureSky(r,scene,origin)
    }finally{
      for(const o of this.marked)o.layers.disable(layer)
      this.marked.length=0
      scene.overrideMaterial=override
      r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=dirty
      r.setRenderTarget(previous,face,mip)
    }
  }

  // Free the outdoor buffers on a switch to Low. Preserve the uniform
  // objects already referenced by the compiled materials in this world.
  release(){
    this.sun?.dispose();this.top?.dispose();this.field?.dispose()
    this.sun=this.top=this.field=undefined
    this.filter?.material.dispose();this.filter?.dispose();this.filter=undefined
    this.uniforms.structureDepth.value=null;this.uniforms.skyCover.value=null
    this.uniforms.coverStrength.value.set(0,0)
  }

  dispose(){
    this.release()
    this.fixtures.dispose()
    this.lamps.uniforms.streetAtlas.value=null
    this.solid.dispose()
  }
}
