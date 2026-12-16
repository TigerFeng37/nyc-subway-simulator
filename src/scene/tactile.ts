import * as T from 'three'
import {textureAnisotropy} from '../ios.ts'
import {random,type Batch} from './geometry.ts'
import {smoothstep} from '../lines.ts'

// One 305 mm repeat of the warning surface. The top is flat and the
// shoulder tapers, so the highlight follows the light around each stud.
// Alpha stores cavity shading, leaving the colour free of cast shadows.
const n=320
let field:Uint8Array<ArrayBuffer>|undefined
function normalField(){
  const pitch=61,data=new Uint8Array(n*n*4),rng=random(8501)
  for(let i=0;i<n*n;i++){
    const x=((i%n+.5)*5/n%1-.5)*pitch,y=((Math.floor(i/n)+.5)*5/n%1-.5)*pitch
    const r=Math.hypot(x,y)
    const bevel=smoothstep(5.1,7.1,r)*(1-smoothstep(12.3,13.8,r))
    const nx=x/r*.765*bevel+.054*(rng()-.5),ny=y/r*.765*bevel+.054*(rng()-.5)
    const s=127.5/Math.hypot(nx,ny,1)
    const cavity=.83-.26*Math.exp(-(((r-13.64)*.53)**2))+.16*(1-smoothstep(6.3,9,r))
    data[4*i]=Math.round(127.5+nx*s)
    data[4*i+1]=Math.round(127.5+ny*s)
    data[4*i+2]=Math.round(127.5+s)
    data[4*i+3]=Math.round(255*cavity)
  }
  return data
}
export function studNormals(){
  field??=normalField()
  const tex=new T.DataTexture(field,n,n,T.RGBAFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=textureAnisotropy(8);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
}

// Locate the rows and anchor recesses from the actual panel joints. Forty
// kilometres into a run a global float UV loses several millimetres.
export function warningPanels(b:Batch,a:number,z:number,x:number,side:number,y:number,joint=a,step=1){
  const edge=x+side*.028
  b.sweep('bumps',a,z,[[edge,y],[x+side*.638,y]],0xffffff,.305,step,undefined,undefined,
    (d,u)=>[(u-edge)*side/.305,(d-joint)*5/1.524])
}

const tread=/* glsl */`
  vec4 marks=texture2D(wearField,vDeck*.267);
  vec2 gritField=texture2D(wearField,vDeck*1.28).rg;
  float dull=clamp(marks.a*(1.-.46*height)+.37*marks.g+.25*lip*gritField.g,0.,.96);
  float collar=1.-smoothstep(.54,.765,cavity);
  float track=(marks.r-.5)*.63+(gritField.r-.5)*.29;
  diffuseColor.rgb*=1.+track-dull*.81-.39*collar;
  roughnessFactor=clamp(roughnessFactor+.21*dull-.16*track,.29,.94);

  // Two pairs of flush fixings between studs, with a darker recess and
  // a narrow rim. Drop the hardware before the heads become subpixel.
  vec2 offset=vec2((side-.2)*.305,(abs(fract(pavement.y*.2+.5)-.5)-.04)*1.524);
  float r=length(offset);
  float recess=(1.-smoothstep(.008,.01+.026*footprint,r))*detail;
  float head=(1.-smoothstep(.0047,.007+.019*footprint,r))*recess;
  float socket=1.-smoothstep(.0013,.003,r);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.069,.023),recess);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.316,.271,.195)*(.96-socket*.84),head);
  metalnessFactor=.68*head;
  roughnessFactor=mix(roughnessFactor,.38,head);
`

export function warningStrip(normalMap:T.Texture,getWear?:()=>T.Texture|undefined){
  const material=new T.MeshStandardMaterial({normalMap,color:0xffbc24,roughness:.61})
  material.customProgramCacheKey=()=>getWear?.()?'tactile-paving-worn':'tactile-paving'
  material.onBeforeCompile=shader=>{
    const mask=getWear?.()
    if(mask){
      shader.uniforms.wearField={value:mask}
      shader.vertexShader='varying vec2 vDeck;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvDeck=position.xz;')
      shader.fragmentShader='varying vec2 vDeck; uniform sampler2D wearField;\n'+shader.fragmentShader
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','')
      .replace('#include <normal_fragment_maps>',`
      // Parallax at platform height. Intersect one truncated cone in
      // pitch units, then look up its rounded shoulder with the original
      // UV gradients. The effect fades as a stud becomes subpixel.
      vec2 pavement=vNormalMapUv;
      vec3 eye=normalize(vViewPosition)*tbn;
      eye.xy*=faceDirection;
      float footprint=5.*length(fwidth(pavement));
      float detail=1.-smoothstep(.13,.41,footprint);
      vec2 shift=eye.xy*(.081*detail/max(.19,eye.z));
      vec2 q=fract(5.*pavement+.5*shift)-.5-.5*shift;
      float slope=.112;
      float a=dot(shift,shift)-slope*slope;
      float b=dot(q,shift)+.217*slope;
      float c=dot(q,q)-.217*.217;
      float disc=b*b-a*c;
      float root=sqrt(max(disc,0.));
      float t=b>0.?-c/max(.00001,b+root):(root-b)/max(.00001,a);
      float height=dot(q+shift,q+shift)<.105*.105?1.:
        (disc>0.&&t>0.&&t<1.?t:0.);
      vec4 stud=textureGrad(normalMap,pavement+shift*height*.2,dFdx(pavement),dFdy(pavement));
      float cavity=stud.a;
      vec3 bevel=stud.xyz*2.-1.;
      float occlusion=1.-.35*detail*(1.-smoothstep(.03,.52,dot(eye,bevel)));
      bevel.xy*=faceDirection;
      normal=normalize(tbn*bevel);
      float worn=.37,grit=.2;
      #ifdef USE_MAP
        vec2 metres=pavement*.305;
        grit=texture2D(map,metres*1.77).r;
        float soil=texture2D(map,metres*vec2(.36,.197)).g;
        float panel=fract(sin(floor(pavement.y*.2)*1.541)*989.);
        worn=clamp(.34+(soil-.19)*3.7+(panel-.5)*.33,.0,1.);
      #endif
      float side=min(pavement.x,2.-pavement.x);
      float lip=1.-smoothstep(.01,.21,side);
      float scuff=clamp(.57*worn+.27*lip+.14*(1.-cavity),0.,.76);
      vec3 pigment=mix(diffuseColor.rgb,vec3(.395,.269,.075),scuff);
      pigment=mix(pigment,vec3(1.,.65,.141),.48*detail*height);
      diffuseColor.rgb=pigment*(.18+cavity)*clamp(.692+1.57*grit,.67,1.24)*(1.-.32*lip)*occlusion;
      roughnessFactor=clamp(roughness+.13*scuff-.86*(cavity-.768)+.18*(.2-grit),.32,.9);
      ${mask?tread:''}
    `)
  }
  return material
}
