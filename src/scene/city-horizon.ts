// Registers the aerial_pars chunk this shader includes.
import './aerial.ts'
import * as T from 'three'
import type {Footprint} from './city-ground.ts'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'

// A single instance stream for the far side of the river and the skyline.
// These blocks use the same survey as the close streets. Each row is a
// box or a tapering stage of a tower, with light and haze evaluated at its
// vertices. No lights, shadow casters or extra draw calls per city block.
const vertex=`
attribute vec4 site,dimensions,basis;
uniform vec3 sun;
uniform vec4 reflectingPlane;
uniform float daylight,direct,night;
uniform float fogDensity;
varying vec3 baseLight;
varying vec2 moduleUV,region,pattern;
varying float transmission,windows,planeDistance;
varying vec3 aerialRay;
void main(){
  vec3 size=dimensions.xyz;
  float seed=site.w,t=position.y+.5;
  mat2 rot=mat2(basis.x,-basis.y,basis.y,basis.x);
  vec2 planar=rot*(position.xz*size.xz*mix(1.,basis.z,t));
  vec3 world=site.xyz+vec3(planar.x,t*size.y,planar.y);
  vec3 n=normal;
  n.xz=rot*n.xz;
  planeDistance=dot(reflectingPlane,vec4(world,1.));
  aerialRay=world-cameraPosition;
  vec4 mv=viewMatrix*vec4(world,1.);
  // Pack only distant depths into the final kilometre of the view
  // frustum. Leave the near plane and precision of cab details alone.
  float depth=-mv.z;
  // Keep real depth when interleaving with the measured tower geometry.
  float farPlane=projectionMatrix[3][2]/(projectionMatrix[2][2]+1.);
  if(farPlane<4500.&&depth>1260.)mv.xyz*=(1260.+985.*(depth-1260.)/(depth-275.))/depth;
  gl_Position=projectionMatrix*mv;

  float tower=dimensions.w;
  vec2 span=vec2(abs(normal.x)>.5?size.z:size.x,size.y);
  float count=3.+tower;
  moduleUV=uv*max(vec2(1.),floor(span/(3.27+.63*tower)+.5))/count;
  float type=mix(floor(seed*3.),3.,tower);
  region=.5*vec2(mod(type,2.),1.-floor(type*.5));
  pattern=floor(fract(seed*vec2(5.2,16.4))*4.);
  windows=(1.-abs(normal.y))*step(2.,min(size.x,size.z))*night;
  float lamp=direct*max(0.,dot(n,sun));
  vec3 beam=mix(vec3(1.,.39,.145),vec3(1.,.898,.742),smoothstep(.04,.47,sun.y));
  vec3 sky=mix(vec3(.025,.044,.088),vec3(.418,.527,.659),daylight);
  baseLight=(sky+beam*lamp*1.27)*mix(.54,.95,seed)*mix(.58,1.,t)*basis.w;
  float distanceToEye=length(world-cameraPosition);
  float haze=fogDensity*distanceToEye;
  float air=mix(.51,.275,smoothstep(2.,167.,world.y));
  air=mix(air,1.,smoothstep(.0011,.006,fogDensity));
  transmission=exp(-haze*air)*(1.-smoothstep(8550.,11300.,distanceToEye));
}
`
const fragment=`
uniform sampler2D facade,rooms;
uniform vec3 fogColor;
#include <aerial_pars>
varying vec3 aerialRay;
varying vec2 moduleUV,region,pattern;
varying vec3 baseLight;
varying float transmission,windows,planeDistance;
void main(){
  if(planeDistance<0.)discard;
  vec2 dx=dFdx(moduleUV),dy=dFdy(moduleUV);
  vec3 stone=textureGrad(facade,region+.003+.494*fract(moduleUV),dx*.494,dy*.494).rgb;
  vec3 light=textureGrad(rooms,region+.5*fract((moduleUV+pattern)*.25),dx*.125,dy*.125).rgb;
  vec3 color=(stone+.023)*baseLight+light*windows*.79;
  float clear=transmission;
  vec3 air=fogColor*vec3(.778,.833,.931);
  if(aerialOutside>0.){
    float tau=aerialDepth(aerialRay);
    clear=mix(clear,exp(-tau)*(1.-smoothstep(8550.,11300.,length(aerialRay))),aerialOutside);
    air=mix(air,aerialColor(aerialRay,tau,fogColor),aerialOutside);
  }
  gl_FragColor=vec4(mix(air,color,clear),1.);
}
`

