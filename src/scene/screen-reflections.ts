import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {polishedPaving} from './ground-reflection.ts'

// Roughness, normal and grazing reflectance, brush stretch. These weights
// replace part of the existing probe response only where a ray finds a
// surface. Keep a light touch on vinyl and stone.
const finishes={
  steel:new T.Vector4(.235,.22,.43,2.15),
  chrome:new T.Vector4(.13,.29,.42,0),
  glass:new T.Vector4(.056,.178,.49,0),
  floor:new T.Vector4(.30,.057,.16,0),
  gel:new T.Vector4(.19,.055,.19,0),
  paving:new T.Vector4(.31,.038,.13,0)
}
function finish(mesh:T.Mesh){
  if(Array.isArray(mesh.material)||!mesh.material.visible)return
  const name=mesh.material.name,geometry=mesh.geometry
  if(name==='glass'&&geometry.hasAttribute('panelPosition'))return finishes.glass
  if(name==='steel'||name==='chrome'||name==='floor'||name==='gel')
    return geometry.hasAttribute('saloonLight')?finishes[name]:undefined
  if(polishedPaving(name))return finishes.paving
}

const vertex=/* glsl */`
  varying vec3 eyePos,eyeNormal,up;
  void main(){
    eyePos=(modelViewMatrix*vec4(position,1.)).xyz;
    eyeNormal=normalMatrix*normal;
    up=modelViewMatrix[1].xyz;
    gl_Position=projectionMatrix*vec4(eyePos,1.);
  }
`

const trace=/* glsl */`
  uniform highp sampler2D zMap;
  uniform sampler2D colour;
  uniform vec2 planes,focus;
  uniform vec4 response;
  varying vec3 eyePos,eyeNormal,up;

  float sceneZ(vec2 tc){
    float z=textureLod(zMap,tc,0.).r;
    return planes.x/((1.-z)+z*(planes.x/planes.y));
  }

  // Parameterise the projected ray by distance / depth. UV advances
  // linearly in that parameter while reciprocal depth interpolates
  // exactly, even when tracing back towards the camera from a window.
  vec4 screenHit(vec3 p,vec3 ray,vec3 n){
    float depth=-p.z;
    vec2 slope=p.xy/depth;
    vec2 uv=.5+slope*focus;
    vec2 dir=(ray.xy+slope*ray.z)*focus;
    vec2 toEdge=abs(step(vec2(0.),dir)-uv)/max(abs(dir),vec2(.00001));
    float farT=min(8./max(.04,depth-8.*ray.z),min(toEdge.x,toEdge.y));
    float span=length(dir*vec2(textureSize(zMap,0)))*farT;
    if(span<5.)return vec4(0.);
    float steps=clamp(span*.18,6.,32.);
    float a=0.;
    for(int i=0;i<32;i++){
      float u=(float(i)+.65)/steps;
      if(u>1.)break;
      float b=farT*mix(2.5/span,1.,u*(.42+.58*u));
      float rayZ=depth/(1.+b*ray.z);
      if(rayZ>sceneZ(uv+b*dir)+.002){
        // Refine the first crossing. Reject large depth jumps at an
        // occluder's silhouette instead of reflecting through the edge.
        for(int j=0;j<5;j++){
          float c=.5*(a+b);
          if(depth/(1.+c*ray.z)>sceneZ(uv+c*dir))b=c;
          else a=c;
        }
        vec2 hit=uv+b*dir;
        float seen=sceneZ(hit);
        float dz=abs(depth/(1.+b*ray.z)-seen);
        float distance=b*seen;
        vec3 delta=vec3((hit-.5)/focus,-1.)*seen-p;
        vec2 edge=min(hit,1.-hit);
        float weight=1.-smoothstep(.009,.035+seen*.006,dz);
        // Silhouettes are discontinuities, not mirrors. Require a little
        // visible surface on both sides of the hit along the march.
        vec2 stepUV=dir*farT*1.6/span;
        float jump=max(abs(seen-sceneZ(hit-stepUV)),abs(seen-sceneZ(hit+stepUV)));
        weight*=1.-smoothstep(.017,.054+seen*.021,jump);
        weight*=smoothstep(.004,.06,min(edge.x,edge.y));
        weight*=smoothstep(.01,.062,dot(n,delta))*(1.-smoothstep(5.,8.,distance));
        return vec4(hit,distance/seen,weight);
      }
      a=b;
    }
    return vec4(0.);
  }

  void main(){
    float z=-eyePos.z;
    vec2 uv=gl_FragCoord.xy/ceil(vec2(textureSize(zMap,0))*.5);
    // The opaque depth includes moving passengers and leaves. The glass
    // itself writes no depth, so permit a visible pane in front of it.
    float tolerance=.002+min(.026,.31*fwidth(z));
    if(z>12.||z>sceneZ(uv)+tolerance)discard;
    vec3 view=normalize(eyePos);
    vec3 n=faceforward(normalize(eyeNormal),view,eyeNormal);
    vec4 hit=screenHit(eyePos,reflect(view,n),n);
    gl_FragColor=vec4(0.);
    if(hit.a<=.001)return;

    float fresnel=pow(clamp(1.+dot(view,n),0.,1.),4.);
    float weight=mix(response.y,response.z,fresnel)*hit.a*(1.-smoothstep(7.,12.,z));
    // A rougher surface sees a wider cone at the hit distance. Stretch
    // that cone across the horizontal mill grain in car coordinates.
    vec2 size=vec2(textureSize(colour,0));
    float spread=response.x*response.x*hit.z*.33;
    float lod=log2(1.+spread*focus.y*size.y);
    vec3 light=textureLod(colour,hit.xy,lod).rgb;
    if(response.w>0.){
      vec3 axis=up-dot(n,up)*n;
      vec2 offset=(axis.xy+axis.z*(hit.xy-.5)/focus)*focus*spread*response.w;
      light=.5*light+.25*(textureLod(colour,hit.xy+offset,lod).rgb+textureLod(colour,hit.xy-offset,lod).rgb);
    }
    // The fixture and sky responses already come from the probes.
    // Limit unresolved emissive pixels, especially on the matte vinyl.
    float limit=mix(1.75,.26,smoothstep(.14,.29,response.x));
    light*=limit/(limit+max(max(light.r,light.g),light.b));
    gl_FragColor=vec4(light*weight,weight);
  }
`

