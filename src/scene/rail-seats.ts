import * as T from 'three'
import {prefs} from '../preferences.ts'
import {tint,type Batch} from './geometry.ts'
import {looseRock,shoreStone} from './track-ballast.ts'
import {streetCasting} from './street-drainage.ts'
import type {Surfaces} from './materials.ts'

// Parts of a rail seat share an instance. Build the small casting once,
// with flat normals around the chamfers and no hidden bottom faces.
type Band=[height:number,width:number,depth:number,brightness:number]
function casting(){
  const positions:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
  function part(x:number,colour:number,bands:Band[],sides=4){
    const paint=new T.Color(colour)
    function vertex(i:number,band:Band,u:number,v:number){
      const [y,w,l,light]=band
      const a=i*2*Math.PI/sides
      const dx=sides===4?(i%4<2?1:-1):Math.cos(a)
      const dz=sides===4?(i%4===1||i%4===2?-1:1):-Math.sin(a)
      positions.push(x+w*dx*.5,y,l*dz*.5)
      uv.push(u,v)
      colors.push(paint.r*light,paint.g*light,paint.b*light)
    }
    for(let j=1;j<bands.length;j++){
      for(let i=0;i<sides;i++){
        const k=positions.length/3
        vertex(i,bands[j-1],0,0);vertex(i+1,bands[j-1],1,0)
        vertex(i,bands[j],0,1);vertex(i+1,bands[j],1,1)
        indices.push(k,k+1,k+2,k+2,k+1,k+3)
      }
    }
    const k=positions.length/3
    for(let i=0;i<sides;i++){
      vertex(i,bands[bands.length-1],i<2?1:0,i===0||i===3?1:0)
      if(i>1)indices.push(k,k+i-1,k+i)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {part,finish}
}
function support(){
  const shape=casting()
  shape.part(0,0xffffff,[[-.5,1,1,.22],[.372,.986,.97,.74],[.5,.94,.864,1]])
  return shape.finish()
}
function fastener(detail:boolean){
  const shape=casting()
  shape.part(0,0x54473f,[[-.171,.424,.236,.19],[-.15,.413,.217,.81]])
  for(const s of [-1,1]){
    if(detail){
      // The inner toe bears on the rail foot. The nut sits outboard
      // on the shoulder, with enough air either side to read its profile.
      shape.part(.105*s,0x614f43,[[-.15,.102,.145,.37],[-.125,.116,.127,.64],[-.106,.079,.083,.9]])
      shape.part(.149*s,0x453d36,[[-.15,.108,.133,.38],[-.117,.091,.099,.88]])
      shape.part(.149*s,0x786655,[[-.117,.071,.071,.36],[-.089,.065,.065,1.07]],6)
      shape.part(.149*s,0x504840,[[-.089,.038,.038,.53],[-.074,.037,.037,.94]],6)
    }else shape.part(.116*s,0x645549,[[-.15,.139,.133,.35],[-.096,.109,.092,1]])
  }
  return shape.finish()
}
const block=support(),distant=fastener(false),near=fastener(true)

// The lower check rails on a trestle rarely see a wheel. Scale and
// pitting cover the head as well as the sides, with the dark iron showing
// through small areas of worn oxide. Joints follow the running rail pitch.
export function guardSurface(kit:Surfaces){
  const key='guard-iron'
  if(kit.has(key))return key
  const iron=kit.material('grime') as T.MeshStandardMaterial
  const dust=kit.material('bed').map
  if(!iron.map||!iron.normalMap||!dust)return 'steel'
  const m=iron.clone()
  m.normalScale.setScalar(.49)
  m.roughnessMap=null
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.uniforms.ironDust={value:dust}
    const vary='varying vec2 guard;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      guard=uv;
      vMapUv=position.xz*.59;
      vNormalMapUv=vMapUv;
    `)
    shader.fragmentShader=vary+'uniform sampler2D ironDust;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 scale=texture2D(map,vMapUv).rgb;
        float dust=texture2D(ironDust,guard*vec2(1.87,.74)).r;
        float rust=smoothstep(.01,.082,scale.r-scale.b+.14*(dust-.19));
        float seam=abs(mod(guard.y+5.9435,11.887)-5.9435);
        float pixel=max(fwidth(guard.y),.0001);
        float joint=(1.-smoothstep(.003,.006+pixel*.5,seam))*min(1.,.017/pixel);
        diffuseColor.rgb*=mix(vec3(.41,.56,.68),vec3(.74,.57,.46),rust)
          *clamp(.21+7.64*scale.g+1.11*dust,.34,1.56)*(1.-.89*joint);
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.52+.34*rust+.47*(dust-.19),.46,.96);
      `).replace('#include <metalnessmap_fragment>',`
        float metalnessFactor=mix(.61,.13,rust);
      `)
  }
  return kit.set(key,m)
}

