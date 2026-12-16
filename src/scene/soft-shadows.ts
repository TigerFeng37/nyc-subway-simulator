import {DepthFormat,DepthTexture,NearestFilter,RedFormat,ShaderChunk,ShaderLib,UnsignedIntType,WebGLRenderTarget,type DirectionalLight,type SpotLight} from 'three'

// Contact-hardening shadows (PCSS). A blocker search over raw depth
// estimates the average distance to the occluder; the penumbra grows with
// that distance times the size of the light, then a rotated Vogel-disc
// filter of that radius gives the lit fraction. Raw depth needs a
// comparison-free sampler, so these lights own their shadow maps
// (softShadowMap) and Three's sampler2DShadow path is bypassed for them.
//
// light.userData.sourceSize is the physical size of the emitter:
//   DirectionalLight: tangent of its angular diameter (sun 0.0093, 0.53 deg)
//   SpotLight: diameter in metres
// A light without it falls back to a fixed filter of `minTexels`.
// softLight(light,...) turns that into the per-frame parameters below.
//
// The parameters reach every lit material through two shared vec4
// uniforms, softDirectional and softSpot, registered once on the lit
// ShaderLib entries (a plain object is shared by reference when Three
// clones uniforms). They describe the first shadow-casting directional
// light and the first shadow-casting spot light in the scene:
//   x: penumbra scale (directional: uv per unit depth; spot: size/2tan)
//   y: minimum filter radius in texels   z: 1 full taps, 0 reduced
// Every shadow-casting directional or spot light must call
// softShadowMap before its first render, or its map is a comparison
// texture that this sampler cannot read.

let high=true
const direction={x:0,y:1.3,z:1,w:0},cone={x:0,y:1.3,z:1,w:0}
for(const name of ['lambert','phong','standard','physical','toon'] as const){
  Object.assign(ShaderLib[name].uniforms,{softDirectional:{value:direction},softSpot:{value:cone}})
}
export const softQuality=(q:'low'|'auto'|'high')=>{high=q==='high'}

// Angular size of the sun: the disc plus a little aureole near the
// horizon, where haze scatters light around it.
export const sunTan=(elevation:number)=>.0093*(1+.75*(1-Math.min(1,Math.max(0,(elevation-.04)/.3))))

// Spot shadow cameras are linearised in the shader from these.
const spot={near:.5,far:150}

// Vogel disc taps are unrolled with constant offsets: dynamic indexing
// of a constant array is slow on some GPUs.
const pts=Array.from({length:16},(_,i)=>{
  const r=Math.sqrt((i+.5)/16),a=i*2.399963229728653
  return [r*Math.cos(a),r*Math.sin(a)].map(v=>v.toFixed(5))
})
// every `stride`-th tap, `count` of them, each as a GLSL statement
const unroll=(count:number,stride:number,body:(offset:string)=>string)=>
  Array.from({length:count},(_,i)=>`{vec2 o=softRot(vec2(${pts[i*stride]}),spin)*RADIUS;${body('o')}}`).join('\n    ')
// blocker search: sun 4 taps (+ centre), spot 8; Auto halves
const search=(sample:string)=>(n:number,stride:number)=>unroll(n,stride,()=>
  `float d=texture(map,c.xy+o).r;float b=step(d,c.z+dot(g,o));sum+=b*${sample};n+=b;`)
const filter=(n:number,stride:number,fine:boolean)=>unroll(n,stride,()=>fine?
  'lit+=softCompare(map,hi,c.xy+o,c.z+dot(g,o));':'lit+=step(c.z+dot(g,o),texture(map,c.xy+o).r);')
const radius=(code:string,r:string)=>code.replace(/RADIUS/g,r)
const both=(f:(n:number,stride:number)=>string,r:string,high:number,low:number)=>
  `if(full){${radius(f(high,16/high),r)}}else{${radius(f(low,16/low),r)}}`

