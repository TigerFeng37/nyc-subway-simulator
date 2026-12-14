// The original concrete/iron scans supply the fine normals. A longer mask
// carries water, rust and the lime left on the edges of dried runs. Sample it
// in track metres so it stays put across streamed sections and on curves.
import * as T from 'three'
import {random} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {wearMap} from './wear-map.ts'
import {prefs} from '../preferences.ts'

const masks=new WeakMap<Surfaces,T.DataTexture>()
export function streaks(kit:Surfaces){
  const existing=masks.get(kit)
  if(existing)return existing
  const w=2048,h=256,bytes=new Uint8Array(w*h*4),rng=random(19217)
  // Each leak fans into fine rivulets. R = damp, G = mineral deposits,
  // B = iron oxide. The horizontal wrap preserves the first and last joins.
  for(let i=0;i<84;i++){
    const cx=rng()*w,width=4+Math.pow(rng(),2)*76
    const lintel=110+rng()*138,depth=12+rng()*lintel
    const channel=i%5===0?2:i%3===0?1:0
    for(let j=0;j<width*2.4;j++){
      const q=rng()*2-1,spread=1-q*q
      const top=Math.min(h-1,Math.floor(lintel+6*rng()))
      const bottom=Math.max(0,top-depth*(.15+.85*rng())*spread)
      let x=cx+q*width
      const dark=9+32*rng()
      for(let y=top;y>=bottom;y--){
        x+=.19*(rng()-.5)
        const offset=(y*w+(Math.floor(x)&(w-1)))*4+channel
        const k=dark*Math.min(1,(top-y)/6,(y-bottom)/13)
        bytes[offset]=Math.min(255,bytes[offset]+k)
      }
    }
  }
  const map=kit.keep(new T.DataTexture(bytes,w,h))
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
  masks.set(kit,map)
  return map
}

type Finish='wall'|'iron'|'concrete'|'bench'|'invert'
const settings={
  wall:['cement',2.61,1],iron:['grime',1.946,1.17],concrete:['liner',1.946,.71],
  bench:['cement',1.53,.78],invert:['bed',1.74,1]
} as const

export function tunnelFinish(kit:Surfaces,kind:Finish){
  const key='nyc-lining-'+kind
  const [base,tile,wear]=settings[kind]
  if(!kit.has(key)){
    const m=(kit.material(base) as T.MeshStandardMaterial).clone()
    const mask=kind==='invert'?undefined:streaks(kit)
    const age=m.map&&prefs.quality!=='low'&&(kind==='wall'||kind==='invert')?wearMap(kit):undefined
    m.normalScale.setScalar(kind==='iron'?.72:1.12)
    m.customProgramCacheKey=()=>key+(age?'-wear':'')
    m.onBeforeCompile=shader=>{
      if(mask)shader.uniforms.waterTraces={value:mask}
      if(age)shader.uniforms.tunnelWear={value:age}
      const varying='varying vec2 lining;\n'
      shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        lining=uv.yx*${tile};
      `)
      shader.fragmentShader=varying+'uniform sampler2D waterTraces,tunnelWear;\n'+shader.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        // Macro variation comes from a second, rotated sample of the scan.
        vec3 dirt=texture2D(map,lining*mat2(.094,-.063,.063,.094)).rgb;
        float chalk=dot(dirt,vec3(.25,.65,.1));
        float grit=clamp((chalk-.23)*2.45,-.44,.43);
        ${age?`
          vec4 pock=texture2D(tunnelWear,lining*mat2(.226,-.053,.053,.226));
          float exposure=texture2D(tunnelWear,lining*vec2(.087,.097)).r;
          float flaw=pock.b*smoothstep(.36,.71,exposure);
          diffuseColor.rgb*=clamp(.79+.38*pock.r-.79*flaw-.29*pock.g,.12,1.2);
        `:''}
        ${kind==='invert'?`
          float lateral=abs(lining.y-1.895);
          float oil=1.-smoothstep(.29,.9,lateral);
          float railSeat=1.-smoothstep(.0,.29,abs(lateral-.81));
          float damp=smoothstep(.03,.33,.09+grit*.67+oil*.16);
          diffuseColor.rgb*=mix(vec3(.8,.78,.72),vec3(.38,.39,.39),damp)
            *(1.+grit-.21*railSeat);
          roughnessFactor=mix(roughnessFactor,.24,damp*.73);
          ${age?`
            float edge=abs(lateral-.24);
            float seep=1.-smoothstep(.03,.074+.17*pock.r,edge);
            float fines=texture2D(tunnelWear,lining*1.17).r;
            diffuseColor.rgb*=(.31+1.29*fines)*mix(vec3(1.),vec3(.49,.39,.28),
              smoothstep(.26,.67,seep+.23*pock.a+.43*exposure));
            roughnessFactor=mix(roughnessFactor,.29,seep*damp);
          `:''}
        `:`
          float height=lining.y;
          ${kind==='concrete'||kind==='iron'?'height=2.83*(1.-cos(lining.y*.377));':''}
          ${kind==='bench'?'height=height*2.3;':''}
          // Warp each long run slightly to break up the repeating seams.
          vec2 coord=vec2(lining.x*.029+.039*sin(lining.x*.053),height*.17);
          vec3 deposit=texture2D(waterTraces,coord+vec2(grit*.0016,grit*.021)).rgb;
          float wet=smoothstep(.03,.79,deposit.r+max(0.,grit)*.35);
          float salt=deposit.g+2.6*deposit.r*(1.-deposit.r);
          float rust=smoothstep(.04,.8,deposit.b);
          float wash=${wear.toFixed(2)};
          ${age?`
            // Vertical moisture paths radiate out from the beam ends.
            float seam=abs(fract(lining.x/1.524+.5)-.5)*1.524;
            float flow=texture2D(tunnelWear,lining*vec2(.823,.078)).r;
            float leak=smoothstep(.41,.81,flow+.51*exposure-.25*pock.r);
            float rib=1.-smoothstep(.068,.39*flow+.137,seam);
            wet=max(wet,.59*leak);
            salt+=.27*leak*(1.-wet)+.4*pock.g;
            rust=max(rust,leak*rib);
            diffuseColor.rgb*=1.-.47*rib-.15*leak;
          `:''}
          diffuseColor.rgb*=clamp(1.+grit*(.77+wash*.54),.41,1.53);
          diffuseColor.rgb*=1.-.49*wet*wash;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.057,.022)*(.3+chalk),rust*.77*wash);
          diffuseColor.rgb+=vec3(.052,.051,.041)*salt*wash*(.61+grit);
          roughnessFactor=mix(roughnessFactor,.19,wet*.89);
          ${kind==='wall'?`
            // Wall vertex colors carry the fixture spacing, side and
            // beam occlusion. Keep a small amount of diffuse bounce
            // beyond the train's short, moving set of point lights.
            float spill=smoothstep(.21,.53,vColor.g)*(1.-smoothstep(.18,1.96,abs(height-3.01)));
            totalEmissiveRadiance+=diffuseColor.rgb*vec3(.16,.157,.146)*spill;
          `:''}
        `}
      `)
    }
    kit.set(key,m)
  }
  return {key,tile}
}
