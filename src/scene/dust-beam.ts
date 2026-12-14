import * as T from 'three'

// World-space cone falloff of the headlight, shared with the mote shader.
// Needs the uniforms spotPos, spotDir (world) and spotCos (cos outer, cos inner).
export const spotConeGlsl=/* glsl */`
uniform vec3 spotPos;
uniform vec3 spotDir;
uniform vec2 spotCos;
float dustSpot(vec3 p){
  vec3 d=p-spotPos;
  float len=length(d);
  return smoothstep(spotCos.x,spotCos.y,dot(d,spotDir)/max(len,1e-3));
}
`

const vertex=/* glsl */`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Half-resolution single scattering: 12 steps along each view ray, clamped to the scene depth and
// to 60 m (the tunnel far plane is about 120 m), summing headlight in-scattering and, under City
// Hall's oculus, a faint slanted cylinder of daylight.
const fragment=/* glsl */`
uniform highp sampler2D zMap;
uniform vec2 planes;
uniform mat4 invProj;
uniform mat4 camToWorld;
uniform vec3 spotColor;
uniform vec3 shaftPos;
uniform vec3 shaftColor;
uniform vec2 shaftSlope;
uniform float density;
varying vec2 vUv;
${spotConeGlsl}
const int STEPS=12;
const float REACH=60.;
const float SCATTER=.025;
const float GAIN=.0025;
float eyeDepth(float v){return planes.x/((1.-v)+v*(planes.x/planes.y));}
// Henyey-Greenstein, g=.55: the beam is brightest looking along it.
float phase(float c){
  const float g=.55;
  return (1.-g*g)/(12.566371*pow(1.+g*g-2.*g*c,1.5));
}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec4 far=invProj*vec4(vUv*2.-1.,1.,1.);
  vec3 view=far.xyz/far.w;
  view/=-view.z;
  float reach=min(eyeDepth(textureLod(zMap,vUv,0.).r),REACH);
  vec3 dir=mat3(camToWorld)*view;
  float ray=length(dir);
  vec3 origin=camToWorld[3].xyz,look=dir/ray;
  float jitter=noise(gl_FragCoord.xy);
  float dt=reach/float(STEPS);
  vec3 light=vec3(0.);
  for(int i=0;i<STEPS;i++){
    float t=(float(i)+jitter)*dt;
    float s=t*ray;
    vec3 p=origin+dir*t;
    vec3 d=p-spotPos;
    float dist=length(d);
    float cone=dustSpot(p);
    if(cone>0.)light+=spotColor*cone*phase(dot(look,d/max(dist,1e-3)))/max(dist*dist,1.)*exp(-1.5*density*SCATTER*(s+dist));
    if(shaftColor.r+shaftColor.g+shaftColor.b>0.){
      float drop=shaftPos.y-p.y;
      if(drop>0.){
        vec2 axis=shaftPos.xz-shaftSlope*drop;
        float r=length(p.xz-axis);
        light+=shaftColor*(1.-smoothstep(1.6,3.,r))*exp(-drop*.16)*exp(-1.5*density*SCATTER*s);
      }
    }
  }
  // Alpha carries the march depth so the resolve in Film can weight taps by depth similarity.
  gl_FragColor=vec4(light*dt*ray*density*GAIN,reach/64.);
}
`

export function beamMaterial():T.ShaderMaterial{
  return new T.ShaderMaterial({
    name:'Dust beam',vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,
    uniforms:{
      zMap:{value:null},planes:{value:new T.Vector2()},
      invProj:{value:new T.Matrix4()},camToWorld:{value:new T.Matrix4()},
      spotPos:{value:new T.Vector3()},spotDir:{value:new T.Vector3(0,0,-1)},spotCos:{value:new T.Vector2(1,1)},
      spotColor:{value:new T.Vector3()},
      shaftPos:{value:new T.Vector3()},shaftColor:{value:new T.Vector3()},shaftSlope:{value:new T.Vector2()},
      density:{value:0}
    }
  })
}
