import * as T from 'three'
import type {Surfaces} from './materials.ts'

// Districts stream around the middle of a train, up to 185 m behind a
// cab. A district boundary must never change a nearby tree or its shadow.
// Keep three batches per species and draw only the active prefix of each.
const near=[49,61],middle=[184,206],step=2
type View={x:number;z:number;meshes:T.InstancedMesh[]}
const views=new WeakMap<Surfaces,View>()
const forms=new WeakMap<T.BufferGeometry,T.BufferGeometry>()

// Share the attribute buffers with the individually placed street trees.
// Only the census trees have paired geometry during a transition.
export function treeForm(shape:T.BufferGeometry,census=false){
  const size=shape.attributes.position.count
  if(!shape.hasAttribute('treeLevel'))shape.setAttribute('treeLevel',new T.Uint8BufferAttribute(new Uint8Array(size),1))
  if(!census)return shape
  const known=forms.get(shape)
  if(known)return known
  const g=new T.BufferGeometry(),full=shape.userData.streetTree
  g.setIndex(shape.index)
  for(const [name,a] of Object.entries(shape.attributes))g.setAttribute(name,a)
  g.setAttribute('treeLevel',new T.Uint8BufferAttribute(new Uint8Array(size).fill(full?1:full===false?2:3),1))
  g.userData.streetTree=full
  forms.set(shape,g)
  return g
}

// Complementary masks keep opaque depth and antialiased leaf edges.
// Soften the shared threshold with the same MSAA coverage as the foliage.
export function blendTrees(shader:Parameters<T.Material['onBeforeCompile']>[0]){
  const vary='varying vec2 treeMask;\n'
  shader.vertexShader=vary+'attribute float treeLevel;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    treeMask=vec2(0.,1.);
    #ifdef USE_INSTANCING
      if(treeLevel>.5){
        float d=distance(cameraPosition.xz,instanceMatrix[3].xz);
        float a=1.-smoothstep(${near[0]}.,${near[1]}.,d);
        float b=1.-smoothstep(${middle[0]}.,${middle[1]}.,d);
        treeMask=treeLevel<1.5?vec2(0.,a):treeLevel<2.5?vec2(a,b):vec2(b,1.);
      }
    #endif
  `)
  shader.fragmentShader=vary+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    if(treeMask.x>0.||treeMask.y<1.){
      vec3 noise=fract(gl_FragCoord.xyx*.1031);
      noise+=dot(noise,noise.yzx+33.33);
      float grain=fract((noise.x+noise.y)*noise.z);
      float margin=treeMask.x>0.?grain-treeMask.x:treeMask.y-grain;
      float amount=treeMask.y-treeMask.x;
      float width=amount*(1.-amount);
      if(margin<=-.74*width)discard;
      if(width>0.)diffuseColor.a*=smoothstep(-.74*width,.24*width,margin);
    }
  `)
}

export function watchGrove(kit:Surfaces,group?:T.Group){
  if(!group||!kit.has('cityBranch')){views.delete(kit);return}
  const meshes:T.InstancedMesh[]=[]
  for(const o of group.children)if(o instanceof T.InstancedMesh){
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.instanceColor?.setUsage(T.DynamicDrawUsage)
    meshes.push(o)
  }
  views.set(kit,{x:Infinity,z:Infinity,meshes})
}

function swap(attribute:T.InstancedBufferAttribute,a:number,b:number){
  const n=attribute.itemSize,data=attribute.array
  for(let i=0;i<n;i++){
    const t=data[a*n+i]
    data[a*n+i]=data[b*n+i]
    data[b*n+i]=t
  }
}

function select(mesh:T.InstancedMesh,x:number,z:number){
  const pose=mesh.instanceMatrix,color=mesh.instanceColor!
  const full=mesh.geometry.userData.streetTree
  const min=full?0:((full===false?near:middle)[0]-step)**2
  const max=full===undefined?Infinity:((full?near:middle)[1]+step)**2
  const onScreen=(i:number)=>{
    const d=(pose.array[16*i+12]-x)**2+(pose.array[16*i+14]-z)**2
    return d>=min&&d<max
  }
  let i=0,end=pose.count,changed=false
  while(i<end){
    if(onScreen(i)){i++;continue}
    do{end--}while(i<end&&!onScreen(end))
    if(i===end)break
    swap(pose,i,end);swap(color,i,end)
    changed=true;i++
  }
  if(!changed&&mesh.count===i)return
  const grew=i>mesh.count
  mesh.count=i
  mesh.visible=!!i
  if(changed||grew){
    // Entries after the prefix are CPU-only until they return to view.
    pose.clearUpdateRanges();color.clearUpdateRanges()
    pose.addUpdateRange(0,i*16);color.addUpdateRange(0,i*3)
    pose.needsUpdate=color.needsUpdate=true
  }
  if(i&&full!==undefined)mesh.computeBoundingSphere()
}

export function groveDetail(kit:Surfaces,eye:{x:number;z:number}){
  const view=views.get(kit)
  if(!view||(view.x-eye.x)**2+(view.z-eye.z)**2<step*step)return
  view.x=eye.x;view.z=eye.z
  for(const mesh of view.meshes)select(mesh,eye.x,eye.z)
}
