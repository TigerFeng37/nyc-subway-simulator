import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {brushedMetal,glazing,metricFaces,timber,weathering} from './surface-finish.ts'
import {RailReflection} from './rail-reflection.ts'
import type {StructureLight} from './structure-light.ts'
import {groundFinish} from './ground-reflection.ts'
import {studNormals,warningStrip} from './tactile.ts'
import {stationWear} from './station-wear.ts'
import {wearMap} from './wear-map.ts'
import {prefs} from '../preferences.ts'
import {fitImage,mobile,textureAnisotropy} from '../ios.ts'
import type {CarPrints} from '../train/stock.ts'
export const latin='"Inter Variable",Arial,sans-serif'
export const font=latin
export function canvasMap(w:number,h:number,draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void,scale=1){
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
  const ctx=canvas.getContext('2d')!
  if(scale!==1)ctx.scale(canvas.width/w,canvas.height/h)
  draw(ctx,w,h)
  const tex=new T.CanvasTexture(canvas)
  if(mobile)tex.addEventListener('dispose',()=>{canvas.width=canvas.height=0})
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=textureAnisotropy(8)
  return tex
}
const names={cement:'concrete_wall_009',liner:'concrete_slab_wall_02',bed:'concrete_floor_03',stone:'gravel_stones',granite:'granite_tile_03',tile:'long_white_tiles',porcelain:'interior_tiles',grime:'metal_plate_02'}
const dim={cement:1.82,liner:2.1,bed:2.5,stone:1.7,granite:1.8,tile:1.27,porcelain:1.9,grime:2}
export type LightMode='day'|'dusk'|'night'
type Mat=T.MeshStandardMaterial|T.MeshBasicMaterial
const fixtureColors:[string,[number,number,number]][]=[['lamp',[3.6,3.56,3.39]],['strip',[1.44,1.5,1.54]]]
export class Surfaces{
  readonly tile=dim
  readonly cameraSpeed={value:0}
  readonly portalSky=new T.Color()
  structureLight?:StructureLight
  readonly groundReflection=new RailReflection('ground')
  private textures=new Set<T.Texture>()
  private items=new Map<string,Mat>()
  private copies=new Map<string,Mat>()
  private solids=new Map<string,Mat>()
  private signUsers=new Map<string,number>()
  private progress=0
  private wear?:T.DataTexture
  stationEnv!:T.DataTexture
  sky!:T.DataTexture
  darkSky!:T.DataTexture
  facades!:T.Texture
  private released=false
  constructor(){
    this.set('base',new T.MeshStandardMaterial({roughness:.64,metalness:.08}))
    this.set('rubber',new T.MeshStandardMaterial({roughness:.91}))
    this.set('paint',new T.MeshStandardMaterial({roughness:.26,metalness:.19}))
    this.set('steel',new T.MeshStandardMaterial({roughness:.33,metalness:.76}))
    this.set('chrome',new T.MeshStandardMaterial({roughness:.16,metalness:.91}))
    this.set('glass',new T.MeshStandardMaterial({color:0xbddeea,transparent:true,opacity:.185,depthWrite:false}))
    this.set('light',new T.MeshBasicMaterial())
    this.set('dim',new T.MeshBasicMaterial({color:new T.Color(.48,.48,.48)}))
    this.set('gloom',new T.MeshBasicMaterial({color:0x020509}))
    this.set('red',new T.MeshBasicMaterial({color:new T.Color(2.8,.065,.02)}))
    this.set('lamp',new T.MeshBasicMaterial({color:new T.Color(3.6,3.56,3.39)}))
    this.set('strip',new T.MeshBasicMaterial({color:new T.Color(1.44,1.5,1.54)}))
    this.set('shadow',new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false,color:0x050708,map:this.keep(canvasMap(128,128,(ctx,w,h)=>{
      const gr=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
      gr.addColorStop(0,'#fff');gr.addColorStop(.44,'#ffffffdc');gr.addColorStop(.8,'#ffffff27');gr.addColorStop(1,'#ffffff00')
      ctx.fillStyle=gr;ctx.fillRect(0,0,w,h)
    }))}))
    this.set('reflection',new T.MeshBasicMaterial({transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending,map:this.keep(canvasMap(128,128,(ctx,w,h)=>{
      const gr=ctx.createLinearGradient(0,0,w,0)
      gr.addColorStop(0,'#ffffff00');gr.addColorStop(.48,'#ffffffae');gr.addColorStop(.52,'#ffffffae');gr.addColorStop(1,'#ffffff00')
      ctx.fillStyle=gr;ctx.fillRect(0,0,w,h)
    }))}))
    this.set('bumps',warningStrip(this.keep(studNormals()),()=>this.wear))
  }
  // Platform and canopy fixtures glow at night strength by construction. Scale the
  // emissive colour (a plain uniform: no recompile) so daylight swamps them. The vertex-
  // coloured and solid copies are separate clones, so update all of them.
  private fixtureLevel=1
  fixtures(level:number,sky?:T.Color){
    if(sky)this.portalSky.copy(sky).multiplyScalar(.39+3.48*sky.g)
    if(Math.abs(level-this.fixtureLevel)<1e-3)return
    this.fixtureLevel=level
    for(const [key,base] of fixtureColors){
      for(const m of [this.items.get(key),this.copies.get(key),this.solids.get(key)])
        if(m)(m as T.MeshBasicMaterial).color.setRGB(base[0]*level,base[1]*level,base[2]*level)
    }
  }
  keep<M extends T.Texture>(tex:M):M{
    if(this.released)tex.dispose()
    else{
      fitImage(tex)
      this.textures.add(tex)
    }
    return tex
  }
  set(key:string,m:Mat){
    m.side=T.DoubleSide;m.forceSinglePass=true;m.name=key
    if(m instanceof T.MeshStandardMaterial){
      if(key==='glass')glazing(m)
      if(key==='atlas-sas-brushed'){
        m.roughness=.27;m.metalness=.76
        m.customProgramCacheKey=()=> 'station-brushed'
        m.onBeforeCompile=shader=>brushedMetal(shader,true)
      }
      if(this.wear)stationWear(m,this.wear)
      groundFinish(m,this.groundReflection)
    }
    if(this.released)m.dispose()
    else this.items.set(key,m)
    return key
  }
  has(key:string){return this.items.has(key)}
  sign(key:string,texture:T.Texture,brightness=.92){
    this.keep(texture)
    return this.set(key,new T.MeshBasicMaterial({map:texture,color:new T.Color(brightness,brightness,brightness)}))
  }
  // The same 100 m mark can occur in two different 60 m track batches.
  // Release its map as soon as the final visible owner is gone.
  ownSign(key:string){
    this.signUsers.set(key,(this.signUsers.get(key)??0)+1)
  }
  dropSign(key:string){
    const users=this.signUsers.get(key)??0
    if(users>1)this.signUsers.set(key,users-1)
    else if(users){
      this.signUsers.delete(key)
      this.remove([key])
    }
  }
  remove(keys:string[]){
    for(const key of keys){
      const m=this.items.get(key)
      if(!m)continue
      if(m.map){m.map.dispose();this.textures.delete(m.map)}
      this.copies.get(key)?.dispose();this.copies.delete(key)
      this.solids.get(key)?.dispose();this.solids.delete(key)
      m.dispose();this.items.delete(key)
    }
  }
  private clone(mat:Mat){
    const m=mat.clone()
    // Material.clone omits shader hooks.
    m.onBeforeCompile=mat.onBeforeCompile
    m.customProgramCacheKey=mat.customProgramCacheKey
    return m
  }
  material(key:string,vertex=false,solid=false):Mat{
    const mat=this.items.get(key)
    if(!mat)throw Error('Unknown material '+key)
    if(vertex){
      if(!this.copies.has(key)){
        // Swept track and structures use this vertex-coloured copy, sharing
        // the same maps as the instances.
        const m=this.clone(mat)
        m.side=T.DoubleSide;m.vertexColors=true;this.copies.set(key,m)
      }
      return this.copies.get(key)!
    }
    if(solid&&mat.side!==T.FrontSide){
      if(!this.solids.has(key)){
        const m=this.clone(mat)
        m.side=T.FrontSide
        // Callers animate lights and emissive trims via kit.material(key).
        // Forward live appearance properties so FrontSide solids stay in sync.
        for(const prop of ['color','emissive','emissiveIntensity','opacity','visible'] as const){
          if(prop in mat)Object.defineProperty(m,prop,{
            configurable:true,enumerable:true,
            get:()=>(mat as unknown as Record<string,unknown>)[prop],
            set:v=>{(mat as unknown as Record<string,unknown>)[prop]=v}
          })
        }
        this.solids.set(key,m)
      }
      return this.solids.get(key)!
    }
    return mat
  }
  private daylight?:Promise<void>
  loadOutdoor(step=()=>{}){
    if(this.daylight)return this.daylight
    const hdr=new HDRLoader()
    const sky=async(key:'sky'|'darkSky',name:string)=>{
      const map=this.keep(await hdr.loadAsync('/materials/'+name+'.hdr'))
      map.mapping=T.EquirectangularReflectionMapping
      this[key]=map;step()
    }
    return this.daylight=Promise.all([
      sky('sky','kloofendal_38d_partly_cloudy_puresky'),
      sky('darkSky','qwantani_dusk_1_puresky'),
      new T.TextureLoader().loadAsync('/art/facades.png').then(tex=>{
        tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=textureAnisotropy(8);this.facades=this.keep(tex);step()
      })
    ]).then(()=>{}).catch(error=>{this.daylight=undefined;throw error})
  }
  async load(progress:(value:number)=>void,outdoors=true,prints?:CarPrints){
    const loader=new T.TextureLoader()
    const hdr=new HDRLoader()
    const total=3*Object.keys(names).length+5+(outdoors?3:0) // two sky panoramas and the facade atlas
    const step=()=>progress(++this.progress/total)
    const surface=async(name:string,type:string)=>{
      const tex=this.keep(await loader.loadAsync('/materials/'+name+'_'+type+'.jpg'))
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=type==='Diffuse'?textureAnisotropy(8):4
      if(type==='Diffuse')tex.colorSpace=T.SRGBColorSpace
      step()
      return tex
    }
    const environment=async(key:'stationEnv'|'sky'|'darkSky',name:string)=>{
      const map=this.keep(await hdr.loadAsync('/materials/'+name+'.hdr'))
      map.mapping=T.EquirectangularReflectionMapping
      this[key]=map;step()
    }
    const print=async()=>{
      const img=this.keep(await (prints?.image('posters')??loader.loadAsync('/art/posters.png')))
      img.colorSpace=T.SRGBColorSpace;img.anisotropy=textureAnisotropy(8)
      for(let n=0;n<4;n++){
        const t=this.keep(img.clone())
        t.offset.set(n%2*.5+.002,(n<2?.5:0)+.002);t.repeat.set(.496,.496)
        this.set('ad'+n,new T.MeshBasicMaterial({map:t,color:new T.Color(.86,.86,.86)}))
      }
      step()
    }
    const loading=Promise.all([
      surface('rusty_metal_sheet','Diffuse'),surface('weathered_brown_planks','Diffuse'),surface('weathered_brown_planks','nor_gl'),
      environment('stationEnv','dresden_station_night'),print(),
      outdoors&&this.loadOutdoor(step),
      ...Object.entries(names).map(async([key,name])=>{
        const [map,normalMap,detail]=await Promise.all(['Diffuse','nor_gl',key==='stone'?'ao':'Rough'].map(type=>surface(name,type)))
        const glossy=['granite','tile','porcelain'].includes(key)
        const m=new T.MeshStandardMaterial({
          map,normalMap,normalScale:new T.Vector2().setScalar(glossy?.48:key==='stone'?1.08:.88),
          roughness:key==='granite'?.47:glossy?.55:.94,metalness:key==='grime'?.56:glossy?.1:0
        })
        if(key==='stone'){
          m.aoMap=detail
          m.color.setRGB(2.16,2.09,2.04)
        }else m.roughnessMap=detail
        metricFaces(m,dim[key as keyof typeof dim])
        this.set(key,m)
      })
    ])
    if(prefs.quality!=='low')this.wear=wearMap(this)
    const [sheet,wood,grain]=await loading
    this.set('sleeper',timber(wood,grain,this.wear))
    this.set('column',new T.MeshStandardMaterial({roughness:.67,metalness:.13}))
    const fleck=this.material('bed').map!
    this.material('bumps').map=fleck
    for(const [key,amount] of Object.entries({base:.29,steel:.21,rubber:.1,paint:.13,chrome:.042,column:.36}))
      weathering(this.material(key) as T.MeshStandardMaterial,sheet,fleck,amount,this.wear)
  }
  dispose(){
    this.released=true
    this.structureLight?.dispose()
    this.groundReflection.dispose()
    for(const m of [...this.items.values(),...this.copies.values(),...this.solids.values()])m.dispose()
    for(const t of this.textures)t.dispose()
    this.items.clear();this.copies.clear();this.solids.clear();this.textures.clear();this.signUsers.clear()
  }
}
