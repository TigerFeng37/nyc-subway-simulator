// Registers the aerial_pars chunk this shader includes.
import './aerial.ts'
import * as T from 'three'
import {unzip} from '../city.ts'
import type {CityHorizon} from './city-horizon.ts'

const vertex=/* glsl */`
attribute vec4 parcel;
attribute vec3 mass;
uniform vec3 sun;
uniform float daylight,direct,night;
varying vec3 shade;
varying vec2 windows;
varying float seed,range,lit;
varying vec3 aerialRay;
void main(){
  vec3 center=parcel.xyz+modelMatrix[3].xyz;
  vec2 view=cameraPosition.xz-center.xz;
  range=length(view);
  // Remain below the detailed district until the local buildings thin
  // out. A smooth transition prevents a ring travelling with the train.
  float mid=smoothstep(2610.,3970.,range);
  float far=smoothstep(6520.,8840.,range);
  float fade=mass.z<.5?mid:mass.z<1.5?far:smoothstep(15600.,18400.,range);
  float rise=smoothstep(645.,1320.,range)*(1.-fade);
  if(rise==0.||range>18400.){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  seed=parcel.w;
  float expand=1.+.93*mid*step(.5,mass.z)+1.81*far*step(1.5,mass.z);
  float width=mass.x*mix(.69,1.03,rise)*expand;
  vec3 local=position;
  // Only the top and the two camera-facing walls are needed. A mirror
  // transform on one dimension would reverse winding, so use DoubleSide.
  vec2 signs=sign(view);
  local.xz*=signs*width;
  float top=mix(-7.,center.y+mass.y,rise);
  float high=top+15.;
  vec3 world=vec3(center.x+local.x,top+high*(local.y-.5),center.z+local.z);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  aerialRay=world-cameraPosition;
  vec3 n=vec3(normal.x*signs.x,normal.y,normal.z*signs.y);
  float beam=direct*max(0.,dot(n,sun));
  vec3 stone=mix(vec3(.076,.062,.054),vec3(.197,.172,.133),seed);
  vec3 warm=mix(vec3(1.,.436,.207),vec3(1.,.915,.783),smoothstep(.02,.56,sun.y));
  shade=stone*mix(.58,1.,position.y+.5)*(vec3(.74,.87,1.)*(.027+.54*daylight)+1.16*warm*beam);
  lit=night*(1.-normal.y)*step(.3,seed);
  windows=vec2(dot(world.xz,vec2(n.z,n.x)),world.y)/vec2(4.1,3.3);
}`
const fragment=/* glsl */`
uniform vec3 fogColor;
uniform float fogDensity;
#include <aerial_pars>
varying vec3 aerialRay;
varying vec3 shade;
varying vec2 windows;
varying float seed,range,lit;
void main(){
  vec3 color=shade;
  if(lit>.01){
    float occupancy=fract(dot(floor(windows),vec2(.633,.523))+seed*347.);
    float grid=step(.47,fract(windows.x))*step(.42,fract(windows.y));
    float resolved=1.-smoothstep(.3,1.67,fwidth(windows.y));
    float room=mix(.036,grid*step(.87,occupancy),resolved);
    color+=vec3(.71,.463,.262)*lit*room;
  }
  float portal=smoothstep(.0011,.006,fogDensity);
  float optical=range*mix(.000178,fogDensity,portal);
  float haze=1.-exp(-optical);
  vec3 air=mix(vec3(.686,.787,.923),vec3(1.),max(portal,smoothstep(8900.,17400.,range)));
  vec3 veil=air*fogColor;
  if(aerialOutside>0.){
    float tau=aerialDepth(aerialRay);
    haze=mix(haze,1.-exp(-tau),aerialOutside);
    veil=mix(veil,aerialColor(aerialRay,tau,fogColor),aerialOutside);
  }
  gl_FragColor=vec4(mix(color,veil,haze),1.);
}`

