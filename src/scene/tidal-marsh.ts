import * as T from 'three'
import type {Span} from '../nyc-land.ts'
import type {Surfaces} from './materials.ts'
import {random,tint,type Batch} from './geometry.ts'
import {marshGrass} from './nyc-bridge-bay.ts'
import {orchardGrass} from './understory.ts'
import {tree} from './streetscape.ts'

import {west,north,step,w,h,tideField} from './tidal-mask.ts'

type Origin={x:number;z:number;y:number}

export class Marsh{
  readonly ground:T.MeshStandardMaterial
  readonly water:T.ShaderMaterial
  readonly field:T.DataTexture
  private origin:Origin
  private data:Uint8Array
  constructor(kit:Surfaces,source:T.ShaderMaterial,area:number[][][],origin:Origin){
    this.origin=origin
    this.data=tideField(kit,area)
    const texture=this.field=new T.DataTexture(this.data,w,h,T.RGFormat)
    texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
    texture.generateMipmaps=true;texture.needsUpdate=true
    const uv=new T.Vector4(origin.x+west,origin.z+north,1/(w*step),1/(h*step))
    const field={tideField:{value:texture},marshBounds:{value:uv}}
    this.water=new T.ShaderMaterial({
      vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,fog:true,
      uniforms:{...source.uniforms,...field},defines:{...source.defines,TIDAL:1}
    })
    const map=kit.material(kit.has('grass')?'grass':'bed').map
    this.ground=new T.MeshStandardMaterial({roughness:.93,map,color:map?0xffffff:0x747b46})
    if(!map)return
    this.ground.customProgramCacheKey=()=> 'tidal-soil'
    this.ground.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,field)
      const vary='varying vec2 flatland;\n'
      shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        flatland=(modelMatrix*vec4(position,1.)).xz;
      `)
      shader.fragmentShader=vary+'uniform vec4 marshBounds;uniform sampler2D tideField;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec2 xy=flatland-marshBounds.xy;
          vec2 tideUV=xy*marshBounds.zw;
          vec3 blades=texture2D(map,xy/15.).rgb;
          vec3 clump=texture2D(map,mat2(.011,.007,-.007,.011)*xy).rgb;
          vec3 dune=texture2D(map,mat2(.0022,-.0008,.0008,.0022)*xy).rgb;
          vec2 local=texture2D(tideField,tideUV).rg;
          float bank=textureLod(tideField,tideUV,1.47).r;
          float mud=1.-smoothstep(.54,.96,.61*local.r+.39*bank+.154*(blades.g-.17));
          float green=smoothstep(.052,.191,.76*clump.g+.41*dune.g);
          vec3 sedge=mix(vec3(.188,.123,.036),vec3(.047,.082,.021),green);
          float moist=smoothstep(.024,.084,.67*dune.b+.27*clump.b+.29*blades.b);
          sedge=mix(sedge,vec3(.075,.069,.033),moist*.72);
          vec3 silt=mix(vec3(.034,.022,.014),vec3(.079,.061,.039),clump.r*2.);
          float scatter=clamp(.133+4.12*blades.g+1.03*clump.r+1.1*dune.g,.35,1.61);
          diffuseColor.rgb=mix(sedge,silt,mud)*scatter*local.g;
        `).replace('#include <roughnessmap_fragment>',`
          float roughnessFactor=.96-.52*mud-.1*moist;
        `)
    }
  }
  private index(x:number,z:number){
    const u=Math.floor((x-this.origin.x-west)/step),v=Math.floor((z-this.origin.z-north)/step)
    if(u<1||v<1||u>=w-1||v>=h-1)return -1
    return 2*(v*w+u)
  }
  dry(x:number,z:number){
    const i=this.index(x,z),data=this.data
    return i>=0&&data[i]===255&&data[i-2]===255&&data[i+2]===255&&data[i-w*2]===255&&data[i+w*2]===255
  }
  shade(x:number,z:number,strength:number){
    const i=this.index(x,z)
    if(i>=0)this.data[i+1]=Math.min(this.data[i+1],Math.round(255*(1-strength)))
  }
  dispose(){this.water.dispose();this.field.dispose();this.ground.dispose()}
}

