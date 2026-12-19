import * as T from 'three'
import yard from '../data/nyc-sunnyside.json' with {type:'json'}
import {clamp,mix,smoothstep} from '../lines.ts'
import {interval} from './tunnels.ts'
import type {Batch} from './geometry.ts'
import type {YardLight} from './yard-light.ts'
import type {Surfaces} from './materials.ts'
import {weatheredRail} from './rail-oxide.ts'

// Storage tracks under the Queens Boulevard viaduct. The boundary follows
// the two outer rails sampled every 20 m. Grade is a scenic interpolation.
const west=3820,east=5900
export const level=(x:number)=>2.94+.0022*(x-4600)
export function yardInset(x:number,z:number){
  const u=clamp((x-west)/20,0,(east-west)/20-.00001),i=Math.floor(u)*2,t=u%1
  const {edges}=yard
  return Math.min(x-west,east-x,z-mix(edges[i],edges[i+2],t),mix(edges[i+1],edges[i+3],t)-z)
}
export function yardFloor(x:number,z:number,base:number){
  if(x<west-60||x>east+60||z< -1960||z> -820)return base
  const edge=yardInset(x,z)
  return mix(base,level(x)-.47,smoothstep(-54,-17,edge))
}

// Survey in the axes of Queens Boulevard. The bridge supports and the
// gantry legs both need to stand in gaps between diverging track centres.
export function section(u:number){
  const hits:number[]=[]
  for(const t of yard.tracks){
    let previous=0,v=0
    for(let i=1;i<t.length;i+=2){
      const x=t[i]*.1-4623,z=t[i+1]*.1+1313
      const a=x*.787-z*.617,b=x*.617+z*.787
      if(i>1&&(a<u)!==(previous<u))hits.push(v+(b-v)*(u-previous)/(a-previous))
      previous=a;v=b
    }
  }
  return hits.sort((a,b)=>a-b)
}

