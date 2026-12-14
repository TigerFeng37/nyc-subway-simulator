import * as T from 'three'
import type {Surfaces} from './materials.ts'
import {masonry} from './nyc-masonry.ts'
import {wearMap} from './wear-map.ts'

// Parts 0 and 1 are the wall and its returns, 2 is the projecting
// stonework, 3 to 6 are sash, paired, curtain and loft glass. Door
// and shop panels use their own UV ranges on the same instanced draw.
const varying=/* glsl */`
  varying vec4 baySurface;
  varying vec4 bayLot;
`
const locate=/* glsl */`
  #include <uv_vertex>
  mat4 basis=modelMatrix;
  #ifdef USE_INSTANCING
    basis=basis*instanceMatrix;
  #endif
  vec3 anchor=basis[3].xyz;
  vec3 metric=vec3(length(basis[0].xyz),length(basis[1].xyz),length(basis[2].xyz));
  vec3 corner=position*metric;
  // A single running bond across adjoining bays and successive floors.
  // Carry the courses around the reveal instead of stretching one texel.
  vec2 wallPoint=vec2(dot(anchor,normalize(basis[0].xyz)),anchor.y)+corner.xy;
  wallPoint+=corner.z*normal.xy;
  vMapUv=wallPoint;
  #ifdef USE_NORMALMAP
    vNormalMapUv=wallPoint;
  #endif
  baySurface=vec4(uv,detailPart);
  if(detailPart.x<-.5){
    float span=min(metric.x*.87,metric.y*.78);
    baySurface.xy=(uv-vec2(.5,.561))*metric.xy/span+.5;
  }
  vec3 seed=fract(floor(anchor*7.+.5)*vec3(.1031,.11369,.13787));
  seed+=dot(seed,seed.yzx+19.19);
  bayLot=vec4(fract((seed.xx+seed.yz)*seed.zy),position.xy);
`
// Vary the light and the contents independently from the building
// palette. All day/night choices derive from the fixed bay transform.
const finish=/* glsl */`
  uniform sampler2D bayWindows,bayEntries,bayShops,bayTrades,wallWear;
  uniform float streetNight;
`
const shade=/* glsl */`
  #include <color_fragment>
  vec3 wallPaint=diffuseColor.rgb;
  vec2 st=baySurface.xy;
  float part=baySurface.z;
  float cladding=baySurface.w;
  float choice=bayLot.x;
  float lamp=bayLot.y;
  float grainWeight=0.;
  float finishRoughness=.83;
  vec3 behind=vec3(0.);
  vec2 du=dFdx(st),dv=dFdy(st);
  float pixel=max(length(du),length(dv));
  float clear=1.-smoothstep(.019,.113,pixel);
  vec2 micro=fwidth(vMapUv);
  if(part<2.5){
    vec3 course=texture2D(map,vMapUv).rgb;
    vec4 grain=texture2D(wallWear,vMapUv*.303);
    vec4 stain=texture2D(wallWear,vMapUv*vec2(.146,.038)+.371);
    float tone=dot(course,vec3(.32,.5,.18));
    vec3 stone=wallPaint;
    if(part>1.5){
      // The top of a sill accumulates dust. Its underside and its
      // junction with the wall retain a narrow contact shadow.
      stone=mix(vec3(.355,.316,.263),wallPaint,.22);
      if(cladding>1.5)stone=mix(wallPaint,vec3(.057,.066,.073),.72);
      stone*=.88+.31*grain.r-.22*grain.g-.22*grain.b;
      grainWeight=.095;
    }else if(cladding<.5){
      float mortar=smoothstep(.045,.116,course.g)*(.76+.24*grain.r);
      vec3 brick=wallPaint*clamp(.31+5.35*tone,.49,1.44);
      vec3 joint=mix(vec3(.289,.249,.207),wallPaint,.41)*(.75+1.55*tone);
      stone=mix(brick,joint,mortar);
      grainWeight=.82;
    }else{
      // Cut brownstone, ashlar and large modern cladding panels.
      vec2 cellSize=cladding<1.5?vec2(.96,.386):vec2(1.63,.82);
      vec2 slab=vMapUv/cellSize;
      if(cladding<1.5)slab.x+=.5*mod(floor(slab.y),2.);
      vec2 seam=(.5-abs(fract(slab)-.5))*cellSize;
      vec2 joint=1.-smoothstep(vec2(.003),.008+micro*.69,seam);
      float band=max(joint.x,joint.y)*(1.-smoothstep(.02,.17,max(micro.x,micro.y)));
      float patina=fract(dot(floor(slab),vec2(.387,.781)));
      stone*=.86+.23*grain.r+.08*patina-.38*band;
      grainWeight=.055;
    }
    vec2 local=bayLot.zw;
    float drip=exp(-27.*abs(abs(local.x)-.28))*smoothstep(.16,.245,local.y);
    drip*=1.-smoothstep(.239,.32,local.y);
    stone*=.915+.19*stain.r-.104*grain.g-.21*grain.b-.136*stain.a-drip*.193;
    if(part<-.5){
      // Weathered paint from the bottom-right quadrant of the shop
      // sheet. Leave mortar, cracks and the wall's original tint visible.
      vec2 tile=floor(vec2(choice,lamp)*2.);
      vec2 tc=vec2(.502,.002)+tile*.25+clamp(st,0.,1.)*.246;
      vec3 art=textureGrad(bayShops,tc,du*.246,dv*.246).rgb;
      vec2 rim=.5-abs(st-.5);
      float opacity=smoothstep(.013,.073,min(rim.x,rim.y));
      stone=mix(stone,art*(.56+.8*tone+.43*grain.r),opacity*(.8-.36*grain.g-.22*grain.b));
    }
    if(part>.5&&part<1.5)stone*=.59;
    diffuseColor.rgb=stone;
    finishRoughness=.79+.15*grain.r;
  }else if(part<6.5){
    vec2 tile=floor(4.*vec2(choice,fract(37.*choice)));
    vec2 scale=vec2(.242);
    vec2 inset=vec2(.004);
    if(part<3.5){
      scale.x=.117;inset.x+=.125*step(.5,fract(choice*13.));
    }
    vec2 tc=tile*.25+inset+st*scale;
    // Groups of original wood sashes and occasional replacement
    // frames. Keep an entire property's trim in one colour family.
    float trim=fract(dot(wallPaint,vec3(47.,19.,31.)));
    bool ivory=part<4.5&&(trim<.39||choice<.077);
    tc.x=tc.x*.5+(ivory?.5:0.);
    scale.x*=.5;
    vec3 room=textureGrad(bayWindows,tc,du*scale,dv*scale).rgb;
    vec2 frame=.5-abs(st-.5);
    float border=smoothstep(.008,.039+pixel*.3,min(frame.x,frame.y));
    float glazing=smoothstep(.003,.019,room.g)*border;
    vec2 sashGap=abs(st-.5);
    float sash=min(sashGap.y,part>3.5?sashGap.x:1.);
    glazing*=mix(1.,smoothstep(.008,.026,sash),clear);
    if(part>4.5){
      vec2 bars=vec2(part>5.5?5.:3.,part>5.5?4.:2.);
      vec2 grid=abs(fract(st*bars+.5)-.5);
      vec2 lines=1.-smoothstep(vec2(.016),vec2(.047)+pixel*bars*.41,grid);
      float mullion=max(lines.x,lines.y)*clear;
      room=mix(room,vec3(.016,.018,.021),mullion);
      glazing*=1.-mullion;
    }
    vec3 rail=ivory?vec3(.38,.365,.325):vec3(.014,.017,.02);
    room=mix(rail,room,border);
    float occlusion=.57+.43*smoothstep(0.,.148,min(frame.x,frame.y));
    diffuseColor.rgb=(room*(1.05+.54*choice)+vec3(.013,.02,.032)*glazing)*occlusion;
    finishRoughness=mix(.6,.22,glazing);
    float lit=smoothstep(.729,.917,lamp);
    vec3 light=mix(vec3(.94,.488,.197),vec3(1.,.853,.659),fract(7.*choice));
    behind=light*lit*glazing*(.27+1.13*smoothstep(.005,.23,room.r))*(.63+.4*st.y);
  }else if(part<7.5){
    vec2 tile=vec2(floor(choice*4.),1.-clamp(cladding,0.,1.));
    vec2 scale=vec2(.245,.492);
    vec3 door=textureGrad(bayEntries,tile*vec2(.25,.5)+.5*(vec2(.25,.5)-scale)+st*scale,du*scale,dv*scale).rgb;
    diffuseColor.rgb=door*.88;
    finishRoughness=.48;
    behind=vec3(.47,.29,.14)*smoothstep(.059,.38,door.g)*smoothstep(.56,.78,st.y);
  }else{
    // Each half-width quadrant holds four stores. The red channel
    // selects a store while green holds its horizontal crop.
    float shop=floor(wallPaint.r*28.);
    float block=floor((shop<12.?shop:shop-12.)*.25);
    vec2 origin=vec2(mod(block,2.),1.-floor(.5*block))*.5;
    vec2 scale=vec2(wallPaint.g*.5,.122);
    float row=mod(shop,4.);
    vec2 tc=origin+vec2(.25-.5*scale.x,.0015+(3.-row)*.125)+st*scale;
    vec3 store=shop<12.?textureGrad(bayShops,tc,du*scale,dv*scale).rgb:
      textureGrad(bayTrades,tc,du*scale,dv*scale).rgb;
    float fascia=step(shop>=12.&&shop<19.?.706:.754,st.y);
    float openShop=shop==3.||shop==7.||shop==23.?0.:1.;
    vec2 frame=.5-abs(st-.5);
    float glint=smoothstep(.012,.066,min(frame.x,frame.y))*(1.-fascia)*openShop;
    diffuseColor.rgb=store*(.96+.18*choice)+glint*vec3(.006,.011,.017);
    finishRoughness=mix(.68,.27,glint);
    bool neon=shop==20.||shop==22.;
    bool chain=shop>=12.&&shop<16.;
    vec3 light=neon?vec3(1.1,1.68,1.87):chain?vec3(1.72,1.66,1.53):vec3(1.57,1.39,1.23);
    float litSign=fascia*mix(.63,1.74,smoothstep(.19,.78,max(store.g,store.b)));
    behind=store*light*(.64+.48*lamp)*(.85*glint+litSign*openShop);
    if(neon)behind+=store*1.13*smoothstep(.23,.69,max(store.g,store.b));
  }
  totalEmissiveRadiance+=streetNight*behind;
`

