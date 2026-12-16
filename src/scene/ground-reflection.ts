import * as T from 'three'
import {projectedReflection,type RailReflection} from './rail-reflection.ts'
import {brushedMetal} from './surface-finish.ts'

// Only hard, finished floors get the local reflection. Rough concrete,
// tactile strips, ties and ballast keep their authored diffuse response.
const stone=new Set(['nyct-granite','nyct-paver','bmt-terrazzo','bmt-R15-terrazzo','atlas-sas-terrazzo'])
const glazed=new Set(['nyct-square','nyct-subway','nyct-upright','nyct-marble','bmt-running-bond',
  'bmt-square-tile','atlas-sas-porcelain'])
const tile=new Set(['granite','tile','porcelain'])

// A sharp highlight can still be resolved past the dark tunnel box.
// Fade it away before the forward streaming window ends.
export const railReach=254

export function polishedPaving(name:string){return stone.has(name)||glazed.has(name)||tile.has(name)}

type FloorCache={
  pos:T.BufferAttribute|T.InterleavedBufferAttribute
  norm:T.BufferAttribute|T.InterleavedBufferAttribute
  posVer:number
  normVer:number
  spans:number[]
}
const floorCache=new WeakMap<T.BufferGeometry,FloorCache>()
const attrVersion=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>
  a instanceof T.InterleavedBufferAttribute?a.data.version:a.version

function floorSpans(geometry:T.BufferGeometry){
  const {normal,position}=geometry.attributes
  if(!position||!normal)return []
  const posVer=attrVersion(position),normVer=attrVersion(normal)
  const cached=floorCache.get(geometry)
  if(cached&&cached.pos===position&&cached.norm===normal&&cached.posVer===posVer&&cached.normVer===normVer)
    return cached.spans
  const ys:number[]=[]
  let last=NaN
  for(let i=0;i<position.count;i++){
    if(Math.abs(normal.getY(i))>.9){
      const y=position.getY(i)
      if(Number.isFinite(y)&&y!==last){ys.push(y);last=y}
    }
  }
  const spans:number[]=[]
  if(ys.length){
    ys.sort((a,b)=>a-b)
    let lo=ys[0],prev=lo
    for(let i=1;i<ys.length;i++){
      const y=ys[i]
      if(y-prev<.179)prev=y
      else{spans.push(lo,prev);lo=prev=y}
    }
    spans.push(lo,prev)
  }
  floorCache.set(geometry,{pos:position,norm:normal,posVer,normVer,spans})
  return spans
}

export function polishedFloor(group:T.Group,height:number){
  // Platform paving consists of sweeps in world space. The same tile
  // often appears on vertical walls, or on a separate mezzanine.
  return group.children.some(o=>{
    if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||!o.visible||!polishedPaving(o.material.name))return false
    const spans=floorSpans(o.geometry)
    for(let i=0;i<spans.length;i+=2){
      const lo=spans[i],hi=spans[i+1]
      if((height>=lo&&height<=hi)||Math.abs(lo-height)<.09||Math.abs(hi-height)<.09)return true
    }
    return false
  })
}

const groundShader=/* glsl */`
  uniform sampler2D groundMap;
  uniform mat4 groundView;
  uniform highp sampler2D groundDepth;
  uniform vec3 groundAxis,groundShift;
  uniform float groundPlane;
  uniform bool hasGround;
`

const reflectedGround=/* glsl */`
  if(hasGround && material.roughness<.55){
    vec3 n=normal*mat3(viewMatrix);
    float offset=dot(cameraPosition-vViewPosition*mat3(viewMatrix),groundAxis)-groundPlane;
    float weight=smoothstep(.82,.985,dot(n,groundAxis))*(1.-smoothstep(.36,.7,abs(offset)));
    weight*=1.-smoothstep(.26,.55,material.roughness);
    #ifdef USE_ANISOTROPY
      // The local capture covers the nearby track sections. Transition
      // to the filtered environment before the end of the captured box.
      weight*=1.-smoothstep(15.,46.,vViewPosition.z);
    #endif
    if(weight>.001){
      vec3 ray=reflect(-geometryViewDir*mat3(viewMatrix),n);
      // Under an oblique projection the depth of an object t metres
      // along the old ray is (q.z + P[3][2]/t)/q.w in NDC. The CPU
      // divides the virtual eye displacement by that same P[3][2].
      if(any(notEqual(groundShift,vec3(0.)))){
        vec4 q=groundView*vec4(ray,0.);
        if(q.w>.001){
          float z=textureLod(groundDepth,.5+.5*q.xy/q.w,0.).r;
          if(z<1.)ray+=groundShift*((2.*z-1.)*q.w-q.z);
        }
      }
      vec3 spread=vec3(0.);
      #ifdef USE_ANISOTROPY
        spread=brushSpread(normal,geometryViewDir,material.anisotropyT,material.alphaT-pow2(material.roughness))*mat3(viewMatrix);
      #endif
      vec3 localLight=reflectedRadiance(groundMap,groundView,ray,material.roughness,radiance,spread);
      radiance=mix(radiance,localLight,weight);
    }
  }
`

