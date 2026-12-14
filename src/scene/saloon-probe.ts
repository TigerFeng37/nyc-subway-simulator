import * as T from 'three'
import type {RollingStock} from '../train/stock.ts'
import {saloonLighting} from '../train/saloon-lighting.ts'
import {irradianceShader,irradianceUniforms} from '../train/saloon-irradiance.ts'

// A single cubemap from the middle of a 75 ft car would put nearly all
// the pixels on one bay. Unroll the actual liner, seats, adverts and lamps
// instead. Each row holds one long face and has room for an end at right.
// All instances of a cab or coach can share this static, car-local light.
export class SaloonProbe{
  readonly map:T.Texture
  readonly bounds:T.Vector4
  private target:T.WebGLRenderTarget
  constructor(r:T.WebGLRenderer,stock:RollingStock,cab:boolean,hdr:boolean,primary?:T.Object3D,
              pendingDisposal?:T.Material[]){
    const {spec,lighting}=stock
    // The player's freshly bound model has its route strips and display
    // artwork. Streamed services may already be moving with open doors,
    // so use their closed, unposed stock for a stable shared atlas.
    const car=primary??(cab?stock.cab:stock.coach)
    const grid=cab?lighting?.cab:lighting?.coach
    const end=spec.length/2-spec.endSetback
    const x=spec.width*.5-.09,y=1.11,a=cab?-spec.length/2+1.4:-end
    this.bounds=new T.Vector4(x,y,a,end)
    const size=hdr&&primary?128:64
    this.target=new T.WebGLRenderTarget(8*size,4*size,{
      type:hdr?T.HalfFloatType:T.UnsignedByteType,
      minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
    })
    this.map=this.target.texture
    this.map.name=cab?'Cab saloon':'Coach saloon'
    const scene=new T.Scene(),camera=new T.OrthographicCamera()
    scene.background=new T.Color(.014,.019,.025)
    const finishes=new Map<T.Material,T.MeshBasicMaterial>()
    const p=saloonLighting(spec.series)
    // Include baked colour bleed in reflected surfaces too. Exclude
    // the sun, windows and other specular paths to avoid feedback.
    car.updateWorldMatrix(true,true)
    const frame=car.matrixWorld.clone().invert()
    car.traverseVisible(o=>{
      if(!(o instanceof T.Mesh)||o.material.transparent||o.name.startsWith('truck_'))return
      const m=o.material
      let paint=finishes.get(m)
      if(!paint){
        const power=m.name==='light'?p.lens*1.9:.74*p.bounce
        paint=new T.MeshBasicMaterial({map:m.map,vertexColors:m.vertexColors,side:T.DoubleSide,
          color:new T.Color().fromArray(p.tint).multiplyScalar(power),alphaTest:m.alphaTest})
        if(m instanceof T.MeshBasicMaterial)paint.color.copy(m.color)
        else if(grid&&m.name!=='light'){
          paint.color.setScalar(.74)
          // Cab dimensions and the irradiance grid are uniforms.
          paint.customProgramCacheKey=()=> 'saloon-irradiance'
          paint.onBeforeCompile=shader=>{
            Object.assign(shader.uniforms,irradianceUniforms(grid,spec,cab))
            const vary='varying vec3 locationInCar,faceInCar;\n'
            shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
              #include <begin_vertex>
              locationInCar=(modelMatrix*vec4(position,1.)).xyz;
              faceInCar=mat3(modelMatrix)*normal;`)
            shader.fragmentShader=vary+irradianceShader+shader.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              diffuseColor.rgb*=bakedIrradiance(locationInCar,(gl_FrontFacing?1.:-1.)*normalize(faceInCar));`)
          }
        }
        finishes.set(m,paint)
      }
      const mesh=new T.Mesh(o.geometry,paint)
      mesh.matrixAutoUpdate=false
      mesh.matrix.multiplyMatrices(frame,o.matrixWorld)
      scene.add(mesh)
    })
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
    const center=new T.Vector3(0,spec.floor+y,(a+end)*.5),z=(end-a)*.5
    const tile=(row:number,dir:T.Vector3,up:T.Vector3,w:number,h:number,near:number,far:number)=>{
      const cap=dir.z!==0
      this.target.viewport.set(cap?7*size:0,row*size,cap?size:7*size,size)
      this.target.scissor.copy(this.target.viewport)
      this.target.scissorTest=true
      camera.position.copy(center)
      camera.up.copy(up)
      camera.lookAt(dir.add(center))
      Object.assign(camera,{left:-w,right:w,bottom:-h,top:h,near,far})
      camera.updateProjectionMatrix()
      r.setRenderTarget(this.target)
      r.render(scene,camera)
    }
    try{
      this.map.mipmapsAutoUpdate=false
      for(const s of [-1,1]){
        const i=s<0?0:1
        tile(i,new T.Vector3(s,0,0),new T.Vector3(0,1,0),z,y,x-.61,x+.19)
        tile(2+i,new T.Vector3(0,s,0),new T.Vector3(s,0,0),z,x,.65,y+.21)
        this.map.mipmapsAutoUpdate=s===1
        tile(i,new T.Vector3(0,0,s),new T.Vector3(0,1,0),x,y,z-.78,z+.29)
      }
    }catch(error){
      this.target.dispose()
      throw error
    }finally{
      r.setRenderTarget(previous,face,mip)
      // Three drops a linked program with its last material. Let the next
      // car reuse it while keeping the two cars' textures and uniforms apart.
      if(pendingDisposal)pendingDisposal.push(...finishes.values())
      else for(const m of finishes.values())m.dispose()
    }
  }
  dispose(){this.target.dispose()}
}