function bed(kit:Surfaces,lights:YardLight){
  const key='sunnyside-ballast'
  const stone=kit.material('stone') as T.MeshStandardMaterial
  const m=new T.MeshStandardMaterial({map:stone.map,roughness:.93})
  if(stone.map){
    m.customProgramCacheKey=()=>key
    m.onBeforeCompile=shader=>{
      shader.uniforms.illumination={value:lights.map}
      shader.uniforms.dusk=lights.night
      shader.uniforms.oil={value:kit.material('bed').map??stone.map}
      const vary='varying vec2 railUV, eastSouth;\n'
      shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        eastSouth=position.xz;
        railUV=uv;
        vMapUv=eastSouth*.355;
      `)
      shader.fragmentShader=vary+'uniform sampler2D illumination,oil; uniform float dusk;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 gravel=texture2D(map,vMapUv).rgb;
        vec3 baked=texture2D(illumination,(eastSouth-vec2(3800.,-1900.))/vec2(2112.,1056.)).rgb;
        float tone=texture2D(oil,eastSouth*.0091).r;
        float dirt=texture2D(oil,eastSouth*mat2(.024,.031,-.031,.024)).g;
        float density=clamp(.055+2.12*tone+1.53*dirt,.34,1.59);
        vec3 aggregate=(gravel*vec3(.75,.721,.687)+vec3(.013,.01,.007))*density;
        aggregate+=vec3(.007,.001,0.)*(1.-smoothstep(.10,.183,tone));
        float side=abs(railUV.y);
        float frequency=fwidth(railUV.x);
        float across=max(.012,fwidth(railUV.y));
        float width=1.-smoothstep(1.24-across,1.29+across,side);
        float timber=1.-smoothstep(.154-frequency,.174+frequency,abs(fract(railUV.x)-.5));
        float fastener=1.-smoothstep(.09,.16+across,abs(side-.75));
        float track=1.-smoothstep(1.31,1.91,side);
        timber=mix(timber,.32,smoothstep(.19,.87,frequency));
        float strip=track*(.24+.4*(1.-smoothstep(.14,.68,side)));
        vec3 tie=vec3(.024,.017,.011)+.17*gravel;
        diffuseColor.rgb*=mix(aggregate*(1.-strip),tie,timber*width)*(1.-fastener*.73*track)*baked.g;
      `).replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        reflectedLight.directDiffuse*=baked.r;
        reflectedLight.directSpecular*=baked.r;
        totalEmissiveRadiance+=vec3(1.72,1.,.47)*baked.b*dusk*diffuseColor.rgb;
      `)
    }
  }
  m.name=key
  return m
}

function ribbon(stride=1){
  const points:number[]=[],uv:number[]=[],indices:number[]=[]
  function row(x:number,z:number,y:number,x2:number,z2:number,d:number,w:number,start:boolean){
    const i=points.length/3
    points.push(x,y,z,x2,level(x2)+y-level(x),z2)
    if(stride===2)uv.push(0,d,.122,d)
    else if(w)uv.push(d/.626,-w,d/.626,w)
    else uv.push(0,4,0,4)
    const p=i-2*stride
    if(!start)indices.push(p,p+1,i,i,p+1,i+1)
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {row,geometry}
}

export function ballast(b:Batch,lights:YardLight){
  const base=ribbon(),steel=ribbon(2),storage=ribbon(2)
  for(let j=0;j<yard.edges.length;j+=2){
    const x=west+10*j
    base.row(x,yard.edges[j],level(x),x,yard.edges[j+1],0,0,j===0)
  }
  const rows:number[][]=[]
  for(const [index,track] of yard.tracks.entries()){
    // Bit zero is the mapped yard service flag. The electrified
    // through tracks share the same ballast and overhead wiring.
    const heads=track[0]&1?storage:steel
    let length=0
    for(let i=1;i<track.length;i+=2){
      const x=track[i]*.1,z=track[i+1]*.1
      const first=i===1,prev=first?i:i-2,next=i+2>=track.length?i:i+2
      const dx=track[next]-track[prev],dz=track[next+1]-track[prev+1]
      const l=Math.hypot(dx,dz)
      const u=dz/l,v=-dx/l
      if(!first)length+=.1*Math.hypot(track[i]-track[i-2],track[i+1]-track[i-1])
      const y=level(x)+.047+.006*(index%9)
      base.row(x+u*1.88,z+v*1.88,y,x-u*1.88,z-v*1.88,length,1.88,first)
      for(const sign of [-1,1]){
        const a=.75*sign+.061,c=.75*sign-.061
        heads.row(x+u*a,z+v*a,level(x)+.193,x+u*c,z+v*c,length+sign*.62,0,first)
      }
    }
    if(track[0]&4)rows.push(track)
  }
  const material=bed(b.kit,lights)
  const ground=b.ownMesh(base.geometry(),material)
  ground.receiveShadow=true
  if(!b.kit.has('sunnyside-rail')){
    b.kit.set('sunnyside-rail',new T.MeshStandardMaterial({color:0xb1a69b,metalness:.68,roughness:.32}))
  }
  b.ownMesh(steel.geometry(),b.kit.material('sunnyside-rail'))
  b.ownMesh(storage.geometry(),b.kit.material(weatheredRail(b.kit)))
  return {rows,material}
}

// Leave the service tracks visible under the Queens Boulevard viaduct.
// The traffic and walks still follow the same grade as the approach.
export function avenueBridge(b:Batch,a:number,z:number,axis:(d:number)=>number){
  b.sweep('cement',a,z,[[-14.84,.08],[-14.84,-1.12],[14.84,-1.12],[14.84,.08]],0xb5ada2,3,3.4,axis)
  for(const k of [-1,1]){
    b.sweep('cement',a,z,[[k*14.52,.14],[k*14.57,.94],[k*14.84,.94],[k*14.84,.08]],0xac9d86,3,3.4,axis)
    b.sweep('column',a,z,[[k*14.6,1.21],[k*14.6,1.32],[k*14.76,1.32]],0x777365,1,3.4,axis)
    interval(a,z,2.36,d=>b.box('column',d,axis(d)+k*14.67,1.09,.09,.35,.114,0x695f55))
  }
  // At the fan the spaces between the rails are staggered. Skew the
  // transverse girders between the two pier lines. Distances are from
  // the same survey origin as the yard in either direction of travel.
  const c=b.course,d0=c.scenery.find(s=>s.nyc?.id==='716')!.d+c.dir*456
  for(const [left,right] of piers){
    const mid=d0-(left+right)*.5*c.dir
    if(mid<a||mid>=z)continue
    const ends=[left,right].map((v,i)=>{
      const d=d0-v*c.dir,x=axis(d)+(i?1:-1)*10.83*c.dir
      b.box('cement',d,x,-7.4,2.07,11.24,1.47,0x908777)
      b.box('cement',d,x,-2.16,3.32,.62,1.84,0x706a61)
      return b.coord(d,x,-1.53)
    })
    const [p,q]=ends,dx=q.x-p.x,dz=q.z-p.z
    b.block('cement',(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,
      Math.hypot(dx,dz)+7.05,1.07,1.61,0x797568,Math.atan2(-dz,dx))
  }
}

function pierLine(u:number){
  const vs=section(u),gaps=[vs[0]-9]
  for(let i=1;i<vs.length;i++)if(vs[i]-vs[i-1]>7.43)gaps.push((vs[i]+vs[i-1])/2)
  gaps.push(vs.at(-1)!+10)
  return (target:number)=>gaps.reduce((a,v)=>Math.abs(v-target)<Math.abs(a-target)?v:a)
}
const left=pierLine(.63-10.83),right=pierLine(.63+10.83)
export const piers=[-218,-178,-133,-98,-44,-15,30,60,87].map(v=>[left(v),right(v)])
