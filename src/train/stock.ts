import {BufferAttribute, BufferGeometry, DataTexture, DoubleSide, Group, Material, Mesh, MeshStandardMaterial, SRGBColorSpace, Texture, TextureLoader, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {TrainSpec} from './fleet.ts'
import {paperLight,saloonLighting,lightCar} from './saloon-lighting.ts'
import {cabSky,lightPrinted,type CabSky} from './cab-sky.ts'
import {cabGlass,loadGrime} from './cab-glass.ts'
import {loadIrradiance} from './saloon-irradiance.ts'
import {fitImage} from '../ios.ts'

type Lighting=Awaited<ReturnType<typeof loadIrradiance>>

// These parts always move together and share one print per car. Keep four
// independent leaf banks. The original GLBs retain individual door pivots.
function batch(model:Group){
  const banks=new Map<string,Mesh<BufferGeometry,MeshStandardMaterial>[]>()
  // Opaque door gaskets and bright trim share vertex colours and normals.
  // Keep their individual PBR values in a two-texel lookup, saving a draw
  // for each of the four moving banks without merging the glass or labels.
  const trimNames=['rubber','chrome']
  const texels=new Uint8Array(8)
  let trim:MeshStandardMaterial|undefined
  model.traverse(o=>{
    if(!(o instanceof Mesh)||!(o.material instanceof MeshStandardMaterial))return
    const door=o.parent?.name.match(/^door_([LR])\d+_([ab])$/)
    const finish=trimNames.indexOf(o.material.name)
    const key=door?door[1]+door[2]+(finish<0?o.material.name:'trim'):
      /^(strip_map|display_aisle|display_door|display_ad|sign_side_destination(?:_in)?|sign_car_number|mta_roundel)\d*$/.exec(o.name)?.[1]
    if(!key)return
    if(!banks.has(key))banks.set(key,[])
    banks.get(key)!.push(o)
  })
  model.updateMatrixWorld()
  for(const [key,parts] of banks){
    if(parts.length<2)continue
    const [first,...rest]=parts
    const origin=first.matrixWorld.clone().invert()
    const isTrim=key.endsWith('trim')
    const merged=mergeGeometries(parts.map(p=>{
      const geometry=p.geometry.clone().applyMatrix4(origin.clone().multiply(p.matrixWorld))
      if(isTrim){
        const {name,roughness,metalness}=p.material
        const cell=trimNames.indexOf(name)
        texels.set([0,Math.round(roughness*255),Math.round(metalness*255),255],4*cell)
        const uv=new Uint8Array(2*geometry.getAttribute('position').count)
        geometry.setAttribute('uv',new BufferAttribute(uv.fill(cell?192:64),2,true))
      }
      return geometry
    }))
    if(!merged)continue
    if(isTrim){
      if(!trim){
        const lookup=new DataTexture(texels,2,1)
        lookup.needsUpdate=true
        trim=new MeshStandardMaterial({name:'door_trim',vertexColors:true,side:first.material.side,
          roughness:1,metalness:1,roughnessMap:lookup,metalnessMap:lookup})
      }
      first.material=trim
    }
    first.geometry=merged
    for(const part of rest){
      const parent=part.parent!
      part.removeFromParent()
      if(!parent.children.length&&parent!==model)parent.removeFromParent()
    }
  }
}

// Drop fine fittings beyond the near cars. Only a second index buffer is
// uploaded. Both LODs share positions, normals, UVs and baked colour data.
function distanceMesh(source:BufferGeometry,keepEndsBeyond=Infinity,trimHardware?:string,keepCrownAbove=Infinity){
  const p=source.getAttribute('position'),ix=source.index
  // The last 640 rows of the SMEE steel atlas cover the cast shell
  // (scripts/train/nyc/textures.py). Its fine triangles and the rubber
  // window returns close real openings, even at long viewing distances.
  const steelUV=trimHardware==='steel'?source.getAttribute('uv'):undefined
  const a=new Vector3(),u=new Vector3(),v=new Vector3()
  const indices:number[]=[]
  for(let i=0,n=ix?.count??p.count;i<n;i+=3){
    const x=ix?ix.getX(i):i,y=ix?ix.getX(i+1):i+1,z=ix?ix.getX(i+2):i+2
    a.fromBufferAttribute(p,x)
    u.fromBufferAttribute(p,y).sub(a)
    v.fromBufferAttribute(p,z).sub(a)
    // Keep long trim, mullions and handrails even if very thin.
    // R160 and R211 end mouldings are closely sampled even on broad surfaces.
    // Area alone would punch holes in the mask, crown and door reveals.
    if(Math.abs(a.z)>=keepEndsBeyond){
      // A bonnet has a much finer cut-off than the rest of the car.
      // Remove small fasteners, spring turns and reflector facets while
      // retaining the pressed seams and the entire cast shell and glass.
      if(!trimHardware||a.y>=keepCrownAbove||(steelUV&&steelUV.getY(x)>=1152/1792)||
         u.lengthSq()>.004624||v.lengthSq()>.004624||u.distanceToSquared(v)>.004624||
         u.cross(v).lengthSq()>9e-8)indices.push(x,y,z)
    }else if(u.lengthSq()>.0625||v.lengthSq()>.0625||u.cross(v).lengthSq()>1.6e-5)indices.push(x,y,z)
  }
  const far=new BufferGeometry()
  for(const [name,attr] of Object.entries(source.attributes))far.setAttribute(name,attr)
  far.setIndex(indices)
  return far
}

// Bake the diffuse contribution of the ceiling strips once per prototype.
// Merged doors keep the original leaf-local normals. Only the passenger
// face and inward half of each reveal see the ceiling, even when the bank
// moves into the wall. The other side must stay dark on a tunnel run.
function doorMask(geometry:BufferGeometry,inward:number){
  const n=geometry.getAttribute('normal'),p=geometry.getAttribute('position')
  const a=new Uint8Array(n.count)
  for(let i=0;i<n.count;i++){
    const cosine=inward?n.getX(i)*inward:1
    const lit=Math.max(0,cosine)*(.70+.15*p.getY(i))
    a[i]=Math.round(255*Math.min(1,lit))
  }
  geometry.setAttribute('saloonLight',new BufferAttribute(a,1,true))
}

// The opaque shell, cab and saloon share materials, so mask in car space
// before cloning. The near and distant geometries share one byte per vertex.
function saloonLight(geometry:BufferGeometry,source:MeshStandardMaterial,f:TrainSpec,cab:boolean,lighting:Lighting,sky?:CabSky){
  const profile=saloonLighting(f.series)
  const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal')
  const light=new Uint8Array(p.count)
  const smee=/^R(46|62A?|68A?)$/.test(f.series)
  // The cab partition is 1.40 m behind the coupling plane (generate.py).
  const partition=-f.length/2+(cab?1.40:0)
  const rear=f.length/2-f.endSetback-.02,front=cab?partition-.01:-rear
  // The diffusers already emit light, so they need no extra bounce.
  if(source.name!=='light')for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)-f.floor,z=p.getZ(i)
    // Keep bounced light inside the sloping upper body, including the
    // narrow window pillars and the stainless header over each door.
    const inset=y>f.waist?(y-f.waist)*f.sideSlope:(f.waist-y)*f.lowerSlope
    const depth=f.width/2-Math.abs(x)-inset
    const windowBand=y>.80&&y<1.88&&Math.abs(z)<f.length/2-1.1
    if(y<-.01||y>2.26||z<front||z>rear||depth<(windowBand?.040:.055))continue
    // The domed end caps and rolled shoulders also extend inside that
    // bounding rectangle. Keep the light off the exterior of the bonnet.
    if(smee&&Math.abs(z)>f.length/2-.52&&(y>2||Math.abs(x)>f.width/2-.20))continue
    // Lower fittings and downward-facing panels receive less bounced light.
    // The rolled lining sees the full light. The sash gets progressively
    // less, fading to zero at the outer seal before the glass and skin.
    const recess=windowBand?Math.min(1,(depth-.040)/.055):1
    const level=(.54+.16*y+.16*n.getY(i))*recess
    light[i]=Math.round(Math.min(1,level)*255)
  }
  geometry.setAttribute('saloonLight',new BufferAttribute(light,1,true))
  const material=source.clone()
  if(source.name==='light'){
    material.emissive.fromArray(profile.tint)
    material.emissiveIntensity=profile.lens
  }
  lightCar(material,f,cab,cab?lighting?.cab:lighting?.coach,false,sky)
  if(!smee&&source.name==='floor')vinylReflections(material,f,cab)
  return material
}

