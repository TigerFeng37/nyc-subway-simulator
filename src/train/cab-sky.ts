// Outdoors, three's hemisphere light and environment have no occlusion, so a
// wall inside the car would be as bright as the street. A car sees the sky only
// through its glazing: estimate the cosine-weighted solid angle of the window
// openings analytically, from quads taken from the GLB glass itself.
// Zone 0 is the driving cab (windscreen and cab side windows); zone 1 is the
// saloon, where each side's windows form a band weighted by its glass fraction.
import {ShaderChunk,Vector2,Vector3,type Matrix4,type MeshStandardMaterial,type Object3D,type Mesh} from 'three'
import type {TrainSpec} from './fleet.ts'

export const SKY_QUADS=14
export interface CabSky {
  /** Four corners per opening, counter-clockwise seen from inside the car. */
  corners:Vector3[]
  /** Per opening: glass fraction of the quad and zone (0 cab, 1 saloon). */
  info:{x:number,y:number}[]
  count:number
  /** Surfaces must face this point to line the cab, or the saloon. */
  eye:Vector3
  mid:Vector3
}

// Strength of the occlusion. 1 outdoors; a scene can ease it to 0 in tunnels.
export const cabOpenSky={value:1}

const up=new Vector3(0,1,0),xAxis=new Vector3(1,0,0)
interface Pane {n:Vector3,area:number,points:Vector3[]}

// Welded (2 mm) connected glass panes. Door glass is moved to its closed place.
export function glassPanes(model:Object3D,keep:(z:number)=>boolean){
  const ids=new Map<string,number>(),parent:number[]=[],weld:Vector3[]=[]
  const find=(i:number):number=>parent[i]===i?i:(parent[i]=find(parent[i]))
  const tris:[number,number,number][]=[]
  model.updateMatrixWorld()
  model.traverse(o=>{
    const mesh=o as Mesh
    if(!mesh.isMesh||(mesh.material as MeshStandardMaterial).name!=='glass')return
    const door=/^door_/.test(mesh.parent?.name??'')
    if(!door&&mesh.parent?.name!=='body')return
    const p=mesh.geometry.getAttribute('position'),ix=mesh.geometry.index!
    const at=door?mesh.parent!.position:new Vector3()
    const id=(i:number)=>{
      const v=new Vector3().fromBufferAttribute(p,i).add(at)
      const k=Math.round(v.x*500)+','+Math.round(v.y*500)+','+Math.round(v.z*500)
      let r=ids.get(k)
      if(r===undefined){r=parent.length;ids.set(k,r);parent.push(r);weld.push(v)}
      return r
    }
    for(let i=0;i<ix.count;i+=3){
      const t=[id(ix.getX(i)),id(ix.getX(i+1)),id(ix.getX(i+2))] as [number,number,number]
      if(t.every(v=>keep(weld[v].z)))tris.push(t)
    }
  })
  for(const t of tris){parent[find(t[1])]=find(t[0]);parent[find(t[2])]=find(t[0])}
  const sets=new Map<number,Pane>()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  const seen=new Set<number>()
  for(const t of tris){
    const r=find(t[0])
    let s=sets.get(r)
    if(!s)sets.set(r,s={n:new Vector3(),area:0,points:[]})
    a.copy(weld[t[0]]);b.copy(weld[t[1]]).sub(a);c.copy(weld[t[2]]).sub(a)
    n.crossVectors(b,c)
    s.area+=n.length()/2
    s.n.add(n)
    for(const v of t)if(!seen.has(v)){seen.add(v);s.points.push(weld[v])}
  }
  return [...sets.values()].filter(s=>s.n.lengthSq()>1e-12)
}