// Bend each patch in plan and taper the outer stems at both ends. Wide,
// straight sheets show up as solid walls when seen across the causeway.
const card=new T.PlaneGeometry(1,1,4,1),reed=new T.Object3D()
const stems=card.getAttribute('position')
for(let i=0;i<stems.count;i++){
  const x=stems.getX(i)
  stems.setZ(i,2.4*x*x-.24)
  if(stems.getY(i)>0)stems.setY(i,.5-.63*x*x)
}
card.computeVertexNormals()
// Use crossed tufts in irregular colonies. A reed's base stays fixed as
// wind moves its tip. The phase is driven by simulation time, including pause.
export function saltMeadow(b:Batch,marsh:Marsh,spans:Span[],origin:Origin){
  const key=marshGrass(b),grass=b.kit.material(key)
  const phase=marsh.water.uniforms.phase??{value:0}
  grass.customProgramCacheKey=()=> 'salt-grass'
  grass.onBeforeCompile=shader=>{
    shader.uniforms.breeze=phase
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float gust=dot(instanceMatrix[3].xz,vec2(.139,.346))+breeze*1.015495;
      float bend=uv.y*uv.y*(.056*sin(gust)+.024*sin(2.51*gust));
      transformed.xz+=bend*vec2(.29,.15)/max(vec2(.27),vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)));
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(viewMatrix[1].xyz*.83+normal*.41);
      diffuseColor.rgb*=.32+.68*smoothstep(.04,.69,vMapUv.y);
    `)
  }
  const rng=random(4521)
  const dir=b.course.dir
  for(const p of [...spans].sort((a,z)=>dir*(a.from-z.from))){
    const start=dir===1?p.from:p.to
    for(let d=7;d<p.to-p.from;d+=7.8+rng()*5.24){
      const f=b.frame(start+d*dir)
      for(const sign of [-1,1])for(let lateral=13.8+rng()*5;lateral<214;lateral+=6+rng()*9+lateral*.069){
        const s=dir*sign*lateral
        const x=f.x-s*f.dz,z=f.z+s*f.dx
        if(!marsh.dry(x,z))continue
        const a=x-origin.x,y=z-origin.z
        if(y<9020||y>14110)continue
        const patch=.38*Math.sin(.053*a+.047*y)+.28*Math.sin(.133*y-.027*a)
        if(rng()+.0024*lateral>.54+patch)continue
        if(lateral>24&&rng()<.053&&b.kit.has('cityTree')){
          const height=2.54+4.23*rng()
          tree(b,x,origin.y-.14,z,height,rng,lateral<85?'mid':false)
          marsh.shade(x,z,.61)
        }else{
          const height=.59+1.25*rng(),yaw=rng()*Math.PI
          const close=lateral<61&&b.kit.has('cityWild')
          const shade=tint(rng()<.52?0xb2aa8c:0x93a989,.66+.49*rng())
          for(let i=0;i<3;i++){
            const px=x+rng()*3-1.5,pz=z+rng()*3-1.5
            const width=2.49+rng()*3.43,rise=height*(.93+.23*rng())
            reed.position.set(px,origin.y+(close?-.064:height*.435),pz)
            reed.scale.set(close?width*.58:width,rise,1.87)
            reed.rotation.y=yaw+i*1.1
            reed.updateMatrix();b.add(close?orchardGrass:card,close?'cityWild':key,reed.matrix,shade)
            marsh.shade(px,pz,.37)
          }
        }
      }
    }
  }
}

// Far-bank houses are outside the detailed building envelope around each
// railway. A single batch fills the shoreline up to their surveyed roofs.
export function waterfront(b:Batch,marsh:Marsh,houses:Int16Array,origin:Origin){
  if(!b.kit.has('facade'))return
  const rng=random(26861),paints=[0xdccec1,0x95a6aa,0xe5ddd2,0xb78d7b,0xaaa69d]
  for(let i=0;i+6<houses.length;i+=7){
    const x=origin.x+14000+.25*houses[i],z=origin.z+12000+.25*houses[i+1]
    const total=(houses[i+5]+Math.max(0,houses[i+6]))*.1-origin.y+.6
    const paint=tint(paints[Math.floor(rng()*paints.length)],.57+.28*rng())
    b.block('facade',x,origin.y+total*.5-.6,z,houses[i+2]*.1,total,houses[i+3]*.1,paint,-houses[i+4]*.001)
    if(!b.kit.has('cityTree')||rng()<.65||houses[i+2]>300||houses[i+3]>300)continue
    const u=x+10*rng()-5,v=z+9.5
    if(marsh.dry(u,v))tree(b,u,origin.y,v,7+rng()*5,rng)
  }
  // Shrubs on the western strip between Cross Bay Boulevard and the
  // marsh. Keep the bridge opening, service road and tidal creeks clear.
  if(!b.kit.has('cityTree'))return
  const spine=[[13260,10716],[13502,11160],[13878,12765],[14196,13357],[14414,13916]]
  for(let j=0;j<spine.length-1;j++){
    const [a,z]=spine[j],next=spine[j+1]
    for(let v=z;v<next[1];v+=4+6*rng()){
      const u=a+(next[0]-a)*(v-z)/(next[1]-z)
      for(const sign of [-1,1]){
        const x=origin.x+u+sign*(23+19*rng()),y=origin.z+v
        if(rng()>.77||!marsh.dry(x,y))continue
        const size=5.26+2.1*Math.sin(.043*v)+rng()*6
        tree(b,x,origin.y-.24,y,size,rng)
        marsh.shade(x,y,.49)
      }
    }
  }
}