// Bilinear reconstruction can put a half-resolution hit on a rider in
// front of a window. Check the receiver against the full-resolution
// depth and soften isolated hits at thin silhouettes. A zero weight
// leaves the underlying probe or planar reflection unchanged.
export const resolveScreenReflections=/* glsl */`
  uniform sampler2D reflections;
  uniform highp sampler2D receiverZ;
  uniform bool useReflections;
  vec3 withReflections(vec3 hdr,vec2 tc){
    vec4 hit=textureLod(reflections,tc,0.);
    if(hit.a<=.001)return hdr;
    float surface=eyeDepth(textureLod(receiverZ,tc,0.).r);
    float front=eyeDepth(rawDepth(tc));
    float visible=1.-smoothstep(.001,.012,(surface-front)/(1.+front));
    vec2 px=1./vec2(textureSize(reflections,0));
    vec4 nearby=.25*(textureLod(reflections,tc+vec2(px.x,0.),0.)+textureLod(reflections,tc-vec2(px.x,0.),0.)+
                      textureLod(reflections,tc+vec2(0.,px.y),0.)+textureLod(reflections,tc-vec2(0.,px.y),0.));
    float support=smoothstep(.15*hit.a,.82*hit.a,nearby.a);
    hit=mix(hit,nearby,.38*min(1.,hit.a/max(.0001,nearby.a)))*visible*mix(.33,1.,support);
    return hdr*(1.-hit.a)+hit.rgb;
  }
`

