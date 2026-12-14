import * as T from 'three'
import type {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'

// The bridge piers are built from large, coursed blocks. Use the same
// weathered aggregate as the bearing seats, with horizontal courses in
// world space so the joints continue over the tower's stepped sections.
export function bridgeStone(kit:Surfaces){
  const key='bridge-stone'
  if(kit.has(key))return key
  const floor=kit.material('bed') as T.MeshStandardMaterial
  if(!floor.map||!floor.normalMap)return 'base'
  const m=new T.MeshStandardMaterial({map:floor.map,normalMap:floor.normalMap,roughness:.88,emissive:0xffc588,emissiveIntensity:0})
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    const varying='varying vec2 face; varying float elevation;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 metric=position*size;
      elevation=instanceMatrix[3].y+metric.y;
      face=abs(normal.y)>.5?metric.xz:vec2(abs(normal.x)>.5?metric.z:metric.x,elevation);
      vMapUv=face*.125;
      vNormalMapUv=vMapUv;
    `)
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance *= diffuseColor.rgb * smoothstep(2.,36.,elevation);
    `).replace('#include <map_fragment>',`
      vec2 cell=face/vec2(2.24,1.01);
      vec2 footprint=max(fwidth(cell),.002);
      cell.x+=.5*mod(floor(cell.y),2.);
      float shade=fract(sin(dot(mod(floor(cell),97.),vec2(11.59,2.93)))*452.81);
      vec2 edge=abs(fract(cell)-.5);
      float far=smoothstep(.25,1.63,max(footprint.x,footprint.y));
      vec2 mortar=smoothstep(vec2(.475)-.58*footprint,vec2(.475)+.58*footprint,edge);
      vec3 grain=texture2D(map,vMapUv).rgb;
      float runoff=texture2D(map,face*vec2(.107,.014)).g;
      float joint=mix(.87+.27*shade-.39*max(mortar.x,mortar.y),.92,far);
      float tide=mix(.36,1.,smoothstep(-.52,4.38,elevation+runoff*2.));
      diffuseColor.rgb*=(.49+grain*1.75)*joint*mix(.71,1.22,smoothstep(.06,.48,runoff))*tide;
    `)
  }
  return kit.set(key,m)
}

const bulb=new T.PlaneGeometry()
// Subpixel lamp housings would wink out as the train moves. Integrate a
// small, soft disc around each source, in one draw for the entire crossing.
export function accent(b:Batch,x:number,y:number,z:number,tint:number,strength=1){
  const {kit}=b,key='bridge-lamps'
  if(!kit.has('cityLamp'))return
  if(!kit.has(key)){
    const m=new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false})
    m.color=kit.material('cityLamp').color
    m.customProgramCacheKey=()=>key
    m.onBeforeCompile=shader=>{
      const vary='varying vec2 flare;\n'
      shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition=modelViewMatrix*instanceMatrix[3];
        float diameter=max(.72,-mvPosition.z*.008)*length(instanceMatrix[0].xyz);
        mvPosition.xy+=position.xy*diameter;
        flare=position.xy*2.;
        gl_Position=projectionMatrix*mvPosition;
      `)
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>',`
        float r=dot(flare,flare);
        diffuseColor.rgb*=(exp(-r*38.)*1.94+exp(-r*4.3)*.16)*smoothstep(.46,2.1,diffuse.r);
      `)
    }
    kit.set(key,m)
  }
  const pose=new T.Matrix4().makeScale(strength,strength,strength)
  pose.setPosition(x,y,z)
  b.add(bulb,key,pose,tint)
}
