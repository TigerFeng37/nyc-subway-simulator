import {MeshStandardMaterial} from 'three'
import {random,tint,type Batch} from './geometry.ts'
import {streaks} from './nyc-tunnel-finish.ts'
import {wearMap} from './wear-map.ts'
import {prefs} from '../preferences.ts'
import type {Surfaces} from './materials.ts'

const spacing=3.048
type Axis=(d:number)=>number

// Keep the formwork in register with the retaining ribs. The two sides
// face opposite ways, so their joints line up but their runoff differs.
function pouredConcrete(kit:Surfaces){
  const key='cut-concrete'
  if(kit.has(key))return key
  const cement=kit.material('cement') as MeshStandardMaterial
  if(!cement.map||!cement.normalMap||prefs.quality==='low')return 'cement'
  const m=cement.clone()
  const rain=streaks(kit),grain=wearMap(kit)
  m.color.setRGB(1.75,1.84,1.95)
  m.normalScale.setScalar(1.22)
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.uniforms.cutRain={value:rain}
    shader.uniforms.cutGrain={value:grain}
    const vary='varying vec2 shutter;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      shutter=vec2(uv.y,abs(uv.x)-.53);
      // A different section of the scan in each pour, ending under the rib.
      float phase=fract(color.r*92.17);
      vMapUv=shutter/vec2(${spacing},2.61)+vec2(phase,step(.5,phase)*.5);
      vNormalMapUv=vMapUv;
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv=vMapUv;
      #endif
    `)
    shader.fragmentShader=vary+'uniform sampler2D cutRain,cutGrain;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec4 grit=texture2D(cutGrain,shutter*.227);
        vec2 runs=texture2D(cutGrain,shutter*vec2(.812,.069)).rg;
        float soak=texture2D(cutGrain,shutter*vec2(.085,.054)).r;
        float pit=grit.r-.5;
        vec2 rainPosition=shutter*vec2(.027,.143)+vec2(.0018*pit,.023*pit);
        vec3 streak=texture2D(cutRain,rainPosition).rgb;
        float inset=abs(fract(shutter.x/${spacing}+.5)-.5)*${spacing};
        float seam=1.-smoothstep(.095,.56+pit*.37,inset);
        float toe=1.-smoothstep(-.21,.7+.68*(runs.x+pit),shutter.y);
        float wash=clamp(.81*runs.x+.52*soak+.28*pit,.0,1.);
        float leak=clamp(streak.r+.71*streak.b+.49*seam+.85*toe+wash*.79-.47,.0,1.);
        float mineral=streak.g+.6*streak.r*(1.-streak.r);
        float lime=min(1.,mineral*(1.+pit)+.21*grit.g);
        float scale=clamp(1.24-.66*soak+.43*pit-.23*runs.y,.54,1.35);
        diffuseColor.rgb*=scale*(1.-.45*seam)*(1.-.64*grit.b);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.32,.33,.27),leak);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.57,.65,.38),toe*wash);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.062,.029)*(.55+wash),streak.b*.77);
        diffuseColor.rgb+=vec3(.151,.145,.131)*lime*(1.-.71*toe);
        roughnessFactor=mix(roughnessFactor,.28,leak*.75);
      `)
  }
  return kit.set(key,m)
}

// Cables hang clear of the concrete uprights. Sleeves and the small
// brackets are separate solids so they can catch light from a passing car.
const wires=[
  [.47,.049,0x302f2c],[.617,.051,0x262828],[.754,.046,0x333334],[1.56,.066,0x40403f]
]
function rack(b:Batch,d:number,i:number,wall:number,k:number){
  const rng=random(Math.imul(i,15317)+k*9749)
  const x=wall-k*.324
  const colour=tint(rng()<.26?0x99593e:0x60554a,.68+.53*rng())
  b.box('column',d,x+k*.05,1.021,.065,1.528,.09,colour)
  for(const [y,length] of [[.362,.497],[1.454,.239]]){
    b.box('steel',d,x-k*.021,y,.213,.055,.105,colour)
    b.box('column',d,x-k*.101,y+length*.5-.016,.032,length,.077,colour)
    b.box('steel',d,x-k*.124,y+length-.063,.027,.046,.045,0x958773)
  }
  if(i%3===0){
    // A band clamp on the upper conduit.
    b.pipe('steel',d+.123,d+.311,x,1.56,.082,0x686360)
    b.box('column',d+.217,x-k*.086,1.56,.038,.075,.192,0x423930)
  }
}

export function cutWall(b:Batch,a:number,z:number,k:number,edge:Axis,top:Axis,shade:number){
  const mat=pouredConcrete(b.kit)
  // Work on the full formwork grid, clipping the face and cap to the
  // visible interval. A half panel keeps its height, colour and scan.
  for(let i=Math.floor(a/spacing);i*spacing<z;i++){
    const d=i*spacing,centre=d+spacing*.5,h=top(centre)+.35
    const from=Math.max(a,d),to=Math.min(z,d+spacing)
    if(to-from>.0001&&h>.54){
      const rng=random(Math.imul(i,1363587)+k*3797)
      const tone=tint(shade,.84+rng()*.26)
      const base=Math.min(.27,h-.54),mid=(from+to)*.5
      b.sweep(mat,from,to,[[0,-.53],[0,base],[0,Math.max(base+.08,h-.98)],
        [0,h-.425],[0,h-.302],[0,h-.25],[k*1.48,h-.25]],tone,mat==='cement'?2.61:k,1.5,edge)
      b.box('cement',mid,edge(mid),h-.162,.582,.296,to-from+.029,0xb3aca0)
    }
    if(d<a)continue
    const wall=edge(d),height=top(d)+.35
    if(height<=.54)continue
    b.box('cement',d,wall-k*.096,height*.48,.331,height+.39,.249,0x8e857b)
    rack(b,d,i,wall,k)
  }
  for(const [v,r,ink] of wires){
    const x=-k*.324
    b.sweep('rubber',a,z,[[x+k*r*.86,v-r*.5,.46],[x,v-r,.58],[x-k*r*.86,v-r*.5,.76],
      [x-k*r,v],[x-k*r*.86,v+r*.5],[x,v+r],[x+k*r*.86,v+r*.5,.84]],ink,1,1.8,edge)
  }
}
