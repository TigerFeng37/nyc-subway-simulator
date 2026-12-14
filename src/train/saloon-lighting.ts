// Linear RGB, independent of camera exposure. The same profiles drive the
// GLB diffusers, Blender area lights, per-car bounce and nearby point fill.
// Values are appearance targets, not measurements of illuminance in lux.
import {Color,type Data3DTexture,type MeshStandardMaterial} from 'three'
import type {TrainSpec} from './fleet.ts'
import {irradianceShader,irradianceUniforms} from './saloon-irradiance.ts'
import profiles from './saloon-lighting.json' with {type:'json'}
import {skyApply,skyChunk,skyDefines,skyLamps,skyUniforms,type CabSky} from './cab-sky.ts'

export function saloonLighting(series:string){
  return profiles[series as keyof typeof profiles]??profiles.R160A
}

// Matte paper receives the local fluorescent/LED wash. Screens keep their
// own white point and must not inherit the colour of the light fixture.
export function paperLight(series:string){
  const p=saloonLighting(series)
  return new Color().fromArray(p.tint).multiplyScalar(.43*p.bounce)
}

// Keep one car-local position and the lining mask for both lighting
// and reflection. Door geometry is relative to a sliding bank pivot.
export function carFrame(shader:Parameters<MeshStandardMaterial['onBeforeCompile']>[0],panel:boolean,glass=false){
  const varying='varying vec4 vCoach;\n'
  // A wrapper may already have framed this shader (train-finish chains glass).
  if(shader.vertexShader.includes(varying))return
  shader.vertexShader=varying+(panel?'attribute vec3 panelPosition;\n':'')+
    (glass?'':'attribute float saloonLight;\n')+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vCoach=vec4('+(panel?'panelPosition':'position')+','+(glass?'0.':'saloonLight')+');')
  shader.fragmentShader=varying+'uniform mat4 modelMatrix;\n'+shader.fragmentShader
}

export function lightCar(material:MeshStandardMaterial,spec:TrainSpec,cab:boolean,grid?:Data3DTexture,door=false,sky?:CabSky){
  const profile=saloonLighting(spec.series)
  const glow=new Color().fromArray(profile.tint).multiplyScalar(profile.bounce)
  const baked=grid&&material.name!=='light'?irradianceUniforms(grid,spec,cab):undefined
  material.customProgramCacheKey=()=> (door?'nyct-leaf':'nyct-body')+(baked?'-baked':'')+(sky?'-sky':'')
  material.onBeforeCompile=shader=>{
    carFrame(shader,door)
    shader.uniforms.cabPartition={value:-spec.length/2+(cab?1.40:0)}
    shader.uniforms.coachGlow={value:glow}
    if(sky)Object.assign(shader.uniforms,skyUniforms(sky))
    if(baked){
      Object.assign(shader.uniforms,baked)
      shader.fragmentShader='#define SALOON_GRID\n'+irradianceShader+shader.fragmentShader
    }
    // The liner and light strips may span the partition in a single
    // quad. Keep light on the passenger side even on those long faces.
    shader.fragmentShader=(sky?skyDefines+skyChunk:'')+'uniform vec3 coachGlow; uniform float cabPartition;\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float inSaloon = step(cabPartition,vCoach.z);
        float bounce = inSaloon * vCoach.w;
        totalEmissiveRadiance *= inSaloon;
        vec3 cabinBounce=coachGlow;
        #ifdef SALOON_GRID
          if(bounce>.001){
            vec3 nCar=normal*mat3(viewMatrix)*mat3(modelMatrix);
            cabinBounce=bakedIrradiance(vCoach.xyz,nCar);
          }
        #endif
        totalEmissiveRadiance += diffuseColor.rgb * cabinBounce * bounce * (1. - .68 * metalnessFactor);`)
      .replace('#include <lights_fragment_begin>',sky&&cab?skyLamps('vCoach.xyz','inSaloon'):'#include <lights_fragment_begin>')
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float lined = smoothstep(.0,.38,bounce);
        reflectedLight.directDiffuse *= 1. - .54 * lined;`+(sky?skyApply('vCoach.xyz','inSaloon','lined'):`
        reflectedLight.indirectDiffuse *= 1. - .42 * lined;
        reflectedLight.indirectSpecular *= 1. - .19 * lined;`))
  }
  return material
}

// A door moves in its own local frame. Use the normal mask on the moving
// mesh so the passenger face gets the same wash as the adjacent lining.
export function lightLeaves(material:MeshStandardMaterial,series:string,labels=false){
  const profile=saloonLighting(series)
  const light=new Color().fromArray(profile.tint).multiplyScalar(profile.bounce)
  if(labels)material.vertexColors=true
  material.customProgramCacheKey=()=>labels?'nyct-door-print':'nyct-door'
  material.onBeforeCompile=shader=>{
    shader.uniforms.coachGlow={value:light}
    shader.vertexShader='attribute float saloonLight; varying float doorLight;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n doorLight = saloonLight;')
    shader.fragmentShader='uniform vec3 coachGlow; varying float doorLight;\n'+
      shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * coachGlow
                             * doorLight * (1. - .68 * metalnessFactor);`)
    // The sentinel UV (0,0) denotes paint outside both text islands.
    if(labels)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      if(vMapUv.x == 0.0) {
        diffuseColor = vec4(1.0);
        #include <color_fragment>
      }`)
  }
  return material
}
