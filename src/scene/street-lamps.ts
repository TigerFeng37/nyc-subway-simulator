import * as T from 'three'

// Street markings, structural supports and windows must see the same
// pool of light as the asphalt. CityGround already integrates a lamp
// mask over a few metres using the district texture's mip chain.
export const lampShader=/* glsl */`
  vec3 lampIrradiance(sampler2D atlas,vec2 uv,vec2 survey){
    float light=1.-textureLod(atlas,uv+.5,2.93).a;
    float warm=.5+.45*sin(dot(survey/30.,vec2(1.41,.48)));
    return mix(vec3(.86,.93,1.),vec3(1.,.58,.28),warm)*light*light*2.45;
  }
`

export const streetShader=/* glsl */`
  ${lampShader}
  uniform sampler2D streetAtlas;
  uniform vec2 streetCenter;
  uniform float lampScale,lampPower;
  vec3 streetSpill(vec2 survey,float height,vec3 normal,float amount){
    float falloff=smoothstep(-2.,-.24,height)*(1.-smoothstep(1.7,6.5,height));
    if(falloff*amount*lampPower<=0.)return vec3(0.);
    // A vertical wall faces the pool outside its footprint. Downward
    // faces receive only the low bounce from the road beneath them.
    vec2 p=survey+normal.xz*2.4;
    vec2 uv=(p-streetCenter)*lampScale;
    float fade=smoothstep(.36,.497,max(abs(uv.x),abs(uv.y)));
    return lampIrradiance(streetAtlas,uv,p)*((1.-fade)*lampPower*amount*falloff*(.53+.47*normal.y));
  }
`

// A local stretch of the surveyed road translated to the fitted rail
// frame. Spatial weights keep the light fixed as the train moves, even
// along curves. Only the dim outer edge of the field can reach the end
// of this window of 32 m samples.
const count=11
type Sample={x:number;z:number;dx:number;dz:number;y:number;street?:number}
export class StreetLamps{
  readonly uniforms={
    streetAtlas:new T.Uniform<T.Texture|null>(null),
    streetCenter:new T.Uniform(new T.Vector2()),
    lampScale:new T.Uniform(0),
    lampPower:new T.Uniform(0),
    streetSamples:new T.Uniform(Array.from({length:count},()=>new T.Vector4())),
    streetLevels:new T.Uniform(Array.from({length:count},()=>new T.Vector2()))
  }
  power=0
  private index=-1
  place(samples:Sample[],at:number,skirtDepth:number){
    if(this.index===at)return
    this.index=at
    for(let i=0;i<count;i++){
      const p=samples[at+i-(count-1)/2]
      const point=this.uniforms.streetSamples.value[i],level=this.uniforms.streetLevels.value[i]
      if(p){
        point.set(p.x+p.dx,p.z+p.dz,p.dx,p.dz)
        level.set(p.y+skirtDepth,p.street===undefined?0:1)
      }else{
        point.set(1e6,1e6,0,0)
        level.set(0,0)
      }
    }
  }
}

// Estimate survey coordinates and height once per vertex. Geometry
// shared with tunnels and rail level is excluded by height and grade.
export const streetVertex=/* glsl */`
  uniform vec4 streetSamples[${count}];
  uniform vec2 streetLevels[${count}];
  uniform float lampPower;
  varying vec4 streetAddress;
  vec4 streetAt(vec4 local){
    if(lampPower<=0.)return vec4(0.);
    #ifdef USE_INSTANCING
      local=instanceMatrix*local;
    #endif
    vec3 point=(modelMatrix*local).xyz;
    vec4 frame=vec4(0.);
    float sum=0.;
    for(int i=0;i<${count};i++){
      vec2 delta=point.xz-streetSamples[i].xy;
      float f=max(0.,1.-dot(delta,delta)/(46.*46.));
      float w=f*f*f;
      frame+=w*vec4(streetSamples[i].zw,streetLevels[i]);
      sum+=w;
    }
    frame/=max(sum,.0001);
    return vec4(point.xz-frame.xy,point.y-frame.z,frame.w*smoothstep(0.,.08,sum));
  }
`

// Linear diffuse response, relative to the brighter pavement. The
// avenue and district ground already sample their exact survey UVs.
export function streetResponse(name:string){
  switch(name){
    case 'asphalt':return .87
    case 'road-marking':return .42
    case 'paving-slabs':return .39
    case 'column':case 'cement':case 'street-fixtures':case 'steel':return .33
    default:return 0
  }
}
