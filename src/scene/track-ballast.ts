import * as T from 'three'
import {random,tint,type Batch,type ProfilePoint} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// Heights refer to the railhead. Keep the texture, the actual crest of the
// shoulder and the loose angular stone on top of it on the same cross section.
export const tiePitch=.625
const profile:ProfilePoint[]=[
  [-1.82,-.335,.48],[-1.32,-.256],[-.71,-.265,.86],[0,-.28],
  [.71,-.265,.86],[1.32,-.256],[1.82,-.335,.48]
]
function level(u:number){
  for(let i=1;i<profile.length;i++){
    const [x,y]=profile[i]
    if(u<=x){
      const [x0,y0]=profile[i-1]
      return y0+(y-y0)*(u-x0)/(x-x0)
    }
  }
  return profile[profile.length-1][1]
}

function trackStone(kit:Surfaces){
  const key='track-ballast'
  if(kit.has(key))return key
  const source=kit.material('stone') as T.MeshStandardMaterial
  const stains=kit.material('bed').map
  if(!source.map||!source.aoMap||!source.normalMap||!stains)return 'stone'
  const m=source.clone()
  m.normalScale.setScalar(1.21)
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.uniforms.trackDust={value:stains}
    const vary='varying vec2 bedPosition;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      // Project the scan across tracks. Only the contact and wear bands
      // follow the railway through a curve or a widening station throat.
      vMapUv=position.xz*.314;
      vNormalMapUv=vMapUv;
      vAoMapUv=vMapUv;
      bedPosition=uv;
    `)
    shader.fragmentShader=vary+'uniform sampler2D trackDust;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        float occlusion=texture2D(aoMap,vAoMapUv).r;
        float earth=texture2D(trackDust,vMapUv*mat2(.204,-.173,.173,.204)).g;
        float chips=texture2D(trackDust,vMapUv*1.53).r;
        float track=abs(bedPosition.x);
        float detail=clamp(.56+1.17*chips+1.04*earth,.63,1.48);
        float line=abs(track-.752)+.42*(chips-.19)+.39*(earth-.2);
        float oxide=1.-smoothstep(.06,.42,line);
        float oil=(1.-smoothstep(.02,.59,track))*smoothstep(.07,.32,earth+.25*chips);
        // The wood occludes the stones for a few centimetres on either
        // side. Integrate this stripe out before its pitch falls below a pixel.
        float footprint=fwidth(bedPosition.y);
        float gap=abs(fract(bedPosition.y+.5)-.5)*${tiePitch};
        float tie=(1.-smoothstep(.108,.197,gap))*(1.-smoothstep(1.27,1.39,track));
        tie*=1.-smoothstep(.18,.65,footprint);
        diffuseColor.rgb*=detail*(.084+1.41*occlusion*occlusion)*(1.-.68*tie);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.47,.32),oxide);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.45,.41),oil);
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.97-.13*chips-.32*oil,.51,.98);
      `)
  }
  return kit.set(key,m)
}

// Four fractured stones, each cleaved along a different plane. The open
// bottom is buried in the bed. Four rocks share one transform, all patches
// in a streamed track section share one draw. Vertex colour keeps the
// sunlit faces distinct while leaving their buried edges in shadow.
function fracturedStone(){
  const p:number[]=[],rgb:number[]=[],uv:number[]=[],indices:number[]=[]
  const rng=random(7149)
  function piece(x:number,z:number,w:number,l:number,h:number,angle:number,ink:number){
    const color=new T.Color(ink),cs=Math.cos(angle),sn=Math.sin(angle)
    const n=p.length/3
    const point=(u:number,y:number,v:number,light:number)=>{
      p.push(x+u*w*cs+v*l*sn,y*h,z-u*w*sn+v*l*cs)
      rgb.push(color.r*light,color.g*light,color.b*light)
      uv.push(u*.034,v*.028)
    }
    for(let j=0;j<5;j++){
      const a=.36-(j+.23*rng())*Math.PI*.4
      point(Math.cos(a),-.59,Math.sin(a),.101)
    }
    point(.55,.58+.5*rng(),-.18,1.11)
    point(-.35,.58+.5*rng(),-.28,1.09)
    point(-.13,.49+.51*rng(),.48,.94)
    for(const i of [0,1,5,1,2,5,2,6,5,2,3,6,3,4,7,3,7,6,4,0,7,0,5,7,5,6,7])indices.push(n+i)
  }
  piece(.008,-.009,.049,.036,.037,-.1,0x8b837a)
  piece(-.063,.038,.039,.033,.023,.73,0x646364)
  piece(.058,.036,.032,.024,.028,1.83,0x756559)
  piece(.042,-.055,.023,.032,.019,.49,0xa79d8d)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}