// Disc filter of radius r (uv). Up to ~3 texels: bilinear taps in one
// fixed orientation (smooth, noise-free); wider penumbrae are soft enough
// for 16 nearest taps with per-pixel noise. Reduced halves both. The
// bilinear taps cost four fetches each and dominate the lit pass, so the
// sun (small, sharp penumbrae) uses 4 where the lamp's spot uses 8.
const softFilterFn=(name:string,small:number)=>/* glsl */`
float ${name}(highp sampler2D map,ivec2 texSize,vec3 c,vec2 g,float r,vec2 spin,bool full){
  float lit=0.;
  if(r*float(texSize.x)<3.){
    spin=vec2(.92388,.38268);
    ivec2 hi=texSize-1;
    ${both((n,st)=>filter(n,st,true),'r',small,small/2)}
    return lit/(full?${small}.:${small/2}.);
  }
  ${both((n,st)=>filter(n,st,false),'r',16,8)}
  return lit/(full?16.:8.);
}`

// The core is shared with the cached structure map, so it is guarded.
export const softCore=/* glsl */`
#ifndef SOFT_SHADOW_CORE
#define SOFT_SHADOW_CORE
// Receiver-plane depth slope (depth per uv) from screen derivatives of
// the shadow coordinate, or from two tangents projected into the map.
vec2 softSlope(vec3 dx,vec3 dy){
  float det=dx.x*dy.y-dx.y*dy.x;
  if(abs(det)<1e-14)return vec2(0.);
  return clamp(vec2(dx.z*dy.y-dy.z*dx.y,dx.x*dy.z-dy.x*dx.z)/det,-2.,2.);
}
// Interleaved gradient noise per screen pixel: fine grain at any range.
// (A hash of the map texel looked like blocks from 0.5 m away.)
vec2 softSpinAt(){
  float a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  return vec2(cos(a),sin(a));
}
vec2 softRot(vec2 p,vec2 s){return vec2(p.x*s.x-p.y*s.y,p.x*s.y+p.y*s.x);}
float softLinear(float z,vec2 range){return range.x*range.y/(range.x-z*(range.x-range.y));}
const float softCap=.0065;
// Bilinear comparison of the four texels around uv, as hardware PCF
// does: edges stay smooth at a few texels' radius.
float softCompare(highp sampler2D map,ivec2 hi,vec2 uv,float z){
  vec2 p=uv*vec2(hi+1)-.5;
  vec2 f=fract(p);
  ivec2 b=ivec2(floor(p));
  vec4 l=step(vec4(z),vec4(
    texelFetch(map,clamp(b,ivec2(0),hi),0).r,
    texelFetch(map,clamp(b+ivec2(1,0),ivec2(0),hi),0).r,
    texelFetch(map,clamp(b+ivec2(0,1),ivec2(0),hi),0).r,
    texelFetch(map,clamp(b+ivec2(1,1),ivec2(0),hi),0).r));
  return mix(mix(l.x,l.y,f.x),mix(l.z,l.w,f.x),f.y);
}
${softFilterFn('softFilter',8)}
${softFilterFn('softFilterSun',4)}
// Orthographic (sun, tunnel directional light). pen: uv width of penumbra
// per unit of depth difference. reach: deepest blocker searched (depth).
float orthoShadow(highp sampler2D map,vec3 c,vec2 g,float pen,float minTexels,float reach,bool full){
  vec2 spin=softSpinAt();
  ivec2 texSize=textureSize(map,0);
  float r=minTexels/float(texSize.x);
  if(pen>0.){
    float sr=min(.5*pen*min(c.z,reach),softCap);
    float d0=texture(map,c.xy).r,b0=step(d0,c.z),sum=b0*d0,n=b0;
    ${both(search('d'),'sr',4,2)}
    if(n==0.)return 1.;
    if(n==(full?5.:3.))return 0.;
    r=clamp(.5*pen*(c.z-sum/n),r,max(r,softCap));
  }
  return softFilterSun(map,texSize,c,g,r,spin,full);
}
// Perspective (spot): the penumbra at the receiver is
// size*(dr-db)/db wide, a fraction size/(2 tan(half fov)) per unit of
// (1/db-1/dr) of the map.
float perspShadow(highp sampler2D map,vec3 c,vec2 g,float k,float minTexels,bool full,vec2 range){
  vec2 spin=softSpinAt();
  ivec2 texSize=textureSize(map,0);
  float dr=softLinear(c.z,range);
  float r=minTexels/float(texSize.x);
  if(k>0.){
    float sr=min(.5*k*2.33/dr,.05);
    float d0=texture(map,c.xy).r,b0=step(d0,c.z),sum=b0*softLinear(d0,range),n=b0;
    ${both(search('softLinear(d,range)'),'sr',8,4)}
    if(n==0.)return 1.;
    if(n==(full?9.:5.))return 0.;
    float db=sum/n;
    r=clamp(.5*k*(dr-db)/(db*dr),r,max(r,.05));
  }
  return softFilter(map,texSize,c,g,r,spin,full);
}
#endif
`