// Bounding rectangle of points in the plane facing `eye`, wound for that side.
function rect(points:Vector3[],normal:Vector3,eye:Vector3,out:Vector3[]){
  const mid=new Vector3()
  for(const p of points)mid.add(p)
  mid.divideScalar(points.length)
  const nn=normal.clone().normalize()
  if(nn.dot(eye.clone().sub(mid))<0)nn.negate()
  const u=Math.abs(nn.y)>.9?xAxis.clone():up.clone().addScaledVector(nn,-up.dot(nn)).normalize()
  const v=new Vector3().crossVectors(nn,u)
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,d=0
  for(const p of points){
    const pu=p.dot(u),pv=p.dot(v)
    u0=Math.min(u0,pu);u1=Math.max(u1,pu);v0=Math.min(v0,pv);v1=Math.max(v1,pv);d+=p.dot(nn)
  }
  d/=points.length
  for(const [pu,pv] of [[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
    out.push(new Vector3().addScaledVector(u,pu).addScaledVector(v,pv).addScaledVector(nn,d))
  return (u1-u0)*(v1-v0)
}

export function cabSky(model:Object3D,f:Pick<TrainSpec,'length'|'floor'|'endSetback'>,partition:number,cab:boolean):CabSky {
  const rear=f.length/2-f.endSetback
  const eye=new Vector3(0,f.floor+1.35,(partition-f.length/2)/2)
  const middle=new Vector3(0,f.floor+1.3,(partition+rear)/2)
  const corners:Vector3[]=[],info:{x:number,y:number}[]=[]
  if(cab){
    // The partition glass and everything behind it belongs to the saloon.
    const list=glassPanes(model,z=>z<partition-.05).sort((x,y)=>y.area-x.area)
    for(const pane of list){
      if(info.length>=6||pane.area<.03)continue
      rect(pane.points,pane.n,eye,corners)
      info.push({x:1,y:0})
    }
  }
  // Side windows and door windows merge into one band per side; the glass
  // fraction weights it. End windows get a quad each.
  const groups=new Map<string,{n:Vector3,area:number,points:Vector3[]}>()
  for(const pane of glassPanes(model,z=>z>partition+.05)){
    const nn=pane.n.clone().normalize()
    const side=Math.abs(nn.x)>.7?'x'+Math.sign(nn.x):Math.abs(nn.z)>.7?'z'+Math.sign(nn.z):''
    if(!side||pane.area<.02)continue
    let g=groups.get(side)
    if(!g)groups.set(side,g={n:new Vector3(),area:0,points:[]})
    g.n.addScaledVector(nn,pane.area);g.area+=pane.area;g.points.push(...pane.points)
  }
  for(const g of groups.values()){
    if(info.length>=SKY_QUADS)break
    const area=rect(g.points,g.n,middle,corners)
    info.push({x:Math.min(1,Math.max(.2,g.area/area)),y:1})
  }
  const count=info.length
  while(corners.length<4*SKY_QUADS)corners.push(new Vector3())
  while(info.length<SKY_QUADS)info.push({x:0,y:0})
  return {corners,info,count,eye,mid:middle}
}

const glsl=`
uniform vec3 skyQuad[${4*SKY_QUADS}];
uniform vec2 skyInfo[${SKY_QUADS}];
uniform float skyCount;
uniform vec3 skyEye;
uniform vec3 skyMid;
uniform float skyOpen;
float skyEdge(vec3 a,vec3 b,vec3 n){
  vec3 c=cross(a,b);
  float s=length(c);
  return s>1e-5?atan(s,dot(a,b))*dot(n,c)/s:0.;
}
// Cosine-weighted solid angle of a zone's openings, as a fraction of the hemisphere.
float skyForm(vec3 p,vec3 n,float zone){
  float sum=0.;
  for(int i=0;i<${SKY_QUADS};i++){
    if(float(i)>=skyCount)break;
    if(skyInfo[i].y!=zone)continue;
    vec3 a=normalize(skyQuad[4*i]-p),b=normalize(skyQuad[4*i+1]-p),
         c=normalize(skyQuad[4*i+2]-p),d=normalize(skyQuad[4*i+3]-p);
    sum+=skyInfo[i].x*(skyEdge(a,b,n)+skyEdge(b,c,n)+skyEdge(c,d,n)+skyEdge(d,a,n));
  }
  return max(0.,-sum*.15915494);
}
`
// Share of outdoor ambient left at a point on a surface lining the car.
export const skyChunk=glsl+`
float cabSkyLight(vec3 p,vec3 n,float zone,float lining,float gain,float floorLight,float open){
  if(lining<=0.||open<=0.)return 1.;
  // Irradiance through an opening follows its form factor directly, which
  // drops roughly with the square of the distance from the glass. Grey cab
  // panels return little of it, so the bounce floor stays low.
  float seen=min(1.,skyForm(p,n,zone)*gain);
  return mix(1.,floorLight+(1.-floorLight)*seen,lining*open);
}
`

export function skyUniforms(sky:CabSky) {
  return {skyQuad:{value:sky.corners},skyInfo:{value:sky.info.map(i=>new Vector2(i.x,i.y))},
    skyCount:{value:sky.count},skyEye:{value:sky.eye},skyMid:{value:sky.mid},skyOpen:cabOpenSky}
}

// Apply the occlusion to the indirect terms. `saloon` is 1 on the passenger
// side of the partition and `lining` is its interior mask (see saloonLight).
export const skyApply=(pos:string,saloon:string,lining:string,n='normal*mat3(viewMatrix)*mat3(modelMatrix)')=>`
  {
    vec3 nCab=${n};
    float facing=smoothstep(0.,.3,dot(nCab,normalize(skyEye-${pos})))*(1.-${saloon});
    float cabSky=${saloon}>.5?cabSkyLight(${pos},nCab,1.,${lining},SKY_SALOON_GAIN,.06,skyOpen)
                             :cabSkyLight(${pos},nCab,0.,facing,SKY_CAB_GAIN,.035,skyOpen);
    reflectedLight.indirectDiffuse*=cabSky;
    reflectedLight.indirectSpecular*=computeSpecularOcclusion(saturate(dot(geometryNormal,geometryViewDir)),cabSky,material.roughness);
  }
`
// Point and spot lamps (station lights) have no shadow maps, so they would
// shine through the cab's walls. Outside the saloon they only reach in through
// the windows. Sun and the tunnel's directional light are shadowed, so skip them.
export const skyLamps=(pos:string,saloon:string,n='normal*mat3(viewMatrix)*mat3(modelMatrix)')=>ShaderChunk.lights_fragment_begin.replace(
  '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )',`
  {
    vec3 nLamp=${n};
    float facingLamp=smoothstep(0.,.3,dot(nLamp,normalize(skyEye-${pos})))*(1.-${saloon});
    float lampSky=cabSkyLight(${pos},nLamp,0.,facingLamp,SKY_CAB_GAIN,.035,1.);
    reflectedLight.directDiffuse*=lampSky;
    reflectedLight.directSpecular*=lampSky;
  }
  #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`)
export const skyDefines='#define SKY_CAB_GAIN 1.25\n#define SKY_SALOON_GAIN 1.5\n'

// Printed plates, placards, levers and gauges are separate nodes, often turned
// or offset inside the car. `toCar` maps the mesh to car space (fixed when bound),
// so position and normal are right wherever the node sits. Their own emissive
// (paper wash) is kept on the saloon side only; the cab zone has no lamp wash.
export function lightPrinted(material:MeshStandardMaterial,sky:CabSky,toCar:Matrix4,partition:number) {
  material.customProgramCacheKey=()=>'nyct-printed'
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,skyUniforms(sky),{carMatrix:{value:toCar},cabPartition:{value:partition}})
    shader.vertexShader='varying vec4 vCoach;\nvarying vec3 vCarNormal;\nuniform mat4 carMatrix;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vCoach=vec4((carMatrix*vec4(position,1.)).xyz,0.);
        vCarNormal=mat3(carMatrix)*normal;`)
    const n='faceDirection*normalize(vCarNormal)'
    shader.fragmentShader='varying vec4 vCoach;\nvarying vec3 vCarNormal;\nuniform float cabPartition;\n'+skyDefines+skyChunk+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float inSaloon=step(cabPartition,vCoach.z);
        totalEmissiveRadiance*=inSaloon;`)
      .replace('#include <lights_fragment_begin>',skyLamps('vCoach.xyz','inSaloon',n))
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+
        skyApply('vCoach.xyz','inSaloon','smoothstep(0.,.3,dot(nCab,normalize(skyMid-vCoach.xyz)))',n))
  }
  return material
}