const capacity=16384,stride=12
type Atlas={all:Map<number,number[]>;blocks:Int32Array}
export class CityHorizon{
  readonly mesh:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>
  readonly mirror:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>
  private buffer=new T.InstancedInterleavedBuffer(new Float32Array(stride*capacity),stride,1)
  private offsets=new Map<number,{dx:number;dz:number}>()
  constructor(kit:Surfaces){
    const geometry=new T.InstancedBufferGeometry(),unit=new T.BoxGeometry()
    geometry.setIndex(unit.index)
    for(const [key,attr] of Object.entries(unit.attributes))geometry.setAttribute(key,attr)
    this.buffer.setUsage(T.DynamicDrawUsage)
    for(const [j,key] of ['site','dimensions','basis'].entries())
      geometry.setAttribute(key,new T.InterleavedBufferAttribute(this.buffer,4,j*4))
    geometry.instanceCount=0
    const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,fog:true,uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      facade:{value:kit.facades},rooms:{value:(kit.material('facade') as T.MeshStandardMaterial).emissiveMap},
      reflectingPlane:{value:new T.Vector4(0,0,0,1)},
      sun:{value:new T.Vector3()},daylight:{value:1},direct:{value:1},night:{value:0}
    }})
    this.mesh=new T.Mesh(geometry,mat)
    this.mesh.frustumCulled=false
    this.mesh.visible=false
    this.mesh.name='Distant NYC skyline'
    // A second draw range uses the same vertex and instance buffers.
    // Include the nearby facades here without duplicating the street scene.
    const reflected=new T.InstancedBufferGeometry()
    reflected.setIndex(geometry.index)
    for(const [key,attr] of Object.entries(geometry.attributes))reflected.setAttribute(key,attr)
    reflected.instanceCount=0
    this.mirror=new T.Mesh(reflected,mat)
    this.mirror.frustumCulled=false
  }
  light(s:ReturnType<typeof solarPosition>){
    const u=this.mesh.material.uniforms
    u.sun.value.set(s.x,s.y,s.z)
    u.daylight.value=s.skyLight;u.direct.value=s.direct;u.night.value=s.windows
  }
  district(i:number,j:number,size:number,tiles:Atlas,origin:(x:number,z:number)=>{dx:number;dz:number},
    nearby:Iterable<{footprints:Footprint[]}>,skyline?:T.Vector3,replaced?:(east:number,south:number)=>boolean){
    const {blocks:data}=tiles,arr=this.buffer.array
    let n=0
    const towers:number[]=[]
    const add=(k:number,range:number,dx:number,dz:number,dy:number)=>{
      const east=data[k]*.25,south=data[k+1]*.25,x=east+dx,z=south+dz
      const w=data[k+2]*.1,l=data[k+3]*.1,h=data[k+5]*.1
      const seed=((Math.imul(data[k],1447)^Math.imul(data[k+1],31697))>>>0)%4096/4096
      const angle=-data[k+4]*.001,cs=Math.cos(angle),sn=Math.sin(angle)
      const base=dy+Math.min(24,Math.max(0,data[k+6]*.1))*Math.min(1,(range-15)/120)
      const stage=(y:number,end:number,width:number,length:number,taper=1,tone=1)=>{
        const p=n++*stride
        arr[p]=x;arr[p+1]=y+base;arr[p+2]=z;arr[p+3]=seed
        arr[p+4]=width;arr[p+5]=end-y;arr[p+6]=length;arr[p+7]=h>33?1:0
        arr[p+8]=cs;arr[p+9]=sn;arr[p+10]=taper;arr[p+11]=tone
      }
      // Distinctive crowns on the survey's largest Manhattan footprints.
      // Roof heights come from the data. Setbacks and spires are scenic.
      if(h>400&&Math.abs(east+1954)<4&&Math.abs(south-2448)<4){
        stage(-26,h*.13,w,l)
        stage(h*.13,h,w,l,.64)
        stage(h,h+79,4.2,4.2,.78);stage(h+79,h+113,2.7,2.7,.34)
      }else if(h>350&&Math.abs(east-358)<4&&Math.abs(south+1501)<4){
        stage(-26,h*.16,w,l)
        stage(h*.16,h*.39,w*.61,l*.88)
        stage(h*.39,h*.78,w*.43,l*.74)
        stage(h*.78,h*.88,w*.29,l*.53,.85)
        stage(h*.88,h,16,16,.43,1.8)
        stage(h,h+59,3.6,3.6,.34)
      }else if(h>260&&Math.abs(east-1236)<4&&Math.abs(south+1851)<4){
        stage(-26,h*.21,w,l);stage(h*.21,h*.78,w*.62,l*.61)
        stage(h*.78,h,w*.57,l*.56,.12,1.8);stage(h,h+27,2.4,2.4,.25)
      }else if(h>65&&seed>.44){
        const lower=h*(.65+.28*seed)
        stage(-26,lower,w,l)
        stage(lower,h,w*.8,l*.76)
        if(h>107)stage(h,h+5,w*.42,l*.46)
      }else stage(-26,h,w,l)
    }
    for(const [key,ids] of tiles.all){
      const u=Math.floor(data[ids[0]]/(size*4)),v=Math.floor(data[ids[0]+1]/(size*4))
      const range=(u-i)**2+(v-j)**2
      if(range<=15||range>69**2)continue
      const minimum=range<44?89:range<121?150:range<400?210:range<1089?395:range<2401?590:1000
      let offset=this.offsets.get(key)
      for(const k of ids){
        if(data[k+5]<minimum||n>=capacity-6)continue
        if(replaced&&range<400&&replaced(data[k]*.25,data[k+1]*.25))continue
        if(skyline&&data[k+5]>=350){towers.push(k,range);continue}
        if(!offset){
          offset=origin((u+.5)*size,(v+.5)*size)
          this.offsets.set(key,offset)
        }
        add(k,range,offset.dx,offset.dz,0)
      }
    }
    this.mesh.geometry.instanceCount=n
    if(skyline){
      // Start with the actual near-track clearance and grade. The far
      // tower positions use the same survey anchor as the full geometry.
      for(const {footprints} of nearby)for(const [east,south,w,l,yaw,h,x,z,base] of footprints){
        if(n>=capacity||h<3)continue
        const p=n++*stride
        arr[p]=x;arr[p+1]=base;arr[p+2]=z;arr[p+3]=Math.abs((east*.17+south*.239)%1)
        arr[p+4]=w;arr[p+5]=h;arr[p+6]=l;arr[p+7]=h>33?1:0
        arr[p+8]=Math.cos(yaw);arr[p+9]=Math.sin(yaw);arr[p+10]=1;arr[p+11]=1
      }
      for(let k=0;k<towers.length&&n<capacity-6;k+=2)add(towers[k],towers[k+1],skyline.x,skyline.z,skyline.y)
    }
    this.mirror.geometry.instanceCount=n
    this.buffer.clearUpdateRanges()
    if(n){this.buffer.addUpdateRange(0,n*stride);this.buffer.needsUpdate=true}
  }
  dispose(){
    this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()
    this.mirror.removeFromParent();this.mirror.geometry.dispose()
    this.offsets.clear()
  }
}