// A sky or a photographic studio reflected in the vinyl can turn a black
// aisle into a white one. Intersect the reflection ray with the car's own
// ceiling instead. Each elongated soft highlight follows the observer as
// they walk. Solid ends and seat banks limit the visible part of the lamps.
function vinylReflections(material:MeshStandardMaterial,f:TrainSpec,cab:boolean){
  const compile=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-vinyl'
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    const span=f.length/2-f.endSetback
    shader.uniforms.coveEnds={value:new Vector3(cab?-span+1.17:-span,span,f.width/2-.43)}
    const vary='varying vec3 vinylRay; varying vec2 vinylPosition;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 carEye = (cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
      vinylRay = carEye - position;
      vinylPosition = position.xz;`)
    shader.fragmentShader=vary+'uniform vec3 coveEnds;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        if(vinylRay.y>0. && bounce>.01){
          vec2 projected = vinylPosition - vinylRay.xz * (2.17 / max(.04,vinylRay.y));
          float lateral = abs(abs(projected.x) - coveEnds.z);
          float stop = min(projected.y-coveEnds.x,coveEnds.y-projected.y);
          float edge = 1.-smoothstep(coveEnds.z-.3,coveEnds.z,abs(vinylPosition.x));
          float gloss = max(0.,1.-roughnessFactor*1.55);
          float wash = smoothstep(-1.0,.6,stop)*edge*gloss;
          float lamp = 1.-smoothstep(.018,.29+roughnessFactor*.28,lateral);
          float scatter = .20*(1.-smoothstep(0.,.64,lateral));
          vec3 cove = .132*coachGlow*wash*(lamp+scatter);
          outgoingLight = totalDiffuse+totalEmissiveRadiance+.095*totalSpecular+cove;
        }
        #include <opaque_fragment>`)
  }
}

