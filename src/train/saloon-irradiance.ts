import {Data3DTexture,DefaultLoadingManager,LinearFilter,RGBFormat,Vector4} from 'three'
import type {TrainSpec} from './fleet.ts'

// bake_saloon.py stores two grids in car order. Each probe has six RGB
// values, one cosine integral per axis direction. Stack those volumes
// along X so a surface takes three trilinear fetches from one sampler.
export function decodeIrradiance(bytes:Uint8Array){
  const [x,y,z]=bytes.subarray(4,7)
  const volumeBytes=x*y*z*6*3
  if(bytes.length!==8+volumeBytes*2||String.fromCharCode(...bytes.subarray(0,4))!=='SLI1'||
    x<2||6*x>256||y<2||z<2||bytes[7]!==3)return
  function volume(start:number){
    // Use two views of one download. RGB8 is the sized WebGL 2 format
    // for the original three channels, with no alpha expansion or copy.
    const texture=new Data3DTexture(bytes.subarray(start,start+volumeBytes),6*x,y,z)
    texture.format=RGBFormat
    texture.internalFormat='RGB8'
    texture.minFilter=texture.magFilter=LinearFilter
    texture.needsUpdate=true
    return texture
  }
  return {cab:volume(8),coach:volume(8+volumeBytes)}
}

export async function loadIrradiance(series:string){
  // Standalone model viewers can supply GLBs without a lighting pack.
  // Keep their original analytic fill if the optional grid is unavailable.
  try{
    const url=DefaultLoadingManager.resolveURL('/models/trains/lighting/'+series+'.bin')
    if(url.startsWith('/')&&globalThis.location?.protocol==='file:')return
    const response=await fetch(url)
    if(response.ok)return decodeIrradiance(new Uint8Array(await response.arrayBuffer()))
  }catch{return}
}

export function irradianceUniforms(texture:Data3DTexture,spec:TrainSpec,cab:boolean){
  const end=spec.length*.5-spec.endSetback-.16
  const start=cab?-spec.length*.5+1.56:-end
  return {saloonIrradiance:{value:texture},
    saloonRange:{value:new Vector4(spec.width*.5-.22,spec.floor+.11,start,end)}}
}

export const irradianceShader=/* glsl */`
  uniform highp sampler3D saloonIrradiance;
  uniform vec4 saloonRange;
  vec3 probeAxis(vec3 uvw,float face){
    vec3 encoded=textureLod(saloonIrradiance,vec3((face+uvw.x)/6.,uvw.yz),0.).rgb;
    return 4.*encoded*encoded;
  }
  vec3 bakedIrradiance(vec3 p,vec3 n){
    // Bias away from the receiver to avoid sampling inside a seat or post.
    p+=.08*n;
    vec3 uvw=vec3(.5+.5*p.x/saloonRange.x,(p.y-saloonRange.y)/1.8,
        (p.z-saloonRange.z)/(saloonRange.w-saloonRange.z));
    vec3 size=vec3(textureSize(saloonIrradiance,0))/vec3(6.,1.,1.);
    uvw=(clamp(uvw,0.,1.)*(size-1.)+.5)/size;
    vec3 face=vec3(0.,2.,4.)+step(vec3(0.),n);
    vec3 weight=n*n;
    return probeAxis(uvw,face.x)*weight.x+probeAxis(uvw,face.y)*weight.y+probeAxis(uvw,face.z)*weight.z;
  }
`
