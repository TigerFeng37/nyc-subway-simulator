// Train glazing: a film of dust (hand-made masks, with a procedural fallback),
// a little attenuation and, in the cab, a faint ghost of the much darker
// interior. Cab panes come from the same quads as the sky aperture.
import {DataTexture,LinearFilter,NoColorSpace,RepeatWrapping,TextureLoader,type MeshStandardMaterial,type Texture} from 'three'
import {SKY_QUADS,skyChunk,skyUniforms,type CabSky} from './cab-sky.ts'
import {carFrame} from './saloon-lighting.ts'

// White is dirt. `wind` is a 2:1 windscreen with the wiper fan; `side` tiles.
// Both are optional: until loaded (or if missing) the shader falls back to noise.
const blank=new DataTexture(new Uint8Array([0,0,0,255]),1,1)
blank.needsUpdate=true
export const grime={wind:{value:blank as Texture},side:{value:blank as Texture},wideOn:{value:0},sideOn:{value:0}}
export async function loadGrime(){
  const loader=new TextureLoader()
  const get=async(name:string,wrap:boolean)=>{
    const map=await loader.loadAsync('/art/'+name+'.png')
    // Linear data, not colour. The tile repeats; the windscreen does not.
    map.colorSpace=NoColorSpace;map.flipY=false;map.anisotropy=4
    map.minFilter=LinearFilter;map.generateMipmaps=false
    if(wrap)map.wrapS=map.wrapT=RepeatWrapping
    return map
  }
  const [w,s]=await Promise.allSettled([get('windscreen-grime',false),get('side-window-grime',true)])
  if(w.status==='fulfilled'){grime.wind.value=w.value;grime.wideOn.value=1}
  if(s.status==='fulfilled'){grime.side.value=s.value;grime.sideOn.value=1}
}

const noise=`
uniform sampler2D grimeWind,grimeSide;
uniform float grimeWindOn,grimeSideOn;
float dHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float dNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(dHash(i),dHash(i+vec2(1,0)),f.x),mix(dHash(i+vec2(0,1)),dHash(i+vec2(1,1)),f.x),f.y);
}
// Procedural fallback, in metres across a pane. Grime gathers at the gasket
// and low on the glass. The wiper clears a fan around a pivot under the pane.
float proceduralDust(vec2 m,vec2 size,float edge,bool windscreen){
  float blot=.55*dNoise(m*3.1)+.3*dNoise(m*9.7+4.)+.15*dNoise(m*31.);
  float grit=smoothstep(.74,.96,dNoise(m*140.+9.))*.5;
  float rim=1.-smoothstep(0.,.13,edge);
  float low=pow(1.-clamp(m.y/size.y,0.,1.),3.);
  float d=.05+.09*blot+.34*rim*rim*(.45+.8*blot)+.16*low*(.4+blot)+grit*.07;
  if(windscreen){
    vec2 w=vec2(m.x-size.x*.5,m.y+.04);
    float r=length(w),reach=size.y*.96;
    float fan=smoothstep(reach+.03,reach-.03,r)*smoothstep(1.3,1.12,abs(atan(w.x,w.y)));
    d=d*mix(1.,.22,fan)+.05*exp(-pow((r-reach)/.022,2.))*step(abs(atan(w.x,w.y)),1.25);
  }
  return d;
}
// The masks replace the noise. Their dirt is white; a thin gasket rim stays.
float windscreenDust(vec2 m,vec2 size,float edge){
  if(grimeWindOn<.5)return proceduralDust(m,size,edge,true);
  float k=texture2D(grimeWind,vec2((m.x-size.x*.5)/(2.*size.y)+.5,1.-m.y/size.y)).r;
  return .07+1.1*pow(k,.75)+.25*pow(1.-smoothstep(0.,.1,edge),2.);
}
float sideDust(vec2 m,vec2 size,float edge){
  if(grimeSideOn<.5)return proceduralDust(m,size,edge,false);
  float k=texture2D(grimeSide,m/.9).r;
  return .05+.9*pow(k,.75)+.14*pow(1.-smoothstep(0.,.08,edge),2.)+.08*pow(1.-clamp(m.y/size.y,0.,1.),3.);
}
`