// The wheel polishes a narrow path on the crown. The outside shoulder
// is duller and carries much the same oxide as the web below. Use metres
// across the rail and along the alignment, including through switches.
export function runningSurface(kit:Surfaces){
  const key='rail-crown'
  const grit=kit.material('bed').map
  if(!grit)return 'chrome'
  if(kit.has(key))return key
  const chrome=kit.material('chrome') as T.MeshStandardMaterial
  const m=chrome.clone()
  m.map=grit
  m.customProgramCacheKey=()=>key
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 rail=vMapUv;
      // Downsample narrow score marks and joints as the rails recede.
      vec2 pixel=max(fwidth(rail),.0001);
      float grit=texture2D(map,rail*vec2(7.2,.228)).g;
      float mark=texture2D(map,rail*vec2(2.37,.173)).r;
      float wheel=abs(rail.x+.0049)+.003*(grit-.24);
      float wear=1.-smoothstep(.012,.0315,wheel);
      float side=mix(.4,.92,smoothstep(-.006,.016,rail.x));
      vec3 patina=vec3(.258,.162,.101)*(.52+1.89*mark);
      float scoring=clamp(.84+.66*grit,.71,1.17);
      float seam=abs(mod(rail.y+5.9435,11.887)-5.9435);
      float joint=(1.-smoothstep(.0015,.004+.54*pixel.y,seam))*min(1.,.014/pixel.y);
      diffuseColor.rgb*=mix(vec3(.65*scoring),patina,side*(1.-wear));
      diffuseColor.rgb*=mix(1.,1.64,wear)*(1.-.83*joint);
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=mix(.47,.128,wear)+.15*grit+.11*joint;
    `).replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=mix(.49,metalness,wear);
    `)
  }
  kit.set(key,m)
  // Keep the shared chrome tag for the railway's running surface.
  m.name=chrome.name
  return key
}

function blockMaterial(kit:Surfaces){
  const {map,normalMap,roughnessMap}=kit.material('bed') as T.MeshStandardMaterial
  const m=new T.MeshStandardMaterial({map,normalMap,roughnessMap,roughness:.96,vertexColors:true})
  if(map&&normalMap){
    m.customProgramCacheKey=()=> 'concrete-rail-support'
    m.onBeforeCompile=shader=>{
      const varying='varying vec2 seatPoint;\n'
      shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float width=length(instanceMatrix[0].xyz);
        vec2 start=fract(instanceMatrix[3].xz*mat2(.171,.373,.319,.127));
        seatPoint=position.xz*vec2(width,.425)+vec2(.5*(width-.683),0.);
        vec2 plane=abs(normal.y)>.75?seatPoint:vec2(abs(normal.x)>.75?seatPoint.y:seatPoint.x,.15*position.y);
        vMapUv=start+plane*.91;
        vNormalMapUv=vMapUv;
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv=vMapUv;
        #endif
      `)
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 concrete=texture2D(map,vMapUv).rgb;
        float rust=texture2D(map,vMapUv*.49+.2).r;
        // The shadow follows the rectangular plate. Brake dust builds up
        // in a wider, uneven band under the rail even between the plates.
        vec2 lip=max(abs(seatPoint)-vec2(.202,.105),0.);
        float contact=1.-smoothstep(.0,.045,length(lip));
        float stain=1.-smoothstep(.088,.363,abs(seatPoint.x)+.42*(rust-.27));
        float grain=dot(concrete,vec3(.31,.57,.12));
        diffuseColor.rgb*=mix(vec3(grain),concrete,.38)*clamp(.26+3.2*rust,.34,1.52)
          *mix(vec3(1.),vec3(.41,.29,.23),stain)*(1.-.64*contact);
      `)
    }
  }
  kit.set('nyc-block',m)
  m.side=T.FrontSide
}

