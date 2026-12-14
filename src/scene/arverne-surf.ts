import * as T from 'three'
import type {solarPosition} from './solar.ts'
import {waves,windWaves} from './water.ts'
import {coast} from './arverne-coast.ts'

// Positive distance runs offshore. The same surveyed tideline drives
// the sand bars, breaking waves and the exposed tips of the groins.
export const surfLine=(x:number)=>coast(x,3)+2.2*Math.sin(.071*x)+1.6*Math.cos(.17*x)

const vertex=`
#include <fog_pars_vertex>
varying vec3 viewRay;
varying vec3 beach;
void main(){
  // Only the wash follows every indentation in the surveyed sand.
  // Offshore wave fronts follow the prevailing bearing of the coast.
  beach=vec3(uv,position.z+.14*uv.x-16100.);
  vec4 world=modelMatrix*vec4(position,1.);
  viewRay=cameraPosition-world.xyz;
  vec4 mvPosition=viewMatrix*world;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`
const fragment=`
#include <fog_pars_fragment>
uniform float seconds;
uniform vec3 sun;
uniform vec3 tint;
uniform sampler2D slopes;
varying vec3 viewRay;
varying vec3 beach;
${windWaves}
void main(){
  // Compress the main swell in shallow water. A second train comes in
  // obliquely, so neighbouring breakers do not all crest together.
  vec2 p=beach.xz;
  float shore=beach.y;
  float t=seconds/2048.;
  float shoal=1.-smoothstep(25.,146.,shore+11.*sin(.063*p.x));
  float range=length(viewRay);
  WindSea sea=windSea(p.yx*.91,seconds);
  vec2 set=texture2D(slopes,p*vec2(.00196,.00231)+vec2(-1.,16.)*t).ba-.5;
  vec2 bar=texture2D(slopes,p*vec2(.0047,.00612)+set*.079+vec2(2.,31.)*t).ba-.5;
  float surge=4.16*(1.-exp(-max(0.,shore)*.042));
  vec2 angle=vec2(dot(p,vec2(.015,.192))+surge,dot(p,vec2(-.074,.263))+.58*surge)
    +set*5.9+bar*1.37+vec2(267.,327.)*(t*6.283185);
  vec2 width=fwidth(angle),resolve=1./(1.+.47*width*width);
  vec2 crest=sin(angle)*resolve;
  float wave=mix(crest.x,crest.y,.192+.38*smoothstep(-.29,.24,set.y+.57*bar.x));
  vec2 slope=.32*sea.wave+(.23*sea.chop+.218*sea.ripple)*(.58+.74*sea.gust);
  slope+=vec2(.095*wave,.027*crest.y)*(.41+.59*shoal)+.17*sea.swell;
  vec3 n=normalize(vec3(slope.y,1.,slope.x));
  vec3 eye=normalize(viewRay),reflection=reflect(-eye,n);
  float fresnel=.025+.975*pow(1.-clamp(dot(eye,n),0.,1.),5.);
  float sky=smoothstep(-.12,.15,reflection.y);
  vec3 water=mix(vec3(.017,.076,.11),vec3(.041,.148,.146),shoal);
  water*=.77+.26*sea.silt+.47*sea.wave.x+.15*wave;
  water+=fresnel*sky*vec3(.194,.313,.43);

  // Fragment a crest into white water, followed by a much thinner wash.
  // Offshore, only exposed wind patches carry scattered whitecaps.
  float froth=sea.wave.x*.79+sea.chop.y*1.27+sea.ripple.x*.95;
  float spilling=wave+1.22*bar.y+.69*set.x+.57*froth;
  float breaker=smoothstep(.65,1.12,spilling);
  float trail=smoothstep(.05,1.23,spilling-.53*cos(angle.x)*resolve.x+1.48*froth);
  float foam=shoal*(.63*breaker+.41*trail)*clamp(.81+sea.chop.x+bar.y,.2,1.);
  foam+=.69*(1.-smoothstep(.43,7.4,abs(shore+4.6*bar.x+3.9*wave)));
  float caps=sea.wave.x+.43*sea.swell.x+.39*froth+.16*wave;
  foam+=.53*sea.gust*smoothstep(.484,.68,caps)*(1.-smoothstep(590.,1180.,range));
  water=mix(water,vec3(.95,.98,.93),min(.95,foam));
  water=mix(water,vec3(.073,.166,.247),smoothstep(520.,1900.,range));
  water*=tint;

  float glint=clamp(dot(reflection,sun),0.,1.);
  float sharp=mix(420.,78.,smoothstep(190.,810.,length(viewRay)));
  vec3 light=mix(vec3(1.,.381,.106),vec3(1.,.93,.83),smoothstep(.015,.44,sun.y));
  water+=light*sky*smoothstep(-.015,.087,sun.y)*(.21*pow(glint,23.)+.005*sharp*pow(glint,sharp));
  gl_FragColor=vec4(water,1.);
  #include <fog_fragment>
}`

const day=new T.Color(0xf1f9ff),dusk=new T.Color(0xcaac99),dark=new T.Color(0x202d43)
export function atlanticOcean(){
  const p:number[]=[],uv:number[]=[],idx:number[]=[]
  for(let x=15400;x<=21100;x+=12){
    const i=p.length/3,z=surfLine(x)
    p.push(x,0,z-12,x,0,z+3550)
    uv.push(x-18000,-12,x-18000,3550)
    if(i)idx.push(i-2,i-1,i,i,i-1,i+1)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(idx)
  const slopes=waves()
  const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),slopes:{value:slopes},
    seconds:{value:0},tint:{value:day.clone()},sun:{value:new T.Vector3(0,1,0)}}
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,fog:true})
  const mesh=new T.Mesh(geom,material)
  mesh.name='Rockaway Beach • Atlantic surf'
  return {mesh,
    update(seconds:number,night:number,sun?:ReturnType<typeof solarPosition>){
      uniforms.seconds.value=seconds%2048
      if(sun)uniforms.sun.value.set(sun.x,sun.y,sun.z)
      if(night<.5)uniforms.tint.value.lerpColors(day,dusk,night*2)
      else uniforms.tint.value.lerpColors(dusk,dark,night*2-1)
    },
    dispose(){slopes.dispose();material.dispose();geom.dispose()}
  }
}
