import * as T from 'three'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {wearMap} from './wear-map.ts'
import {reliefNormal} from './station-wear.ts'

// Retain the 30 m aerial map for broad colour. Add scans at street
// scale, independently oriented repairs and millimetre-scale cracking.
// Road, crossing and atlas materials already provide vMapUv in 30 m units.
const chip=/* glsl */`
  vec2 metres=vMapUv*30.;
  float width=max(length(dFdx(metres)),length(dFdy(metres)));
  float focus=1.-smoothstep(.138,.694,width);
  vec2 patchUV=mat2(.118,.061,-.061,.118)*metres;
  vec4 marks=texture2D(asphaltWear,patchUV);
  float repaired=smoothstep(.499,.591,marks.r-.18*marks.g-.12*marks.a);
  vec2 bed=mat2(.416,.181,-.181,.416)*metres;
  float stone=texture2D(damagedRoad,bed).g;
  float coat=texture2D(damagedRoad,mat2(-.38,.17,-.17,-.38)*bed).r;
  vec4 chips=texture2D(asphaltWear,metres*.31);
  float fractures=marks.b+.53*chips.b;
  float embedded=clamp(.206+15.7*stone+2.42*coat,.43,1.56);
  float rough=mix(embedded,.644+8.2*stone,repaired);
  rough*=1.064-.225*repaired+.24*(chips.r-.5)-.28*marks.a-.63*fractures-.16*chips.g;
  float amount=focus;
  #ifdef STREET_ATLAS
    // Exclude planted yards, grass, sand and water. Leave district
    // shadows and the actual map's painted centre markings in place.
    vec2 difference=abs(city.rg-city.gb);
    amount*=1.-smoothstep(.012,.039,max(difference.x,difference.y));
    amount*=1.-smoothstep(.128,.216,city.g);
  #else
    // The aerial scan carries the district's colour from a distance.
    // At eye level its coarse, 30 m grain would compete with the
    // aggregate below. Keep broad tonal variation and lose the blur.
    vec3 aerial=texture2D(map,vMapUv).rgb;
    vec3 road=mix(aerial,vec3(.121,.118,.116),.73*amount);
    diffuseColor.rgb*=road/max(aerial,vec3(.014));
  #endif
  diffuseColor.rgb*=mix(1.,clamp(rough,.28,1.61),amount);
  float lift=amount*(.002*(chips.r-.5)+.0068*(stone-.041)-.0028*fractures+.0017*marks.r);
  #include <roughnessmap_fragment>
  roughnessFactor+=amount*(.116*(chips.r-.5)-.127*repaired-.16*marks.a+.044*fractures);
`
const detailRoads=new WeakMap<Surfaces,T.Texture>()
export function asphaltMap(kit:Surfaces,map:T.Texture){detailRoads.set(kit,map)}

// Follow the road profile over the length of the marking. Raised boxes
// left a black strip of shadow under each white bar on a slope.
export function roadStripe(b:Batch,d:number,x:number,w:number,l:number,c:number,axis:(d:number)=>number){
  b.sweep(trafficPaint(b.kit),d-l*.5,d+l*.5,[[x-w*.5,.006],[x+w*.5,.006]],c,1,1.74,axis)
}

export function asphaltDetail(kit:Surfaces,m:T.MeshStandardMaterial,atlas=false){
  const scan=detailRoads.get(kit)
  if(!scan)return
  const wear=wearMap(kit),compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+(atlas?'-city-wear':'-road-wear')
  if(atlas)m.defines={...m.defines,STREET_ATLAS:1}
  m.onBeforeCompile=function(shader,r){
    compile.call(this,shader,r)
    shader.uniforms.damagedRoad={value:scan}
    shader.uniforms.asphaltWear={value:wear}
    shader.fragmentShader='uniform sampler2D damagedRoad,asphaltWear;\n'+reliefNormal+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',chip)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=applyWear(normal,-vViewPosition,lift,1.-smoothstep(.01,.143,width));
      `)
  }
}

// Only lane and crosswalk paint use this material. Rails, vehicles and
// signal hardware share 'paint' and must retain their original finish.
export function trafficPaint(kit:Surfaces){
  const key='road-marking'
  if(kit.has(key))return key
  if(!detailRoads.has(kit))return 'paint'
  const map=wearMap(kit)
  const m=new T.MeshStandardMaterial({map,roughness:.76})
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec4 survey=vec4(position,1.);
      #ifdef USE_INSTANCING
        survey=instanceMatrix*survey;
      #endif
      vMapUv=(modelMatrix*survey).xz;
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 weather=texture2D(map,vMapUv*.268);
      vec4 rub=texture2D(map,vMapUv*vec2(.119,.079));
      float chip=clamp(.19*weather.g+.71*weather.b+.59*weather.a+.72*rub.g+
        .37*smoothstep(.57,.78,rub.r),0.,1.);
      diffuseColor.rgb*=.73+.31*weather.r;
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.061,.058,.056),chip);
    `)
  }
  return kit.set(key,m)
}
