import * as T from 'three'
import {HAZE_MAX} from './dust.ts'

// Analytic aerial perspective. Air thins exponentially with altitude, so the
// optical depth along a ray has a closed form. Haze scatters the horizon
// colour (bluer when near, merging into the sky when far) plus a Mie lobe
// toward the sun. Outdoors it replaces FogExp2's squared falloff in every
// fog chunk; with `outside`=0 the chunks reproduce FogExp2 exactly.
export const aerial={
  aerialSun:{value:new T.Vector3(0,1,0)},aerialSunColor:{value:new T.Color(0)},
  aerialSigma:{value:3e-4},aerialDust:{value:0},aerialDustColor:{value:new T.Color(0)},aerialHeight:{value:450},aerialOutside:{value:0}
}

const pars=/* glsl */`
uniform vec3 aerialSun,aerialSunColor;
uniform float aerialSigma,aerialHeight,aerialOutside,aerialDust;
uniform vec3 aerialDustColor;
// Optical depth of a camera-relative ray (world axes), integrating
// exp(-y/H) from the eye: d*exp(-eye/H)*(1-exp(-k))/k with k=ray.y/H.
float aerialDepth(vec3 ray){
  float k=clamp(ray.y/aerialHeight,-6.,6.);
  float spread=abs(k)<.001?1.-.5*k:(1.-exp(-k))/k;
  return aerialSigma*length(ray)*exp(-clamp(cameraPosition.y,-50.,3000.)/aerialHeight)*spread;
}
// In-scattered radiance. Near haze keeps the blue of the sky dome; once
// optically thick it equals the horizon colour the sky shader fades to.
vec3 aerialColor(vec3 ray,float tau,vec3 horizon){
  float thick=1.-exp(-1.7*tau);
  vec3 air=horizon*mix(vec3(.8,.885,1.),vec3(1.),thick);
  // Henyey-Greenstein, g=.7, scaled to a gentle glow.
  float mie=.51/pow(max(1.49-1.4*dot(normalize(ray),aerialSun),.05),1.5);
  return air+aerialSunColor*mie*.045;
}
`
const T_=T.ShaderChunk as Record<string,string>
T_.aerial_pars=pars
T_.fog_pars_vertex=/* glsl */`
#ifdef USE_FOG
	varying float vFogDepth;
	varying vec3 vAerialRay;
#endif
`
T_.fog_vertex=/* glsl */`
#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	vAerialRay = mvPosition.xyz * mat3( viewMatrix );
#endif
`
T_.fog_pars_fragment=/* glsl */`
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	varying vec3 vAerialRay;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
	#include <aerial_pars>
#endif
`
T_.fog_fragment=/* glsl */`
#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	vec3 fogged = mix( gl_FragColor.rgb, fogColor, fogFactor );
	if ( aerialOutside > 0. ) {
		float aerialTau = aerialDepth( vAerialRay );
		float aerialFactor = 1. - exp( - aerialTau );
		vec3 aerialFog = mix( gl_FragColor.rgb, aerialColor( vAerialRay, aerialTau, fogColor ), aerialFactor );
		fogged = mix( fogged, aerialFog, aerialOutside );
		fogFactor = mix( fogFactor, aerialFactor, aerialOutside );
	}
	// Light dust hanging in large station halls, fading out through portals.
	if ( aerialDust > 0. ) fogged = mix( fogged, aerialDustColor, min( .22 + .1 * aerialDust / ${HAZE_MAX.toFixed(4)}, 1. - exp( - aerialDust * vFogDepth ) ) );
	gl_FragColor.rgb = fogged;
#endif
`

// Every material shares the same uniform objects. Wrap each onBeforeCompile
// (assigned or default) so they are attached however the material was built.
// The wrapper reports the original source so program cache keys stay distinct.
type Hook=(shader:T.WebGLProgramParametersWithUniforms,renderer:T.WebGLRenderer)=>void
const hooks=new WeakMap<object,Hook>()
const noop:Hook=()=>{}
const wrappers=new WeakSet<object>()
const wrap=(f:Hook):Hook=>{
  const w=function(this:unknown,s:Parameters<Hook>[0],r:Parameters<Hook>[1]){f.call(this as never,s,r);Object.assign(s.uniforms,aerial)}
  w.toString=()=>f.toString()
  wrappers.add(w)
  return w
}
const base=wrap(noop)
Object.defineProperty(T.Material.prototype,'onBeforeCompile',{configurable:true,
  get(this:object){return hooks.get(this)??base},
  set(this:object,f:Hook|undefined){hooks.set(this,f&&wrappers.has(f)?f:wrap(f??noop))}})