const frame=`
  shadowCoord.xyz/=shadowCoord.w;
  vec2 slope=softSlope(dFdx(shadowCoord.xyz),dFdy(shadowCoord.xyz));
  shadowCoord.z+=shadowBias;
  bool inFrustum=shadowCoord.x>=0.&&shadowCoord.x<=1.&&shadowCoord.y>=0.&&shadowCoord.y<=1.&&shadowCoord.z<=1.;
`
const functions=()=>`
#if defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF )
${softCore}
uniform vec4 softDirectional;
uniform vec4 softSpot;
float getShadow( highp sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ){
  ${frame}
  float shadow=1.;
  if(inFrustum&&shadowIntensity>0.)shadow=orthoShadow(shadowMap,shadowCoord.xyz,slope,softDirectional.x,softDirectional.y,.3,softDirectional.z>.5);
  return mix(1.,shadow,shadowIntensity);
}
float getSpotShadow( highp sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ){
  ${frame}
  float shadow=1.;
  if(inFrustum&&shadowIntensity>0.)shadow=perspShadow(shadowMap,shadowCoord.xyz,slope,softSpot.x,softSpot.y,softSpot.z>.5,vec2(${spot.far.toFixed(1)},${spot.near.toFixed(3)}));
  return mix(1.,shadow,shadowIntensity);
}
#endif
`

const base=ShaderChunk.shadowmap_pars_fragment
function patch(){
  ShaderChunk.shadowmap_pars_fragment=base
    .replace('uniform sampler2DShadow directionalShadowMap[','uniform highp sampler2D directionalShadowMap[')
    .replace('uniform sampler2DShadow spotShadowMap[','uniform highp sampler2D spotShadowMap[')+functions()
}
if(!ShaderChunk.lights_fragment_begin.includes('getSpotShadow')){
  ShaderChunk.lights_fragment_begin=ShaderChunk.lights_fragment_begin.replace('getShadow( spotShadowMap','getSpotShadow( spotShadowMap')
  if(!ShaderChunk.lights_fragment_begin.includes('getSpotShadow( spotShadowMap'))throw new Error('soft-shadows: spot getShadow call not found')
  patch()
}

// Retune the spot linearisation. Call before the first program compiles.
export function configureSpot(light:SpotLight){
  const near=light.shadow.camera.near,far=light.distance||light.shadow.camera.far
  if(near===spot.near&&far===spot.far)return
  spot.near=near;spot.far=far
  patch()
}

// Directional and spot lights need a depth texture without comparison.
export function softShadowMap(light:DirectionalLight|SpotLight){
  const shadow=light.shadow!
  if(shadow.map)return
  const {x,y}=shadow.mapSize
  const depth=new DepthTexture(x,y,UnsignedIntType)
  depth.name=light.name+'.shadowMap'
  depth.format=DepthFormat
  depth.compareFunction=null
  depth.minFilter=depth.magFilter=NearestFilter
  shadow.map=new WebGLRenderTarget(x,y,{format:RedFormat,depthTexture:depth})
  shadow.map.texture.name=light.name+'.shadowMap'
  shadow.camera.updateProjectionMatrix()
  if((light as SpotLight).isSpotLight)configureSpot(light as SpotLight)
}

// Publish this light's size and filter settings. Directional: extent and
// depth of the ortho map in metres. Spot: from its cone. Call each frame
// (cheap); quality comes from softQuality.
export function softLight(light:DirectionalLight|SpotLight,minTexels:number,extent=1,depth=1){
  const size=light.userData.sourceSize??0
  const spotLight=light as SpotLight
  const u=spotLight.isSpotLight?cone:direction
  u.x=spotLight.isSpotLight?size/(2*Math.tan(spotLight.angle*spotLight.shadow.focus)):size*depth/extent
  u.y=minTexels;u.z=high?1:0
}
