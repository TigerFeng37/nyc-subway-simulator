import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Batch,random,tint} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {crownMaterial,leafCrown} from './leaf-crown.ts'
import {blendTrees,treeForm} from './grove-detail.ts'
import {wildPlants} from './understory.ts'
import {airHandler} from './roof-finish.ts'
import {updateStreetFixtures} from './street-fixtures.ts'
import {shopWindow} from './nyc-shop-signs.ts'
import {park} from './parked-car.ts'

const plane=new T.PlaneGeometry()
const tank=new T.CylinderGeometry(.5,.5,1,16)
const cap=new T.ConeGeometry(.5,1,16)
const obj=new T.Object3D()

// The two scenery loaders can run concurrently. The texture belongs to the
// world's surface kit so the river and streets share one upload and disposal.
const foliage=new WeakMap<Surfaces,Promise<T.Texture>>()
const detailed=new WeakMap<Surfaces,Promise<T.Texture>>()
const cards:T.PlaneGeometry[]=[]
const bentCards:T.BufferGeometry[]=[]
const crowns:T.BufferGeometry[]=[]
const compactCrowns:T.BufferGeometry[]=[]
// Keep instance transforms, colours and materials fixed. Only swap the
// shared crown geometry when a track chunk crosses the camera range.
// Different thresholds on approach and departure prevent oscillation.
type TreeBand={full:boolean;trees:[T.InstancedMesh,number][];grass:T.InstancedMesh[]}
const treeBands=new WeakMap<Batch,TreeBand>()
export function treeDetail(b:Batch,distance:number){
  let band=treeBands.get(b)
  if(!band){
    if(!b.kit.has('cityBranch')&&!b.kit.has('cityWild'))return
    band={full:true,trees:[],grass:[]}
    for(const mesh of b.group.children)if(mesh instanceof T.InstancedMesh){
      if(mesh.material.name==='cityWild')band.grass.push(mesh)
      const species=crowns.indexOf(mesh.geometry)
      if(species>=0)band.trees.push([mesh,species])
    }
    treeBands.set(b,band)
  }
  const full=distance<(band.full?146:126)
  if(full===band.full)return
  band.full=full
  for(const [mesh,species] of band.trees){
    mesh.geometry=(full?crowns:compactCrowns)[species]
    mesh.computeBoundingSphere()
  }
  for(const mesh of band.grass)mesh.visible=full
}
function prepareFoliage(map:T.Texture,near=false){
  if(!cards.length)for(let n=0;n<4;n++){
    // Low and offline fallback trees get curved silhouettes and wind
    // near the train without requiring the branch or ground atlas.
    const face=new T.PlaneGeometry(),bent=new T.PlaneGeometry(1,1,4,4)
    const top=new T.PlaneGeometry(.91,.78,4,4),tip=top.getAttribute('position')
    for(let i=0;i<tip.count;i++){
      const x=tip.getX(i),z=tip.getY(i)
      tip.setXYZ(i,x,.36-1.13*x*x-.71*z*z+.059*x,z)
      top.attributes.uv.setY(i,.3+.67*top.attributes.uv.getY(i))
    }
    top.computeVertexNormals()
    const x=.5/map.width,y=.5/map.height
    for(const {attributes:{uv}} of [face,bent,top])for(let i=0;i<uv.count;i++)
      uv.setXY(i,(n%2)*.5+x+(.5-2*x)*uv.getX(i),(n<2?.5:0)+y+(.5-2*y)*uv.getY(i))
    const pos=bent.getAttribute('position')
    for(let i=0;i<pos.count;i++)pos.setZ(i,.137*(pos.getY(i)+.5)**2*(1-7*pos.getX(i)**2))
    treeForm(face)
    cards.push(face);bentCards.push(treeForm(mergeGeometries([bent,top])))
  }
  if(near&&!crowns.length)for(let n=0;n<4;n++){
    crowns.push(treeForm(leafCrown(cards[n],n)))
    compactCrowns.push(treeForm(leafCrown(cards[n],n,true)))
  }
}
const wind=new WeakMap<Surfaces,T.Uniform<number>>()
export function swayTrees(kit:Surfaces,seconds:number){
  const time=wind.get(kit)
  if(time)time.value=seconds
}
export function loadTrees(kit:Surfaces,near=false){
  let pending=foliage.get(kit)
  if(!pending){
    pending=new T.TextureLoader().loadAsync('/art/riverside-trees.png').then(map=>{
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      kit.keep(map)
      const leaves=new T.MeshStandardMaterial({map,alphaTest:.415,roughness:.95,alphaToCoverage:true})
      const time=new T.Uniform(0)
      wind.set(kit,time)
      // Both crossed cards share a rounded crown. A flat normal would
      // put the two halves of the same tree in completely different light.
      leaves.customProgramCacheKey=()=> 'leaf-crown'
      leaves.onBeforeCompile=shader=>{
        blendTrees(shader)
        shader.uniforms.breezeTime=time
        const vary='varying vec3 crown; varying float canopy;\n'
        shader.vertexShader=vary+'uniform float breezeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          #ifdef USE_INSTANCING
            vec3 axis=normalize(instanceMatrix[0].xyz),depth=normalize(instanceMatrix[2].xyz);
            vec3 radial=axis*position.x+depth*position.z;
            crown=mat3(viewMatrix)*(radial*1.42+vec3(0.,position.y*1.25+.24,0.));
            canopy=position.y+.5;
            if(length(instanceMatrix[2].xyz)>1.1){
              // The curved overhead patch fills the view from above.
              // Tuck it into the crown when it would be seen edge-on.
              if(abs(normal.y)>.2){
                float elevation=normalize(cameraPosition-instanceMatrix[3].xyz).y;
                transformed*=smoothstep(.04,.59,elevation);
              }
              float beat=breezeTime*1.07+dot(instanceMatrix[3].xz,vec2(.146,.209));
              float gust=.007*sin(beat)+.003*sin(beat*2.77+3.*position.x+position.y*5.);
              vec3 motion=vec3(.82,0.,.57)*gust*canopy*canopy;
              transformed.xz+=vec2(dot(axis,motion),dot(depth,motion));
            }
          #endif
        `)
        shader.fragmentShader=vary+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          normal=normalize(crown+.64*normalize(vViewPosition));
          float chlorophyll=smoothstep(.013,.115,diffuseColor.g-diffuseColor.b);
          float value=dot(diffuseColor.rgb,vec3(.25,.65,.1));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(value),.16*chlorophyll)
            *(.41+.59*smoothstep(.16,.86,canopy));
        `).replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            // Warm light transmitted through the outermost leaves.
            float rim=max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.);
            totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.26,1.,.47)
              *directionalLights[0].color*.177*rim*rim*rim*chlorophyll;
          #endif
        `)
      }
      kit.set('cityTree',leaves)
      prepareFoliage(map)
      return map
    })
    foliage.set(kit,pending)
  }
  if(!near)return pending
  let full=detailed.get(kit)
  if(!full){
    const loader=new T.TextureLoader()
    const branches=loader.loadAsync('/art/nyc-branches.webp').catch(()=>undefined)
    const plants=loader.loadAsync('/art/nyc-wildplants.webp').catch(()=>undefined)
    full=Promise.all([pending,branches,plants]).then(([base,map,ground])=>{
      if(ground)wildPlants(kit,ground,wind.get(kit)!)
      if(map){
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
        kit.set('cityBranch',crownMaterial(kit.keep(map),base,wind.get(kit)!))
        prepareFoliage(base,true)
      }
      return base
    })
    detailed.set(kit,full)
  }
  return full
}

const leafTone=[0xb9c8db,0xc1cede,0xb6c5d4,0xbac5d4]
export function tree(b:Batch,x:number,y:number,z:number,h:number,rng:()=>number,close:boolean|'mid'=false,maxWidth=Infinity){
  // On a hot reload the kit can outlive this module's geometry cache.
  // A second loader can still have the shared sheet open in that kit.
  const near=!!close&&b.kit.has('cityBranch')
  if(!cards.length||near&&!crowns.length){
    const map=b.kit.has('cityTree')&&b.kit.material('cityTree').map
    if(!map)return
    prepareFoliage(map,near)
  }
  const kind=Math.floor(rng()*4),yaw=rng()*2*Math.PI
  const width=Math.min(maxWidth,h*(.77+.3*rng())),tone=.72+.43*rng()
  if(near){
    obj.position.set(x,y+h*.495,z)
    obj.rotation.set(0,yaw,0)
    obj.scale.set(width,h,width*.93)
    obj.updateMatrix()
    const shape=close==='mid'?compactCrowns[kind]:crowns[kind]
    b.add(shape,'cityBranch',obj.matrix,tint(leafTone[kind],tone))
    return
  }
  const card=(close?bentCards:cards)[kind],shade=tint(0xccdbe2,tone)
  for(let i=0;i<2;i++){
    obj.position.set(x,y+h*.495,z)
    obj.rotation.set(0,yaw+i*Math.PI/2,0)
    obj.scale.set(width,h,close?width:1)
    obj.updateMatrix();b.add(card,'cityTree',obj.matrix,shade)
  }
}

// One shared sheet for shop interiors. The separate emission mask keeps
// brick, metalwork and the sidewalk dark after the shop lights come on.
function storefronts(emission:boolean){
  return canvasMap(768,1024,p=>{
    const rng=random(83741)
    const stores=['CORNER DELI','LAUNDROMAT','HARDWARE','BAKERY']
    const awnings=['#216252','#245078','#943a2a','#804437']
    for(let i=0;i<stores.length;i++){
      p.save();p.translate(0,256*i)
      const rect=(x:number,y:number,w:number,h:number,color:string,lit='#000')=>{
        p.fillStyle=emission?lit:color;p.fillRect(x,y,w,h)
      }
      rect(0,0,768,256,'#312f2d')
      rect(10,5,748,57,awnings[i],'#241812')
      for(let x=17;x<750;x+=16)rect(x,7,6,51,'#ffffff12','#00000021')
      p.fillStyle=emission?'#fff2c9':'#fff8e8';p.textAlign='center';p.font='bold 41px Arial'
      p.fillText(stores[i],384,48,660)
      for(let j=0;j<7;j++){
        const x=17+j*106
        rect(x-4,65,106,182,'#69645f')
        rect(x,70,98,j===2?171:150,'#1e303a',i===1?'#526677':'#724923')
        rect(x,73,98,8,'#718588','#d6d6ae')
        for(let k=0;k<3;k++){
          const y=148+k*29
          for(let t=0;t<8;t++){
            const high=4+rng()*17
            rect(x+t*12,y-high,10,high,['#d4a158','#536666','#954e48','#b4b0a3'][rng()*4|0],'#352214')
          }
          rect(x,y,98,4,'#4e4034','#30211c')
        }
        if(j===2){
          rect(x+84,143,6,42,'#b8b6a7')
          rect(x+34,139,34,23,'#b79268','#fffbd5')
        }
        rect(x,101,98,5,'#454244')
        rect(x+6,72,17,144,'#b4c9da2d','#00000011')
      }
      if(i===2)for(let k=0;k<19;k++)rect(335,69+k*8,410,7,k%2?'#797b76':'#82847f')
      p.restore()
    }
  })
}
export function prepareStreets(kit:Surfaces){
  if(kit.has('cityShop'))return
  kit.set('cityLamp',new T.MeshBasicMaterial())
  const mat=new T.MeshStandardMaterial({map:kit.keep(storefronts(false)),roughness:.48,
    emissiveMap:kit.keep(storefronts(true)),emissive:0xfff3dc})
  // The entrance stays anchored to the same shop whenever its tile reloads.
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        float row=floor(fract(dot(instanceMatrix[3].xz,vec2(.4513,.7181)))*4.);
        vMapUv.y=(row+.004+.992*uv.y)*.25;
        vEmissiveMapUv=vMapUv;
      #endif
    `)
  }
  kit.set('cityShop',mat)
}
export function cityLights(kit:Surfaces,night:number){
  if(!kit.has('cityShop'))return
  updateStreetFixtures(kit,night)
  const stores=kit.material('cityShop') as T.MeshStandardMaterial
  stores.emissiveIntensity=.04+1.33*T.MathUtils.smoothstep(night,.07,.88)
  kit.material('cityLamp').color.setScalar(.45+3.43*T.MathUtils.smoothstep(night,.24,.76))
}

