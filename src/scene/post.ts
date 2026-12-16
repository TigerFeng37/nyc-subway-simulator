import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {ScreenReflections,resolveScreenReflections} from './screen-reflections.ts'
import {beamMaterial} from './dust-beam.ts'
const vertexShader=`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
// Both passes read the same full-resolution depth. The bilateral resolve
// needs the depth of the actual output pixel, even for a one-pixel railing.
const depth=`
uniform highp sampler2D zMap;
uniform vec2 planes;
float rawDepth(vec2 p){return textureLod(zMap,p,0.).r;}
float eyeDepth(float v){return planes.x/((1.-v)+v*(planes.x/planes.y));}
float encodeDepth(float d){return log2(1.+min(50.,d))/6.;}
`
const occlusion=`
${depth}
uniform vec2 px;
uniform float focal;

// Raw perspective depth varies linearly across a plane. Use the nearer
// neighbour on each axis to avoid tilting a surface at a silhouette.
vec3 surfaceNormal(vec2 p,float v,float depth,vec3 ray){
  vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
  vec2 left=v-vec2(rawDepth(p-dx),rawDepth(p-dy));
  vec2 right=vec2(rawDepth(p+dx),rawDepth(p+dy))-v;
  vec2 slope=mix(left,right,lessThan(abs(right),abs(left)));
  slope=mix(slope,right,lessThan(p,px));
  slope=mix(slope,left,greaterThan(p,1.-px));
  slope*=depth*focal*(1./planes.x-1./planes.y);
  return normalize(vec3(slope,1.+dot(ray.xy,slope)));
}
float visibility(vec2 p,float v,float depth){
  if(depth>=46.)return 1.;
  vec3 ray=vec3((p-.5)/px/focal,-1.);
  vec3 normal=surfaceNormal(p,v,depth,ray);
  // Interleave the spiral directions across the 3x3 resolve kernel. Keep
  // the pattern fixed between frames so a stationary camera stays still.
  float angle=6.283185*fract(dot(floor(gl_FragCoord.xy),vec2(.326,.453)));
  vec2 dir=vec2(cos(angle),sin(angle));
  const mat2 turn=mat2(-.75148065,.65975513,-.65975513,-.75148065);
  const int samples=8;
  // Search up to 53 cm. Limit close-ups by angle and extreme zooms by
  // viewport size so a resolution change doesn't resize the shadows.
  float radius=min(min(.53/depth,.11)*focal,.125/max(px.x,px.y));
  float bias=.0005+depth*.00013;
  float result=0.;
  for(int i=0;i<samples;i++){
    float x=(float(i)+.5)/float(samples);
    vec2 offset=round(dir*(1.6+radius*x*x));
    offset=clamp(offset,.5-p/px,(1.-p)/px-.5);
    float other=eyeDepth(rawDepth(p+offset*px));
    // Reconstruct the displacement in metres. A pole in the foreground
    // cannot occlude the far wall or the view through the cab window.
    vec3 delta=vec3(offset*(other/focal),0.)+ray*(other-depth);
    float r2=dot(delta,delta);
    float falloff=max(0.,1.-r2/(.72*.72));
    float cosine=(dot(normal,delta)-bias)*inversesqrt(max(.000001,r2));
    result+=max(0.,cosine-.055)*falloff*falloff;
    dir=turn*dir;
  }
  return 1.-.82*(1.-exp2(-result*(7.2/float(samples))))*(1.-smoothstep(30.,46.,depth));
}

