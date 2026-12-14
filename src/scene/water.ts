import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat} from 'three'
import {random} from './geometry.ts'
import {structureShader} from './structure-light.ts'

// One shared spectrum, generated once on first use. RG stores derivatives
// of wind waves and BA two independent, slower fields for gusts and current.
// Integer modes let the sampler filter across the edges of the source.
// The water itself samples different overlapping patches of this spectrum.
const size=256
let slopes:Uint8Array|undefined
function waveSlopes(){
  const table=Float32Array.from({length:size},(_,i)=>Math.cos(i*2*Math.PI/size))
  const field=new Float32Array(4*size*size),rng=random(4219)
  for(let j=0;j<120;j++){
    const gust=j>=88
    const angle=gust?rng()*Math.PI:(rng()+rng()-1)*1.53
    const frequency=gust?2+7*rng():5.5*Math.pow(7,(j+rng())/88)
    const a=Math.round(frequency*Math.cos(angle)),b=Math.round(frequency*Math.sin(angle))
    const start=Math.floor(rng()*size),shift=Math.floor(rng()*size)
    const gain=6.94/Math.hypot(a,b),dx=gain*a,dy=gain*b
    for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
      const t=a*x+b*y+start,v=table[t&(size-1)]
      if(gust){
        field[i+2]+=v*10
        field[i+3]+=table[(t+shift)&(size-1)]*10
      }else{
        field[i]+=v*dx
        field[i+1]+=v*dy
      }
    }
  }
  return Uint8Array.from(field,v=>Math.max(0,Math.min(255,Math.round(127.5+v))))
}

