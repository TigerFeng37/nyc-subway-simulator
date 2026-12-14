import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {prefs} from '../preferences.ts'
import {HALF,random,tint,type Batch} from './geometry.ts'
import type {Mouth} from './curbs.ts'
import {reliefNormal} from './station-wear.ts'

// Both pieces use one finish. Only the inset disc has raised tread.
// The roadway sits at zero and the cast rims stand just over a cm proud.
function castings(){
  const parts:T.BufferGeometry[]=[]
  const add=(g:T.BufferGeometry,light:number,tread=0)=>{
    const count=g.attributes.position.count
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3).fill(light),3))
    g.setAttribute('tread',new T.BufferAttribute(new Float32Array(count).fill(tread),1))
    parts.push(g)
  }
  const disc=(radius:number,x:number,y:number,light:number,tread=0)=>
    add(new T.CircleGeometry(radius,tread?32:8).rotateX(-HALF).translate(x,y,0),light,tread)
  const flange=[[.439,.003],[.388,.006],[.379,.014],[.353,.014],[.346,.008],[.335,.008]]
  add(new T.LatheGeometry(flange.map(([r,h])=>new T.Vector2(r,h)),32),.66)
  disc(.34,0,.012,1,1)
  for(const k of [-1,1])disc(.018,k*.297,.015,.047)
  const lid=mergeGeometries(parts)
  lid.name='Manhole cover'
  parts.length=0
  // A dark well under transverse bars, with a second inlet in the curb.
  const bar=(x:number,y:number,z:number,w:number,h:number,l:number,light:number)=>
    add(new T.BoxGeometry(w,h,l).translate(x,y,z),light)
  bar(0,.004,0,.544,.005,.784,.035)
  for(const k of [-1,1]){
    bar(k*.255,.009,0,.051,.017,.793,.74)
    bar(0,.009,k*.371,.461,.017,.051,.81)
    bar(k*.094,.01,0,.021,.009,.694,.58)
  }
  for(let j=-5;j<=5;j++)bar(0,.012,j*.061,.463,.012,.026,1.14)
  bar(.296,.073,0,.019,.104,.731,.046)
  bar(.28,.134,0,.051,.026,.773,.72)
  for(const z of [-.353,0,.353])bar(.275,.069,z,.029,.112,.034,.64)
  const grate=mergeGeometries(parts)
  grate.name='Curb inlet'
  return {lid,grate}
}
let iron:ReturnType<typeof castings>|undefined
export const streetCasting=(g:T.BufferGeometry)=>g===iron?.grate||g===iron?.lid
const key='street-iron'
function finish(b:Batch){
  if(b.kit.has(key))return
  const map=b.kit.material('grime').map
  const m=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.42,roughness:.71})
  m.customProgramCacheKey=()=>key
  if(map)m.onBeforeCompile=shader=>{
    const vary='varying vec3 plate;\n'
    shader.vertexShader=vary+'attribute float tread;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      plate=vec3(position.xz,tread);
      vMapUv=position.xz*1.31+position.y+fract(instanceMatrix[3].xz*.49);
    `)
    shader.fragmentShader=vary+reliefNormal+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 iron=texture2D(map,vMapUv).rgb;
      float rust=smoothstep(.025,.08,iron.r-iron.b);
      vec2 lattice=abs(fract(plate.xy*mat2(14.,14.,-14.,14.))-.5);
      float ribs=1.-smoothstep(.23,.43,max(lattice.x,lattice.y));
      float ring=1.-smoothstep(.003,.009,abs(length(plate.xy)-.238));
      float raised=plate.z*max(ring,ribs*(1.-smoothstep(.21,.23,length(plate.xy))));
      float detail=1.-smoothstep(.009,.052,length(fwidth(plate.xy)));
      diffuseColor.rgb*=clamp(.34+8.2*iron.g,.48,1.39)*(1.+.58*raised*detail);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.32,.79,.53),rust);
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=.61+rust*.28-.19*raised*detail;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=applyWear(normal,-vViewPosition,raised*.004,detail);
    `)
  }
  b.kit.set(key,m)
  m.side=T.FrontSide
}

export function streetDrainage(b:Batch,a:number,z:number,width:number,k:number,axis:(d:number)=>number,streets:Mouth[]){
  if(prefs.quality==='low')return
  const {grate,lid}=iron??=castings()
  const c=b.course,side=k*c.dir
  const first=c.dir>0?a:c.length-z,last=c.dir>0?z:c.length-a
  function place(shape:T.BufferGeometry,mark:number,x:number,light:number){
    const d=c.dir>0?mark:c.length-mark
    if(d<a||d>=z)return
    // Leave room for the full zebra crossing and for the projected
    // opening of a staggered or skew street at the actual cover position.
    if(streets.some(r=>Math.abs(d-r.d)<r.half+2.81||
      Math.abs(d-r.d-r.skew*(x-r.side*(width+2)))<r.half+.82))return
    const foot=(s:number)=>b.coord(s,axis(s)+x,0)
    const tangent=foot(d+.51).sub(foot(d-.51))
    const pitch=Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z))
    const yaw=Math.atan2(-tangent.x,-tangent.z)-b.frame(d).yaw
    finish(b)
    b.place(shape,key,d,axis(d)+x,0,1,1,1,tint(0x5a5651,light),yaw+(k<0?Math.PI:0),pitch*k)
  }
  // Physical map distance keeps each inlet on its original street side
  // on the return trip. The mark belongs to exactly one streaming batch.
  for(let i=Math.floor(first/37);i*37<last;i++){
    const rng=random(Math.imul(i,0x9e3779b1)^side*383)
    place(grate,i*37+(side>0?4:19)+rng()*8,k*(width-.308),.77+.51*rng())
    if((i%2===0?1:-1)===side)place(lid,i*37+13+rng()*11,k*(1.22+.87*rng()),.75+.61*rng())
  }
}
