import * as T from 'three'
import type {Surfaces} from './materials.ts'
import {prefs} from '../preferences.ts'
import {asphaltDetail,asphaltMap} from './nyc-asphalt.ts'

// Only above-ground routes need these maps. The projection is in metres,
// including on road bridges, so the grain never stretches across a block.
export async function loadGround(kit:Surfaces){
  const loader=new T.TextureLoader()
  const surface=async(name:string)=>{
    const tex=kit.keep(await loader.loadAsync('/materials/'+name+'_Diffuse.jpg'))
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
    return tex
  }
  const [asphalt,soil,road]=await Promise.all([surface('aerial_asphalt_01'),surface('aerial_grass_rock'),
    prefs.quality==='low'?undefined:surface('road_damaged').catch(()=>undefined)])
  if(road)asphaltMap(kit,road)
  for(const [key,map] of [['asphalt',asphalt],['grass',soil]] as const){
    const m=new T.MeshStandardMaterial({map,roughness:key==='grass'?.98:.85})
    m.customProgramCacheKey=()=> 'land-'+key
    m.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec4 groundPoint=vec4(position,1.);
        #ifdef USE_INSTANCING
          groundPoint=instanceMatrix*groundPoint;
        #endif
        vMapUv=(modelMatrix*groundPoint).xz/${key==='grass'?'15.':'30.'};
      `)
      if(key==='grass')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        // Vary the vegetation in broad patches of reed, sedge and mud,
        // with a second, differently oriented scale of ground detail.
        vec3 blades=texture2D(map,vMapUv).rgb;
        vec3 field=texture2D(map,mat2(.126,.081,-.081,.126)*vMapUv).rgb;
        float damp=smoothstep(.003,.077,field.b+blades.b*.32);
        float green=smoothstep(.075,.198,field.g);
        vec3 cover=mix(vec3(.169,.129,.037),vec3(.054,.102,.028),green);
        cover=mix(cover,vec3(.055,.049,.034),damp*.93);
        diffuseColor.rgb*=cover*clamp(.066+4.8*blades.g+1.77*field.r,.39,1.56);
      `)
    }
    if(key==='asphalt')asphaltDetail(kit,m)
    kit.set(key,m)
  }
}