/** Wood stave tanks on four steel legs, or a vented air handler. All
 * parts stay within the roof and have a small set of shared geometries. */
export function roofDetail(b:Batch,x:number,z:number,w:number,l:number,y:number,yaw:number,allowTank=true){
  const rng=random(x*4493+z*12157)
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  const box=(u:number,v:number,h:number,a:number,d:number,e:number,color:number)=>
    b.block('base',x+cs*u+sn*v,y+h,z-sn*u+cs*v,a,d,e,color,yaw)
  if(allowTank&&w>9&&l>9&&rng()<.135){
    const r=1.28+.6*rng(),legs=1.94+rng(),h=2.32+r*.74
    const stave=[0x72584a,0x846655,0x624d41,0x978879][rng()*4|0]
    for(const a of [-1,1])for(const d of [-1,1])box(a*r*.61,d*r*.61,legs*.5,.175,legs,.175,0x403d3a)
    box(0,0,legs,2*r,.23,2*r,0x433b36)
    const drum=(geometry:T.BufferGeometry,at:number,width:number,height:number,color:number)=>{
      obj.position.set(x,y+at,z);obj.rotation.set(0,yaw,0);obj.scale.set(width,height,width)
      obj.updateMatrix();b.add(geometry,'base',obj.matrix,color)
    }
    drum(tank,legs+h*.5,2*r,h,stave)
    for(const t of [.08,.26,.5,.79,.94])drum(tank,legs+h*t,2*r+.061,.058,0x332f2e)
    drum(cap,legs+h+.49,2*r+.36,.99,0x504d49)
  }else{
    const size=Math.min(w*.36,2.12+rng()*2.31)
    const u=w*(rng()-.5)*.46,v=l*(rng()-.5)*.48,t=.78+.92*rng()
    box(u,v,.23,size+.29,.28,2.43,0x353632)
    if(b.course.line.nyc){
      const housing=airHandler(b.kit)
      const a=x+cs*u+sn*v,d=z-sn*u+cs*v
      b.block(housing,a,y+.36+t*.5,d,size,t,2.25,0x939893,yaw)
      b.block(housing,a,y+.41+t,d,size+.14,.115,2.38,0x959993,yaw)
      for(const k of [-1,1])box(u+k*(size*.5-.081),v-1.14,.36+t*.5,.071,t,.042,0x575d5c)
      if(l>9){
        for(const k of [-1,1]){
          const line=v+1.29+k*.08
          box(u*.5,line,.283,Math.abs(u)+.16,.074,.074,0x666359)
          box(u,line,.49,.074,.47,.074,0x68655a)
        }
      }
      obj.position.set(a,y+.196,d)
      obj.rotation.set(-Math.PI/2,yaw,0,'YXZ');obj.scale.set(size*1.96,4.73,1)
      obj.updateMatrix();b.add(plane,'shadow',obj.matrix,0xffffff)
    }else{
      box(u,v,.36+t*.5,size,t,2.25,0x828682)
      box(u,v,.41+t,size+.14,.115,2.38,0xa3a6a1)
      box(u,v+1.13,.32+t*.5,size*.82,t*.73,.07,0x454947)
    }
    if(rng()>.37)box(u*.5,v,.48,Math.abs(u)+.8,.58,1.14,0x716f69)
    if(w>11&&l>10){
      const v2=v>0?-l*.3:l*.3
      box(-u,v2,1.35,3.42,2.62,3.37,0x735751)
      box(-u,v2,2.71,3.64,.21,3.58,0x544f48)
      box(-u+.68,v2+1.69,1.22,1.01,2.32,.093,0x4b5353)
    }
  }
  if(rng()<.22)box(-w*.36,l*.3,1.05,.81,2.06,1.12,0x68483c)
}