// The 44 mm polished strip becomes narrower than a pixel long before
// the tunnel disappears. Cover its pixel footprint in the projected
// image and attenuate the highlight as the footprint grows. Both lips
// of the crown have outward-facing normals even on a graded track.
const crownFilter=/* glsl */`
  #include <project_vertex>
  railCoverage=1.;
  #if defined(USE_FOG) && defined(FOG_EXP2)
    float crown=.022*projectionMatrix[0][0];
    float grow=clamp(2.17*railPixel*gl_Position.w-crown,0.,11.*crown)*smoothstep(.005,.017,fogDensity);
    vec2 right=vec2(modelViewMatrix[0][0],modelViewMatrix[2][0]);
    gl_Position.x+=grow*clamp(88.*dot(normal.xz,right),-1.,1.);
    railCoverage=crown/(crown+grow);
  #endif
`

// Only the specular return of the wheel-polished part of the crown
// survives the surrounding fog. Keep the oxide, rail web, ties and
// concrete at the normal extinction, including when mirrors are off.
const railFog=/* glsl */`
  #include <fog_fragment>
  #if defined(USE_FOG) && defined(FOG_EXP2)
    float head=smoothstep(.62,.86,metalnessFactor)*(1.-smoothstep(.24,.48,roughnessFactor));
    // When the wear band is unresolved, integrate across the curved
    // top instead of alternating between a shiny centre and dark edges.
    float unresolved=1.-smoothstep(.34,.92,railCoverage);
    float top=smoothstep(.96,.997,abs(dot(nonPerturbedNormal,viewMatrix[1].xyz)));
    // Running surface U is signed distance in metres from the rail
    // centre. Taper the widened footprint over its two samples.
    float band=1.-smoothstep(.001,.023,abs(vMapUv.x));
    head=mix(head,top*(.24+1.06*band),unresolved);
    float returnLight=exp(-pow2(vFogDepth*min(.0056,fogDensity)));
    returnLight*=1.-smoothstep(194.,${railReach}.,vFogDepth);
    float coverage=mix(1.,sqrt(railCoverage),.56);
    float grazing=1.+1.85*smoothstep(24.,91.,vFogDepth)*smoothstep(.013,.023,fogDensity);
    gl_FragColor.rgb+=totalSpecular*head*coverage*grazing*max(0.,returnLight-(1.-fogFactor));
  #endif
`

// The painted paver maps contain both the dark joints and the mineral
// inclusions. Use the original texture sample so grout stays matte and
// the specular breakup follows the same UVs through bends and stair cuts.
const glaze=/* glsl */`
  #ifdef USE_MAP
    float mineral=sampledDiffuseColor.g;
    float polish=smoothstep(.16,.5,mineral);
    roughnessFactor=mix(.69,roughnessFactor+.095*(.67-mineral),polish);
  #endif
`

export function groundFinish(m:T.MeshStandardMaterial,mirror:RailReflection){
  const {name}=m
  const ceramic=stone.has(name)||glazed.has(name)
  if(!ceramic&&!tile.has(name)&&name!=='rail-crown'&&name!=='slab-channel'&&name!=='wet-bed')return
  if(ceramic)m.roughness=stone.has(name)?.298:.237
  const old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+(ceramic?'-glaze':'')+'-ground'
  m.onBeforeCompile=function(shader,r){
    old.call(this,shader,r)
    Object.assign(shader.uniforms,{groundMap:mirror.texture,groundView:mirror.projection,
      groundDepth:mirror.depth,groundShift:mirror.shift,
      groundAxis:mirror.normal,groundPlane:mirror.height,hasGround:mirror.enabled})
    if(ceramic)shader.fragmentShader=shader.fragmentShader
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+glaze)
    shader.fragmentShader=groundShader+projectedReflection+shader.fragmentShader
      .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n'+reflectedGround)
    if(name==='rail-crown'){
      brushedMetal(shader,true)
      const viewport=new T.Vector4()
      shader.uniforms.railPixel={get value(){return 1/Math.max(1,r.getCurrentViewport(viewport).z)}}
      const vary='varying float railCoverage;\n'
      shader.vertexShader=vary+'uniform float railPixel,fogDensity;\n'+shader.vertexShader
        .replace('#include <project_vertex>',crownFilter)
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <fog_fragment>',railFog)
    }
  }
}