// Intersect a reflected ray with the passenger compartment, in metres.
// Clamp the mip footprint within its tile so a blurred ceiling light never
// bleeds across the atlas edge onto a dark floor or a neighbouring wall.
export const saloonShader=/* glsl */`
  uniform sampler2D saloonMap;
  uniform vec4 saloonBox;
  vec3 saloonTile(vec2 q,float row,bool cap,float lod,float inset){
    vec2 span=vec2(cap?1.:7.,1.);
    vec2 margin=vec2(inset)/span;
    vec2 uv=clamp(.5+.5*q,margin,1.-margin);
    uv=(vec2(cap?7.:0.,row)+span*uv)/vec2(8.,4.);
    return textureLod(saloonMap,uv,lod).rgb;
  }
  vec3 saloonRadiance(vec3 origin,vec3 ray,float rough){
    vec3 radius=vec3(saloonBox.xy,.5*(saloonBox.w-saloonBox.z));
    vec3 center=vec3(0.,shellBounds.w+radius.y,.5*(saloonBox.w+saloonBox.z));
    vec3 p=clamp(origin-center,-radius+.005,radius-.005);
    vec3 reach=(radius-sign(ray)*p)/max(abs(ray),vec3(.00001));
    float dist=min(min(reach.x,reach.y),reach.z);
    vec3 q=(p+dist*ray)/radius;
    float pixels=.25*float(textureSize(saloonMap,0).y);
    float spread=clamp(.85/pixels+rough*rough*(.34+.55*dist),1./pixels,.25);
    float lod=log2(spread*pixels);
    // A rough lobe can straddle two projected faces. Feather by the
    // distance to their shared edge, ignoring the wall behind the ray.
    vec3 seam=smoothstep(vec3(0.),vec3(1.),1.-(reach-dist)*max(abs(ray),vec3(.00001))/(.038+2.6*spread));
    vec3 light=vec3(0.);
    if(seam.x>0.)light+=seam.x*saloonTile(vec2(sign(ray.x)*q.z,q.y),step(0.,ray.x),false,lod,.8*spread);
    if(seam.y>0.)light+=seam.y*saloonTile(vec2(-q.z,sign(ray.y)*q.x),2.+step(0.,ray.y),false,lod,.8*spread);
    if(seam.z>0.)light+=seam.z*saloonTile(vec2(-sign(ray.z)*q.x,q.y),step(0.,ray.z),true,lod,.8*spread);
    return light/max(.0001,dot(seam,vec3(1.)));
  }
`
