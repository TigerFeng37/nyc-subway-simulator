import {MeshStandardMaterial} from 'three'
import {random,tint,type Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {reliefNormal} from './station-wear.ts'

// Six longitudinal planks on cross arms. Stagger the butt joints so
// adjacent boards never end on the same support, even between batches.
export const armPitch=2.438
const boardLength=armPitch*2

function planks(kit:Surfaces){
  const key='el-plank'
  if(kit.has(key))return key
  const wood=kit.material('sleeper') as MeshStandardMaterial
  if(!wood.map||!wood.normalMap)return 'sleeper'
  const m=wood.clone()
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    const vary='varying vec2 plank;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      // Sample one of thirteen grain strips. Measurements within the
      // board stay local to preserve millimetres on a long alignment.
      float piece=floor(uv.x);
      plank=vec2(fract(uv.x)-.1,uv.y);
      vMapUv=vec2(plank.y*.419+fract(piece*.619),
        (mod(piece,13.)+.578+plank.x*5.66)/13.);
      vNormalMapUv=vMapUv;
    `)
    shader.fragmentShader=vary+reliefNormal+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 timber=texture2D(map,vMapUv).rgb;
        float grain=dot(timber,vec3(.28,.61,.11));
        float fibre=clamp(12.87*grain-.17,.22,2.52);
        float edge=abs(plank.x-.0745);
        float cut=${armPitch}-abs(plank.y-${armPitch});
        float end=1.-smoothstep(.004,.13,cut+.34*grain);
        float rounding=smoothstep(.058,.0745,edge);
        // Rust bleeds along the grain from paired spikes at the joints.
        // Filter the spike heads and the scoured areas separately.
        float distanceToArm=min(abs(cut-.041),${armPitch}-cut);
        vec2 spike=vec2(edge-.038,distanceToArm);
        float footprint=max(.0001,length(fwidth(plank)));
        float detail=1.-smoothstep(.01,.047,footprint);
        float head=(1.-smoothstep(.006,.01+.4*footprint,length(spike)))*detail;
        float rust=1.-smoothstep(.005,.049,length(spike*vec2(1.,.55))+.075*(grain-.08));
        diffuseColor.rgb*=mix(vec3(fibre),timber*11.,.19)*(1.-.58*end-.38*rounding);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.23,.15),rust);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.128,.109,.081),head);
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=mix(clamp(.77+.1*fibre,.81,.95),.43,head);
      `).replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=head*.54;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float crown=1.-smoothstep(.004,.012,length(spike));
        normal=applyWear(normal,-vViewPosition,crown*.003-.002*rounding-rust*.001,detail);
      `)
  }
  return kit.set(key,m)
}

export function walkway(b:Batch,a:number,z:number,k:number,outer:(d:number)=>number){
  const mat=planks(b.kit)
  for(let j=0;j<6;j++){
    const x=k*(1.479+.161*j)
    const stagger=j%2*armPitch
    for(let i=Math.floor((a-stagger)/boardLength);i*boardLength+stagger<z;i++){
      const start=i*boardLength+stagger
      const from=Math.max(a,start+.005),to=Math.min(z,start+boardLength-.005)
      if(to-from<.0001)continue
      const rng=random(Math.imul(i,0x2c1b3c6d)+j*2483+k*7919)
      const piece=Math.floor(rng()*255)
      const tone=tint(rng()<.19?0x80664c:0x6e6257,.68+.53*rng())
      const h=-.068+rng()*.004
      // A shallow chamfer catches the light. The deeper faces are
      // darkened within the gaps left for drainage.
      b.sweep(mat,from,to,[[x+.002*k,-.143,.18],[x,h-.006,.53],[x+.005*k,h],
        [x+.144*k,h],[x+.149*k,h-.006,.53],[x+.147*k,-.143,.18]],tone,1,1.75,outer,
        undefined,mat==='sleeper'?undefined:(d,u)=>[piece+.1+k*(u-outer(d)-x),d-start])
    }
  }
}