export function prepareBays(kit:Surfaces,night:T.Uniform<number>){
  const library=masonry(kit)
  if(!library||kit.has('nyc-bay')||kit.has('nyc-retail'))return
  // Low keeps the same businesses at the same addresses using one
  // smaller texture and one instanced flat draw per block.
  if(library.retail){
    const panel=new T.MeshStandardMaterial({map:library.retail,roughness:.49})
    panel.customProgramCacheKey=()=> 'nyc-retail'
    panel.onBeforeCompile=shader=>{
      shader.uniforms.streetNight=night
      shader.vertexShader='varying float trading;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float id=floor(instanceColor.r*28.);
        vec2 cell=vec2(mod(id,4.),6.-floor(id*.25));
        vec2 st=vec2(.5+(uv.x-.5)*instanceColor.g,.018+.964*uv.y);
        vMapUv=(cell+st)/vec2(4.,7.);
        trading=(id==3.||id==7.||id==23.)?0.:1.;
      `)
      shader.fragmentShader='uniform float streetNight; varying float trading;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          totalEmissiveRadiance+=diffuseColor.rgb*streetNight*trading*vec3(1.54,1.39,1.28);
        `)
    }
    kit.set('nyc-retail',panel)
    return
  }
  const {brick,joints,rooms,entries,fronts,trades}=library
  if(!brick||!rooms)return
  const m=new T.MeshStandardMaterial({map:brick,normalMap:joints??null,roughness:.84})
  m.customProgramCacheKey=()=> 'nyc-bay'
  const wear=wearMap(kit)
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      bayWindows:{value:rooms},bayEntries:{value:entries??rooms},wallWear:{value:wear},
      bayShops:{value:fronts??rooms},bayTrades:{value:trades??rooms},streetNight:night
    })
    shader.vertexShader='attribute vec2 detailPart;\n'+varying+shader.vertexShader.replace('#include <uv_vertex>',locate)
    shader.fragmentShader=varying+finish+shader.fragmentShader
      .replace('#include <map_fragment>','').replace('#include <color_fragment>',shade)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=finishRoughness;')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(mix(nonPerturbedNormal,normal,grainWeight));
      `)
  }
  kit.set('nyc-bay',m)
}
