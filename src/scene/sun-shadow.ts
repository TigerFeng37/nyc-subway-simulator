import {MeshStandardMaterial,ShaderChunk,Vector3,type DirectionalLight,type Material,type PerspectiveCamera} from 'three'
import type {Frame} from '../course.ts'
import {mix} from '../lines.ts'
import {softLight,sunTan} from './soft-shadows.ts'
import {facing,nearSun,nearSunBlend,nearSunShader} from './near-sun.ts'
import {structureShader,type StructureLight} from './structure-light.ts'
import {streetResponse,streetShader,streetVertex} from './street-lamps.ts'
import {fixtureReceiver,fixtureShader,fixtureResponse} from './street-lighting.ts'
import {windowSpill,windowSpillResponse,windowSpillShader} from './window-spill.ts'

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
// The lamp's spot shadow likewise needs no lookup on a face turned away from it.
const nearChunk=nearSunBlend(ShaderChunk.lights_fragment_begin.replace(
  /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getSpotShadow\([^\n]*?\)) : 1\.0;/g,
  (_,call:string)=>`{
    ${facing}
    if( directLight.visible && receiveShadow )directLight.color*=${call.replace('spotLightShadow.shadowIntensity,','spotLightShadow.shadowIntensity*shadowFacing,')};
  }`))
ShaderChunk.lights_fragment_begin=nearChunk.replace(/directionalLightShadow\.shadowIntensity\*shadowFacing,/g,
  `directionalLightShadow.shadowIntensity*shadowFacing
#ifdef SUN_FADE
*(1.-${overlap})
#endif
,`)
// A light that adds nothing here (switched off, out of its cone or range: three marks it not
// visible) skips its whole BRDF, not only its shadow lookup. The test is on a uniform-fed value,
// so the branch is coherent across the draw, and it needs no change of program when a light
// goes dark, unlike hiding the light.
ShaderChunk.lights_fragment_begin=ShaderChunk.lights_fragment_begin.replace(
  /\n(\s*)RE_Direct\( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight \);/g,
  '\n$1if( directLight.visible ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );')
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
// Two parts of the lit shader do nothing in some places: the cabin sun map when the viewer
// is outside the car or the sun is off, and the structure/street light terms when no daylight
// or street light reaches the eye (tunnels). The world flips these when it has compiled the
// other program in the background (lit-variants.ts), so a switch never stalls a frame.
export const litVariant={near:true,structure:true}
// Window light from nearby cars. It is uniform-gated (count 0 is free), so it lives in the
// bare variant too: tunnels are exactly where the cars are the only light.
function spillWindows(shader:{fragmentShader:string},lit:boolean){
  const anchor='#include <lights_fragment_end>'
  if(!shader.fragmentShader.includes(anchor))throw new Error('sun-shadow: lights_fragment_end anchor not found')
  const point=lit?'':`
    vec3 worldPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec3 worldFace=nonPerturbedNormal*mat3(viewMatrix);`
  shader.fragmentShader=windowSpillShader+shader.fragmentShader.replace(anchor,anchor+'\n{'+point+windowSpillResponse+'}')
}
const wrapped=new WeakSet<Material['onBeforeCompile']>()
// `receivesSpill` is false for rolling stock: train materials never take window light from cars.
export function softenShadowBoundary(m:Material,light?:StructureLight,distant='1.',receivesSpill=true){
  if(!(m instanceof MeshStandardMaterial)||wrapped.has(m.onBeforeCompile))return
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  const spill=light?streetResponse(m.name):0
  const local=light&&fixtureReceiver(m.name)
  // Ground that shades itself through `distant` keeps its terms: they are not a no-op there.
  const droppable=distant==='1.'
  const lit=()=>!!light&&!(droppable&&!litVariant.structure)
  m.customProgramCacheKey=()=>key+(light?'-structure-light-'+distant+'-'+spill+(local?'-fixtures':''):'-shadow-edge')+(receivesSpill?'-wspill':'')+
    (light&&!lit()?'-bare':'')+(litVariant.near?'-near':'-far')
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    // Every variant of a material shares one uniform table (the last compile's), so all of
    // them register all uniforms; only the GLSL differs.
    Object.assign(shader.uniforms,nearSun.uniforms)
    const near=litVariant.near?'#define NEAR_SUN\n':''
    if(light){
      Object.assign(shader.uniforms,light.uniforms)
      if(local)Object.assign(shader.uniforms,light.fixtures.uniforms)
      if(spill)Object.assign(shader.uniforms,light.lamps.uniforms)
    }
    if(receivesSpill)Object.assign(shader.uniforms,windowSpill.uniforms)
    if(lit()){
      if(local){
        shader.fragmentShader=fixtureShader+shader.fragmentShader.replace('#include <lights_fragment_end>',
          '#include <lights_fragment_end>\n'+fixtureResponse)
      }
      if(spill){
        shader.vertexShader=streetVertex+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          streetAddress=streetAt(vec4(transformed,1.));
        `)
        shader.fragmentShader=streetShader+'varying vec4 streetAddress;\n'+shader.fragmentShader
      }
      shader.fragmentShader=near+structureShader+(litVariant.near?nearSunShader:'')+blendSun+shader.fragmentShader
        .replace('#include <lights_fragment_begin>',`
          vec3 worldPoint=cameraPosition-vViewPosition*mat3(viewMatrix);
          vec3 worldFace=nonPerturbedNormal*mat3(viewMatrix);
          ${outdoorLights(distant)}
        `)
        .replace('#include <aomap_fragment>',skyLight+(spill?`
          reflectedLight.indirectDiffuse+=material.diffuseContribution*streetSpill(streetAddress.xy,streetAddress.z,
            worldFace,${spill}*streetAddress.w*structureRange(worldPoint)${local?'*(1.-.82*streetPower.x)':''});
        `:''))
    }else shader.fragmentShader=near+'#define SUN_FADE\n'+(litVariant.near?nearSunShader:'')+shader.fragmentShader
    if(receivesSpill)spillWindows(shader,lit())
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