/** Select the wall facing the line. Outward depth is limited to the 1.5 m
 * allowance reserved by the city's clearance test. */
export function streetFront(b:Batch,x:number,z:number,w:number,l:number,base:number,h:number,yaw:number,dx:number,dz:number,retail?:boolean){
  const localX=Math.cos(yaw)*dx-Math.sin(yaw)*dz
  const localZ=Math.sin(yaw)*dx+Math.cos(yaw)*dz
  const side=Math.abs(localX)>Math.abs(localZ)
  const width=side?l:w,depth=side?w:l
  if(width<4)return
  const heading=yaw+(side?Math.sign(localX)*Math.PI/2:localZ<0?Math.PI:0)
  const sn=Math.sin(heading),cs=Math.cos(heading)
  x+=sn*depth*.5;z+=cs*depth*.5
  const box=(u:number,v:number,y:number,a:number,d:number,e:number,color:number)=>
    b.block('base',x+cs*u+sn*v,base+y,z-sn*u+cs*v,a,d,e,color,heading)
  const rng=random(Math.round(4611*x-3637*z))
  const commercial=retail??rng()<.45
  if(retail===false)box(0,.289,.246,2.31,.191,.678,0x98948c)
  else box(0,.6,.4,width,.25,1.3,0x98948c)
  if(commercial){
    const bays=Math.min(6,Math.max(1,Math.round(width/11)))
    for(let j=0;j<bays;j++){
      const u=(j+.5)*width/bays-width*.5
      obj.position.set(x+cs*u+sn*.053,base+2.13,z-sn*u+cs*.053)
      obj.rotation.set(0,heading,0);obj.scale.set(width/bays-.42,3.29,1)
      obj.updateMatrix();b.add(plane,'cityShop',obj.matrix,0xffffff)
      if(b.kit.structureLight){
        // Match the vertically flipped rows of the fallback shop atlas.
        const row=3-Math.floor(T.MathUtils.euclideanModulo(obj.position.x*.4513+obj.position.z*.7181,1)*4)
        shopWindow(b,obj.position.clone(),heading,width/bays-.42,1.76,row===1?0xd3ecff:0xffc888,row===2?3:7.5)
      }
      box(u,.21,3.82,width/bays-.34,.15,.59,0x34383b)
    }
  }else{
    const wood=rng()>.5?0x49342d:0x293434
    box(0,.04,1.86,1.72,2.63,.17,0xc0afa0)
    box(0,.12,1.76,1.42,2.44,.08,wood)
    box(0,.17,2.53,1.19,.62,.08,0x324859)
    box(0,.26,3.26,2.05,.19,.62,0x9d9083)
  }
  if(h<8||h>29||width<5||rng()>.32)return
  // Fire escape platforms, outer rails and alternating ladder flights.
  const levels=Math.min(6,Math.max(2,Math.round(h/3.35))),step=h/levels
  const metal=0x383d3b
  for(let i=1;i<levels;i++){
    const y=i*step+.81
    box(0,.63,y,3.65,.14,1.34,metal)
    box(0,1.23,y+.91,3.65,.074,.09,metal)
    for(const u of [-1.76,-.64,.64,1.76])box(u,1.23,y+.45,.062,.91,.057,metal)
    if(i===1)continue
    const sign=i%2?1:-1
    const point=(u:number,v:number)=>new T.Vector3(x+cs*u+sn*.74,base+v,z-sn*u+cs*.74)
    b.rod('base',point(-1.55*sign,y),point(1.55*sign,y-step),.072,metal,.52)
  }
}

export function roadVehicle(b:Batch,x:number,y:number,z:number,yaw:number,color:number,van=false){
  const matrix=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)
  park(b,matrix,van?'van':'sedan',color,true)
}
