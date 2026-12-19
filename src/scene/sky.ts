import {BackSide,BoxGeometry,Color,Mesh,RepeatWrapping,ShaderMaterial,Vector3,type Texture} from 'three'
import type {solarPosition} from './solar.ts'
import './aerial.ts'

export const skyRange=23000

// Render the far plane once, behind opaque geometry. Use the two existing
// HDR panoramas for cloud structure, without recomputing a cube map per frame.
const vertexShader=`
varying vec3 ray;
void main(){
  ray=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
}`
const fragmentShader=`
#include <aerial_pars>
uniform sampler2D clearMap, sunsetMap;
uniform vec3 sun, horizon;
uniform float daylight, warmth, opacitySky, drift;
varying vec3 ray;
void main(){
  vec3 d=normalize(ray);

  float az=atan(d.z,d.x)-atan(sun.z,sun.x);
  float u=.59961+az*.159154943;
  float h=asin(clamp(d.y,0.,1.))*.318309886;
  float facing=max(dot(d,sun),0.);
  float air=exp(-4.2*max(d.y,0.));
  float nearSun=pow(facing,8.);

  // The photograph includes a sun at 38 degrees. Extract cloud cover
  // from chromaticity instead of moving the whole cloud layer up and
  // down with the sun. The bright core saturates to an ordinary cloud.
  float v=h+.089*sin(h*6.2831853);
  vec3 raw=texture2D(clearMap,vec2(u+drift,.5+v)).rgb;
  float cover=smoothstep(.52,1.,raw.r/max(.01,raw.b)-.115*smoothstep(.61,2.1,raw.g));
  vec3 blue=mix(vec3(.045,.168,.444),vec3(.39,.67,1.01),air);
  float lit=raw.g/(raw.g+.63);
  vec3 vapor=mix(vec3(.162,.245,.38),vec3(1.72,1.73,1.72),lit);
  vec3 noon=mix(blue,vapor,cover)+nearSun*vec3(.21,.18,.14);
  float slant=1.-smoothstep(.026,.358,sun.y);
  float forwardGlow=pow(facing,3.);
  noon*=mix(vec3(1.),vec3(1.25,.61,.264),slant*(.31+.69*forwardGlow));

  // The long path through the air reddens low, sunward clouds, leaving
  // the opposite side of the sky and the zenith much cooler.
  vec3 evening=texture2D(sunsetMap,vec2(u+drift,.5+h)).rgb;
  float low=exp(-max(d.y,0.)*3.7);
  vec3 amber=vec3(1.,.325,.079)*forwardGlow*low;
  vec3 sunset=evening*mix(vec3(.048,.094,.197),vec3(.46,.206,.139),low);
  sunset+=amber*(.23+evening.r*.55+.43*cover);
  vec3 night=evening*vec3(.004,.007,.016)+vec3(.027,.018,.014)*low*low;
  vec3 sky=mix(mix(night,noon,daylight),sunset,warmth);
  sky=mix(horizon,sky,smoothstep(-.015,.076,d.y));

  // The analytical disc, aureole and specular highlights on water and
  // metal all follow the same solar vector, including near the horizon.
  float r=length(d-sun);
  float edge=max(fwidth(r),.0003);
  float disc=1.-smoothstep(.00465-edge,.00465+edge,r);
  vec3 sunlight=mix(vec3(1.,.34,.085),vec3(1.,.963,.827),smoothstep(0.,.35,sun.y));
  sky+=sunlight*(disc*27.+1.57*exp(-r*35.)+.33*exp(-r*9.))*smoothstep(-.009,.019,sun.y);
  sky+=warmth*vec3(.52,.14,.045)*exp(-r*9.);
  // Ground bounce in the lower hemisphere of the radiance probe.
  sky=mix(horizon*vec3(.16,.125,.097),sky,smoothstep(-.26,-.002,d.y));
  // Looking away from an opening, the same distant bore colour must
  // remain behind the streamed tunnel. The outdoor probe sees full sky.
  vec3 farRay=d*${skyRange}.;
  if(max(aerialAhead.w,aerialBehind.w)>0.&&aerialOutside<.5){
    float opening=max(openAir(farRay),smoothstep(0.,.5,aerialOutside));
    sky=mix(aerialBore,sky,opening);
  }else sky*=opacitySky;
  gl_FragColor=vec4(intoTunnel(sky,farRay),1.);
}`

export class Sky {
  readonly mesh:Mesh<BoxGeometry,ShaderMaterial>
  constructor(day:Texture,dusk:Texture){
    day.wrapS=dusk.wrapS=RepeatWrapping
    const uniforms={
      clearMap:{value:day},sunsetMap:{value:dusk},sun:{value:new Vector3()},
      daylight:{value:0},warmth:{value:0},horizon:{value:new Color()},opacitySky:{value:0},drift:{value:0}
    }
    const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,depthWrite:false,side:BackSide})
    this.mesh=new Mesh(new BoxGeometry(2,2,2),material)
    this.mesh.name='NYC sky'
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=1000
  }
  update(s:ReturnType<typeof solarPosition>,horizon:Color,visible:number,seconds:number){
    this.mesh.visible=visible>0
    const u=this.mesh.material.uniforms
    u.sun.value.set(s.x,s.y,s.z)
    u.daylight.value=s.skyLight;u.warmth.value=s.twilight
    u.opacitySky.value=visible;u.horizon.value.copy(horizon)
    u.drift.value=(seconds*.000044)%1
  }
  dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()}
}