class Resources {
  private parts=new Set<Material|Texture|BufferGeometry>()
  keep<T extends Material|Texture|BufferGeometry>(asset:T){this.parts.add(asset);return asset}
  collect(car:Group){
    car.traverse(o=>{
      if(!(o instanceof Mesh))return
      this.keep(o.geometry)
      this.keep(o.material)
      for(const value of Object.values(o.material))if(value instanceof Texture)this.keep(value)
    })
    return car
  }
  dispose(){
    for(const item of this.parts)item.dispose()
    this.parts.clear()
  }
}

// One class per world. Both directions and the full consist clone only
// object transforms. Rebuilding sign canvases never re-downloads the fleet.
export class RollingStock {
  readonly spec:TrainSpec
  readonly lighting:Lighting
  readonly cab:Group
  readonly coach:Group
  readonly sky:{cab?:CabSky,coach?:CabSky}={}
  readonly distant=new Map<BufferGeometry,BufferGeometry>()
  private assets=new Resources()
  constructor(spec:TrainSpec,cab:Group,coach:Group,ads:Texture,posters:Texture,lighting?:Lighting){
    this.lighting=lighting
    if(lighting){this.assets.keep(lighting.cab);this.assets.keep(lighting.coach)}
    this.spec=spec;this.cab=cab;this.coach=coach
    const print=(map:Texture)=>{
      map.colorSpace=SRGBColorSpace;map.flipY=false;map.anisotropy=4
      this.assets.keep(map)
      return this.assets.keep(new MeshStandardMaterial({map,side:DoubleSide,roughness:.71,emissive:paperLight(spec.series),emissiveMap:map}))
    }
    const cards=print(ads),frames=print(posters)
    const r211=spec.series.startsWith('R211')
    const short=spec.series.startsWith('R62'),long=spec.series==='R46'||spec.series.startsWith('R68')
    for(const model of [cab,coach]){
      // The R211 cab seam sweeps back another 240 mm at the outer posts
      // (r211.py, (half-width - JAMB) * sin(RAKE)). Keep the entire roll.
      const sweep=short?.30:long&&model===cab?.36:r211&&model===cab?.24:0
      const end=spec.length/2-spec.endSetback-sweep-.01
      batch(model)
      this.assets.collect(model)
      // The cab sees the sky only through its windows. Read them from the glass.
      const partition=-spec.length/2+(model===cab?1.40:0)
      const sky=cabSky(model,spec,partition,model===cab)
      this.sky[model===cab?'cab':'coach']=sky
      const glass=new Map<string,MeshStandardMaterial>(),parts=new Map<string,MeshStandardMaterial>()
      model.updateMatrixWorld()
      const doors=new Map<MeshStandardMaterial,MeshStandardMaterial>()
      model.traverse(o=>{
        if(!(o instanceof Mesh))return
        if(o.name==='ad_cove')o.material=cards
        if(o.name==='ad_poster')o.material=frames
        if(o.name==='storm_notices')doorMask(o.geometry,0)
        const lever=sky&&(/^cab_(controller|power|brake|air)/.exec(o.name)??/^cab_(controller|power|brake|air)/.exec(o.parent?.name??''))
        if(lever&&o.material instanceof MeshStandardMaterial){
          const key=o.material.uuid+lever[0]
          let part=parts.get(key)
          if(!part)parts.set(key,part=this.assets.keep(lightPrinted(o.material.clone(),sky,o.matrixWorld.clone(),partition)))
          o.material=part
        }
        if(!o.parent||o.parent.name!=='body'&&!/^(door_|truck_)/.test(o.parent.name)&&!o.name.startsWith('truck_'))return
        const geom:BufferGeometry=o.geometry
        // A merged door bank has its own pivot. Keep the closed position
        // of the sheet in car coordinates for weathering and reflections.
        // Fixed and sliding panes share a single glass shader.
        if(o.parent.name.startsWith('door_')&&o.material.name!=='paint'){
          const panel=geom.getAttribute('position').clone()
          const {x,y,z}=o.parent.position
          for(let i=0;i<panel.count;i++){
            panel.setXYZ(i,panel.getX(i)+x,panel.getY(i)+y,panel.getZ(i)+z)
          }
          geom.setAttribute('panelPosition',panel)
        }else if(o.material.name==='glass')geom.setAttribute('panelPosition',geom.getAttribute('position'))
        if(o.parent.name.startsWith('door_')&&o.material instanceof MeshStandardMaterial&&!o.material.transparent){
          doorMask(geom,o.parent.name.startsWith('door_L')?1:-1)
          // Lettered leaves get a separate, consist-shared paint material.
          if(o.material.name!=='paint'){
            let part=doors.get(o.material)
            if(!part){
              part=this.assets.keep(lightCar(o.material.clone(),spec,model===cab,model===cab?lighting?.cab:lighting?.coach,true))
              doors.set(o.material,part)
            }
            o.material=part
          }
        }
        if(o.parent.name==='body'&&o.material instanceof MeshStandardMaterial&&
           /^(floor|steel|paint|chrome|rubber|gel|light)$/.test(o.material.name))
          o.material=this.assets.keep(saloonLight(geom,o.material,spec,model===cab,lighting,sky))
        if(o.material.name==='glass'&&o.material instanceof MeshStandardMaterial){
          let pane=glass.get(o.material.uuid)
          if(!pane)glass.set(o.material.uuid,pane=this.assets.keep(cabGlass(o.material.clone(),sky,true,partition)))
          o.material=pane
        }
        // The shaded vinyl is one continuous sheet. Its narrow quads at
        // the stanchion bases and steps must survive the detail cut-off.
        if(o.material.name==='floor'||o.name.startsWith('wheelset_'))return
        if(geom.getAttribute('position').count>300&&!this.distant.has(geom)){
          const keep=o.parent.name==='body'?end:Infinity
          // The dense cab end also contains hundreds of small rivets and
          // fasteners. Keep complete glass, lamp and rubber openings.
          const trim=short||long?/^(steel|chrome|gel)$/.test(o.material.name)?o.material.name:undefined:
            /^(steel|chrome|paint)$/.test(o.material.name)?'ntt':undefined
          // The R211 brow is formed from small quads above the windscreen.
          // They close the shell, including where the side rolls over.
          const crown=r211&&model===cab?spec.floor+1.98:Infinity
          this.distant.set(geom,this.assets.keep(distanceMesh(geom,keep,trim,crown)))
        }
      })
    }
  }
  dispose(){this.assets.dispose();this.distant.clear()}
}

