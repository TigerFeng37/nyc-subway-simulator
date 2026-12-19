import * as T from 'three'

// The clearest underground air is at the platform. Even when the eye
// emerges, tunnel lamps cannot cast their light through outdoor distances.
export const stationFogDensity=.0118

// Analytic aerial perspective. Air thins exponentially with altitude, so the
// optical depth along a ray has a closed form. Haze scatters the horizon
// colour (bluer when near, merging into the sky when far) plus a Mie lobe
// toward the sun. Indoors the much shorter sight lines use FogExp2, with
// a separate term for locally lit dust.
export const aerial={
  aerialSun:{value:new T.Vector3(0,1,0)},aerialSunColor:{value:new T.Color(0)},
  aerialSigma:{value:3e-4},aerialDust:{value:0},aerialDustColor:{value:new T.Color(0)},aerialHeight:{value:450},aerialOutside:{value:0},
  aerialHorizon:{value:new T.Color(0)},aerialBore:{value:new T.Color(0)},
  aerialAhead:{value:new T.Vector4(0,0,0,0)},aerialBehind:{value:new T.Vector4(0,0,0,0)},
  aerialMouth:{value:new T.Vector4()},aerialInward:{value:new T.Vector4(0,0,0,0)}
}

const pars=/* glsl */`
uniform vec3 aerialSun,aerialSunColor;
uniform float aerialSigma,aerialHeight,aerialOutside,aerialDust;
uniform vec3 aerialDustColor,aerialHorizon,aerialBore;
uniform vec4 aerialAhead,aerialBehind,aerialMouth,aerialInward;
// The eye can still be underground while the fragment is out in daylight.
// Each portal is an outward-facing plane in world XZ, weighted by how much
// of the opening is visible. A short tunnel can have both ends in view.
float openAir(vec3 ray){
  if(max(aerialAhead.w,aerialBehind.w)<=0.)return aerialOutside;
  vec3 p=vec3(cameraPosition.xz+ray.xz,1.);
  float ahead=aerialAhead.w*smoothstep(-5.,13.,dot(aerialAhead.xyz,p));
  float behind=aerialBehind.w*smoothstep(-5.,13.,dot(aerialBehind.xyz,p));
  return mix(aerialOutside,1.,max(ahead,behind));
}
// Seen from outside, only rays passing through the mouth travel in
// tunnel fog. Measure that part of the path, leaving the lintel, street
// and sky above the opening in daylight.
vec3 intoTunnel(vec3 color,vec3 ray){
  if(aerialInward.w<=0.)return color;
  vec3 origin=cameraPosition-aerialMouth.xyz;
  vec2 axis=aerialInward.xy;
  float start=max(0.,-dot(origin.xz,axis)),end=dot(ray.xz,axis);
  if(end<=start)return color;
  vec3 hit=origin+ray*(start/end);
  float across=abs(dot(hit.xz,vec2(-axis.y,axis.x)))-aerialMouth.w;
  float edge=max(across,abs(hit.y)-aerialInward.z);
  float depth=(end-start)*.0205;
  float shade=(1.-smoothstep(0.,.4,edge))*(1.-exp(-depth*depth));
  return mix(color,aerialBore,shade*aerialInward.w);
}
// Optical depth of a camera-relative ray (world axes), integrating
// exp(-y/H) from the eye: d*exp(-eye/H)*(1-exp(-k))/k with k=ray.y/H.
float aerialDepth(vec3 ray){
  float k=clamp(ray.y/aerialHeight,-6.,6.);
  float spread=abs(k)<.001?1.-.5*k:(1.-exp(-k))/k;
  return aerialSigma*length(ray)*exp(-clamp(cameraPosition.y,-50.,3000.)/aerialHeight)*spread;
}
// In-scattered radiance. Near haze keeps the blue of the sky dome; once
// optically thick it equals the horizon colour the sky shader fades to.
vec3 aerialColor(vec3 ray,float tau){
  float thick=1.-exp(-1.7*tau);
  vec3 air=aerialHorizon*mix(vec3(.8,.885,1.),vec3(1.),thick);
  // Henyey-Greenstein, g=.7, scaled to a gentle glow.
  float mie=.51/pow(max(1.49-1.4*dot(normalize(ray),aerialSun),.05),1.5);
  return air+aerialSunColor*mie*.045;
}
// Scatter a little extra light in the mouth while the eye is in shadow.
vec3 outdoorView(vec3 surface,vec3 ray,float visibility,float reach,out float haze){
  float tau=aerialDepth(ray)+.035*(visibility-aerialOutside);
  haze=1.-exp(-tau)*reach;
  return mix(surface,aerialColor(ray,tau),haze);
}
vec3 cityView(vec3 shaded,vec3 surface,vec3 ray,float reach){
  float visibility=openAir(ray);
  if(visibility<=0.)return shaded;
  float haze;
  return intoTunnel(mix(shaded,outdoorView(surface,ray,visibility,reach,haze),visibility),ray);
}
`
const T_=T.ShaderChunk as Record<string,string>
T_.aerial_pars=pars
T_.fog_pars_vertex=/* glsl */`
#ifdef USE_FOG
	// Sample inside thin, partially covered triangles. At an MSAA pixel
	// centre the extrapolated distance can be behind the camera.
	centroid varying float vFogDepth;
	centroid varying vec3 vAerialRay;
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
	centroid varying float vFogDepth;
	centroid varying vec3 vAerialRay;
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
	#ifdef FOG_EXP2
		// The background already includes ambient dust. Local lamps illuminate
		// a finite stretch of it. Extinguish that extra light before the clip
		// plane so the last visible ribs and the empty bore agree.
		const float lampReach = 224.;
		if ( aerialDust > 0. && vFogDepth > 0. && vFogDepth < lampReach ) {
			float litPath = vFogDepth * exp( -max( ${stationFogDensity}, fogDensity ) * vFogDepth );
			litPath *= 1. - smoothstep( 120., lampReach, vFogDepth );
			fogged = mix( fogged, aerialDustColor, aerialDust * litPath );
		}
	#endif
	float visibility = openAir( vAerialRay );
	if ( visibility > 0. ) {
		vec3 surface = gl_FragColor.rgb;
		#ifdef STANDARD
			// The scene lights follow the eye. Supply the missing sky and
			// sun on the exposed track without lighting up the cab as well.
			if ( visibility > aerialOutside ) {
				vec3 n = inverseTransformDirection( normal, viewMatrix );
				vec3 fill = aerialHorizon * ( .5 + .18 * n.y );
				fill += .6 * aerialSunColor * max( 0., dot( n, aerialSun ) );
				surface += material.diffuseColor * fill * ( visibility - aerialOutside );
			}
		#endif
		float aerialFactor;
		vec3 aerialFog = outdoorView( surface, vAerialRay, visibility, 1., aerialFactor );
		fogged = mix( fogged, aerialFog, visibility );
		fogFactor = mix( fogFactor, aerialFactor, visibility );
	}
	gl_FragColor.rgb = intoTunnel( fogged, vAerialRay );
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