export function waves(){
  const map=new DataTexture(slopes??=waveSlopes(),size,size,RGBAFormat)
  map.wrapS=map.wrapT=RepeatWrapping
  map.minFilter=LinearMipmapLinearFilter
  map.magFilter=LinearFilter
  map.anisotropy=4
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Wave patches meet on a triangular lattice. Each vertex picks a stable
// section of the source, shared by all six triangles touching that vertex.
// The lattice stays in world space as individual wave trains pass through.
export const windWaves=`
vec2 waveOffset(vec2 cell){
  uvec2 h=uvec2(ivec2(cell));
  h.x+=h.y*1664525u;
  h.y+=h.x*22695477u;
  h=(h^(h>>16u))*2246822519u;
  return vec2(h>>8u)*(1./16777216.);
}
vec2 wavePatch(vec2 p,vec2 travel){
  vec2 grid=vec2(p.x-.57735027*p.y,1.15470054*p.y)*1.67;
  vec2 corner=floor(grid),f=fract(grid);
  float side=step(1.,f.x+f.y),s=1.-2.*side;
  corner+=side;
  f=side+f*s;
  vec3 w=vec3(1.-f.x-f.y,f);
  w=w*w*(3.-2.*w);
  // Preserve slope variance even at a three-way blend. Measure the
  // footprint BEFORE the random offset, or each cell edge blurs into a seam.
  w*=inversesqrt(dot(w,w));
  vec2 dx=dFdx(p),dy=dFdy(p),q=p+travel;
  vec2 a=textureGrad(slopes,q+waveOffset(corner),dx,dy).rg-.5;
  vec2 b=textureGrad(slopes,q+waveOffset(corner+vec2(s,0.)),dx,dy).rg-.5;
  vec2 c=textureGrad(slopes,q+waveOffset(corner+vec2(0.,s)),dx,dy).rg-.5;
  return a*w.x+b*w.y+c*w.z;
}
struct WindSea{
  vec2 swell;
  vec2 wave;
  vec2 chop;
  vec2 ripple;
  float gust;
  float silt;
};
WindSea windSea(vec2 p,float seconds){
  // Integer traversals in every band make a clock wrap invisible.
  float t=seconds/2048.;
  mat2 shear=mat2(.922,-.387,.387,.922);
  mat2 crosswind=mat2(.764,.645,-.645,.764);
  vec4 broad=texture2D(slopes,p/793.+vec2(1.,-1.)*t)-.5;
  vec4 eddy=texture2D(slopes,shear*p/187.+broad.ba*.037+vec2(6.,1.)*t)-.5;
  vec2 flow=p+13.8*broad.ba+3.4*eddy.ba;
  vec2 bend=flow+1.21*broad.rg+.21*eddy.rg;
  WindSea sea;
  sea.gust=smoothstep(-.24,.23,broad.b*.82+eddy.a*.69+.27*broad.g);
  sea.silt=clamp(.5+broad.a*1.96+eddy.b*.63,0.,1.);
  sea.swell=eddy.ba*.47+broad.rg*.68;
  sea.wave=wavePatch(flow/46.7,vec2(87.,-5.)*t);
  sea.chop=wavePatch((shear*bend)/13.21,vec2(149.,17.)*t)*shear;
  sea.ripple=(texture2D(slopes,crosswind*(bend+.42*sea.wave)/3.63+vec2(296.,-13.)*t).rg-.5)*crosswind;
  return sea;
}
`

export const waterVertex=`
#include <fog_pars_vertex>
varying vec3 vPos;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  vPos=p.xyz;
  vec4 mvPosition=viewMatrix*p;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`

export const waterPixel=`
#include <fog_pars_fragment>
varying vec3 vPos;
uniform float phase;
uniform float fetchScale;
uniform vec3 tint;
uniform vec3 sun;
uniform sampler2D slopes;
uniform samplerCube skyLight;
uniform bool hasSky;
uniform bool hasCity;
uniform sampler2D city;
uniform mat4 mirror;
#ifdef LOCAL_STRUCTURES
  ${structureShader}
#endif
#ifdef TIDAL
  uniform sampler2D tideField;
  uniform vec4 marshBounds;
#endif
${windWaves}
#ifdef RIVER_FERRIES
uniform vec4 ferries[2];
uniform vec4 ferryBends[2];
// Twin prop washes trail the two hulls. The broader bow waves meet
// both wind-driven chop and the curved course of the departing boat.
vec4 wake(vec4 boat,vec4 bends,WindSea sea,float pixel){
  vec2 delta=vPos.xz-boat.xy;
  if(dot(delta,delta)>228.*228.)return vec4(0.);
  float speed=length(boat.zw);
  vec2 heading=boat.zw/max(.01,speed),across=vec2(-heading.y,heading.x);
  float aft=-dot(heading,delta),age=max(0.,aft-11.5)/max(1.,speed);
  if(aft< -19.||age>16.)return vec4(0.);
  vec4 weights=clamp(age*.25-vec4(0.,1.,2.,3.),0.,1.);
  float offset=dot(weights,bends-vec4(0.,bends.xyz));
  float side=dot(across,delta)-offset;
  float hull=1.-smoothstep(0.,4.7,length(max(abs(vec2(side,aft))-vec2(3.8,11.9),0.)));
  float bow=aft+12.1,width=3.95+.258*bow;
  float chop=sea.wave.y+.73*sea.chop.x+.44*sea.ripple.y;
  float x=abs(side)+chop*(1.7+age*.24);
  float crest=x-width;
  float spread=1.13+.086*age+.25*pixel;
  float envelope=smoothstep(-.8,2.,bow)*(1.-smoothstep(2.,16.,age))*
    smoothstep(1.,5.,speed)*(1.-smoothstep(1.,5.,crest));
  float wave=sin(crest*1.64)*exp(-abs(crest)*.21)/(1.+.36*pixel*pixel);
  float wash=1.-smoothstep(.57,1.65+age*.39+.24*pixel,abs(x-3.03));
  float churn=smoothstep(10.,13.,aft)*wash*exp(-age*.115);
  float ridge=(1.-smoothstep(.17,spread,abs(crest)))*exp(-bow*.044);
  float spray=(1.-smoothstep(.15,.95+.22*pixel,abs(x-4.13)))*exp(-.07*bow);
  float foam=(ridge+spray+1.23*churn)*clamp(.76+1.22*chop+sea.chop.y,.13,1.);
  vec2 normal=.112*wave*(across*sign(side)+.258*heading)+.31*churn*sea.ripple;
  return vec4(vec3(normal,foam)*envelope,hull);
}

// Intersect the reflected ray with the moving ship in plan. The city's
// cached reflection cannot include a boat that changes pose every frame.
vec3 ferryReflection(vec3 sky,vec4 boat,vec3 ray){
  vec2 delta=vPos.xz-boat.xy;
  float r2=dot(delta,delta);
  if(r2>8100.||ray.y<=0.)return sky;
  vec2 fwd=normalize(boat.zw);
  mat2 frame=mat2(-fwd.y,fwd.x,-fwd);
  vec2 p=delta*frame,v=ray.xz*frame;
  vec2 halfSize=vec2(3.94,12.52);
  vec2 inv=sign(v)/max(abs(v),vec2(.0001));
  vec2 a=(-halfSize-p)*inv,b=(halfSize-p)*inv;
  vec2 enter=min(a,b),leave=max(a,b);
  float t=max(enter.x,enter.y);
  if(t<0.||t>min(leave.x,leave.y))return sky;
  float h=t*ray.y,z=p.y+t*v.y;
  float top=mix(2.,5.25,smoothstep(-12.4,-4.,z))-.95*smoothstep(8.,10.,z);
  float cover=(1.-smoothstep(top-.38,top+.04,h))*(1.-smoothstep(1600.,8100.,r2));
  float window=smoothstep(2.26,2.53,h)*(1.-smoothstep(3.94,4.23,h))
    *(1.-smoothstep(6.64,7.73,abs(z)));
  vec3 paint=mix(vec3(.012,.035,.106),vec3(.62,.65,.66),smoothstep(1.69,1.98,h))*tint;
  vec3 cabin=mix(vec3(.29,.162,.071),vec3(.032,.067,.091),smoothstep(.12,.67,tint.g));
  return mix(sky,mix(paint,cabin,window),cover);
}
#endif
void main(){
  vec3 ray=cameraPosition-vPos;
  vec3 eye=normalize(ray);
  float distance=length(ray);
  mat2 wind=mat2(.8,-.6,.6,.8);
  vec2 p=wind*vPos.xz;
  WindSea sea=windSea(p,phase);
  // A gust raises short chop first. Broad swells travel through the calm
  // patches and continue to break up the silhouettes of reflected towers.
  float breeze=mix(.37,1.34,sea.gust)*fetchScale;
  vec2 slope=(sea.swell*.113+sea.wave*(.151+.174*breeze))*fetchScale;
  slope=(slope+(sea.chop*.267+sea.ripple*.217)*breeze)*wind;
  float footprint=max(length(dFdx(p)),length(dFdy(p)));
  float shade=1.,cover=0.;
  #ifdef LOCAL_STRUCTURES
    // Reuse the same cached projection as the deck and platform. A sun
    // glint cannot pass through a solid girder, even on a tilted wave.
    vec3 up=vec3(0.,1.,0.);
    shade=structureSun(vPos,up,1.);
    cover=structureSky(vPos,up);
  #endif
  #ifdef RIVER_FERRIES
    vec4 trail=wake(ferries[0],ferryBends[0],sea,footprint)+wake(ferries[1],ferryBends[1],sea,footprint);
    slope+=trail.xy;
    cover=max(cover,.96*trail.w);
  #endif
  #ifdef TIDAL
    vec2 uv=(vPos.xz-marshBounds.xy)*marshBounds.zw;
    float wet=textureLod(tideField,uv,1.54).r;
    float shelf=textureLod(tideField,uv,3.83).r;
    float shallows=smoothstep(.012,.61,wet+.41*shelf+.036*sea.wave.x);
    float border=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    shallows*=smoothstep(.0,.023,border);
    slope*=1.-.61*shallows;
    breeze*=1.-.61*shallows;
  #endif
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 reflected=reflect(-eye,n);

  // Schlick reflectance for water. Wave backs facing away from the eye
  // see neighbouring water rather than bright sky at grazing incidence.
  float ndv=clamp(dot(n,eye),0.,1.);
  float f=.02+.98*pow(1.-ndv,5.);
  float visible=smoothstep(-.085,.078,reflected.y);
  vec3 deep=mix(vec3(.019,.062,.073),vec3(.035,.093,.082),sea.silt)*tint;
  #ifdef TIDAL
    deep=mix(deep,vec3(.069,.082,.047)*tint,shallows);
  #endif
  deep*=(.57+.43*shade)*(1.-.53*cover);
  vec3 sky=vec3(.58,.75,.98)*tint;
  if(hasSky)sky=textureLod(skyLight,reflected,1.75).rgb;
  float occlusion=0.;
  if(hasCity){
    // Follow the reflected ray, with the long swells pulling building
    // silhouettes apart and a prefiltered footprint for smaller ripples.
    vec3 flatRay=eye*vec3(-1.,1.,-1.);
    vec4 hit=mirror*vec4(mix(flatRay,reflected,.245),0.);
    vec2 q=hit.xy/max(.001,hit.w)*.5+.5;
    float frame=1.-smoothstep(.455,.5,max(abs(q.x-.5),abs(q.y-.5)));
    vec4 block=textureLod(city,q,.03+(.32+.31*breeze)*smoothstep(40.,570.,distance))*frame;
    occlusion=block.a;
    // Reflected windows retain their warmth after sunset. Mip levels
    // are premultiplied against a transparent, black clear colour.
    sky=sky*(1.-block.a)+block.rgb*mix(3.12,1.07,smoothstep(-.12,.25,sun.y));
  }
  #ifdef RIVER_FERRIES
    sky=ferryReflection(sky,ferries[0],reflected);
    sky=ferryReflection(sky,ferries[1],reflected);
  #endif
  float swell=clamp(.91+dot(sea.wave+.54*sea.swell+.58*breeze*sea.chop,vec2(.68,.34)),.54,1.45);
  vec3 light=mix(deep*swell,sky*vec3(.42,.51,.61)*(1.-.33*cover),visible*f*.91);

  // A glitter path from the actual sun. Broaden unresolved glints and
  // reduce their peak in the distance to avoid flashing at train speed.
  float alignment=clamp(dot(reflected,sun),0.,1.);
  float variance=.00074+.0036*breeze*breeze*smoothstep(.032,.48,footprint)
    +.0069*smoothstep(.36,3.6,footprint);
  float gloss=1./variance;
  float sunlit=smoothstep(-.013,.075,sun.y)*shade;
  vec3 warmth=mix(vec3(1.,.39,.132),vec3(1.,.935,.845),smoothstep(0.,.34,sun.y));
  light+=warmth*sunlit*visible*(1.-occlusion)*(.13*pow(alignment,28.)+.0032*gloss*pow(alignment,gloss));
  #ifdef RIVER_FERRIES
    light=mix(light,vec3(.59,.72,.71)*tint*(.5+.5*shade),min(.93,trail.z));
  #endif
  gl_FragColor=vec4(light,1.);
  #include <fog_fragment>
}`