// The downloadable study expands a model's embedded GLBs on first use.
// This also applies to stock requested later by an adjacent service.
let prepareSeries:((series:string)=>Promise<void>)|undefined
export function setStockPreparation(prepare:(series:string)=>Promise<void>){prepareSeries=prepare}

export async function loadStock(f:TrainSpec,prints?:CarPrints){
  if(prepareSeries)await prepareSeries(f.series)
  const loader=new GLTFLoader(),images=new TextureLoader(),pending=new Resources()
  const car=async(kind:'cab'|'coach')=>{
    const {scene}=await loader.loadAsync('/models/trains/'+f.series+'-'+kind+'.glb')
    pending.collect(scene)
    const m=scene.userData
    const doors=kind==='coach'?f.coachDoors:f.doors
    const staggered=kind==='coach'&&f.coachLeft
    const banksMatch=staggered
      ?m.doorCentres?.L?.join()===f.coachLeft!.join()&&m.doorCentres?.R?.join()===doors.join()
      :m.doorCentres===undefined
    if(m.code!==f.series||m.variant!==kind||m.length!==f.length||m.width!==f.width||
       m.thresholdWidth!==f.thresholdWidth||m.floor!==f.floor||m.height!==f.height||m.doorWidth!==f.doorWidth||
       !banksMatch||m.doors?.join()!==doors.join())throw Error('Incompatible NYC model '+f.series+' '+kind)
    return scene
  }
  const art=async(name:string)=>{
    if(prints)return pending.keep((await prints.image(name)).clone())
    const tex=await images.loadAsync('/art/'+name+'.png')
    fitImage(tex)
    return pending.keep(tex)
  }
  const [cab,coach,ads,posters,lighting]=await Promise.allSettled([
    car('cab'),car('coach'),art('car-ads'),art('posters'),loadIrradiance(f.series),prints?.grime()??loadGrime()
  ])
  const grid=lighting.status==='fulfilled'?lighting.value:undefined
  if(cab.status==='fulfilled'&&coach.status==='fulfilled'&&ads.status==='fulfilled'&&posters.status==='fulfilled')
    return new RollingStock(f,cab.value,coach.value,ads.value,posters.value,grid)
  grid?.cab.dispose();grid?.coach.dispose()
  pending.dispose()
  throw [cab,coach,ads,posters].find(r=>r.status==='rejected')!.reason
}