void main(){
  // Start at a full-resolution texel centre, including on odd-sized frames.
  vec2 p=(2.*floor(gl_FragCoord.xy)+.5)*px;
  float v=rawDepth(p),depth=eyeDepth(v);
  gl_FragColor=vec4(visibility(p,v,depth),encodeDepth(depth),0.,1.);
}`
// Metered exposure from the adapted log-luminance (1x1 texture, no readback):
// partial adaptation toward KEY (about the sunlit-exterior log-average; the steep exponent lets a dark cab
// expose past it, camera-style, so bright windows clip). The upward range is
// opened by `lift` (outdoors) so tunnels and night stay dark and moody.
const metered=`
const float toneGain=.472;
const float shadowSlope=1.3,highlightSlope=1.06;
// Oklab chroma grade. Scale = satMid baseline + a low-mid bell (satBell, peaking at okPeak, returning to 1 toward black over okBlack),
// rolling to satHigh over okHighLo..okHighHi; vibrance (gradeVibrance) lifts only chroma below vibChroma.
const float satMid=1.12,satBell=.06,satHigh=.94,okBlack=.3,okLo=.2,okPeak=.42,okMid=.62,okHighLo=.78,okHighHi=.97,gradeVibrance=.28,vibChroma=.13,gradeSplit=1.,gradeMagenta=1.;
const vec3 gradeShadowTint=vec3(.0005,-.0015,.004),gradeHighTint=vec3(.014,.004,-.012),gradeMagentaTint=vec3(.0015,-.0025,.0015);
uniform sampler2D adapt;
uniform float lift;
float autoGain(){
  float logL=texelFetch(adapt,ivec2(0),0).r;
  return clamp(pow(KEY/exp2(logL),1.4),.6,mix(1.45,8.,lift));
}`
const post=`
${depth}
${resolveScreenReflections}
uniform sampler2D frame;
uniform sampler2D halo;
uniform sampler2D glare;
uniform sampler2D wide;
${metered}
uniform sampler2D occlusionMap;
uniform vec2 px;
uniform vec2 aoPixel;
uniform float exposure;
uniform float veil;
uniform float dustHalo;
uniform sampler2D beamTex;
uniform vec2 beamPx;
uniform bool useAO;
uniform bool useBeam;
varying vec2 vUv;
// Depth-aware resolve of the half-res beam: a cross of five taps (two half-res texels wide) averages out the
// march jitter, and taps whose march depth differs from this pixel's depth are down-weighted so light
// from a distant bore does not smear over a near column. The tolerance is generous so the edge stays soft.
vec3 beamLight(vec2 tc,float d){
  float d0=min(d,60.)*(1./64.);
  vec3 sum=vec3(0.);
  float weight=0.;
  for(int i=0;i<5;i++){
    vec2 o=i==0?vec2(0.):i==1?vec2(1.,0.):i==2?vec2(-1.,0.):i==3?vec2(0.,1.):vec2(0.,-1.);
    vec4 tap=texture2D(beamTex,tc+o*beamPx);
    float w=(i==0?2.:1.)*exp(-abs(tap.a-d0)*64./(.8*max(d0*64.,2.)));
    sum+=tap.rgb*w;weight+=w;
  }
  return sum/weight;
}
float h(vec2 p){return fract(52.982*(fract(dot(p,vec2(.06711056,.00583715)))));}
// Only average contact light, never the underlying colours. Depth in
// the green channel keeps thin poles and straps clear of the background.
float filterAO(float distanceToEye){
  if(distanceToEye>=46.)return 1.;
  float center=encodeDepth(distanceToEye);
  vec2 coord=(gl_FragCoord.xy+.5)*.5;
  vec2 delta=.5-fract(coord);
  float sum=.045,weight=.045;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 offset=vec2(float(i),float(j))+delta;
    vec2 sampleAO=textureLod(occlusionMap,(coord+offset)*aoPixel,0.).rg;
    float dz=72.*(sampleAO.y-center);
    float w=max(0.,1.-.21*dot(offset,offset)-dz*dz);
    sum+=sampleAO.x*w;
    weight+=w;
  }
  return sum/weight;
}
// AgX (Blender/Filament, Rec.2020 inset, log2 + sigmoid): neutral mids and
// highlights that desaturate toward white instead of shifting hue. A touch
// of power and saturation gives a mild base look. Returns display-linear.
const mat3 toRec2020=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956);
const mat3 fromRec2020=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
const mat3 agxInset=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859);
const mat3 agxOutset=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405);
vec3 curve(vec3 x){
  x=agxInset*(toRec2020*max(x,vec3(0.)));
  x=(log2(max(x,vec3(1e-10)))+12.47393)/14.674;
  // Filmic split contrast in log space, pivoting on mid-grey (0.18 → .6812)
  // so exposure is unchanged: a steep toe for deep shadows, a gentler
  // shoulder above. Stops below grey are stretched by shadowSlope.
  x=.6812+(x-.6812)*mix(vec3(shadowSlope),vec3(highlightSlope),step(.6812,x));
  x=clamp(x,0.,1.);
  vec3 x2=x*x,x4=x2*x2;
  x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
  // Between AgX's base and punchy looks: more contrast, highlights reach white.
  x=pow(max(agxOutset*x,vec3(0.)),vec3(2.2));
  return clamp(fromRec2020*x,0.,1.);
}
// Chroma scaling in Oklab (perceptual: darks are not over-boosted by display-referred RGB differences).
vec3 oklabGrade(vec3 c){
  vec3 q=pow(max(vec3(dot(vec3(.4122214708,.5363325363,.0514459929),c),dot(vec3(.2119034982,.6806995451,.1073969566),c),dot(vec3(.0883024619,.2817188376,.6299787005),c)),vec3(0.)),vec3(1./3.));
  float L=dot(vec3(.2104542553,.7936177850,-.0040720468),q);
  vec2 ab=vec2(dot(vec3(1.9779984951,-2.4285922050,.4505937099),q),dot(vec3(.0259040371,.7827717662,-.8086757660),q));
  float C=length(ab);
  float s=satMid+satBell*smoothstep(okLo,okPeak,L)*(1.-smoothstep(okPeak,okMid,L))-(satMid-satHigh)*smoothstep(okHighLo,okHighHi,L);
  s=1.+(s-1.)*smoothstep(0.,okBlack,L)+gradeVibrance*(1.-smoothstep(0.,vibChroma,C))*smoothstep(0.,okBlack,L);
  ab*=s;
  q=vec3(L+.3963377774*ab.x+.2158037573*ab.y,L-.1055613458*ab.x-.0638541728*ab.y,L-.0894841775*ab.x-1.2914855480*ab.y);
  q=q*q*q;
  return clamp(vec3(dot(vec3(4.0767416621,-3.3077115913,.2309699292),q),dot(vec3(-1.2684380046,2.6097574011,-.3413193965),q),dot(vec3(-.0041960863,-.7034186147,1.7076147010),q)),0.,1.);
}
void main(){
  vec2 tc=vUv;
  vec2 v=(tc-.5);
  vec3 hdr=texture2D(frame,tc).rgb;
  float d=(useReflections||useAO||useBeam)?eyeDepth(rawDepth(tc)):0.;
  if(useReflections)hdr=withReflections(hdr,tc,d);
  if(useAO){
    float ao=filterAO(d);
    // Ease off on bright light sources and reflections, before bloom.
    hdr*=mix(ao,1.,smoothstep(.8,1.6,max(hdr.r,max(hdr.g,hdr.b))));
  }
  // Headlight and daylight shafts scattered by dust (black unless the beam pass ran).
  if(useBeam)hdr+=beamLight(tc,d);
  #ifdef HDR_GLOW
    // Veiling glare: energy-conserving blend with the wide multi-scale blur
    // (five equal mips), then a little extra bloom around bright lamps.
    hdr=mix(hdr,texture2D(glare,tc).rgb*.2,veil*mix(1.,1.4,clamp(dustHalo-1.,0.,1.)))+texture2D(halo,tc).rgb*.16*dustHalo;
    // Dust scatters lamp light into a skirt several times wider than the halo: only the bright
    // part of the coarse glare mip, scaled by dustHalo-1 so it is exactly zero without dust.
    vec3 skirt=texture2D(wide,tc).rgb;
    hdr+=skirt*smoothstep(.7,3.,dot(skirt,vec3(.26,.56,.18)))*(dustHalo-1.)*DUST_SKIRT;
  #endif
  // Natural cos^4-style falloff. toneGain keeps mid-grey where the old ACES curve had it
  // with AgX's range cut to +2.2 EV, so white lands near 4 (a camera-like clip).
  float fall=1.+.21*dot(v,v);
  float auto=1.;
  #ifdef HDR_GLOW
    auto=autoGain();
  #endif
  hdr*=exposure*auto*toneGain*1.015/(fall*fall);
  vec3 c=oklabGrade(curve(hdr));
  float l=dot(c,vec3(.2126,.7152,.0722));
  // Cinema split-tone: cool teal shadows, warm amber highlights; zero at mid-grey weight so exposure holds.
  c+=gradeSplit*(gradeShadowTint*(1.-smoothstep(.0,.4,l))+gradeHighTint*smoothstep(.35,.95,l)+gradeMagenta*gradeMagentaTint*smoothstep(.05,.3,l)*(1.-smoothstep(.6,.95,l)));
  gl_FragColor=vec4(max(c,vec3(.0012)),1.);
  // Three applies no output transform to this ShaderMaterial (no #include <colorspace_fragment>): encode here.
  gl_FragColor=sRGBTransferOETF(gl_FragColor);
  gl_FragColor.rgb+=(h(tc/px)-.5)/255.;
}`
// Compact FXAA 3.x (Lottes' console variant): luma from sRGB-encoded values, 4-tap edge test,
// then a blur along the edge. Pixels below the contrast threshold pass through unchanged.
const fxaa=`
uniform sampler2D inputFrame;
uniform vec2 pixel;
uniform float sharpness;
varying vec2 vUv;
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec3 m=texture2D(inputFrame,vUv).rgb;
  float lM=luma(m);
  vec3 cNW=texture2D(inputFrame,vUv+vec2(-1.,1.)*pixel).rgb,cNE=texture2D(inputFrame,vUv+vec2(1.,1.)*pixel).rgb;
  vec3 cSW=texture2D(inputFrame,vUv+vec2(-1.,-1.)*pixel).rgb,cSE=texture2D(inputFrame,vUv+vec2(1.,-1.)*pixel).rgb;
  float lNW=luma(cNW),lNE=luma(cNE),lSW=luma(cSW),lSE=luma(cSE);
  float lo=min(lM,min(min(lNW,lNE),min(lSW,lSE))),hi=max(lM,max(max(lNW,lNE),max(lSW,lSE)));
  if(hi-lo<max(.0312,hi*.125)){
    // Flat of the image, away from edges FXAA touches. Contrast-adaptive sharpen (AMD CAS) on the
    // five taps already fetched: lifts texture detail lost to a reduced render scale. Off at scale 1.
    if(sharpness>0.){
      vec3 mn=min(m,min(min(cNW,cNE),min(cSW,cSE))),mx=max(m,max(max(cNW,cNE),max(cSW,cSE)));
      vec3 amp=sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(1e-3)),0.,1.));
      float w=-max(amp.r,max(amp.g,amp.b))/mix(8.,5.,sharpness);
      m=clamp((m+w*(cNW+cNE+cSW+cSE))/(1.+4.*w),0.,1.);
    }
    gl_FragColor=vec4(m,1.);return;
  }
  vec2 dir=vec2(-((lNW+lNE)-(lSW+lSE)),(lNW+lSW)-(lNE+lSE));
  float reduce=max((lNW+lNE+lSW+lSE)*.03125,1./128.);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),-8.,8.)*pixel;
  vec3 a=.5*(texture2D(inputFrame,vUv+dir*(1./3.-.5)).rgb+texture2D(inputFrame,vUv+dir*(2./3.-.5)).rgb);
  vec3 b=a*.5+.25*(texture2D(inputFrame,vUv-dir*.5).rgb+texture2D(inputFrame,vUv+dir*.5).rgb);
  float lB=luma(b);
  gl_FragColor=vec4(lB<lo||lB>hi?a:b,1.);
}`
const bright=`
${metered}
uniform sampler2D inputFrame;
uniform float exposure;
uniform vec2 pixel;
varying vec2 vUv;
float gain;
vec3 a(vec2 tc){
  vec3 s=min(texture2D(inputFrame,tc).rgb,vec3(12.));
  float intensity=dot(s,vec3(.26,.56,.18));
  // Threshold on the exposed value, so whatever lands near display white blooms.
  return s*smoothstep(2.2,5.,intensity*gain);
}
void main(){
  gain=exposure*autoGain()*toneGain;
  vec3 x=a(vUv+pixel*vec2(-1.,-1.))+a(vUv+pixel*vec2(1.,1.))+a(vUv+pixel*vec2(1.,-1.))+a(vUv+pixel*vec2(-1.,1.));
  gl_FragColor=vec4(x*.25,1.);
}`
const blur=`
uniform sampler2D inputFrame;
uniform vec2 delta;
varying vec2 vUv;
void main(){
  vec3 col=texture2D(inputFrame,vUv).rgb*.19648255;
  col+=(texture2D(inputFrame,vUv+delta*1.4117647).rgb+texture2D(inputFrame,vUv-delta*1.4117647).rgb)*.296906965;
  col+=(texture2D(inputFrame,vUv+delta*3.2941176).rgb+texture2D(inputFrame,vUv-delta*3.2941176).rgb)*.09447040;
  col+=(texture2D(inputFrame,vUv+delta*5.1764706).rgb+texture2D(inputFrame,vUv-delta*5.1764706).rgb)*.01038136;
  gl_FragColor=vec4(col,1.);
}`
// Jimenez 2014 (Call of Duty) 13-tap downsample; the input is clamped so a
// single sun-glint texel can't flicker the whole glare.
// Centre-weighted log-average luminance of the 1/32 mip, smoothed over time:
// quick to brighten, slow to darken. Reads and writes 1x1 targets only.
const meter=`
uniform sampler2D levels,prev;
uniform float dt,snap,aspect;
void main(){
  float sum=0.,weight=0.;
  for(int y=0;y<9;y++)for(int x=0;x<16;x++){
    vec2 c=(vec2(float(x),float(y))+.5)/vec2(16.,9.),d=(c-.5)*vec2(aspect,1.);
    // Camera-style centre weighting: Gaussian (sigma .3 of height) plus a floor.
    float w=.04+exp(-dot(d,d)/.18);
    // mips[4] is not written during upsample (1x); scale by 2 to match mips[3] (down3+up(down4)) calibration.
    float lum=dot(texture2D(levels,c).rgb,vec3(.2126,.7152,.0722))*2.;
    sum+=w*log2(clamp(lum,.002,2.));weight+=w;
  }
  float target=sum/weight,old=texelFetch(prev,ivec2(0),0).r;
  float a=max(snap,1.-exp(-dt/(target>old?.4:1.2)));
  gl_FragColor=vec4(old+(target-old)*a,0.,0.,1.);
}`
const down=`
uniform sampler2D inputFrame;
uniform vec2 pixel;
varying vec2 vUv;
vec3 t(vec2 o){return min(texture2D(inputFrame,vUv+o*pixel).rgb,vec3(16.));}
void main(){
  vec3 x=t(vec2(0.))*.125;
  x+=(t(vec2(-2.,-2.))+t(vec2(2.,-2.))+t(vec2(-2.,2.))+t(vec2(2.,2.)))*.03125;
  x+=(t(vec2(0.,-2.))+t(vec2(0.,2.))+t(vec2(-2.,0.))+t(vec2(2.,0.)))*.0625;
  x+=(t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.)))*.125;
  gl_FragColor=vec4(x,1.);
}`
// 3x3 tent upsample, added onto the next finer mip.
const up=`
uniform sampler2D inputFrame;
uniform vec2 pixel;
varying vec2 vUv;
vec3 t(vec2 o){return texture2D(inputFrame,vUv+o*pixel).rgb;}
void main(){
  vec3 x=t(vec2(0.))*4.+(t(vec2(-1.,0.))+t(vec2(1.,0.))+t(vec2(0.,-1.))+t(vec2(0.,1.)))*2.
    +t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.));
  gl_FragColor=vec4(x*.0625,1.);
}`
export class Film {
  screenReflections=false
  private reflections?:ScreenReflections
  private main:T.WebGLRenderTarget
  private a:T.WebGLRenderTarget
  private b:T.WebGLRenderTarget
  private mips:T.WebGLRenderTarget[]=[]
  private downsample:T.ShaderMaterial
  private meterPass:T.ShaderMaterial
  private adapted:T.WebGLRenderTarget[]=[]
  private snap=true
  private clock=0
  private upsample:T.ShaderMaterial
  private ao:T.WebGLRenderTarget
  private contact:T.ShaderMaterial
  private beamPass=beamMaterial()
  private beamTarget?:T.WebGLRenderTarget
  private beamState:Parameters<Film['beam']>[0]=null
  private noSlope=new T.Vector2()
  private noBeam=new T.DataTexture(new Uint8Array(4),1,1)
  private radiance?:T.WebGLCubeRenderTarget
  private probeCam?:T.CubeCamera
  private dissolve=new T.ShaderMaterial({
    name:'Station radiance',side:T.BackSide,blending:T.NoBlending,depthTest:false,depthWrite:false,
    vertexShader:T.ShaderLib.cube.vertexShader,
    uniforms:{baseEnv:{value:null},platformEnv:{value:null},weight:{value:0},lod:{value:0},yaw:{value:new T.Vector2()}},
    fragmentShader:`
      uniform samplerCube baseEnv,platformEnv;
      uniform float weight,lod;
      uniform vec2 yaw;
      varying vec3 vWorldDirection;
      void main(){
        vec3 ray=vWorldDirection;
        vec3 world=vec3(yaw.x*ray.x-yaw.y*ray.z,ray.y,yaw.y*ray.x+yaw.x*ray.z);
        gl_FragColor=mix(textureLod(baseEnv,world,lod),textureLod(platformEnv,ray,lod),weight);
      }`
  })
  private probeBox=new T.Mesh(new T.BoxGeometry(5,5,5),this.dissolve)
  private result:T.ShaderMaterial
  private ldr:T.WebGLRenderTarget
  private fxaa:T.ShaderMaterial
  private glow:T.ShaderMaterial
  private gauss:T.ShaderMaterial
  private quad:FullScreenQuad
  private renderer:T.WebGLRenderer
  private hdr:boolean
  exposure=.8
  /** 0..1: how far metering may raise exposure; 0 keeps tunnels and night dark. */
  set lift(v:number){this.result.uniforms.lift.value=v}
  /** Lamp halo gain (1 = unchanged); underground dust widens the halos. */
  /** 0 leaves the output untouched; above 0 sharpens (the game uses 0.35 at most) the flat areas after a reduced render scale. */
  set sharpness(v:number){this.fxaa.uniforms.sharpness.value=v}
  get sharpness(){return this.fxaa.uniforms.sharpness.value as number}
  get samples(){return this.main.samples}
  set dust(v:number){this.result.uniforms.dustHalo.value=v}
  /** Dust scattering of the headlight and skylight shafts; null skips the pass. */
  beam(state:{density:number,spot?:T.SpotLight,shaft?:{pos:T.Vector3,color:T.Color,slope?:T.Vector2}}|null){this.beamState=state}
  get colorSpace(){return this.hdr?'HDR':'SDR'}
  constructor(renderer:T.WebGLRenderer){
    this.renderer=renderer
    this.hdr=renderer.extensions.has('EXT_color_buffer_float')
    const type=this.hdr?T.HalfFloatType:T.UnsignedByteType
    this.main=new T.WebGLRenderTarget(16,16,{type,depthTexture:new T.DepthTexture(16,16,T.UnsignedIntType),storeMultisampledDepthBuffer:false})
    this.a=new T.WebGLRenderTarget(4,4,{type,depthBuffer:false})
    this.b=this.a.clone()
    // 1/2 .. 1/32 resolution; only allocated when float targets exist.
    if(this.hdr){
      for(let i=0;i<5;i++)this.mips.push(new T.WebGLRenderTarget(4,4,{type,depthBuffer:false}))
      for(let i=0;i<2;i++)this.adapted.push(new T.WebGLRenderTarget(1,1,{type,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}))
    }
    // Visibility and logarithmic depth both fit in RG8, even for HDR.
    this.ao=new T.WebGLRenderTarget(16,16,{type:T.UnsignedByteType,format:T.RGFormat,depthBuffer:false,
      minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    this.contact=new T.ShaderMaterial({vertexShader,fragmentShader:occlusion,depthTest:false,depthWrite:false,uniforms:{
      zMap:{value:this.main.depthTexture},px:{value:new T.Vector2()},planes:{value:new T.Vector2()},focal:{value:1}
    }})
    this.result=new T.ShaderMaterial({vertexShader,fragmentShader:post,depthTest:false,depthWrite:false,toneMapped:false,
      defines:this.hdr?{HDR_GLOW:1,KEY:'.26',DUST_SKIRT:'.26'}:{KEY:'.26'},uniforms:{
      frame:{value:this.main.texture},halo:{value:this.a.texture},glare:{value:this.mips[0]?.texture??null},wide:{value:this.mips[2]?.texture??null},adapt:{value:this.adapted[0]?.texture??null},lift:{value:1},veil:{value:.022},dustHalo:{value:1},occlusionMap:{value:this.ao.texture},beamTex:{value:this.noBeam},beamPx:{value:new T.Vector2(1,1)},
      reflections:{value:null},receiverZ:{value:null},useReflections:{value:false},
      exposure:{value:1},useAO:{value:true},useBeam:{value:false},px:this.contact.uniforms.px,aoPixel:{value:new T.Vector2()},
      zMap:this.contact.uniforms.zMap,planes:this.contact.uniforms.planes
    }})
    this.glow=new T.ShaderMaterial({vertexShader,fragmentShader:bright,depthTest:false,depthWrite:false,defines:{KEY:'.26'},uniforms:{
      inputFrame:{value:this.main.texture},pixel:{value:new T.Vector2()},
      adapt:this.result.uniforms.adapt,lift:this.result.uniforms.lift,exposure:this.result.uniforms.exposure
    }})
    this.gauss=new T.ShaderMaterial({vertexShader,fragmentShader:blur,depthTest:false,depthWrite:false,uniforms:{
      inputFrame:{value:this.a.texture},delta:{value:new T.Vector2()}
    }})
    const pass=(fragmentShader:string,extra?:Partial<T.ShaderMaterialParameters>)=>new T.ShaderMaterial({
      vertexShader,fragmentShader,depthTest:false,depthWrite:false,
      uniforms:{inputFrame:{value:null},pixel:{value:new T.Vector2()}},...extra})
    this.downsample=pass(down)
    this.upsample=pass(up,{blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
    this.meterPass=new T.ShaderMaterial({vertexShader,fragmentShader:meter,depthTest:false,depthWrite:false,uniforms:{
      levels:{value:this.mips[4]?.texture??null},prev:{value:null},dt:{value:0},snap:{value:1},aspect:{value:1}
    }})
    this.ldr=new T.WebGLRenderTarget(16,16,{type:T.UnsignedByteType,depthBuffer:false})
    this.fxaa=new T.ShaderMaterial({vertexShader,fragmentShader:fxaa,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{
      inputFrame:{value:this.ldr.texture},pixel:{value:new T.Vector2()},sharpness:{value:0}
    }})
    this.noBeam.needsUpdate=true
    this.quad=new FullScreenQuad(this.result)
    // Dev only: lets a test harness read the metered exposure (stalls the GPU).
    if(import.meta.env?.DEV&&typeof window!=='undefined')(window as any).__film={meter:()=>{
      const b=new Uint16Array(4);renderer.readRenderTargetPixels(this.adapted[0],0,0,1,1,b)
      const logL=T.DataUtils.fromHalfFloat(b[0]),lift=this.result.uniforms.lift.value
      const auto=Math.min(Math.max((.26/2**logL)**1.4,.6),1.45+6.55*lift)
      return {logL,auto,exposure:this.exposure*auto*.472}
    }}
  }
  resize(w:number,h:number,ambientOcclusion:boolean,samples:number){
    const msaa=Math.min(this.renderer.capabilities.maxSamples,samples)
    if(this.main.samples!==msaa){this.main.dispose();this.main.samples=msaa}
    this.main.setSize(w,h)
    if(this.hdr){
      this.a.setSize(Math.max(1,w>>2),Math.max(1,h>>2));this.b.setSize(this.a.width,this.a.height)
      this.mips.forEach((m,i)=>m.setSize(Math.max(1,Math.ceil(w/2**(i+1))),Math.max(1,Math.ceil(h/2**(i+1)))))
    }
    this.beamTarget?.setSize(Math.max(1,w>>1),Math.max(1,h>>1))
    this.result.uniforms.useAO.value=ambientOcclusion
    this.ao.setSize(ambientOcclusion?Math.ceil(w/2):1,ambientOcclusion?Math.ceil(h/2):1)
    this.result.uniforms.aoPixel.value.set(1/this.ao.width,1/this.ao.height)
    this.ldr.setSize(w,h);this.fxaa.uniforms.pixel.value.set(1/w,1/h)
    this.contact.uniforms.px.value.set(1/w,1/h)
    this.glow.uniforms.pixel.value.set(1/w,1/h)
    this.meterPass.uniforms.aspect.value=w/h
  }
  /** Jump straight to the metered exposure, e.g. after a camera change. */
  resetAdaptation(){this.snap=true}
  // The local PMREM texture is overwritten in place on a new capture.
  invalidateProbe(){this.dissolve.uniforms.platformEnv.value=null}
  // An explicit switch to Low can return the half-resolution buffers
  // and station blend to the GPU. A camera change only skips the pass.
  releaseReflections(){
    this.screenReflections=false
    const u=this.result.uniforms
    u.reflections.value=u.receiverZ.value=null
    u.useReflections.value=false
    this.reflections?.dispose();this.reflections=undefined
    this.dissolve.uniforms.baseEnv.value=this.dissolve.uniforms.platformEnv.value=null
    this.radiance?.dispose();this.radiance=undefined;this.probeCam=undefined
  }
  /** Blend already-filtered radiance at each roughness level only while
   * crossing the station boundary. Match the approach map's direction
   * exactly so it does not rotate when the blend begins. */
  blendProbe(base:T.WebGLCubeRenderTarget,station:T.WebGLCubeRenderTarget,t:number,angle=0){
    if(t<=0)return base.texture
    if(t>=1)return station.texture
    if(!this.radiance){
      // The PMREM dimensions and mip count are shader defines. Match
      // both endpoints or PBR materials recompile as we arrive.
      const target=this.radiance=new T.WebGLCubeRenderTarget(base.width,{
        type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,depthBuffer:false,
        minFilter:T.LinearMipmapLinearFilter,generateMipmaps:false
      })
      target.texture.mipmaps=base.texture.mipmaps.slice()
      target.texture.isPMREMTexture=true
      this.probeCam=new T.CubeCamera(1,10,target)
    }
    const u=this.dissolve.uniforms,target=this.radiance
    const cos=Math.cos(angle),sin=Math.sin(angle)
    if(u.baseEnv.value===base.texture&&u.platformEnv.value===station.texture&&
      Math.abs(t-u.weight.value)<.001&&Math.abs(cos-u.yaw.value.x)+Math.abs(sin-u.yaw.value.y)<.0005)return target.texture
    u.baseEnv.value=base.texture;u.platformEnv.value=station.texture;u.weight.value=t
    u.yaw.value.set(cos,sin)
    for(let lod=0;lod<target.texture.mipmaps.length;lod++){
      const side=target.width>>lod
      target.viewport.set(0,0,side,side)
      u.lod.value=this.probeCam!.activeMipmapLevel=lod
      this.dissolve.uniformsNeedUpdate=true
      this.probeCam!.update(this.renderer,this.probeBox)
    }
    target.viewport.set(0,0,target.width,target.height)
    return target.texture
  }
  prepare(scene:T.Scene,camera:T.PerspectiveCamera,incoming?:T.Group){
    // Match the linear offscreen target. Compiling on the default sRGB
    // framebuffer creates a second, unused material variant.
    const renderer=this.renderer,previous=renderer.getRenderTarget()
    renderer.setRenderTarget(this.main)
    try{
      if(incoming)renderer.compile(incoming,camera,scene)
      else return this.compileDust(scene,camera)
    }
    finally{renderer.setRenderTarget(previous)}
  }
  /** Run a compile on the linear offscreen target, so it builds the program the lit pass uses. */
  compileOnMain(run:()=>void){
    const renderer=this.renderer,previous=renderer.getRenderTarget()
    renderer.setRenderTarget(this.main)
    try{run()}finally{renderer.setRenderTarget(previous)}
  }
  // Compile the beam pass and the (normally invisible) motes program up front, so the first portal
  // for a player who starts outdoors does not stall on a driver compile. Runs inside prepare's target.
  private compileDust(scene:T.Scene,camera:T.PerspectiveCamera){
    const renderer=this.renderer,extra=new T.Scene()
    scene.traverse(o=>{if(o.userData.skipPhoto){const c=o.clone(false);c.visible=true;extra.add(c)}})
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),this.beamPass)
    extra.add(quad)
    renderer.compile(extra,camera)
    quad.geometry.dispose()
    return renderer.compileAsync(scene,camera)
  }
  render(scene:T.Scene,camera:T.PerspectiveCamera,receivers?:Iterable<T.Object3D>){
    const r=this.renderer,v=this.result.uniforms
    const trace=this.screenReflections&&this.hdr
    this.main.resolveDepthBuffer=trace||v.useAO.value||!!this.beamState
    this.main.storeMultisampledDepthBuffer=false
    r.setRenderTarget(this.main)
    r.render(scene,camera)
    const hit=trace?(this.reflections??=new ScreenReflections()).render(r,scene,camera,this.main,receivers):null
    v.planes.value.set(camera.near,camera.far)
    v.reflections.value=hit?.texture??null
    v.receiverZ.value=hit?.depthTexture??null
    v.useReflections.value=!!hit
    // The high pass starts above 1.0, beyond the range of an SDR target.
    if(this.hdr){
      this.glare(r)
      this.adaptExposure(r)
      r.setRenderTarget(this.a)
      this.quad.material=this.glow;this.quad.render(r)
      const u=this.gauss.uniforms
      this.quad.material=this.gauss
      u.inputFrame.value=this.a.texture;u.delta.value.set(1.32/this.a.width,0)
      r.setRenderTarget(this.b);this.quad.render(r)
      u.inputFrame.value=this.b.texture;u.delta.value.set(0,1.32/this.a.height)
      r.setRenderTarget(this.a);this.quad.render(r)
    }
    if(v.useAO.value){
      this.contact.uniforms.focal.value=.5*this.main.height*camera.projectionMatrix.elements[5]
      r.setRenderTarget(this.ao)
      this.quad.material=this.contact;this.quad.render(r)
    }
    v.beamTex.value=this.scatter(r,camera)
    v.exposure.value=this.exposure
    const direct=this.main.samples>0&&this.sharpness===0
    r.setRenderTarget(direct?null:this.ldr)
    this.quad.material=this.result;this.quad.render(r)
    if(!direct){
      r.setRenderTarget(null)
      this.quad.material=this.fxaa;this.quad.render(r)
    }
  }
  // Half-resolution dust scattering; the 1x1 black texture stands in whenever the tier or density skips it.
  private scatter(r:T.WebGLRenderer,camera:T.PerspectiveCamera):T.Texture{
    const state=this.beamState
    this.result.uniforms.useBeam.value=false
    if(!state||state.density<=0||!state.spot&&!state.shaft)return this.noBeam
    const target=this.beamTarget??=new T.WebGLRenderTarget(Math.max(1,this.main.width>>1),Math.max(1,this.main.height>>1),
      {type:this.hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false})
    const u=this.beamPass.uniforms,{spot,shaft}=state
    this.result.uniforms.beamPx.value.set(1/target.width,1/target.height)
    u.zMap.value=this.main.depthTexture
    u.planes.value.set(camera.near,camera.far)
    u.invProj.value.copy(camera.projectionMatrixInverse)
    u.camToWorld.value.copy(camera.matrixWorld)
    u.density.value=state.density
    if(spot){
      const cone=spot.angle
      u.spotPos.value.setFromMatrixPosition(spot.matrixWorld)
      u.spotDir.value.setFromMatrixPosition(spot.target.matrixWorld).sub(u.spotPos.value).normalize()
      u.spotCos.value.set(Math.cos(cone),Math.cos(cone*(1-spot.penumbra)))
      u.spotColor.value.set(spot.color.r,spot.color.g,spot.color.b).multiplyScalar(spot.intensity)
    }else u.spotColor.value.set(0,0,0)
    if(shaft){
      u.shaftPos.value.copy(shaft.pos)
      u.shaftColor.value.set(shaft.color.r,shaft.color.g,shaft.color.b)
      u.shaftSlope.value.copy(shaft.slope??this.noSlope)
    }else u.shaftColor.value.set(0,0,0)
    r.setRenderTarget(target)
    this.quad.material=this.beamPass;this.quad.render(r)
    this.result.uniforms.useBeam.value=true
    return target.texture
  }
  // Progressive downsample, then upsample additively back to the 1/2 mip.
  private glare(r:T.WebGLRenderer){
    const m=this.mips,d=this.downsample,u=this.upsample
    this.quad.material=d
    for(let i=0;i<m.length;i++){
      const src=i?m[i-1]:this.main
      d.uniforms.inputFrame.value=src.texture;d.uniforms.pixel.value.set(1/src.width,1/src.height)
      r.setRenderTarget(m[i]);this.quad.render(r)
    }
    this.quad.material=u
    const clear=r.autoClear;r.autoClear=false
    for(let i=m.length-1;i>0;i--){
      u.uniforms.inputFrame.value=m[i].texture;u.uniforms.pixel.value.set(1/m[i].width,1/m[i].height)
      r.setRenderTarget(m[i-1]);this.quad.render(r)
    }
    r.autoClear=clear
  }
  private adaptExposure(r:T.WebGLRenderer){
    const now=performance.now(),u=this.meterPass.uniforms
    u.dt.value=Math.min(.25,(now-this.clock)/1000);this.clock=now
    u.snap.value=this.snap?1:0;this.snap=false
    const [read,write]=this.adapted
    u.prev.value=read.texture
    this.quad.material=this.meterPass
    r.setRenderTarget(write);this.quad.render(r)
    this.adapted.reverse()
    this.result.uniforms.adapt.value=write.texture
  }
  dispose(){
    this.releaseReflections()
    this.dissolve.dispose();this.probeBox.geometry.dispose()
    for(const t of [this.main,this.a,this.b,...this.mips,...this.adapted,this.meterPass,this.downsample,this.upsample,this.ao,this.contact,this.beamPass,this.noBeam,this.result,this.ldr,this.fxaa,this.glow,this.gauss,this.quad])t.dispose()
    this.beamTarget?.dispose()
  }
}