export const looseRock=fracturedStone()

function fragments(kit:Surfaces){
  const key='loose-ballast'
  if(kit.has(key))return key
  const m=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.94,map:kit.material('stone').map})
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 centre=instanceMatrix[3].xyz;
      // Settle into the matching scan before the section leaves close LOD.
      transformed.y-=.135*smoothstep(12.,29.,distance(cameraPosition,centre));
      #ifdef USE_MAP
        vMapUv+=fract(centre.xz*.79);
      #endif
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        diffuseColor.rgb*=clamp(.26+6.18*texture2D(map,vMapUv).rgb,.48,1.41);
      #endif
    `)
  }
  kit.set(key,m)
  m.side=T.FrontSide
  return key
}

export function rockPatch(b:Batch,d:number,x:number,y:number,rng:()=>number,light:number){
  const size=.66+.61*rng()
  b.place(looseRock,fragments(b.kit),d,x,y,size,.69+.54*rng(),size*(.81+.4*rng()),
    tint(rng()<.51?0xe7e3da:0xedd7bf,light*(.76+.55*rng())),Math.PI*2*rng())
}

export function ballastBed(b:Batch,a:number,z:number,offset:(d:number)=>number){
  const key=b.course.line.nyc?trackStone(b.kit):'stone'
  const start=Math.floor(a/(128*tiePitch))*(128*tiePitch)
  b.sweep(key,a,z,profile,0xb6ada3,2.38,2,offset,undefined,
    key==='stone'?undefined:(d,u)=>[u-offset(d),(d-start)/tiePitch])
  if(!b.course.line.nyc)return
  // Absolute tie number keeps the same patches when a turnout, signal,
  // grade transition or streaming boundary splits a span in two.
  for(let i=Math.ceil(a/tiePitch-.5);(i+.5)*tiePitch<z;i++){
    const d=(i+.5)*tiePitch,axis=offset(d)
    const rng=random(Math.imul(i,0x85ebca6b)^Math.round(axis*197))
    for(const side of [-1,1]){
      const u=side*(1.14+rng()*.49)
      const at=d+(rng()-.5)*(Math.abs(u)>1.48?.48:.094)
      rockPatch(b,at,offset(at)+u,level(u)-.005,rng,.89)
    }
    const count=1+Math.floor(rng()*2)
    for(let j=0;j<count;j++){
      const u=2.16*((j+rng())/count-.5)
      const at=d+(rng()-.5)*.092
      rockPatch(b,at,offset(at)+u,level(u),rng,.71)
    }
  }
}

// Larger blocks protect the toes of the Rockaway embankments. Distort a
// faceted solid once, then rotate and scale each placement independently.
function brokenBlock(){
  const block=new T.IcosahedronGeometry(.5)
  const p=block.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    p.setXYZ(i,x+.26*z,Math.max(-.35,Math.min(.37,y+.29*x-.19*z)),z-.12*y)
  }
  block.computeVertexNormals()
  return block
}
export const shoreStone={near:brokenBlock(),far:new T.OctahedronGeometry(.5)}
export function riprap(kit:Surfaces,tide:number){
  const key='shore-rock'
  if(!kit.has(key)){
    const m=(kit.material('bed') as T.MeshStandardMaterial).clone()
    m.normalScale.setScalar(1.54)
    m.color.setRGB(3.11,3.17,3.21)
    m.customProgramCacheKey=()=>key
    if(m.map&&m.normalMap)m.onBeforeCompile=shader=>{
      shader.uniforms.tide={value:tide}
      const vary='varying float elevation;\n'
      shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vMapUv=uv+fract(instanceMatrix[3].xz*.31);
        vNormalMapUv=vMapUv;
        elevation=(instanceMatrix*vec4(position,1.)).y;
      `)
      shader.fragmentShader=vary+'uniform float tide;\n'+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float crust=texture2D(map,vMapUv*3.4).g;
          float wet=1.-smoothstep(.04,.49,elevation-tide+.61*(crust-.19));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.26,.35,.21),wet)*clamp(.34+3.27*crust,.56,1.4);
          roughnessFactor=mix(roughnessFactor,.29,wet);
        `)
    }
    kit.set(key,m)
    m.side=T.FrontSide
  }
  return {shape:shoreStone.near,key}
}
