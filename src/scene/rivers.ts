import * as T from 'three'
import {waterVertex,waterPixel,waves} from './water.ts'
import {CityReflection} from './reflections.ts'
import type {CityHorizon} from './city-horizon.ts'
import {FerryTraffic} from './nyc-ferry.ts'
import {NYCWaters} from './nyc-bridge-water.ts'
import {unzip} from '../city.ts'
import {type Course} from '../course.ts'
import {PI} from './geometry.ts'
import {citySpans} from '../nyc-land.ts'
import {willetsDistance} from '../nyc-flushing.ts'
import {surveyOrigin} from './nyc-survey.ts'
import {creekLevel,flushingSurface} from './willets-water.ts'
import {coneyAnchor,coneySite} from '../nyc-coney.ts'
import {coastData,creekRing,unpack} from './outdoor-coney-data.ts'
import type {LightMode,Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'

const dayWater=new T.Color(0xe0efff),duskWater=new T.Color(0xd6a38c),nightWater=new T.Color(0x223043)
const waterNormal=new T.Vector3(0,1,0)
const spectra=new WeakMap<Surfaces,ReturnType<typeof waves>>()
const tides=new WeakMap<Surfaces,Promise<Int16Array>>()
export class Rivers{
  private reflection=new CityReflection(512)
  private material:T.ShaderMaterial
  private nyc?:NYCWaters
  private waterfront?:Int16Array
  private coney?:T.Mesh
  private lowerBay?:FerryTraffic
  private flushing?:T.Mesh
  private night=0
  private timed=false
  private c:Course
  private kit:Surfaces
  private scene:T.Scene
  constructor(c:Course,kit:Surfaces,scene:T.Scene){
    this.c=c;this.kit=kit;this.scene=scene
    // Less open water upwind in a canal or a creek than in the harbour.
    const channel=citySpans(c)[0]?.kind
    const fetchScale=channel==='gowanus'?.53:channel==='broadway'?.76:
      channel?.endsWith('Channel')?1.08:Number.isFinite(willetsDistance(c,0))?.64:1
    this.material=new T.ShaderMaterial({vertexShader:waterVertex,fragmentShader:waterPixel,fog:true,
      defines:kit.structureLight?{LOCAL_STRUCTURES:1}:{},
      uniforms:{
        ...kit.structureLight?.uniforms,
        ...T.UniformsUtils.clone(T.UniformsLib.fog),
        slopes:{value:null},skyLight:{value:null},hasSky:{value:false},fetchScale:{value:fetchScale},
        city:this.reflection.texture,hasCity:this.reflection.enabled,mirror:this.reflection.projection,
        phase:{value:0},tint:{value:new T.Color(0xffffff)},sun:{value:new T.Vector3(-.5,.707,-.5)}
      }})
  }
  async load(){
    const {c,kit}=this
    // Prepare the spectrum before a creek or bay can stream into view.
    // Routes with no water never allocate a texture.
    const crossings=citySpans(c)
    if(crossings.length||coneySite(c)||Number.isFinite(willetsDistance(c,0))){
      if(!spectra.has(kit))spectra.set(kit,kit.keep(waves()))
      this.material.uniforms.slopes.value=spectra.get(kit)
    }
    if(crossings.some(p=>p.kind.endsWith('Channel'))){
      const file=T.DefaultLoadingManager.resolveURL('/data/nyc-tidal.bin')
      if(!tides.has(kit))tides.set(kit,unzip(file).then(bytes=>new Int16Array(bytes)))
      try{this.waterfront=await tides.get(kit)}
      catch(e){tides.delete(kit);console.warn('Using the base shoreline without distant houses',e)}
    }
  }
  setSky(map?:T.CubeTexture){
    const u=this.material.uniforms
    u.skyLight.value=map??null
    u.hasSky.value=!!map
  }
  reflect(r:T.WebGLRenderer,eye:T.PerspectiveCamera,city?:CityHorizon['mirror']){
    this.reflection.enabled.value=false
    if(!city||!this.nyc)return
    const view=this.nyc.reflection(city.material.uniforms)
    if(view&&eye.position.y>view.height)
      this.reflection.capture(r,eye,this.scene.fog,city,waterNormal,view.height,view.shore)
    return view
  }
  setNight(amount:number,solar?:ReturnType<typeof solarPosition>){
    this.timed=true
    if(solar)this.material.uniforms.sun.value.set(solar.x,solar.y,solar.z)
    this.lights(amount)
  }
  private lights(amount:number){
    this.night=T.MathUtils.clamp(amount,0,1)
    if(this.kit.has('bridge-stone')){
      const stone=this.kit.material('bridge-stone') as T.MeshStandardMaterial
      stone.emissiveIntensity=.86*T.MathUtils.smoothstep(this.night,.2,.8)
    }
    const tint:T.Color=this.material.uniforms.tint.value
    if(this.night<.5)tint.lerpColors(dayWater,duskWater,this.night*2)
    else tint.lerpColors(duskWater,nightWater,this.night*2-1)
  }
  get ferries(){
    return this.coney?.visible?this.lowerBay:this.nyc?.ferries
  }
  update(d:number,time:number,mode:LightMode){
    this.lights(this.timed?this.night:mode==='day'?0:mode==='dusk'?.5:1)
    this.material.uniforms.phase.value=time%2048
    const crossings=this.c.line.nyc&&citySpans(this.c).length
    const terminal=coneySite(this.c)
    const atBeach=!!terminal&&Math.abs(d-terminal.st.d)<2275
    if(atBeach&&!this.coney){
      const origin=coneyAnchor(this.c,terminal)
      const shapes=[creekRing,unpack(coastData.ocean)].map(p=>new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))))
      const geometry=new T.ShapeGeometry(shapes)
      geometry.rotateX(-PI/2)
      const water=this.coney=new T.Mesh(geometry,this.material)
      water.position.set(origin.x,.192,origin.z)
      water.name='Coney Island Creek and Lower Bay'
      water.userData.noSSR=true
      this.scene.add(water)
      this.lowerBay=new FerryTraffic('coney',water.position,this.kit,this.material,this.scene)
    }
    if(this.coney)this.coney.visible=atBeach
    if(this.lowerBay){
      this.lowerBay.visible=atBeach
      if(atBeach)this.lowerBay.update(time,this.night)
    }
    const east=willetsDistance(this.c,d),byCreek=east> -1100&&east<1510
    if(byCreek&&!this.flushing){
      const {x,z}=surveyOrigin(this.c,d+east*this.c.dir)
      const water=this.flushing=new T.Mesh(flushingSurface(),this.material)
      water.position.set(x,creekLevel,z)
      water.name='Flushing Creek'
      water.userData.noSSR=true
      this.scene.add(water)
    }
    if(this.flushing)this.flushing.visible=byCreek
    if(crossings){
      this.nyc??=new NYCWaters(this.c,this.kit,this.scene,this.material,this.waterfront)
      this.nyc.update(d,time,this.night)
    }
  }
  dispose(){
    this.nyc?.dispose()
    this.flushing?.removeFromParent();this.flushing?.geometry.dispose()
    this.lowerBay?.dispose()
    this.coney?.removeFromParent();this.coney?.geometry.dispose()
    this.reflection.dispose()
    this.material.dispose()
  }
}
