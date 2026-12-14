import {MeshStandardMaterial,Vector2,type Texture} from 'three'
import {reliefNormal,tileSpan} from './station-wear.ts'

// The rolled sheets have horizontal grain (U), while wheel marks run
// along the rail (V). Three's GGX lobe stretches *across* the grooves.
// The tangent frame comes from the same UVs as the actual normal map.
export function brushedMetal(shader:Parameters<MeshStandardMaterial['onBeforeCompile']>[0],alongV=false){
  const define='#define USE_ANISOTROPY\n'
  shader.uniforms.anisotropyVector={value:alongV?new Vector2(.27,0):new Vector2(0,.386)}
  shader.vertexShader=define+shader.vertexShader
  shader.fragmentShader=define+shader.fragmentShader.replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    // Narrow rolled returns and atlas seams may have a degenerate or
    // skewed UV frame. GGX needs two unit vectors in the perturbed plane.
    vec3 t=material.anisotropyT-normal*dot(material.anisotropyT,normal);
    if(dot(t,t)<.000001){
      t=cross(normal,abs(normal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.));
      material.anisotropy=0.;
    }
    material.anisotropyT=normalize(t);
    material.anisotropyB=cross(normal,material.anisotropyT);
    // Preserve the enamel bands in the older car atlases and the oxidised
    // shoulders of the rails. They do not have a rolled mirror finish.
    material.anisotropy*=smoothstep(.42,.75,metalnessFactor)*(1.-smoothstep(.33,.59,roughnessFactor));
    material.alphaT=mix(pow2(material.roughness),1.,pow2(material.anisotropy));
  `)
}

// A thin barrier transmits the view on the other side, but its interface
// still reflects a full-strength dielectric lobe at a grazing angle.
export function glazing(m:MeshStandardMaterial){
  m.metalness=0
  m.roughness=.095
  m.customProgramCacheKey=()=> 'station-glazing'
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=1.-saturate(dot(normal,geometryViewDir));
      float reflection=.043+.77*pow(edge,5.);
      float alpha=mix(diffuseColor.a,1.,reflection);
      outgoingLight=mix(totalDiffuse+.28*reflectedLight.directSpecular,radiance,reflection/alpha);
      diffuseColor.a=alpha;
      #include <opaque_fragment>
    `)
  }
}

// BoxGeometry gives every face the whole unit square. Recover the actual
// width and height of the visible face before sampling a material. Seed
// from the placement, not the instance index, which changes with streaming.
const face=`
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec2 extent=abs(normal.y)>.9?size.xz:abs(normal.x)>.9?size.zy:size.xy;
  vec2 localFace=(uv-.5)*extent;
  vec2 seed=fract(instanceMatrix[3].xz*mat2(.171,.373,.319,.127));
`

// Only the unit boxes have all three coordinates at +/- half.
// A cylinder's UV seam and a flat sign have no return to round.
const rimVary='varying vec4 vRim, vMetricFace;\n'
const rimVertex=(limit:number)=>/* glsl */`
  vMetricFace=vec4(localFace,extent*.5);
  vRim=vec4(0.);
  float radius=min(${limit},.21*min(size.x,min(size.y,size.z)));
  if(radius>0.&&all(equal(abs(position),vec3(.5)))){
    vec3 alongU=abs(normal.y)>.9?vec3(1.,0.,0.):vec3(normal.z,0.,-normal.x);
    vRim=vec4(normalize(mat3(modelViewMatrix)*(mat3(instanceMatrix)*alongU)),radius);
  }
`
// Widen the triangular slope profile by the pixel footprint in each
// axis, preserving its area as the edge goes subpixel.
const rimProfile=/* glsl */`
  vec2 dx=dFdx(vMetricFace.xy),dy=dFdy(vMetricFace.xy);
  vec2 inset=max(vec2(0.),vMetricFace.zw-abs(vMetricFace.xy));
  vec2 pixel=abs(dx)+abs(dy);
  vec2 width=max(vec2(.00001),vRim.w+.6*pixel);
  vec2 bevel=max(vec2(0.),1.-inset/width)*vRim.w/width;
  vec2 tilt=sign(vMetricFace.xy)*bevel;
`
// Layer this slope over the scanned texture's normal. Broaden specular
// highlights where a pixel spans the bend in the normal.
const rimNormal=/* glsl */`
  vec3 bendNormal=vRim.xyz*(faceDirection*tilt.x)+cross(nonPerturbedNormal,vRim.xyz)*tilt.y;
  normal=normalize(normal+bendNormal*max(0.,dot(normal,nonPerturbedNormal)));
  vec2 blur=min(bevel*3.,pixel/width);
  roughnessFactor=max(roughnessFactor,.43*sqrt(max(blur.x,blur.y)));
`

