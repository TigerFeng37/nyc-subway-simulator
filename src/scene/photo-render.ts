import * as T from 'three'
import {MeshBVH,MeshBVHUniformStruct,type SerializedBVH} from 'three-mesh-bvh'
import {photoScene,photoDimensions} from './photo-scene.ts'
import {fullscreen,trace,develop,surfaceVertex,surfaceFragment} from './photo-shaders.ts'

async function accelerate(geometry:T.BufferGeometry,signal:AbortSignal){
  const worker=new Worker(new URL('./photo-worker.ts',import.meta.url),{type:'module'})
  let cancel:()=>void
  try{
    const {packed,positions}=await new Promise<{packed:SerializedBVH;positions:Float32Array}>((resolve,reject)=>{
      cancel=()=>reject(signal.reason)
      signal.addEventListener('abort',cancel,{once:true})
      worker.onerror=e=>{e.preventDefault();reject(new Error(e.message))}
      worker.onmessage=e=>resolve(e.data)
      const a=geometry.getAttribute('position').array
      worker.postMessage(a,[a.buffer])
    })
    signal.throwIfAborted()
    geometry.setAttribute('position',new T.BufferAttribute(positions,3))
    return MeshBVH.deserialize(packed,geometry)
  }finally{
    worker.terminate()
    signal.removeEventListener('abort',cancel!)
  }
}

function hdr(w:number,h:number){
  return new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,
    depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
}