// Shared image sources keep the same GPU upload across car classes.
// Each stock owns its texture handles, including their sampling settings.
export class CarPrints{
  private images=new Map<string,Promise<Texture>>()
  private masks?:Promise<void>
  grime(){return this.masks??=loadGrime()}
  image(name:string){
    let image=this.images.get(name)
    if(!image){
      image=new TextureLoader().loadAsync('/art/'+name+'.png').then(tex=>{
        fitImage(tex)
        return tex
      }).catch(error=>{this.images.delete(name);throw error})
      this.images.set(name,image)
    }
    return image
  }
}

// One owner for the lifetime of the ride. The primary, counter and all
// interchange services borrow models, even across concurrent decodes.
// A line still supplies its own car count, band, number and door layout.
export class Fleet{
  private pending=new Map<string,Promise<RollingStock>>()
  private owned=new Set<RollingStock>()
  private closed=false
  private loader:typeof loadStock
  readonly prints=new CarPrints()
  constructor(loader=loadStock){this.loader=loader}
  load=async(spec:TrainSpec)=>{
    if(this.closed)throw new Error('Fleet closed')
    const key=spec.series
    let pending=this.pending.get(key)
    if(!pending){
      pending=this.loader(spec,this.prints).then(stock=>{
        if(this.closed)stock.dispose()
        else this.owned.add(stock)
        return stock
      }).catch(error=>{this.pending.delete(key);throw error})
      this.pending.set(key,pending)
    }
    const model=await pending
    return Object.create(model,{spec:{value:spec},dispose:{value:()=>{}}}) as RollingStock
  }
  dispose(){
    this.closed=true
    for(const stock of this.owned)stock.dispose()
    this.owned.clear();this.pending.clear()
  }
}