export function metricFaces(m:MeshStandardMaterial,metres:number){
  m.customProgramCacheKey=()=> 'metric-faces'
  m.onBeforeCompile=shader=>{
    const block=shader.instancing&&!shader.aoMap
    const vary=block?rimVary:''
    shader.uniforms.tileSize={value:metres}
    shader.vertexShader=vary+'uniform float tileSize;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        ${face}
        ${block?rimVertex(.012):''}
        vMapUv=localFace/tileSize+seed;
        vNormalMapUv=vMapUv;
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv=vMapUv;
        #endif
        #ifdef USE_AOMAP
          vAoMapUv=vMapUv;
        #endif
      #endif
    `)
    // Small gaps between pieces of ballast remain dark in direct sun,
    // well below the resolution of either shadowing pass.
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      #ifdef USE_AOMAP
        diffuseColor.rgb*=.23+.96*texture2D(aoMap,vAoMapUv).r;
      #endif
    `)
    if(block)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      ${rimProfile}
      if(vRim.w>0.){
        ${rimNormal}
      }
    `)
  }
}

// Thirteen courses of aged timber. Give each tie a continuous grain, a
// different board and a dark, oil-soaked strip beneath each rail seat.
// Long cable covers and plank walks have their grain along the alignment.
export function timber(map:Texture,normalMap:Texture,mask?:Texture){
  const m=new MeshStandardMaterial({map,normalMap,normalScale:new Vector2(.95,1.15),roughness:.84})
  m.customProgramCacheKey=()=>mask?'rail-timber-worn':'rail-timber'
  m.onBeforeCompile=shader=>{
    const vary='varying vec3 vBoard;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        ${face}
        vec2 along=extent.x>extent.y?uv:uv.yx;
        // The scan's saw cuts lie halfway between integer courses.
        // Centre both faces on the board, leaving a small bleed margin.
        vMapUv=vec2(max(extent.x,extent.y)*along.x*.43+seed.x,(floor(seed.y*13.)+.58+along.y*.84)/13.);
        vBoard=vec3(position.x*size.x,position.y+.5,step(2.4,size.x)*step(size.z,.26));
      #else
        vMapUv=vec2(uv.y*.395,uv.x*.246+.0371);
        vBoard=vec3(0.,1.,0.);
      #endif
      vNormalMapUv=vMapUv;
    `)
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 wood=texture2D(map,vMapUv).rgb;
      float grain=dot(wood,vec3(.28,.61,.11));
      float bearing=1.-smoothstep(.08,.245,abs(abs(vBoard.x)-.75));
      float stain=vBoard.z*(.44*bearing+.19*(1.-smoothstep(.0,.82,abs(vBoard.x))));
      float wear=clamp(.06+grain*10.9,.25,2.86);
      diffuseColor.rgb*=mix(wood*10.,vec3(wear),.85)*(1.-stain)*mix(.59,1.,vBoard.y);
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(roughness-.22*stain+.08*(wear-1.),.49,.98);
    `)
    if(mask){
      shader.uniforms.wearField={value:mask}
      shader.fragmentShader='uniform sampler2D wearField;\n'+reliefNormal+
        shader.fragmentShader.replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          // Split fibres follow the timber grain. Oil under the plates
          // spreads farther into open checks than into sound wood.
          vec3 fibre=texture2D(wearField,vMapUv*vec2(1.29,7.61)).rgb;
          vec3 split=texture2D(wearField,vMapUv*vec2(.69,23.1)).rgb;
          float fleck=split.r-.5;
          float check=max(split.b,.67*split.g)*(.39+.65*fibre.r);
          float edge=vBoard.z*smoothstep(.394,.426,abs(fract(vMapUv.y*13.+.5)-.5));
          float seat=abs(abs(vBoard.x)-.75)+.062*fleck-.051*check;
          float oil=vBoard.z*(1.-smoothstep(.14,.217,seat));
          diffuseColor.rgb*=clamp(1.+.44*(fibre.r-.5)+.68*fleck-.51*check-.24*oil+.16*edge,.29,1.42);
          roughnessFactor=clamp(roughnessFactor+.17*fleck+.13*check-.07*oil,.46,.99);
          float detail=1.-smoothstep(.003,.015,length(fwidth(vMapUv)));
          normal=applyWear(normal,-vViewPosition,.00094*fleck-.0016*check-.00139*edge,detail);
        `)
    }
  }
  return m
}