// The photographer works entirely in offscreen targets. Never resize the
// game, advance the simulation, or replace any material in the live scene.
export class PhotoRender{
  readonly width:number
  readonly height:number
  private renderer:T.WebGLRenderer
  private base:T.WebGLRenderTarget
  private surface:T.WebGLRenderTarget
  private sum:T.WebGLRenderTarget
  private cache:T.WebGLCubeRenderTarget
  private output:T.WebGLRenderTarget
  private quad:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  private eye=new T.Camera()
  private tree=new MeshBVHUniformStruct()
  private integrator:T.ShaderMaterial
  private tone:T.ShaderMaterial
  private snapshot?:Awaited<ReturnType<typeof photoScene>>
  private pixels:Uint8Array
  private image?:ImageData
  private closed=false
  samples=0
  constructor(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,exposure:number,longEdge:number){
    this.renderer=renderer
    const [w,h]=photoDimensions(camera.aspect,longEdge)
    this.width=w;this.height=h
    this.pixels=new Uint8Array(w*h*4)
    this.base=hdr(w,h)
    this.base.samples=Math.min(renderer.capabilities.maxSamples,4)
    this.base.texture.generateMipmaps=true
    this.base.texture.minFilter=T.LinearMipmapLinearFilter
    this.surface=hdr(w,h)
    // Three supports cube depth attachments, while the target option in
    // @types/three currently describes only a single-face depth texture.
    const depth=new T.CubeDepthTexture(384)
    this.cache=new T.WebGLCubeRenderTarget(384,{type:T.HalfFloatType,depthTexture:depth as unknown as T.DepthTexture})
    // Integrate the low-frequency indirect light at half the pixel rate
    // on each axis. The guides, direct lighting and export stay full size.
    const factor=longEdge>=1280?2:1
    this.sum=new T.WebGLRenderTarget(Math.ceil(w/factor),Math.ceil(h/factor),
      {depthBuffer:false,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    this.output=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
    const env=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(scene.environmentRotation))
      .transpose().multiply(new T.Matrix3().setFromMatrix4(camera.matrixWorld))
    const sun=new T.Vector3(),ambient=new T.Color(.04,.04,.04),ground=ambient.clone(),power=new T.Color(0)
    for(const light of scene.children){
      if(light instanceof T.HemisphereLight){
        ambient.copy(light.color).multiplyScalar(light.intensity/Math.PI)
        ground.copy(light.groundColor).multiplyScalar(light.intensity/Math.PI)
      }
      if(light instanceof T.DirectionalLight){
        sun.subVectors(light.position,light.target.position).transformDirection(camera.matrixWorldInverse)
        power.copy(light.color).multiplyScalar(light.intensity/Math.PI)
      }
    }
    const u={
      frame:{value:this.base.texture},eyeZ:{value:this.base.depthTexture},nearZ:{value:this.surface.depthTexture},
      normalCode:{value:this.surface.texture},planes:{value:new T.Vector2(camera.near,camera.far)},
      focal:{value:new T.Vector2(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5])},
    }
    this.integrator=new T.ShaderMaterial({name:'Photo paths',depthTest:false,depthWrite:false,transparent:true,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      vertexShader:fullscreen,fragmentShader:trace,uniforms:{...u,
        tree:{value:this.tree},surfaces:{value:null},pass:{value:0},ambient:{value:ambient},ground:{value:ground},
        cache:{value:this.cache.texture},cacheZ:{value:this.cache.depthTexture},
        sun:{value:sun},sunPower:{value:power},up:{value:new T.Vector3(0,1,0).transformDirection(camera.matrixWorldInverse)},
        environment:{value:scene.environment},skyPower:{value:scene.environmentIntensity},toEnvironment:{value:env}
      }})
    this.tone=new T.ShaderMaterial({name:'Photo finish',depthTest:false,depthWrite:false,vertexShader:fullscreen,
      fragmentShader:develop,uniforms:{...u,sum:{value:this.sum.texture},samples:{value:0},exposure:{value:exposure},
        pixel:{value:new T.Vector2(1/this.sum.width,1/this.sum.height)}
      }})
    this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.tone)
    this.quad.frustumCulled=false
  }
  private draw(target:T.WebGLRenderTarget,render:()=>void,add=false){
    if(this.closed)throw Error('Closed photo')
    const r=this.renderer,previous=r.getRenderTarget(),face=r.getActiveCubeFace(),level=r.getActiveMipmapLevel()
    const clear=r.autoClear,shadows=r.shadowMap.autoUpdate,dirty=r.shadowMap.needsUpdate
    const color=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
    try{
      r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
      r.autoClear=!add
      r.setClearColor(0,0)
      r.setRenderTarget(target)
      render()
    }finally{
      r.setRenderTarget(previous,face,level)
      r.autoClear=clear;r.setClearColor(color,alpha)
      r.shadowMap.autoUpdate=shadows;r.shadowMap.needsUpdate=dirty
    }
  }
  async prepare(scene:T.Scene,camera:T.PerspectiveCamera,signal:AbortSignal){
    signal.throwIfAborted()
    const probe=new T.CubeCamera(camera.near,camera.far,this.cache)
    probe.position.copy(camera.position)
    probe.quaternion.copy(camera.quaternion)
    // Dust motes are a real-time effect; the still and its radiance probe are drawn without them.
    const restore=hideForPhoto(scene)
    try{
      this.draw(this.base,()=>this.renderer.render(scene,camera))
      this.draw(this.base,()=>probe.update(this.renderer,scene))
    }finally{restore()}
    this.draw(this.sum,()=>this.renderer.clear())
    const packet=await photoScene(scene,camera,signal)
    this.snapshot=packet
    const bvh=await accelerate(packet.geometry,signal)
    signal.throwIfAborted()
    this.tree.updateFrom(bvh)
    this.integrator.uniforms.surfaces.value=packet.surfaces
    const material=new T.ShaderMaterial({side:T.DoubleSide,name:'Photo surfaces',
      vertexShader:surfaceVertex,fragmentShader:surfaceFragment,
      uniforms:{surfaces:{value:packet.surfaces},lens:{value:camera.projectionMatrix}}})
    try{
      const geometry=new T.Mesh(packet.geometry,material)
      geometry.frustumCulled=false
      this.draw(this.surface,()=>this.renderer.render(geometry,this.eye))
    }finally{material.dispose()}
  }
  sample(){
    this.integrator.uniforms.pass.value=this.samples
    this.quad.material=this.integrator
    this.draw(this.sum,()=>this.renderer.render(this.quad,this.eye),true)
    this.samples++
  }
  show(ctx:CanvasRenderingContext2D){
    const {width:w,height:h}=this
    const image=this.image??=ctx.createImageData(w,h)
    this.tone.uniforms.samples.value=this.samples
    this.quad.material=this.tone
    this.draw(this.output,()=>this.renderer.render(this.quad,this.eye))
    this.renderer.readRenderTargetPixels(this.output,0,0,w,h,this.pixels)
    for(let y=0;y<h;y++)image.data.set(this.pixels.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4)
    ctx.putImageData(image,0,0)
  }
  dispose(){
    if(this.closed)return
    this.closed=true
    for(const resource of [this.base,this.surface,this.sum,this.output,this.cache,this.quad.geometry,this.tree,this.integrator,this.tone])resource.dispose()
    this.snapshot?.dispose()
  }
}

/** Hides objects flagged `userData.skipPhoto` (real-time-only effects) and returns a function that restores them. */
export function hideForPhoto(scene:T.Object3D){
  const hidden:T.Object3D[]=[]
  scene.traverse(o=>{if(o.userData.skipPhoto&&o.visible){o.visible=false;hidden.push(o)}})
  return ()=>{for(const o of hidden)o.visible=true}
}