export function cabGlass(material:MeshStandardMaterial,sky:CabSky,panel:boolean,partition:number){
  material.customProgramCacheKey=()=>'nyct-cab-glass'+(panel?'-panel':'')
  material.onBeforeCompile=shader=>{
    carFrame(shader,panel,true)
    Object.assign(shader.uniforms,skyUniforms(sky),{cabPartition:{value:partition},
      grimeWind:grime.wind,grimeSide:grime.side,grimeWindOn:grime.wideOn,grimeSideOn:grime.sideOn})
    shader.fragmentShader='uniform float cabPartition;\n'+skyChunk+noise+shader.fragmentShader
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float cabPane=0., paneInside=0., dirt=0., paneRise=0.;
        {
          vec3 eyeCar=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
          bool matched=false;
          for(int i=0;i<${SKY_QUADS};i++){
            if(float(i)>=skyCount)break;
            if(skyInfo[i].y!=0.)continue;
            vec3 q=skyQuad[4*i],U=skyQuad[4*i+1]-q,V=skyQuad[4*i+3]-q,d=vCoach.xyz-q;
            vec3 N=normalize(cross(U,V));
            float a=dot(d,U)/dot(U,U),b=dot(d,V)/dot(V,V);
            if(abs(dot(d,N))<.1&&a>-.03&&a<1.03&&b>-.03&&b<1.03){
              vec2 size=vec2(length(U),length(V)),m=vec2(a,b)*size;
              float edge=min(min(m.x,size.x-m.x),min(m.y,size.y-m.y));
              cabPane=1.;matched=true;
              paneInside=step(0.,dot(eyeCar-vCoach.xyz,N));
              paneRise=b;
              dirt=abs(N.z)>.4?windscreenDust(m,size,edge):sideDust(m,size,edge);
              break;
            }
          }
          // Saloon side and door windows: tile the mask in car space.
          if(!matched&&vCoach.z>=cabPartition){
            bool end=abs(vCoach.x)<1.&&abs(vCoach.z)>3.;
            vec2 m=end?vCoach.xy:vCoach.zy;
            m.y-=1.;
            dirt=sideDust(m,vec2(4.,1.),.5)*.8;
            cabPane=2.;
          }
        }
        if(cabPane>.5&&cabPane<1.5){
          // From inside, the mirror shows the cab and not the sky behind the driver.
          float fresnel=.04+.96*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.);
          reflectedLight.indirectSpecular*=mix(1.,.1,paneInside);
          reflectedLight.indirectSpecular+=paneInside*fresnel*vec3(.30,.31,.33)*mix(.45,1.35,1.-paneRise);
        }`)
      .replace('#include <opaque_fragment>',`
        if(cabPane>.5){
          vec3 nOut=cabPane<1.5&&paneInside>.5?-normal:normal;
          vec3 irradiance=vec3(0.);
          #if NUM_HEMI_LIGHTS>0
            irradiance+=getHemisphereLightIrradiance(hemisphereLights[0],nOut);
          #endif
          #if NUM_DIR_LIGHTS>0
            vec3 sun=directionalLights[0].direction;
            // Dust scatters forward, so it flares when the sun is ahead of the viewer.
            irradiance+=directionalLights[0].color*(.3*saturate(dot(nOut,sun))+3.2*pow(saturate(dot(-geometryViewDir,sun)),9.));
          #endif
          float coat=dirt*.75;
          vec3 dustLit=vec3(.5,.47,.42)*irradiance*RECIPROCAL_PI;
          // Cab panes clear to a thin film; saloon panes keep their tint.
          float base=cabPane<1.5?.06:diffuseColor.a;
          outgoingLight=(outgoingLight*base+dustLit*coat)/(base+coat);
          diffuseColor.a=base+coat;
        }
        #include <opaque_fragment>`)
  }
  return material
}