// Chipped enamel exposes primer and bright steel at the outside bends.
// Water follows the length of each upright, while bag and shoe marks
// accumulate on the lower plate. Keep the coating intact between marks.
const enamel=/* glsl */`
  vec4 flakes=texture2D(wearField,vFinish*.81);
  vec2 paintGrain=texture2D(wearField,vFinish*vec2(3.74,.237)).rg;
  float facing=step(.001,vRim.w);
  float approach=min(inset.x,inset.y);
  float contact=facing*(1.-smoothstep(.0,.006+.024*flakes.r,approach));
  float rain=(paintGrain.x-.5)*smoothstep(.25,.58,flakes.r+.14*rust);
  // Loss changes the height sampled by dFdx/dFdy below. Use the actual
  // distance here so that we never differentiate a screen derivative.
  float bend=facing*max(0.,1.-approach/max(vRim.w,.001));
  float strain=clamp(.21*rust+.62*contact+.36*lower+.35*bend,0.,1.);
  float chipped=smoothstep(.59,.91,flakes.g*.69+strain*.61+rain*.41);
  float scratch=flakes.a*(.33+.49*contact);
  float loss=clamp(chipped+.5*scratch+.27*paintGrain.y*strain,0.,1.)*wear*2.6;
  float polish=lip*(1.-rust)+.43*contact;
  vec3 exposed=mix(vec3(.117,.043,.017),vec3(.317,.283,.234),clamp(polish+flakes.r*.48,0.,1.));
  diffuseColor.rgb=mix(diffuseColor.rgb*(1.-wear*(rain*1.46+scratch)),exposed,loss);
  roughnessFactor=clamp(roughnessFactor+wear*(.38*rain+.11*scratch)-.18*loss*polish,.11,.97);
  metalnessFactor=mix(metalnessFactor,.86,loss*min(1.,polish));
  pit+=.45*rain-1.33*loss;
`

