import {MeshStandardMaterial,ShaderChunk,Vector3,type DirectionalLight,type Material,type PerspectiveCamera} from 'three'
import type {Frame} from '../course.ts'
import {mix} from '../lines.ts'
import {softLight,sunTan} from './soft-shadows.ts'
import {nearSun,nearSunBlend,nearSunShader} from './near-sun.ts'
import {structureShader,type StructureLight} from './structure-light.ts'
import {streetResponse,streetShader,streetVertex} from './street-lamps.ts'
import {fixtureReceiver,fixtureShader,fixtureResponse} from './street-lighting.ts'

const right=new Vector3(),up=new Vector3(),forward=new Vector3()
const indoor=new Vector3(-12,22,-12)
const indoorDir=indoor.clone().normalize()
const indoorSize=.16

// The far end of a platform can cross the edge of the directional map.
// Fade only its contribution, leaving the train's headlights independent.
// Orthographic light coordinates have w=1. The filter is soft-shadows.ts.
// The shared chunk gains the near cabin map (NEAR_SUN) and the edge fade
// (SUN_FADE) as opt-in macros, so materials that replace the include
// themselves, like the cab's, still receive both.
const overlap=`smoothstep(.314,.498,max(abs(vDirectionalShadowCoord[ i ].x-.5),abs(vDirectionalShadowCoord[ i ].y-.5)))`
// Kept without the fade: its call must stay on one line for blendSun below.
const nearChunk=nearSunBlend(ShaderChunk.lights_fragment_begin)
ShaderChunk.lights_fragment_begin=nearChunk.replace(/directionalLightShadow\.shadowIntensity,/g,
  `directionalLightShadow.shadowIntensity
#ifdef SUN_FADE
*(1.-${overlap})
#endif
,`)
// Interpolate visibility, so a beam present in both maps still casts
// just one shadow. At low sun angles a street can leave the far plane
// of the narrow map before reaching its left or right boundary.
const blendSun=`
  float blendSun(float nearLit,vec3 coord,vec3 point,vec3 face,float distant){
    vec3 edge=abs(coord-.5);
    float t=smoothstep(.314,.498,max(max(edge.x,edge.y),edge.z));
    if(t<=0.)return nearLit;
    return mix(nearLit,structureSun(point,face,distant),t);
  }
`
function outdoorLights(distant:string){
  // A changed Three chunk can still compile while silently dropping the
  // wide shadow, so refuse to build one: both branches must be replaced.
  let count=0
  const chunk=nearChunk.replace(/getShadow\( directionalShadowMap\[ i \][^\n]*?\)/g,near=>{
    count++
    return `blendSun(${near},vDirectionalShadowCoord[ i ].xyz,worldPoint,worldFace,${distant})`
  })
  if(count!==2)throw new Error(`sun-shadow: expected 2 directional getShadow calls, replaced ${count}`)
  return chunk
}
const skyLight=`
  #include <aomap_fragment>
  if(coverStrength.y>0.){
    float blocked=structureSky(worldPoint,worldFace);
    // A sheltered surface still receives light bounced from warm
    // pavement and masonry, with less of the blue overhead sky.
    reflectedLight.indirectDiffuse*=1.-vec3(.35,.41,.48)*blocked;
    reflectedLight.indirectSpecular*=computeSpecularOcclusion(
      saturate(dot(geometryNormal,geometryViewDir)),1.-.35*blocked,material.roughness);
  }
`
const wrapped=new WeakSet<Material['onBeforeCompile']>()
export function softenShadowBoundary(m:Material,light?:StructureLight,distant='1.'){
  if(!(m instanceof MeshStandardMaterial)||wrapped.has(m.onBeforeCompile))return
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  const spill=light?streetResponse(m.name):0
  const local=light&&fixtureReceiver(m.name)
  m.customProgramCacheKey=()=>key+(light?'-structure-light-'+distant+'-'+spill+(local?'-fixtures':''):'-shadow-edge')+'-near'
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    Object.assign(shader.uniforms,nearSun.uniforms)
    if(light){
      Object.assign(shader.uniforms,light.uniforms)
      if(local){
        Object.assign(shader.uniforms,light.fixtures.uniforms)
        shader.fragmentShader=fixtureShader+shader.fragmentShader.replace('#include <lights_fragment_end>',
          '#include <lights_fragment_end>\n'+fixtureResponse)
      }
      if(spill){
        Object.assign(shader.uniforms,light.lamps.uniforms)
        shader.vertexShader=streetVertex+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          streetAddress=streetAt(vec4(transformed,1.));
        `)
        shader.fragmentShader=streetShader+'varying vec4 streetAddress;\n'+shader.fragmentShader
      }
      shader.fragmentShader='#define NEAR_SUN\n'+structureShader+nearSunShader+blendSun+shader.fragmentShader
        .replace('#include <lights_fragment_begin>',`
          vec3 worldPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
          vec3 worldFace=nonPerturbedNormal*mat3(viewMatrix);
          ${outdoorLights(distant)}
        `)
        .replace('#include <aomap_fragment>',skyLight+(spill?`
          reflectedLight.indirectDiffuse+=material.diffuseContribution*streetSpill(streetAddress.xy,streetAddress.z,
            worldFace,${spill}*streetAddress.w*structureRange(worldPoint)${local?'*(1.-.82*streetPower.x)':''});
        `:''))
    }else shader.fragmentShader=`#define NEAR_SUN\n#define SUN_FADE\n`+nearSunShader+shader.fragmentShader
  }
  wrapped.add(m.onBeforeCompile)
}

// Fit one directional map to the track in view. At street level the light
// needs room behind the camera for buildings to cast their long shadows.
// Snap in the light's own plane so that moving a fraction of a texel does
// not make a static fence shadow crawl. Preserve the tunnel light's reach.
export function aimSun(light:DirectionalLight,eye:PerspectiveCamera,rail:Frame,sun:Vector3,outside:number){
  const {shadow}=light,cam=shadow.camera
  const half=mix(16,34,outside),far=mix(64,175,outside)
  if(cam.right!==half){
    Object.assign(cam,{top:half,bottom:-half,left:-half,right:half,far})
    cam.updateProjectionMatrix()
  }
  shadow.bias=-.014/(far-cam.near)
  // Overhead strips in a station (about 0.6 m wide at 4 m) against the
  // sun's disc: interpolate in log space so the penumbra changes smoothly.
  light.userData.sourceSize=indoorSize*(sunTan(sun.y)/indoorSize)**outside
  softLight(light,1.3,2*half,far-cam.near)
  const center=light.target.position.set(rail.x,rail.y,rail.z)
  light.position.copy(indoorDir).lerp(sun,outside).setLength(mix(indoor.length(),121,outside))
  if(outside>0){
    center.lerp(eye.position,outside)
    center.addScaledVector(eye.getWorldDirection(forward),outside*13)
    forward.copy(light.position).normalize()
    right.set(forward.z,0,-forward.x).normalize()
    up.crossVectors(forward,right)
    const spacing=2*half/shadow.mapSize.x
    const snap=(axis:Vector3)=>{
      const x=center.dot(axis)
      center.addScaledVector(axis,Math.round(x/spacing)*spacing-x)
    }
    snap(right);snap(up)
  }
  light.position.add(center)
}