// Patches of water interrupt the silt in the trough. Keep the roughness,
// detail normals and colour tied to the same footprint across batch seams.
export function slabChannel(kit:Surfaces,base:string){
  const key='slab-channel'
  if(!kit.has(key)){
    const m=(kit.material(base) as T.MeshStandardMaterial).clone()
    m.metalness=0
    m.customProgramCacheKey=()=>key
    if(m.map)m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        vec2 trough=vMapUv*1.67;
        float edge=smoothstep(.078,.19,abs(trough.x-.184));
        float dirt=texture2D(map,trough*vec2(.59,.184)).g;
        float grains=texture2D(map,trough*2.4).r;
        // Let the broad depressions fill together. Only their ragged
        // edges pick up the fine grain, avoiding sparkles on the water.
        float depth=textureLod(map,trough*vec2(.26,.068)+.29,4.8).r;
        float level=.67*depth+.28*dirt+.048*sin(trough.y*.897+depth*6.);
        float pooled=smoothstep(.183,.255,level-.107*edge);
        float roughnessFactor=mix(.87,.154,pooled);
        diffuseColor.rgb*=mix(.97,.36,pooled)*(.46+1.86*grains)*(1.-.57*edge);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(mix(nonPerturbedNormal,normal,mix(5.,.43,pooled)));
      `)
    }
    kit.set(key,m)
  }
  return key
}

export function railSeat(b:Batch,d:number,x:number,index:number,side:number,slab:boolean,feed:number){
  const kit=b.kit
  const wear=.78+.21*Math.cos(index*17.13+side*4.1)+.15*Math.sin(d*.53)
  if(slab){
    if(!kit.has('nyc-block'))blockMaterial(kit)
    // Extend just the outside edge under a third rail insulator.
    const extra=index%4===0&&side===feed?.246:0
    b.place(block,'nyc-block',d,x+side*extra*.5,-.244,.683+extra,.148,.425,tint(0x918f88,wear),side<0?Math.PI:0)
  }
  if(!kit.has('nyc-fastener')){
    const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.51,roughness:.6})
    const metal=kit.material('grime')
    if(metal.map){
      m.map=metal.map
      m.customProgramCacheKey=()=> 'cast-rail-clips'
      m.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vMapUv=fract(instanceMatrix[3].xz*.33)+position.xz*2.+position.y;
        `)
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 corrosion=texture2D(map,vMapUv).rgb;
          float scale=clamp((corrosion.r-corrosion.b)*15.,0.,1.);
          diffuseColor.rgb*=clamp(.38+6.57*corrosion,.46,1.49);
          diffuseColor.rgb*=mix(vec3(1.,1.07,1.12),vec3(.97,.81,.66),scale);
        `).replace('#include <roughnessmap_fragment>',`
          float roughnessFactor=.48+.32*scale;
        `).replace('#include <metalnessmap_fragment>',`
          float metalnessFactor=.62-.36*scale;
        `)
      }
    }
    kit.set('nyc-fastener',m)
    m.side=T.FrontSide
  }
  b.place(distant,'nyc-fastener',d,x,0,1,1,1,tint(0xffffff,wear))
}

// Swap the shared shape or hide small details as a section leaves close
// focus. The instance transforms and colours stay fixed.
const closeOnly=(g:T.BufferGeometry)=>g===looseRock||streetCasting(g)
const fittings=new WeakMap<Batch,T.InstancedMesh[]>()
export function railDetail(b:Batch,close:boolean){
  let meshes=fittings.get(b)
  if(!meshes){
    meshes=b.group.children.filter((m):m is T.InstancedMesh=>m instanceof T.InstancedMesh&&
      (m.geometry===distant||m.geometry===near||m.geometry===shoreStone.near||closeOnly(m.geometry)))
    // Low relief details receive shadows from the train, ties and city
    // without adding extra draws to the sun and headlight shadow maps.
    for(const mesh of meshes)if(closeOnly(mesh.geometry)||mesh.geometry===distant||mesh.geometry===near)mesh.castShadow=false
    fittings.set(b,meshes)
  }
  for(const mesh of meshes){
    if(closeOnly(mesh.geometry))mesh.visible=close&&prefs.quality!=='low'
    else if(mesh.geometry===shoreStone.near||mesh.geometry===shoreStone.far)
      mesh.geometry=close&&prefs.quality!=='low'?shoreStone.near:shoreStone.far
    else mesh.geometry=close?near:distant
  }
}