// The red/blue difference in a photographed steel sheet isolates rust
// from the neutral sheet. Keep the specified paint colour between chips.
// These finishes use a single program per geometry type.
export function weathering(m:MeshStandardMaterial,sheet:Texture,grain:Texture,amount:number,mask?:Texture){
  const coating=mask&&['column','steel','paint'].includes(m.name)
  m.customProgramCacheKey=()=>coating?'enamel-finish':'infrastructure-finish'
  m.onBeforeCompile=shader=>{
    if(coating){
      shader.uniforms.wearField={value:mask}
      shader.fragmentShader='uniform sampler2D wearField;\n'+shader.fragmentShader
    }
    shader.uniforms.sheet={value:sheet}
    shader.uniforms.grainMap={value:grain}
    shader.uniforms.wear={value:amount}
    const vary=rimVary+'varying vec2 vFinish; varying float vBottom;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        ${face}
        ${rimVertex(.007)}
        vFinish=localFace+seed*3.;
        vBottom=(position.y+.5)*size.y;
      #else
        vFinish=uv.yx;
        vBottom=1.;
        vMetricFace=vec4(0.,0.,1.,1.);
        vRim=vec4(0.);
      #endif
    `)
    shader.fragmentShader=vary+'uniform sampler2D sheet,grainMap; uniform float wear;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec3 patina=texture2D(sheet,vFinish*.57).rgb;
        float dust=texture2D(grainMap,vFinish*2.13).g;
        float rust=smoothstep(.016,.182,patina.r-patina.b);
        float pit=clamp((dust-.18)*2.3+(patina.g-.143)*3.9,-.76,1.);
        float lower=1.-smoothstep(.0,.16,vBottom);
        ${rimProfile}
        float lip=max(bevel.x,bevel.y);
        float oxide=wear*rust*(.4+.43*lower+.51*lip);
        diffuseColor.rgb*=1.+wear*(pit-.46*lower);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.054,.022)*(.63+1.49*dust),oxide);
        roughnessFactor=clamp(roughnessFactor+wear*(.27*rust+.14*pit)-.086*lip,.09,1.);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // Rust is dielectric. Give the existing sheet a shallow relief
        // in the metric face coordinates, bounded for grazing views.
        metalnessFactor*=1.-oxide;
        ${coating?enamel:''}
        vec2 dPit=vec2(dFdx(pit),dFdy(pit));
        if(vRim.w>0.){
          float det=dx.x*dy.y-dx.y*dy.x;
          vec2 slope=(dy.yx*dPit.x-dx.yx*dPit.y)*vec2(1.,-1.);
          slope*=.0011*wear*sign(det)/max(.0000001,abs(det));
          tilt-=clamp(slope,-.15,.15);
          ${rimNormal}
        }
      `)
  }
}

// Brick courses and corrugations must keep their pitch on both a short
// pier and a full station house. Sweeps already supply transverse/along UVs.
export function cladding(m:MeshStandardMaterial,metres:number,grime:Texture){
  m.customProgramCacheKey=()=> 'exterior-cladding'
  m.onBeforeCompile=shader=>{
    shader.uniforms.tileSize={value:metres}
    shader.uniforms.claddingWear={value:grime}
    // Along-track UVs periodically restart to retain sub-millimetre
    // precision. Complete a whole number of dirt cycles in that span.
    const run=metres*tileSpan
    shader.uniforms.claddingRate={value:new Vector2(.427,.84).multiplyScalar(run).round().divideScalar(run)}
    const vary='varying vec3 siding;\n'
    shader.vertexShader=vary+'uniform float tileSize;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        ${face}
        vec2 sheet=(localFace.yx+extent.yx*.5);
        vMapUv=sheet/tileSize+vec2(0.,seed.x);
        #ifdef USE_BUMPMAP
          vBumpMapUv=vMapUv;
        #endif
        siding=vec3(sheet.yx+seed*5.,abs(normal.y)>.89?1.:sheet.x);
      #else
        siding=vec3(uv.yx*tileSize,uv.x*tileSize);
      #endif
    `)
    shader.fragmentShader=vary+'uniform sampler2D claddingWear; uniform vec2 claddingRate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float soot=texture2D(claddingWear,siding.xy*vec2(claddingRate.x,.085)).r;
      float grit=texture2D(claddingWear,siding.xy*vec2(claddingRate.y,.84)).g;
      float grime=clamp(.51+(soot-.19)*3.17+(grit-.18)*1.94,.08,.95);
      float skirt=1.-smoothstep(0.,.16+.36*grime,siding.z);
      diffuseColor.rgb*=.69+grime*.51;
      diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.593,.52),skirt*(1.12-.61*grime));
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(roughness+.21*(.51-grime)+.041*skirt,.29,.97);
    `)
  }
}