const span=3456
let pending:Promise<Map<number,Float32Array>>|undefined
export function roofCells(data:Int16Array){
  if(data.length%5)throw Error('Invalid NYC roofscape')
  const buckets=new Map<number,number[]>()
  for(let i=0;i<data.length;i+=5){
    const x=data[i],z=data[i+1]
    const id=Math.floor(x/span)*65536+Math.floor(z/span)
    let points=buckets.get(id)
    if(!points)buckets.set(id,points=[])
    const seed=((Math.imul(x,2273153)^Math.imul(z,3029239))>>>0)%991/991
    points.push(x,data[i+2]*.1,z,seed,data[i+4],data[i+3]*.1)
  }
  // A 144 m and a 288 m cell keep their highest substantial roof.
  // Sort the three tiers into one buffer so each district is one draw.
  const result=new Map<number,Float32Array>()
  for(const [key,values] of buckets){
    const middle=new Map<number,number>(),outer=new Map<number,number>()
    const address=(i:number,cell:number)=>Math.floor(values[i]/cell)*65536+Math.floor(values[i+2]/cell)
    const score=(i:number)=>values[i+1]+values[i+5]+.13*values[i+4]
    for(let i=0;i<values.length;i+=6){
      const fine=address(i,144),coarse=address(i,288)
      const a=middle.get(fine),b=outer.get(coarse)
      if(a===undefined||score(i)>score(a))middle.set(fine,i)
      if(b===undefined||score(i)>score(b))outer.set(coarse,i)
    }
    const n=values.length/6,ordered=new Float32Array(n*7)
    const offsets=[middle.size,outer.size,0]
    for(let i=0;i<values.length;i+=6){
      const tier=outer.get(address(i,288))===i?2:middle.get(address(i,144))===i?1:0
      const p=offsets[tier]++*7
      for(let j=0;j<6;j++)ordered[p+j]=values[i+j]
      ordered[p+6]=tier
    }
    result.set(key,ordered)
  }
  return result
}
export async function loadRoofscape(){
  return pending??=unzip(T.DefaultLoadingManager.resolveURL('/data/nyc-roofscape.bin'))
    .then(a=>roofCells(new Int16Array(a))).catch(e=>{pending=undefined;throw e})
}

// Static groups share one shader and the same solar uniforms as the
// detailed skyline. Frustum culling runs on 3 km districts, never on
// individual houses. No texture or framebuffer is needed for this layer.
export class Roofscape{
  readonly group=new T.Group()
  private material:T.ShaderMaterial
  private tiles:{mesh:T.Mesh<T.InstancedBufferGeometry>;x:number;z:number;fine:number;mid:number;far:number}[]=[]
  constructor(cells:Map<number,Float32Array>,city:CityHorizon){
    const {sun,daylight,direct,night}=city.mesh.material.uniforms
    const m=this.material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
      fog:true,side:T.DoubleSide,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),sun,daylight,direct,night}})
    this.group.name='Outer borough rooflines'
    const box=new T.BoxGeometry()
    const faces=[0,2,4].flatMap(i=>Array.from(box.index!.array.slice(6*i,6*i+6)))
    const indices=new T.Uint16BufferAttribute(faces,1)
    for(const block of cells.values()){
      const geometry=new T.InstancedBufferGeometry()
      const attributes=new T.InstancedInterleavedBuffer(block,7)
      geometry.setAttribute('position',box.attributes.position)
      geometry.setAttribute('normal',box.attributes.normal)
      geometry.setAttribute('parcel',new T.InterleavedBufferAttribute(attributes,4,0))
      geometry.setAttribute('mass',new T.InterleavedBufferAttribute(attributes,3,4))
      geometry.setIndex(indices);geometry.instanceCount=block.length/7
      const x=(Math.floor(block[0]/span)+.5)*span,z=(Math.floor(block[2]/span)+.5)*span
      geometry.boundingSphere=new T.Sphere(new T.Vector3(x,50,z),Math.SQRT1_2*span+280)
      const mesh=new T.Mesh(geometry,m)
      let mid=0,far=0
      for(let i=6;i<block.length&&block[i]>0;i+=7){
        mid++
        if(block[i]===2)far++
      }
      this.tiles.push({x,z,mesh,mid,far,fine:block.length/7})
      this.group.add(mesh)
    }
  }
  update(east:number,south:number){
    for(const {x,z,mesh,fine,mid,far} of this.tiles){
      // Retire each prefix only after the shader has finished the fade
      // for every cell, including a moving exterior or platform camera.
      const reach=Math.hypot(Math.max(0,Math.abs(x-east)-span/2),Math.max(0,Math.abs(z-south)-span/2))-540
      mesh.visible=reach<18400
      mesh.geometry.instanceCount=reach<3970?fine:reach<8840?mid:far
    }
  }
  dispose(){
    this.group.removeFromParent()
    this.material.dispose()
    for(const t of this.tiles)t.mesh.geometry.dispose()
    this.tiles.length=0
    this.group.clear()
  }
}