// The main frame is the only source of depth and colour. Reuse its
// resolved pixels (including the actual poses of riders and sliding
// leaves) and draw just the nearby receiving sheets at half resolution.
export class ScreenReflections{
  private scene=new T.Scene()
  private hit=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
  private colour=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  private copy=new T.ShaderMaterial({
    uniforms:{frame:{value:null}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // Keep a single invalid HDR sample from propagating through a whole
    // mip chain and leaving a streak on a moving reflection.
    fragmentShader:`
      uniform sampler2D frame;
      varying vec2 tc;
      void main(){
        vec3 c=texture2D(frame,tc).rgb;
        if(any(isnan(c))||any(isinf(c)))c=vec3(.05);
        gl_FragColor=vec4(clamp(c,0.,8.),1.);
      }`
  })
  private quad=new FullScreenQuad(this.copy)
  private clear=new T.Color()
  private origin=new T.Vector3()
  private bounds=new T.Sphere()
  private frustum=new T.Frustum()
  private view=new T.Matrix4()
  private draws:T.Mesh[]=[]
  private materials=new Map<T.Vector4,T.ShaderMaterial>()
  private empty=new T.BufferGeometry()
  private uniforms={
    zMap:new T.Uniform<T.DepthTexture|null>(null),
    colour:new T.Uniform(this.colour.texture),
    planes:new T.Uniform(new T.Vector2()),
    focus:new T.Uniform(new T.Vector2())
  }
  private visible(o:T.Object3D){
    for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible||p.userData.noSSR)return false
    return true
  }
  private collect(o:T.Object3D,eye:T.PerspectiveCamera,count:number):number{
    if(!o.visible||o.userData.noSSR)return count
    if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&o.layers.test(eye.layers)){
      const response=finish(o)
      if(response){
        const g=o.geometry
        if(!g.boundingSphere)g.computeBoundingSphere()
        this.bounds.copy(g.boundingSphere!).applyMatrix4(o.matrixWorld)
        if(this.bounds.distanceToPoint(this.origin)<=12&&this.frustum.intersectsSphere(this.bounds)){
          let m=this.materials.get(response)
          if(!m){
            m=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vertex,fragmentShader:trace,
              uniforms:{...this.uniforms,response:new T.Uniform(response)}})
            this.materials.set(response,m)
          }
          let draw=this.draws[count++]
          if(!draw){
            draw=new T.Mesh(g,m)
            draw.matrixAutoUpdate=false
            draw.frustumCulled=false // Culled against the source's world bounds above.
            this.draws.push(draw)
            this.scene.add(draw)
          }
          draw.matrix.copy(o.matrixWorld)
          draw.layers.mask=o.layers.mask
          draw.geometry=g
          draw.material=m
          draw.visible=true
        }
      }
    }
    for(let i=0,c=o.children,n=c.length;i<n;i++)count=this.collect(c[i],eye,count)
    return count
  }
  render(r:T.WebGLRenderer,scene:T.Scene,eye:T.PerspectiveCamera,frame:T.WebGLRenderTarget,receivers?:Iterable<T.Object3D>){
    let count=0
    this.origin.setFromMatrixPosition(eye.matrixWorld)
    this.frustum.setFromProjectionMatrix(this.view.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
    if(receivers){
      for(const root of receivers)if(this.visible(root))count=this.collect(root,eye,count)
    }else count=this.collect(scene,eye,0)
    if(!count)return null
    const w=Math.ceil(frame.width/2),h=Math.ceil(frame.height/2)
    this.hit.setSize(w,h)
    this.colour.setSize(w,h)
    const projection=eye.projectionMatrix.elements
    this.uniforms.planes.value.set(eye.near,eye.far)
    this.uniforms.focus.value.set(projection[0]*.5,projection[5]*.5)
    this.uniforms.zMap.value=frame.depthTexture
    this.copy.uniforms.frame.value=frame.texture
    const alpha=r.getClearAlpha(),previous=r.getRenderTarget()
    r.getClearColor(this.clear)
    try{
      r.setRenderTarget(this.colour)
      this.quad.render(r)
      r.setClearColor(0,0)
      r.setRenderTarget(this.hit)
      r.render(this.scene,eye)
      return this.hit
    }catch(error){
      r.setRenderTarget(previous)
      throw error
    }finally{
      r.setClearColor(this.clear,alpha)
      // Never retain a streamed station or train geometry after the pass.
      for(let i=0;i<count;i++){
        this.draws[i].geometry=this.empty
        this.draws[i].visible=false
      }
    }
  }
  dispose(){
    this.scene.clear()
    this.draws.length=0
    for(const m of this.materials.values())m.dispose()
    this.materials.clear()
    this.hit.dispose();this.colour.dispose();this.copy.dispose();this.quad.dispose();this.empty.dispose()
  }
}
