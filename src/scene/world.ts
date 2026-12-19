import * as T from 'three'
import {aerial,stationFogDensity} from './aerial.ts'
import {isExpress,type Service} from '../nyc-services.ts'
import type {Departure} from '../nyc-platform-choice.ts'
import {routeLabel} from '../nyc-atlas.ts'
import {counterService} from '../nyc-counter.ts'
import type {Course,Platform} from '../course.ts'
import type {CameraType} from '../game.ts'
import {clamp, mix, smoothstep, type Network, type Vehicle} from '../lines.ts'
import type {Simulation} from '../simulation.ts'
import {makeTrain,type RollingStock,type Train} from '../train/index.ts'
import {Fleet} from '../train/stock.ts'
import {DepartureTimes,landing,nearestDoor,platformAt,waitingPosition,type Doorway} from './boarding.ts'
import {BoardingPreview} from './boarding-preview.ts'
import {prefs} from '../preferences.ts'
import {saloonLighting} from '../train/saloon-lighting.ts'
import {cabOpenSky} from '../train/cab-sky.ts'
import {SolarClock} from './solar.ts'
import {Sky,skyRange} from './sky.ts'
import {aimSun,softenShadowBoundary} from './sun-shadow.ts'
import {softLight,softQuality,softShadowMap} from './soft-shadows.ts'
import {insideCar,nearSun} from './near-sun.ts'
import {LitVariants,type LitWant} from './lit-variants.ts'
import {StructureLight} from './structure-light.ts'
import {UNDERGROUND_STRENGTH,windowSpill,type SpillCar} from './window-spill.ts'
import {Surfaces,type LightMode} from './materials.ts'
import {PI,type Batch} from './geometry.ts'
import {gapAt,isTube,trackSection,tunnelLight} from './way.ts'
import {railDetail} from './rail-seats.ts'
import {treeDetail} from './streetscape.ts'
import {groveDetail} from './grove-detail.ts'
import {RailReflection} from './rail-reflection.ts'
import {polishedFloor,railReach} from './ground-reflection.ts'
import {coatTrain,reflectTrain,viewedTrain} from './train-finish.ts'
import {proportions,runningLight} from './tunnels.ts'
import {platformStart,section,trackOffsets} from '../union.ts'
import {Station} from './station.ts'
import {clearPassingCars,exterior} from './exterior.ts'
import {blendPassage,standingZ,walkAlong} from './aisle.ts'
import {Film} from './post.ts'
import {StationProbe} from './station-probe.ts'
import {SaloonProbe} from './saloon-probe.ts'
import {AutoAdapt,frameBudget,HighAdapt,useAmbientOcclusion} from './adaptive.ts'
import {mobile} from '../ios.ts'
import {DustMotes} from './dust-motes.ts'
import {dustDensity,dustTier,hazeCoefficient,haloGain,type DustTier} from './dust.ts'
import {NYCSkyline} from './nyc-skyline.ts'
import {AvenueTraffic} from './avenue-traffic.ts'
import {roadsAt} from './nyc-open.ts'
import {regoHeads,regoRise} from '../nyc-rego-site.ts'
import {archerPlace,archerStop} from '../nyc-archer-site.ts'
import {cityVisibleFrom,firstDaylight,hubDaylight,enclosedHub,archerDaylight} from './hub-light.ts'
import {liftPanel} from './hub-lift.ts'
import {stationLevels} from './atlas-levels.ts'
import {lookouts} from './nyc-lookouts.ts'
import {passingView} from '../nyc-disused.ts'
import {stairHall} from './city-hall-shapes.ts'
import {cityHallVisibility} from './city-hall-visibility.ts'
import {CityHallDaylight,hallSun} from './city-hall-daylight.ts'
import {medianDaylight} from './broadway-local-sky.ts'
import {cityHallFixture,cityHallView,cityHallViewNames} from './city-hall-views.ts'
import {surveyOrigin} from './nyc-vistas.ts'
import {unisphereCenter} from './willets-globe.ts'
import {parallelLine,ParallelService,Traffic} from './traffic.ts'
import {AdjacentTraffic} from './nyc-adjacent.ts'
import {Rivers} from './rivers.ts'
import {Commuters} from './commuters.ts'
import {loadCommuters} from './commuter-models.ts'

const worldUp=new T.Vector3(0,1,0)
// Dust lamp level in the bores relative to stations, and reusable beam state (no per-frame allocation).
const DUST_BORE_LIGHT=.7
const beamFrame:NonNullable<Parameters<Film['beam']>[0]>={density:0}
const shaftFrame={pos:new T.Vector3(),color:new T.Color(),slope:undefined as T.Vector2|undefined}
const len=60
const viewSettings={passenger:65,cab:68,window:61,exterior:53,front:67,platform:63}
const platformCamera={lean:.55,turn:-.126,tilt:.127,fov:35}
const passingCameras:Record<string,typeof platformCamera>={
  myrtle:{lean:.55,turn:-.216,tilt:.022,fov:28},
  bergen:{...platformCamera,tilt:.059},
  dekalb:{lean:.91,turn:.242,tilt:-.173,fov:42},
  bridge:{lean:.91,turn:.242,tilt:-.134,fov:42},
  steinway:{lean:.997,turn:-.207,tilt:.127,fov:62},
  manor:{lean:1.02,turn:.09,tilt:-.461,fov:54},
  canarsie:{lean:.998,turn:.108,tilt:-.021,fov:35}
}
const skyBlue=new T.Color(.555,.755,.965),night=new T.Color(0x202c41),dusk=new T.Color(.564,.266,.183)
const dark=new T.Color(0x060910),inside=new T.Color(0x101a23)
const insideLight=new T.Color(0xf2f8ff)
const sunlit=new T.Color(0xfff1db),sunset=new T.Color(0xffa060),moonlit=new T.Color(0x94b6ef)
const skylight=new T.Color(0xc4deff),pavement=new T.Color(0xa19280)
const sunWhite=new T.Color(1,.898,.742)
const shaftTint=new T.Color()
// Radiance of the oculus shaft at full sun and full dust, before the beam pass's own gain.
const SHAFT_LIGHT=300
export class RailWorld {
  renderer:T.WebGLRenderer
  film:Film
  scene=new T.Scene()
  camera=new T.PerspectiveCamera(65,16/9,.035,2410)
  private openRange=2410
  private fleet=new Fleet()
  train!:Train
  private stock!:RollingStock
  net:Network
  mode:CameraType
  sim:Simulation
  kit=new Surfaces()
  course:Course
  private stations=new Map<number,Station>()
  private commuters?:Commuters
  private track=new Map<number,Batch>()
  private core=-999
  private city?:NYCSkyline
  private streamCityAt=Infinity
  private avenues?:AvenueTraffic
  private rivers:Rivers
  private carReflection=new RailReflection()
  private endReflection=new RailReflection()
  private groundNormal=new T.Vector3()
  private saloons=new Map<string,SaloonProbe>()
  private saloonPaint?:T.Material[]=[]
  private finished=new WeakSet<Train>()
  // One record per car, made once and reused: the window spill reads these every frame.
  private spillCars=new WeakMap<T.Group,SpillCar>()
  private spillBuffer:SpillCar[]=[]
  private spillTrain=(train:Train)=>{
    for(const car of train.cars){
      if(!car.visible||!car.parent)continue
      let rec=this.spillCars.get(car)
      if(!rec)this.spillCars.set(car,rec={matrix:new T.Matrix4(),series:'',length:0,width:0,floor:0,doors:train.doors})
      // Cars move before this frame's render() refreshes matrixWorld: compose the car's pose here
      // (its parent never moves) rather than updating the whole car subtree and its flags.
      car.updateMatrix()
      rec.matrix.multiplyMatrices(car.parent.matrixWorld,car.matrix)
      rec.series=train.stock.spec.series
      rec.length=train.length;rec.width=train.width;rec.floor=train.floor;rec.doors=train.doors
      this.spillBuffer.push(rec)
    }
  }
  traffic?:Traffic
  private parallel?:ParallelService
  private adjacent?:AdjacentTraffic
  private departures=new DepartureTimes()
  private preview?:BoardingPreview
  private previewFailed?:Train
  private parallelStock?:RollingStock
  private snapshot?:{vehicles:Vehicle[],now:number}
  car=0
  sitting=false
  private aimSide=1
  private windowHeight=1.4
  private hallView=0
  private hallLight?:CityHallDaylight
  dust=0
  private motes=new DustMotes()
  private motesAt=0
  // ?dust=0 turns the underground dust off (before/after shots); any ?dust also mirrors the unforced density on window.__dust.
  private dustFlag=typeof location==='undefined'?null:new URLSearchParams(location.search).get('dust')
  dustTier:DustTier=dustTier(prefs.quality,mobile,1)
  get riding(){return this.mode==='passenger'||this.mode==='window'}
  get listenerCar(){return this.riding?this.car:0}
  get plaqueWindow(){return !!this.sim.cityHall&&this.mode==='window'&&this.aimSide<0}
  private standingPosition(){
    // The rear pane on the left carries the rollsign. Move to the first
    // broad pane on that side instead, including in a reversed cab car.
    if(this.plaqueWindow){
      const row=this.train.layout[this.car].left
      return (row[0]+row[1])/2
    }
    return standingZ(this.train,this.car,this.aimSide,this.mode==='window')
  }
  private get windowYaw(){return this.plaqueWindow?PI/2:-this.aimSide*(this.sim.cityHall?1.425:1.32)}
  private walked=0
  get listenerPosition(){
    const eye=this.mode==='platform'&&this.platformEye
    // At a fixed platform camera the train can leave the listener behind.
    const beyond=Math.max(0,Math.abs(this.eyeDistance-this.sim.position)-this.course.halfTrain)
    const separation=this.mode==='platform'&&this.sim.cityHall?beyond:eye&&(this.sim.onFoot||eye.d===this.eyeDistance)?
      Math.hypot(beyond,Math.max(0,Math.abs(eye.x)-3),2*(eye.height??0)):0
    return {ear:this.eyeDistance,walked:this.walked,separation}
  }
  private ambient=new T.HemisphereLight(0xe1edff,0x887568,1.1)
  private direct=new T.DirectionalLight(0xfff2d8,1.39)
  private lamp=new T.SpotLight(0xfff4dd,240,147,.38,.64,1.23)
  private fill=new T.SpotLight(0xe5ebff,78,46,.76,.86,1.48)
  private dots=[0,1,2,3].map(()=>new T.PointLight(0xffedce,10,12,1.75))
  private bounce=new T.PointLight(0xd4edff,6,9,1.96)
  private fog=new T.FogExp2(0x070c12,.012)
  private pmrem?:T.PMREMGenerator
  private env?:T.WebGLCubeRenderTarget
  private localEnv?:T.WebGLCubeRenderTarget
  private probe=new StationProbe()
  private daylightEnv?:T.WebGLCubeRenderTarget
  private probeSun=new T.Vector3()
  private probeLight=-1
  private probeTwilight=-1
  private stationLight=-1
  private stationSun=new T.Vector3()
  private sunlightScene=new T.Scene()
  private reflectionAt=-1
  private shadowPlane=new T.PlaneGeometry()
  private contacts:T.Mesh[]=[]
  private day:LightMode='day'
  private sunClock:Pick<SolarClock,'sample'>&{readonly timestamp?:number}
  private sky?:Sky
  private horizon=new T.Color()
  private sunDir=new T.Vector3()
  private rot={x:0,y:0}
  private fov=0
  private carPositions:number[]=[]
  private eyeDistance=0
  private front=0
  private portals:{at:number;out:number;plane:T.Vector3;mouth?:T.Vector4;halfHeight:number}[]=[]
  private point=new T.Vector3()
  private focus=new T.Vector3()
  private resolution=new AutoAdapt()
  private highAdapt=new HighAdapt()
  private ssrReceivers:T.Object3D[]=[]
  private variants?:LitVariants
  private litGroups=[[this.lamp,this.fill],[this.bounce],this.dots]
  private litWant:LitWant={near:true,structure:true,soon:false}
  private closed=false
  private loaded=false
  private canvas:HTMLCanvasElement
  private platformEye?:ReturnType<typeof platformStart>
  private lookout?:{index:number;shot:number}
  private viewpoints?:{index:number;views:ReturnType<typeof lookouts>}
  private walkZ?:number
  private seat=0
  private signal=new AbortController()
  onDrag:()=>void=()=>{}
  constructor(canvas:HTMLCanvasElement,sim:Simulation,net:Network,mode:CameraType,feed?:{vehicles:Vehicle[],now:number},
              sunClock:Pick<SolarClock,'sample'>&{readonly timestamp?:number}=new SolarClock()){
    this.sunClock=sunClock
    // Dev only: lets a harness read the spill uniforms or stub update() to time its cost.
    if(import.meta.env?.DEV&&typeof window!=='undefined')(window as any).__spill=windowSpill
    this.canvas=canvas;this.snapshot=feed
    this.renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false,stencil:false})
    this.renderer.info.autoReset=false
    this.renderer.shadowMap.enabled=prefs.quality!=='low'
    softQuality(prefs.quality)
    this.renderer.shadowMap.type=T.PCFShadowMap
    this.renderer.toneMapping=T.NoToneMapping
    this.renderer.outputColorSpace=T.SRGBColorSpace
    this.film=new Film(this.renderer)
    this.sim=sim;this.course=sim.course;this.net=net;this.mode=mode
    // Local camera precision is set by the near plane. Include the far
    // Manhattan skyline in the culling frustum on outdoor NYC routes.
    if(this.course.line.nyc&&cityVisibleFrom(this.course,sim.position)){
      this.camera.far=skyRange
      this.kit.structureLight=new StructureLight()
      this.city=new NYCSkyline(this.scene,this.kit,this.course)
      this.avenues=new AvenueTraffic(this.scene,this.kit,this.course,roadsAt(this.course))
    }
    this.setRange()
    this.rivers=new Rivers(this.course,this.kit,this.scene)
    this.scene.fog=this.fog
    this.direct.castShadow=true
    this.direct.shadow.mapSize.set(2048,2048)
    Object.assign(this.direct.shadow.camera,{top:16,bottom:-16,left:-16,right:16,near:1,far:64})
    this.direct.shadow.camera.updateProjectionMatrix()
    this.direct.shadow.normalBias=.014
    softShadowMap(this.direct)
    this.lamp.castShadow=true
    this.lamp.shadow.mapSize.set(1024,1024)
    this.lamp.shadow.bias=-.00026;this.lamp.shadow.normalBias=.021
    // A 0.4 m luminaire: soft except where a seat or rail touches the floor.
    this.lamp.userData.sourceSize=.4
    softShadowMap(this.lamp)
    this.motes.points.userData.noSSR=true
    this.scene.add(this.motes.points)
    this.scene.add(this.ambient,this.direct,this.direct.target,this.lamp,this.lamp.target,this.fill,this.fill.target,this.bounce,...this.dots)
    this.resize()
    this.attach()
  }
  private setRange(){
    this.openRange=this.city?skyRange:2410
    this.portals.length=0
    const c=this.course,zones=c.track.zones,{side,roof}=proportions(c)
    for(const [i,[at,under]] of zones.entries()){
      if(!i||zones[i-1][1]===under)continue
      const out=under?-1:1,p=c.frame(at)
      const x=out*p.dx,z=out*p.dz
      const plane=new T.Vector3(x,z,-x*p.x-z*p.z)
      // Only a long tunnel needs to hide its streaming edge from outside.
      // Leave the opposite opening visible on the Franklin Avenue shuttle.
      let mouth
      if(c.line.nyc&&c.tunnel(at-out*railReach)){
        const day=at+out*.01,rails=trackOffsets(c,at,c.nearestScenery(day),day)
        const left=rails.at(-1)!,right=rails[0]
        const mid=c.place(at,(left+right)*.5,roof*.5)
        mouth=new T.Vector4(mid.x,mid.y,mid.z,(right-left)*.5+side)
      }
      this.portals.push({at,out,plane,mouth,halfHeight:roof*.5})
    }
  }
  private addSky(){
    if(!this.city||this.sky)return
    this.sky=new Sky(this.kit.sky,this.kit.darkSky)
    this.sky.mesh.userData.noSSR=true
    this.scene.add(this.sky.mesh)
    // The small reflection scene shares the sky uniforms and has no cars,
    // track, shadows or buildings to render into its six cube faces.
    this.sunlightScene.add(this.sky.mesh.clone())
  }
  async open(progress:(message:string)=>void){
    progress('Loading track and materials')
    const sim=this.sim,adjacent=this.course.line.nyc?undefined:parallelLine(this.course)
    await Promise.all([
      adjacent&&this.fleet.load(adjacent.train).then(stock=>{
        if(this.closed)stock.dispose()
        else this.parallelStock=stock
      }),
      this.kit.load(v=>{if(!this.closed)progress('Lighting and materials · '+Math.round(v*100)+'%')},!!this.city,this.fleet.prints),
      this.city?.load(),this.rivers.load(),
      this.course.line.nyc&&loadCommuters().then(library=>{
        const riders=new Commuters(library)
        if(this.closed){riders.dispose();return}
        // The first passenger may only become visible at the next stop.
        // Upload the shared wardrobe while the route is still opening.
        riders.models.prepare(this.renderer)
        this.commuters=riders
        riders.models.group.userData.noSSR=true
        this.scene.add(riders.models.group)
      }).catch(e=>console.warn('Commuter assets unavailable',e)),
      this.fleet.load(this.course.line.train).then(stock=>{
        if(this.closed)stock.dispose()
        else this.stock=stock
      }),
      document.fonts.load('700 45px "Inter Variable"','1234567890 NYC SUBWAY'),
      document.fonts.load('600 30px "Barlow Condensed"','0123456789 ABC Union Sq')
    ])
    if(this.closed)return
    progress('Setting up trains and platforms')
    this.addSky()
    this.pmrem=new T.PMREMGenerator(this.renderer)
    this.env=this.pmrem.fromEquirectangular(this.kit.stationEnv)
    this.scene.environment=this.env.texture
    this.buildTrain()
    // The cab camera may never see the saloon sheets until another
    // train passes. Decode and upload the two large shared prints here.
    const printed=new Set<T.Texture>()
    this.stock.cab.traverse(o=>{
      if(o instanceof T.Mesh&&o.name.startsWith('ad_')&&o.material.map)printed.add(o.material.map)
    })
    for(const map of printed)this.renderer.initTexture(map)
    if(this.course.line.nyc){
      this.adjacent=new AdjacentTraffic(this.scene,this.course,this.stock,this.fleet.load)
      await this.adjacent.prepare(sim.position,sim.elapsed)
      if(this.closed)return
    }
    if(this.parallelStock)this.parallel=new ParallelService(this.scene,this.course,this.parallelStock)
    this.addTraffic()
    this.switchTo(this.mode)
    this.updateSettings()
    if(this.film.colorSpace==='HDR'&&prefs.quality!=='low')this.film.blendProbe(this.env,this.env,.5)
    const buildings=this.city?.prepare(this.day)
    this.advance()
    this.releaseSaloonPaint()
    this.locate()
    for(const car of this.train.cars)car.updateMatrixWorld()
    this.train.updateDetail(this.camera.position)
    this.updateCommuters()
    this.lights(false)
    progress('Preparing lights and reflections')
    try{
      await this.film.prepare(this.scene,this.camera)
    }finally{buildings?.dispose()}
    if(this.closed)return
    this.lights()
    this.loaded=true
    this.render()
  }
  private addTraffic(){
    const sim=this.sim
    if(this.snapshot)this.traffic=new Traffic(this.scene,this.course,this.stock,sim.sceneryPosition,
      this.snapshot.vehicles,this.snapshot.now,sim.elapsed,this.departures)
    this.contacts=this.train.cars.map(()=>{
      const mesh=new T.Mesh(this.shadowPlane,this.kit.material('shadow'))
      mesh.scale.set(this.train.width*1.83,this.train.length*1.57,1)
      mesh.renderOrder=1
      mesh.userData.noSSR=true
      this.scene.add(mesh)
      return mesh
    })
  }
  prepareBoarding(door?:Doorway){
    if(this.preview&&(!door||!this.preview.matches(door))){
      this.preview.dispose()
      this.preview=undefined
    }
    if(!door||door.train===this.train||door.train===this.previewFailed)return
    try{
      if(!this.preview)this.preview=new BoardingPreview(door)
      // Keep one alignment, but avoid a second station's GPU buffers on
      // devices with a particularly tight WebGL memory budget.
      else if(!mobile)this.preview.prepare(this.kit,this.renderer,len)
    }catch(error){
      this.previewFailed=door.train
      this.preview?.dispose()
      this.preview=undefined
      console.warn('Station preview unavailable',error)
    }
  }
  prepared(door:Doorway){
    if(this.preview?.matches(door))return this.preview
  }
  // The renderer, shader programs, commuters, lighting probes and fleet
  // live for the whole game. Only the alignment and its streamed batches
  // are course-specific. Resolve new resources before detaching anything.
  async changeService(next:Simulation,mode:CameraType,door?:Doorway){
    const c=next.course
    // A transfer underground can be many stops away from the first
    // outdoor view. Stream that scenery on the way to the surface.
    const loadAt=firstDaylight(c,next.current.d)-3500
    if(Number.isFinite(loadAt))this.kit.structureLight??=new StructureLight()
    const city=loadAt<=next.current.d?new NYCSkyline(this.scene,this.kit,c):undefined
    const rivers=new Rivers(c,this.kit,this.scene)
    let stock:RollingStock
    try{
      const [model]=await Promise.all([
        door?.train.stock??this.fleet.load(c.line.train),
        city&&this.kit.loadOutdoor(),city?.load(),rivers.load()
      ])
      stock=model
    }catch(error){
      city?.dispose();rivers.dispose()
      throw error
    }
    if(this.closed){city?.dispose();rivers.dispose();return}
    const at=next.onFoot&&next.phase==='driving'?this.platform:undefined
    const waiting=at?waitingPosition(at,this.camera):undefined,zoom=this.fov
    this.departures.remember(this.sim)
    const preview=this.preview?.course===c?this.preview:undefined
    const prepared=preview?.attach(this.scene)
    if(preview)this.preview=undefined
    this.reset(false)
    this.releaseCourse()
    if(preview){
      this.track=preview.track
      for(const b of this.track.values())b.group.userData.noSSR=true
    }
    if(prepared)this.stations.set(prepared.st.index,prepared)
    this.sim=next;this.course=c;this.net={[c.line.code]:c.line}
    this.city=city;this.rivers=rivers;this.stock=stock
    this.streamCityAt=city?Infinity:loadAt
    this.core=-999;this.viewpoints=undefined
    this.probe.reset();this.reflectionAt=-1
    this.setRange()
    this.addSky()
    if(city)this.avenues=new AvenueTraffic(this.scene,this.kit,c,roadsAt(c))
    this.timeOfDay()
    city?.prepare(this.day)?.dispose()
    this.commuters?.changeTrain()
    this.car=0
    this.buildTrain()
    this.addTraffic()
    this.adjacent=new AdjacentTraffic(this.scene,c,stock,this.fleet.load,this.departures)
    if(door)this.enter(door,mode)
    else this.switchTo(mode)
    this.advance()
    if(waiting){
      const station=this.stations.get(next.current.index)
      if(station)this.platformEye=landing(station,undefined,0,waiting)
      this.fov=zoom
    }
    this.locate()
  }
  private async streamCity(c:Course){
    this.streamCityAt=Infinity
    const city=new NYCSkyline(this.scene,this.kit,c)
    try{
      await Promise.all([this.kit.loadOutdoor(),city.load()])
      if(this.closed||this.course!==c){city.dispose();return}
      this.city=city
      this.setRange()
      this.addSky()
      this.avenues=new AvenueTraffic(this.scene,this.kit,c,roadsAt(c))
      this.avenues.stream(this.track.values())
      this.timeOfDay()
      city.prepare(this.day)?.dispose()
    }catch(error){
      city.dispose()
      if(!this.closed&&this.course===c){
        this.city=undefined
        this.streamCityAt=this.sim.sceneryPosition+250
        console.warn('Outdoor scenery unavailable',error)
      }
    }
  }
  // A through rider keeps the live train and the Brooklyn Bridge scene.
  // Compile the additional material variants before restarting playback.
  async prepareCityHall(){
    this.advance()
    this.locate()
    for(const car of this.train.cars)car.updateMatrixWorld()
    this.train.updateDetail(this.camera.position)
    this.lights(false)
    await this.film.prepare(this.scene,this.camera)
    if(!this.closed)this.render()
  }
  private releaseSaloonPaint(){
    // Keep the temporary materials only across the opening captures.
    // Subsequent streamed trains release theirs immediately.
    if(!this.saloonPaint)return
    for(const m of this.saloonPaint)m.dispose()
    this.saloonPaint=undefined
  }
  private finishTrain(train:Train){
    if(!this.course.line.nyc||this.finished.has(train))return
    const {stock}=train
    // Bind the actual car materials, after fitting the screens, notices
    // and the R211T's articulated liners. The other classes share one
    // set of materials across every cab and another across every coach.
    for(const cab of [true,false]){
      const key=stock.spec.series+(cab?'-cab':'-coach')
      for(let i=0;i<train.cars.length;i++){
        if(cab!==train.layout[i].cab)continue
        const model=train.cars[i].children[0]
        let probe=this.saloons.get(key)
        if(!probe){
          const primary=train===this.train
          probe=new SaloonProbe(this.renderer,stock,cab,this.film.colorSpace==='HDR',primary?model:undefined,this.saloonPaint)
          this.saloons.set(key,probe)
        }
        model.traverse(o=>{
          if(o instanceof T.Mesh)coatTrain(o,stock.spec,this.kit,this.carReflection,this.endReflection,probe)
        })
        if(!train.openGangway)break
      }
    }
    // Use the player's shader on passing trains too. Three guards the
    // entire shadow lookup with receiveShadow, so these non-receivers
    // keep their original lighting without a second set of PBR programs.
    if(train!==this.train)for(const car of train.cars)car.traverse(o=>{
      if(o instanceof T.Mesh&&!o.receiveShadow)softenShadowBoundary(o.material,undefined,'1.',false)
    })
    this.finished.add(train)
  }
  private buildTrain(){
    const sim=this.sim
    const code=this.course.line.code
    this.train=makeTrain(this.stock,sim.destination,sim.plan.train?.number??'21S',this.course.line.stops,
      {calls:sim.calls.map(st=>st.stop),route:code.startsWith('NYC')?routeLabel(code):undefined,
        type:sim.plan.train?.type??(isExpress(code)&&code!=='NYCF'?'Express':undefined),direction:this.course.dir})
    this.finishTrain(this.train)
    this.train.setInteriorCar(this.listenerCar)
    this.scene.add(...this.train.cars)
    for(const car of this.train.cars){
      car.traverse(o=>{
        if(o instanceof T.Mesh)softenShadowBoundary(o.material,undefined,'1.',false)
      })
    }
  }
  private attach(){
    const signal=this.signal.signal
    const c=this.canvas
    const zoom=(delta:number)=>this.zoom(delta)
    const pointers=new Map<number,[number,number]>()
    let previous=0
    c.addEventListener('pointerdown',e=>{
      c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);previous=0
    },{signal})
    c.addEventListener('pointermove',e=>{
      const p=pointers.get(e.pointerId)
      if(!p)return
      const dx=e.clientX-p[0],dy=e.clientY-p[1]
      pointers.set(e.pointerId,[e.clientX,e.clientY])
      if(pointers.size===2){
        const [a,b]=[...pointers.values()]
        const dist=Math.hypot(a[0]-b[0],a[1]-b[1])
        if(previous)zoom((previous-dist)*.22)
        previous=dist
      }else{
        this.look(dx,dy)
      }
      this.onDrag()
    },{signal})
    for(const k of ['pointerup','pointercancel'] as const)c.addEventListener(k,e=>pointers.delete(e.pointerId),{signal})
    c.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.029);this.onDrag()},{signal,passive:false})
    c.addEventListener('dblclick',()=>{this.reset();this.onDrag()},{signal})
  }
  zoom(delta:number){
    const scenic=this.course.line.nyc&&(this.sim.cityHall||this.course.nearest(this.sim.sceneryPosition).outside)
    const min=scenic&&this.mode==='platform'?-49:scenic&&this.mode==='window'?-51:-29
    this.fov=clamp(this.fov+delta,min,22)
  }
  look(dx:number,dy:number){
    const lens=viewSettings[this.mode]
    const scale=this.fov< -29?(lens+this.fov)/(lens-29):1
    this.rot.x+=dx*.00435*scale;this.rot.y=clamp(this.rot.y+dy*.0038*scale,-1.18,1.18)
    if(this.mode==='cab'||this.mode==='front')this.rot.x=clamp(this.rot.x,-1.46,1.46)
  }
  switchTo(mode:CameraType){
    this.mode=mode;this.reset(false)
    this.film.resetAdaptation()
    this.train?.setInteriorCar(this.listenerCar)
    this.sitting=false
    this.aimSide=this.sim.cityHall?1:(this.sim.stopped?this.sim.current:this.sim.target).side
  }
  passengerChoice(index:number,sitting:boolean){
    this.car=clamp(index,0,this.train.cars.length-1)
    this.train.setInteriorCar(this.car)
    if(this.mode==='window'&&sitting)this.switchTo('passenger')
    this.sitting=sitting;this.walkZ=undefined;this.seat=0;this.windowHeight=1.4;this.rot={x:0,y:0}
  }
  get canWalk(){
    return this.mode==='platform'&&!this.sim.cityHall&&(this.sim.onFoot||this.sim.stopped)
  }
  newArrival(){this.commuters?.changeTrain()}
  private mainTrack({route,dir,id}:Departure){
    return id===this.sim.current.nyc?.id&&route===this.course.line.code.slice(3)&&dir===this.course.dir
  }
  nextArrival(service:Departure){
    const s=this.sim
    if(!s.onFoot)return Infinity
    if(this.mainTrack(service))return s.nextArrival
    const {id,route,dir}=service
    let arrival=dir===-this.course.dir&&id===s.current.nyc?.id&&route===counterService(this.course)?
      this.traffic?.nextArrival(s.current)??Infinity:Infinity
    this.adjacent?.eachService(t=>{
      if(t.run.route===route&&t.run.dir===dir)
        arrival=Math.min(arrival,t.nextArrival(id,s.elapsed)??Infinity)
    })
    return arrival
  }
  waitFor(service:Departure){
    const arrival=this.nextArrival(service)
    if(!Number.isFinite(arrival))return false
    if(this.mainTrack(service))this.sim.waitForNext()
    else if(arrival>9)this.sim.skipWait(arrival-9)
    // Invalidate the previous doorway synchronously. In particular a
    // second keypress can arrive before the next animation frame.
    this.advance()
    this.locate()
    return true
  }
  get platform(){
    const eye=this.platformEye
    if(!this.canWalk||!eye)return
    const station=this.stations.get(eye.index)
    if(station&&!station.pending)return platformAt(station,eye)
  }
  boardingTarget(platform=this.platform){
    const s=this.sim,st=s.current
    if(!s.onFoot||!this.canWalk||!st.nyc||!platform)return
    let door:Doorway|undefined
    const eye=this.camera.position,guide=platform.edge?this.camera:undefined
    if(s.canBoard)door=nearestDoor(eye,{train:this.train,route:this.course.line.code.slice(3) as Service,
      id:st.nyc.id,dir:this.course.dir,side:st.side,dwell:s.dwell},undefined,guide)
    const other=this.traffic?.callAt(st)
    if(other)door=nearestDoor(eye,other,door,guide)
    this.adjacent?.eachService(t=>{if(t.call)door=nearestDoor(eye,t.call,door,guide)})
    return door
  }
  get doorway(){
    const door=this.boardingTarget()
    return door?.guide?undefined:door
  }
  enter(door:Doorway,mode:CameraType){
    this.car=door.car
    this.switchTo(mode)
    if(mode==='passenger'){
      this.walkZ=door.z
      this.seat=this.sim.current.side*.32-this.train.passenger.x
    }
  }
  stepOff(){
    const station=this.stations.get(this.sim.current.index)
    const z=this.walkZ??this.standingPosition()
    this.switchTo('platform')
    if(station)this.platformEye=landing(station,this.car,z)
  }
  get transferDirection(){
    const eye=this.platformEye,current=this.sim.current
    if(eye&&current.nyc){
      const id=current.nyc.id,link=this.transfer
      const south=(eye.d-current.d)*this.course.dir
      if(id==='L03'&&link==='R20'||id==='L02'&&link==='to-D19'||id==='Q01'&&link==='639')
        return south>0?-1 as const:1 as const
      if(id==='R11'&&link==='629-6')return south>76?1 as const:-1 as const
      if(id==='902'&&link==='to-D16')return south>164?-1 as const:1 as const
    }
    return this.course.dir
  }
  get choice(){
    const eye=this.platformEye
    if(this.canWalk&&eye)
      return this.stations.get(eye.index)?.nyc?.choice(eye.d,eye.x,eye.height)
  }
  get lift(){
    const eye=this.platformEye
    if(!this.canWalk||!eye)return
    const station=this.stations.get(eye.index)
    const state=station?.nyc?.times?.state??(station&&stationLevels(station.batch)?.liftSite)
    if(state)return liftPanel(state)
  }
  get transfer(){
    const eye=this.platformEye
    if(this.canWalk&&eye)
      return this.stations.get(eye.index)?.nyc?.transfer(eye.d,eye.x,eye.height)
  }
  walk(forward:number,across:number,dt=0){
    const eye=this.platformEye
    if(this.canWalk&&eye){
      const model=this.stations.get(eye.index)?.nyc
      if(model){
        const angle=this.rot.x+eye.yaw,co=Math.cos(angle),si=Math.sin(angle)
        const {d,x}=eye
        Object.assign(eye,model.walk(eye.d,eye.x,-forward*co+across*si,across*co+forward*si,eye.height,dt))
        if(forward||across)this.walked+=Math.hypot(eye.d-d,eye.x-x)
      }
      return
    }
    if(!this.riding||this.sitting)return
    const yaw=this.rot.x+(this.mode==='window'?this.windowYaw:0)
    const start=this.walkZ??this.standingPosition()
    const step=walkAlong(this.train,this.car,start+forward*Math.cos(yaw)-across*Math.sin(yaw))
    const lateral=clamp(this.seat+across*Math.cos(yaw)+forward*Math.sin(yaw),-.56,.58)
    this.walked+=Math.hypot(step.z-start+(step.car-this.car)*this.train.length,lateral-this.seat)
    this.walkZ=step.z
    if(this.car!==step.car){
      this.car=step.car
      this.train.setInteriorCar(this.car)
    }
    this.seat=lateral
  }
  // Snap only on request. Walking, looking around and zooming continue
  // to use the same controller and station collision model afterwards.
  get viewControls(){
    if(!this.sim.cityHall){
      if(this.sim.stopped||!this.riding&&this.mode!=='exterior')return
      return passingView(this.course,this.eyeDistance,this.mode==='exterior')
    }
    if(this.mode==='window')return 'window' as const
    if(this.mode==='platform')return {names:cityHallViewNames,index:this.hallView}
  }
  get hasLookout(){
    if(this.mode==='platform'&&this.sim.cityHall)return true
    if(!this.canWalk)return false
    const st=this.sim.current
    if(this.viewpoints?.index!==st.index)
      this.viewpoints={index:st.index,views:lookouts(this.course,st)}
    return this.viewpoints.views.length>0
  }
  showLookout(which?:number,betweenTrains=false){
    if(this.mode==='platform'&&this.sim.cityHall){
      const n=cityHallViewNames.length
      this.hallView=((which??this.hallView+1)+n)%n
      this.rot={x:0,y:0};this.fov=0
      return cityHallView(this.sim.cityHall,this.hallView)
    }
    if(!this.canWalk)return
    const st=this.sim.current,views=lookouts(this.course,st,betweenTrains)
    if(!views.length)return
    const last=this.lookout
    const i=which??(last?.index===st.index?(last.shot+1)%views.length:0)
    const shot=views[i]
    if(!shot)return
    const d=st.d+shot.offset
    const yaw=-shot.bearing*PI/180-this.course.frame(d).yaw
    this.rot={x:0,y:0}
    this.platformEye={index:st.index,d,x:shot.x,yaw,pitch:shot.tilt*PI/180,height:shot.height??0}
    this.fov=shot.fov-viewSettings.platform
    this.lookout={index:st.index,shot:i}
    return shot
  }
  // One snap only, so train motion, walking and head turns stay natural.
  showExteriorLookout(){
    if(this.mode!=='exterior'||!this.viewControls)return
    // Stand high over the outer local to see beyond the parapet. The
    // regular exterior camera still accounts for trains passing the lens.
    this.rot={x:1.14,y:-1.16}
    this.fov=14
    return true
  }
  showWindowLookout(){
    if(this.sim.cityHall&&this.riding){
      // Look out through the opposite window in this same coach.
      const direction=this.mode==='window'?-this.aimSide:1
      this.switchTo('window')
      this.aimSide=direction
      return {name:direction>0?'City Hall platform':'Bronze tablets',d:this.eyeDistance}
    }
    if(!this.riding||this.sim.stopped)return
    const c=this.course,view=passingView(c,this.eyeDistance)
    if(view){
      const {side,kind}=view
      this.switchTo('window')
      this.aimSide=side
      const preset=passingCameras[kind]??platformCamera
      this.seat=side*preset.lean
      // Lean below the drop sash. The standard standing position keeps
      // the eye off the centre mullion in the newer split windows.
      this.windowHeight=1.236
      this.rot.x=side*preset.turn
      this.rot.y=preset.tilt
      this.fov=preset.fov-viewSettings.window
      return {name:view.subject,d:this.eyeDistance}
    }
    const st=c.scenery.find(q=>q.nyc?.id==='702')
    if(!st)return
    const d=c.carCentres(this.sim.position)[this.listenerCar]
    const east=(st.d-d)*c.dir
    if(east<117||east>438)return
    const p=c.coach(d),target=surveyOrigin(c,st.d).add(unisphereCenter)
    const bearing=Math.atan2(target.x-p.x,p.z-target.z)
    this.switchTo('window')
    this.aimSide=-c.dir
    this.seat=this.aimSide*.46
    // From the opposite-side seat the oblique line of sight crosses a
    // mullion. Move 40 cm along the aisle, leaving the real frame visible.
    if(c.dir<0)this.walkZ=standingZ(this.train,this.listenerCar,this.aimSide,true)-.401
    this.rot={x:-bearing-p.yaw+this.aimSide*1.32,y:1.32*PI/180+.04}
    this.fov=12.8-viewSettings.window
    return {name:'Unisphere',bearing:(bearing*180/PI+360)%360,d}
  }
  reset(keepPlace=this.sim.onFoot){
    if(!keepPlace&&this.platformEye)this.stations.get(this.platformEye.index)?.nyc?.times?.reset()
    this.lookout=undefined
    this.fov=0;this.rot={x:0,y:0}
    if(!keepPlace)this.platformEye=undefined
    this.walkZ=undefined;this.seat=0;this.windowHeight=1.4
  }
  resize(w?:number,h?:number){
    if(!w||!h){w=this.canvas.clientWidth||window.innerWidth;h=this.canvas.clientHeight||window.innerHeight}
    const {ratio,pixels,samples}=frameBudget(prefs.quality,mobile)
    const high=prefs.quality==='high'
    const adapt=high?this.highAdapt:prefs.quality==='auto'?this.resolution:undefined
    const base=Math.min(devicePixelRatio||1,ratio,Math.sqrt(pixels/(w*h)))
    adapt?.configure(w*h*base*base,samples)
    const scale=adapt?adapt.scale:1
    const m=scale*base
    const width=Math.round(w*m),height=Math.round(h*m)
    if(width!==this.canvas.width||height!==this.canvas.height)this.renderer.setSize(width,height,false)
    // High and Auto drop MSAA first, then adapt pixel count (see HighAdapt / AutoAdapt).
    this.film.sharpness=adapt?Math.min(.35,Math.max(0,1-scale)):0
    this.film.resize(width,height,useAmbientOcclusion(prefs,scale),adapt&&!adapt.msaa?0:samples)
    const info=(globalThis as {__render?:Record<string,unknown>}).__render??={}
    Object.assign(info,{quality:prefs.quality,scale,msaa:this.film.samples,width,height,sharpness:this.film.sharpness,
      ...(adapt?{adapt:adapt.state}:{})})
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
  }
  updateSettings(){
    this.timeOfDay()
    this.reflectionAt=-1;this.probe.reset()
    this.renderer.shadowMap.enabled=prefs.quality!=='low'
    softQuality(prefs.quality)
    if(prefs.quality==='low'){
      this.kit.structureLight?.release()
      this.carReflection.dispose();this.endReflection.dispose();this.kit.groundReflection.dispose()
      if(this.localEnv)this.scene.environment=this.env?.texture??null
      this.film.releaseReflections()
      this.probe.dispose();this.localEnv?.dispose();this.localEnv=undefined
    }
    this.resolution.reset();this.highAdapt.reset()
    this.resize()
  }
  private timeOfDay(){
    const s=this.sunClock.sample(prefs.light,this.sim.elapsed)
    this.day=s.elevation>6?'day':s.elevation< -7?'night':'dusk'
    this.city?.setNight(s.windows,s)
    this.rivers.setNight(s.windows,s)
    return s
  }
  private advance(){
    this.timeOfDay()
    // The outbound and returning berths share one physical model. Its
    // station batch also owns the entire loop and both tunnel mouths.
    const c=this.course,d=this.sim.sceneryPosition,key=Math.floor(d/len)
    if(d>=this.streamCityAt)void this.streamCity(c)
    if(key!==this.core){
      this.core=key
      // The view back from the exposed ends extends beyond the normal
      // cab streaming window, to the far side of the approach curve.
      const site=c.nearestScenery(d),id=site.nyc?.id
      const bend=id==='F22'&&c.dir===1||id==='718'||id==='R09'||id==='D38'||id==='D39'||id==='G05'&&c.dir===1
      // Keep the Manhattan Valley viaduct continuous up to the portal,
      // including when looking back from the northbound platform.
      const back=Math.ceil((c.halfTrain+(id==='116'?420:bend?315:105))/len)
      const front=Math.ceil((c.halfTrain+(id==='116'?420:330))/len)
      for(const [i,b] of this.track)if(i<key-back||i>key+front){b.dispose();this.track.delete(i)}
      for(let i=key-back;i<=key+front;i++){
        if(!this.track.has(i)){
          const b=trackSection(c,this.kit,i*len,(i+1)*len)
          b.group.userData.noSSR=true
          this.track.set(i,b);this.scene.add(b.group)
        }
      }
      this.avenues?.stream(this.track.values())
      // Some stations own layup tracks extending well past the platforms.
      // Keep them visible only along the approach with the yard.
      const inView=(s:Platform,keep=false)=>{
        const delta=s.d-d
        if(s.nyc?.id==='G05'&&c.archer&&delta*c.dir>0)
          return Math.abs(delta)<s.half+c.archer.length+(keep?72:27)
        if(s.nyc?.id==='213'&&delta*c.dir>0)return Math.abs(delta)<(keep?854:792)
        if(s.nyc?.id==='D40'&&c.line.code==='NYCQ'&&delta*c.dir<0)return Math.abs(delta)<(keep?790:720)
        return delta>=(keep?-340:-290)&&delta<(keep?740:680)
      }
      for(const [i,b] of this.stations)if(!inView(b.st,true)){b.dispose();this.stations.delete(i)}
      for(const s of c.scenery)if(inView(s)&&!this.stations.has(s.index)){
        const station=new Station(c,this.kit,s,this.net,this.scene,this.renderer,
          this.loaded?group=>{this.film.prepare(this.scene,this.camera,group)}:undefined)
        this.stations.set(s.index,station)
      }
    }
    this.traffic?.update(d,this.sim.elapsed,!!this.sim.cityHall)
    this.avenues?.update(d,this.sim.elapsed)
    this.parallel?.update(d,this.sim.elapsed)
    const walking=this.canWalk?this.sim.current:undefined
    const hub=walking?this.stations.get(walking.index)?.nyc?.times?.state:undefined
    this.adjacent?.update(d,this.sim.elapsed,walking,this.platformEye?.height,hub)
    if(this.traffic)this.finishTrain(this.traffic.consist)
    this.adjacent?.eachTrain(t=>this.finishTrain(t))
    let budget=true
    for(const s of this.stations.values()){
      if(s.pending){
        const immediate=!this.loaded||s.st.d-d<435
        if(budget||immediate){s.prepare(immediate);budget=false}
      }
      if(!s.pending){
        if(this.sim.cityHall?.station===s.st)s.openCityHall()
        const {index}=s.st,here=index===this.sim.current.index
        const present=here&&this.sim.stopped
        const calls=this.adjacent?.arrivals(s.st,present,this.traffic?.stoppedAt(index)??false,counterService(c))
        const back=this.sim.cityHall?.station===s.st&&this.sim.current===this.sim.final
        s.update(here?this.sim.doors:0,back?this.sim.doors:this.traffic?.doorAt(index),this.sim.elapsed,present,
          this.adjacent?.doorAt(index)??(s.st.nyc?.id==='635'?this.parallel?.doors:0),
          this.adjacent?.returnDoor(index),calls)
      }
    }
    const eye=this.mode==='platform'?this.platformEye:undefined,stop=walking?.nyc
    const archer=eye&&stop&&walking&&archerDaylight(stop.id,stop.level,(walking.d-eye.d)*c.dir,eye.height??0)
    for(const site of this.stations.values())if(site.street)
      site.street.group.visible=site.st===walking&&!!archer?.sky
    this.city?.update(d,this.day,this.sim.elapsed,!!(archer?.sky||hubDaylight(hub,eye)?.sky),enclosedHub(hub),!this.loaded)
    this.rivers.update(d,this.sim.elapsed,this.day)
  }
  private locate(){
    const sim=this.sim,c=this.course,d=sim.position,t=this.train
    const centres=c.carCentres(d),front=centres[0]+t.length/2
    this.front=front
    this.carPositions=centres
    const moving=Math.min(1,sim.speed*.12),time=sim.elapsed
    const strength=prefs.shake?moving:0
    for(let i=0;i<t.cars.length;i++){
      const car=t.cars[i],pos=centres[i],p=c.coach(pos)
      car.visible=this.contacts[i].visible=sim.trainVisible
      const yaw=p.yaw
      const sway=strength*(Math.sin((time+i*.3)*4.7)*.003+Math.sin(pos*.59)*.0019+Math.sin(pos*.32)*.0015)
      const cant=clamp(c.curvature(pos)*sim.speed**2*.014,-.036,.036)
      car.position.set(p.x,p.y+Math.cos(pos*3.87)*strength*.0017,p.z)
      car.rotation.set(p.pitch+strength*Math.sin(time*3.8)*.0008,yaw,sway-cant,'YXZ')
      t.placeTrucks?.(i,pos,u=>c.frame(u))
      const contact=this.contacts[i]
      contact.position.copy(car.position);contact.position.y+=.034
      contact.rotation.set(p.pitch-PI/2,yaw,0,'YXZ')
    }
    t.update(sim.velocity,sim.notch,sim.left,sim.right,time,sim.stopped||sim.onFoot?sim.current.stop.name:sim.target.stop.name,sim.stopped,sim.lineSpeed)
    const a=t.cars[this.listenerCar]
    const camera=this.camera,mode=this.mode
    if(this.kit)this.kit.cameraSpeed.value=mode==='platform'?0:sim.speed
    const small=Math.max(0,1.28-camera.aspect)
    // Reserve more depth precision for the skyline through a long lens.
    // Keep the near plane close in the saloon, tunnels and normal walking.
    const longLens=c.line.nyc&&(mode==='platform'||mode==='window')
    camera.near=longLens&&c.nearest(d).outside?
      mix(.035,mode==='window'?.123:.205,smoothstep(mode==='window'?29:8,42,-this.fov)):.035
    const shot=mode==='platform'&&sim.cityHall?cityHallView(sim.cityHall,this.hallView):undefined
    const windowAngle=mode==='window'&&sim.cityHall?(this.plaqueWindow?7:13):0
    if(shot&&shot.tilt===PI/2){
      // Frame the overhead glass on the short dimension, including
      // portrait phones. Leave room for the low landscape control bar.
      const fov=clamp(shot.fov+this.fov+(camera.aspect>2?6:0),14,102)
      camera.fov=Math.min(136,360/PI*Math.atan(Math.tan(fov*PI/360)/Math.min(1,camera.aspect)))
    }else{
      camera.fov=clamp((shot?.fov??viewSettings[mode])+this.fov+windowAngle+small*17,longLens?(mode==='window'?10:14):25,92)
    }
    camera.updateProjectionMatrix()
    const face=sim.stopped?sim.current.side:mix(sim.current.side,sim.target.side,smoothstep(.24,.76,sim.progress))
    const turn=this.rot.x
    const tilt=this.rot.y
    if(shot){
      this.eyeDistance=shot.d
      const p=c.place(shot.d,shot.x,shot.y)
      camera.position.set(p.x,p.y,p.z)
      camera.rotation.set(clamp(tilt+shot.tilt,-PI/2,PI/2),p.yaw+turn+shot.yaw,0,'YXZ')
      return
    }
    // Hold the platform camera in the station as the train departs.
    // Between stations the same view follows the train from the exterior.
    if(mode==='platform'){
      const st=sim.onFoot?sim.current:c.nearest(d)
      if(st.nyc&&(sim.onFoot||Math.abs(d-st.d)<st.half+65)){
        if(this.platformEye?.index!==st.index){
          const station=this.stations.get(st.index)
          this.platformEye=sim.onFoot&&station?landing(station):station?.nyc?.spawn()??platformStart(st)
        }
        const eye=this.platformEye
        const hub=this.stations.get(st.index)?.nyc?.times
        this.eyeDistance=hub?st.d:eye.d
        const height=section(st).site.floor+1.61+(eye.height??0)
        const p=hub?.view(eye.d,eye.x,eye.height??0)??
          (archerStop(st.nyc?.id)?archerPlace(c,st.d,eye.d,eye.x,height):c.place(eye.d,eye.x,height))
        camera.position.set(p.x,p.y,p.z)
        camera.rotation.set(tilt+eye.pitch,p.yaw+turn+eye.yaw,0,'YXZ')
        return
      }
    }
    if(mode==='exterior'||mode==='platform'){
      const {x,d:pd,height}=exterior(c,front,face,turn,tilt,small)
      let delta=x
      if(c.line.nyc){
        const axis=c.frame(pd)
        const clear=(train:Train)=>{
          const safe=clearPassingCars(axis,x,height,train)
          if(Math.abs(safe)<Math.abs(delta))delta=safe
        }
        if(this.traffic)clear(this.traffic.consist)
        this.adjacent?.eachTrain(clear)
      }
      this.eyeDistance=pd
      const p=c.place(pd,delta,height)
      this.point.set(p.x,p.y,p.z)
      const a=c.place(front-1.62,delta*.24,t.height*.5+tilt*.9)
      this.focus.set(a.x,a.y,a.z)
      camera.position.copy(this.point);camera.up.copy(worldUp);camera.lookAt(this.focus)
    }else{
      let yaw=0,pitch=0
      if(mode==='cab'){this.point.copy(t.cab);pitch=-.127}
      if(mode==='front'){this.point.set(0,t.floor+1.36,-t.length/2-.22);pitch=-.046}
      const layout=t.layout[this.listenerCar]
      if(mode==='passenger'){
        this.point.copy(t.passenger);pitch=-.089
        if(this.sitting){
          const seatDoors=this.aimSide<0?layout.right:layout.left
          const bay=(seatDoors[1]+seatDoors[2])/2
          if(t.length>22){
            // The middle pair on a 75 ft car faces down the track. Sit
            // on its forward-facing aisle seat, clear of the back divider.
            this.point.set(-this.aimSide*(t.width/2-.782),t.floor+1.13,bay-.23)
            yaw=-this.aimSide*.15
          }else{
            this.point.set(-this.aimSide*(t.width/2-.432),t.floor+1.13,bay+.47)
            yaw=-this.aimSide*1.16
          }
          pitch=-.012
        }
      }
      if(mode==='window'){
        // Look through the large pane below the drop sash on both IRT
        // stocks. The name arch is well above the rider's eye level.
        if(this.plaqueWindow)this.point.set(-1.05,t.floor+.97,0)
        else this.point.set((sim.cityHall?.945:.12)*this.aimSide,t.floor+(sim.cityHall?1.263:this.windowHeight),0)
        yaw=this.windowYaw
        pitch=this.plaqueWindow?.6:sim.cityHall?.108:-.04
      }
      if(this.riding&&!this.sitting){
        this.point.z=this.walkZ??this.standingPosition()
        this.point.x+=this.seat
        if(sim.cityHall&&mode==='window')this.point.x=clamp(this.point.x,-1.05,1.03)
        // Ease the eye into the clear strip between the R211T end cabinets.
        // Retain the player's lateral offset when they exit the passage.
        if(t.openGangway){
          const edge=t.length/2-Math.abs(this.point.z)
          const limit=.446+.36*smoothstep(1.10,1.73,edge)
          this.point.x=clamp(this.point.x,-limit,limit)
        }
      }
      this.eyeDistance=centres[this.listenerCar]-this.point.z
      camera.position.copy(this.point).applyQuaternion(a.quaternion).add(a.position)
      camera.quaternion.copy(a.quaternion)
      if(t.openGangway&&this.riding&&!this.sitting)blendPassage(t,this.car,this.point,camera,this.focus)
      camera.rotateY(yaw+turn)
      camera.rotateX(clamp(pitch+tilt-.0015*sim.accel,-1.46,1.46))
    }
  }
  private interiorLight(station:number){
    // Keep the point light in the scene so switching cameras doesn't
    // recompile shaders. The cab instruments have their own lit materials.
    if(this.mode==='cab'){
      this.bounce.intensity=0
      return
    }
    const car=this.train.cars[this.listenerCar]
    const profile=saloonLighting(this.course.line.train.series)
    this.bounce.color.fromArray(profile.tint)
    if(this.riding){
      // The baked strip lighting supplies the diffuse wash along the car.
      // Place the soft overhead fill just above the liner so it lights the
      // seats and fittings without a bright spot on the ceiling itself.
      this.bounce.position.set(0,this.train.floor+2.28,0).applyQuaternion(car.quaternion).add(car.position)
      this.bounce.intensity=profile.fill*.16
    }else{
      this.bounce.position.copy(car.position).y+=this.train.floor+1.82
      this.bounce.intensity=profile.fill*(.39+.36*station)
    }
  }
  private lights(probes=true){
    const sim=this.sim,c=this.course,head=this.front
    const camd=this.eyeDistance
    groveDetail(this.kit,this.camera.position)
    if(c.line.nyc)for(const [i,b] of this.track){
      const distance=Math.abs((i+.5)*len-camd)
      railDetail(b,distance<len*.5+35)
      treeDetail(b,distance)
    }
    const s=c.nearestScenery(camd),pt=c.frame(camd)
    const underground=c.tunnel(camd)
    const loop=sim.cityHall,room=loop?.room(camd)
    const bounds=room??(s.nyc?section(s):{a:s.d-s.half,z:s.d+s.half})
    const walk=!loop&&this.mode==='platform'&&this.platformEye?.index===s.index?this.platformEye:undefined
    // The public shuttle concourses continue well beyond the last car,
    // including the old express road now used to walk to Bryant Park.
    const hub=walk&&this.stations.get(s.index)?.nyc?.times
    const archer=walk&&s.nyc&&archerDaylight(s.nyc.id,s.nyc.level,(s.d-walk.d)*c.dir,walk.height??0)
    const shuttleHall=walk&&(hub||archer||s.nyc?.id==='901'||s.nyc?.id==='902')
    const distanceToPlatform=Math.max(bounds.a-camd,camd-bounds.z)
    const station=shuttleHall?1:1-smoothstep(-2,19,distanceToPlatform)
    const sun=this.sunClock.sample(prefs.light,sim.elapsed)
    medianDaylight(this.kit,sun)
    const rooms=loop&&this.stations.get(loop.station.index)?.cityHall
    if(loop&&rooms&&!this.hallLight)this.hallLight=new CityHallDaylight(loop,this.kit,this.train,rooms)
    const glassLight=this.hallLight?.update(sun,this.train,this.carPositions[0])??1
    const light=sun.skyLight,twilight=sun.twilight
    // Camera-relative grading also follows a rear passenger still in the
    // tunnel when the cab has already emerged. The sky can be visible long
    // before direct sun reaches the current eye position.
    let outside=underground?0:1,sky=outside
    const ahead=aerial.aerialAhead.value,behind=aerial.aerialBehind.value,inward=aerial.aerialInward.value
    ahead.w=behind.w=inward.w=0
    let entry=0
    const link=archer||hubDaylight(hub?.state,walk)
    if(link){
      outside=link.outside;sky=link.sky
    }else if(s.nyc?.id==='L20'&&walk){
      // Wilson Avenue has daylight above the enclosed Manhattan-bound track.
      const h=(s.nyc.level==='upper'?5.7:0)+(walk.height??0)
      outside=smoothstep(2.1,5.55,h)
      sky=smoothstep(.5,2.4,h)
    }else for(const gate of this.portals){
      const ray=(camd-gate.at)*gate.out
      if(Math.abs(ray)>=railReach)continue
      if(ray>=-19&&ray<=17)outside=smoothstep(-19,17,ray)
      // Keep the far bore in shadow through the entire exposure change.
      if(ray>-48&&gate.mouth){
        entry=smoothstep(-48,-19,ray)*(1-smoothstep(145,railReach,ray))
        aerial.aerialMouth.value.copy(gate.mouth)
        inward.set(-gate.plane.x,-gate.plane.y,gate.halfHeight,0)
      }
      if(ray>=17)continue
      const weight=smoothstep(-railReach,-90,ray),plane=gate.out>0?ahead:behind
      if(weight>plane.w)plane.set(gate.plane.x,gate.plane.y,gate.plane.z,weight)
      sky=Math.max(sky,weight)
    }
    this.horizon.copy(night).lerp(skyBlue,light).lerp(dusk,twilight)
    aerial.aerialOutside.value=outside
    this.sky?.update(sun,this.horizon,sky,sim.elapsed)
    const sunlitView=outside>.5&&this.film.colorSpace==='HDR'
    if(sunlitView&&sky===1){
      const angularChange=1-this.probeSun.x*sun.x-this.probeSun.y*sun.y-this.probeSun.z*sun.z
      // Reserve a fresh probe for appreciable changes in brightness or
      // sun direction. The visible sky and shadows still advance each second.
      if(Math.abs(this.probeLight-light)>.12||Math.abs(this.probeTwilight-twilight)>.18||(light>.02&&angularChange>.012)){
        this.daylightEnv?.dispose()
        this.daylightEnv=this.pmrem!.fromScene(this.sunlightScene,0,.1,10)
        this.probeSun.set(sun.x,sun.y,sun.z)
        this.probeLight=light;this.probeTwilight=twilight
      }
    }
    // The radiance probe above sees unobstructed sky.
    inward.w=entry
    const environment=sunlitView&&this.daylightEnv?this.daylightEnv:this.env!
    this.rivers.setSky(sunlitView?this.daylightEnv?.texture:undefined)
    this.scene.environment=environment.texture
    this.scene.environmentRotation.y=environment===this.daylightEnv?0:pt.yaw+PI*.25
    // Outdoor platforms receive sunlight and platform lamps independently.
    const indoor=station*(1-outside)
    // Diffuse city light stays visible on the shaded side of an elevated
    // train after dusk. Keep the unlit tunnels independent of this floor.
    const exteriorLight=outside*(.21+.79*light)
    this.scene.environmentIntensity=.065+.285*indoor+(this.daylightEnv?.45:.17)*exteriorLight
    const gallery=s.nyc?.id==='635'?smoothstep(0,3.8,walk?.height??0):0
    this.ambient.intensity=.091+(.58+.168*gallery)*indoor+(1.31-.19*twilight)*exteriorLight
    this.ambient.color.set(0xe1edff).lerp(skylight,outside).lerp(moonlit,outside*(1-light)*.74)
    this.ambient.groundColor.set(0x887568).lerp(pavement,outside).lerp(sunset,twilight*outside*.56)
    this.sunDir.set(sun.x,Math.max(.035,sun.y),sun.z).normalize()
    aimSun(this.direct,this.camera,pt,this.sunDir,outside)
    this.direct.intensity=.05*(1-outside)+1.42*indoor+4.48*sun.direct*outside
    this.direct.color.copy(sunlit).lerp(sunset,1-smoothstep(1,23,sun.elevation))
    this.direct.color.lerp(insideLight,1-outside)
    if(room?.old){
      this.direct.color.lerp(sunlit,station)
      this.direct.intensity*=1-.66*station
      this.ambient.color.lerp(sunlit,.32*station)
    }
    // The shadow of a light this dim (the tunnel's 0.05) is below what the eye can tell, and
    // its filter is the dearest part of the lit pass: fade it out rather than switch it.
    const sunShadow=smoothstep(.05,.16,this.direct.intensity)
    this.direct.shadow.intensity=sunShadow
    this.direct.shadow.autoUpdate=!this.direct.shadow.map||sunShadow>0
    // The directional lamp in a tunnel is artificial. Bring in the
    // wider outdoor shadows only as that light turns towards the sun.
    const exterior=smoothstep(.62,.98,outside)
    const daylight=prefs.quality==='low'?0:exterior
    // Fittings a few centimetres proud of the cab wall need a finer sun map.
    const car=this.train.cars[this.listenerCar]
    const nearCar=car&&insideCar(car,this.camera.position,this.train)?car:undefined
    const nearStrength=daylight*smoothstep(0,.15,sun.direct)
    nearSun.update(this.renderer,nearCar,this.camera.position,this.sunDir,nearStrength,prefs.quality==='high')
    // What the lit shader needs compiled in right now (see lit-variants.ts): the cabin sun map
    // only in a car in sunlight, the structure and street light terms only where some of that
    // light can reach the eye. A portal within 350 m asks for everything.
    this.litWant={near:!!nearCar&&nearStrength>0,structure:exterior>0,soon:this.portals.some(g=>Math.abs(camd-g.at)<350)}
    // Outdoor fixtures stay on in daylight but vanish beside the sun: ~10% by day, full from
    // dusk (earlier than street lamps, as canopies shade the platform). Enclosed views keep 1.
    this.kit.fixtures(mix(1,.1+.9*smoothstep(.1,.6,sun.windows),outside),this.horizon)
    this.kit.structureLight?.fixtures.update(this.camera.position,sun.windows*exterior,prefs.quality==='low')
    const strength=mix(UNDERGROUND_STRENGTH,smoothstep(.1,.6,sun.windows),outside)
    this.spillBuffer.length=0
    // Strength 0 (daytime outdoors) skips the packing: the shader count is zeroed by update.
    if(strength>0){
      this.spillTrain(this.train)
      if(this.traffic)this.spillTrain(this.traffic.consist)
      if(this.parallel)this.spillTrain(this.parallel.consist)
      this.adjacent?.eachTrain(this.spillTrain)
    }
    windowSpill.update(this.spillBuffer,this.camera.position,strength,prefs.quality!=='low',this.camera)
    const adaptScale=prefs.quality==='auto'?this.resolution.scale:prefs.quality==='high'?(this.highAdapt?.scale??1):1
    this.kit.structureLight?.update(this.renderer,this.scene,this.camera.position,this.sunDir,
      daylight*smoothstep(0,.15,sun.direct),useAmbientOcclusion(prefs,adaptScale)?daylight*light:0,
      prefs.quality==='high',exterior)
    const luminaire=(light:T.SpotLight,start:number,end:number,sy:number,ey:number)=>{
      const a=c.frame(start),b=c.frame(end)
      light.position.set(a.x,a.y+sy,a.z);light.target.position.set(b.x,b.y+ey,b.z)
    }
    luminaire(this.lamp,head+.33,head+29,this.train.floor+.37,.83)
    luminaire(this.fill,head+.53,head+12,1.37,.67)
    const away=sim.onFoot&&!sim.trainVisible
    this.lamp.intensity=away?0:mix(132-74*station,124*sun.windows,outside)
    this.fill.intensity=away?0:mix(63-26*station,51*sun.windows,outside)
    softLight(this.lamp,1.3)
    this.lamp.shadow.autoUpdate=!this.lamp.shadow.map||this.lamp.intensity>0
    // In a transfer hall camd stays at the station centre for streaming.
    // Use the actual walk distance to select fixed ceiling fixtures there.
    const lampD=walk?.d??camd
    const upstairs=loop&&this.mode==='platform'&&cityHallView(loop,this.hallView).x>8
    const m=Math.floor((lampD-1.25)/7.5)
    for(let i=0;i<this.dots.length;i++){
      const light=this.dots[i],n=m+i-1
      const dist=n*7.5+1.25
      if(loop&&room?.old&&room.clearance<10){
        const q=cityHallFixture(loop,lampD,i,upstairs),p=c.place(q.d,q.x,q.y)
        light.position.set(p.x,p.y,p.z)
        light.color.set(q.color)
        light.intensity=q.power*((upstairs?i===0:i===2)?glassLight:1)
        continue
      }
      const at=hub?s:c.nearestScenery(dist)
      const near=loop?.room(dist)
      const inStation=near?near.clearance<=0:at.nyc?shuttleHall&&at===s||dist>=section(at).a&&dist<=section(at).z:Math.abs(at.d-dist)<at.half
      const side=n%2===0?-1:1
      const fitting=loop&&dist>loop.edge&&dist<loop.exit?{x:side*1.97,y:2.91,color:0xffd59d}:
        at.nyc&&!inStation&&c.tunnel(dist)?runningLight(c,dist,n):undefined
      const x=at.nyc?(inStation?at.side*(at.edge+(n%2?.61:Math.min(3.1,at.width!*.52))):fitting?.x??side*1.7):
        inStation?(n%2===0?at.side*2.16:-at.side*1.18):side*(isTube(c,dist)?1.94:side>0?gapAt(c,dist)+1.93:1.94)
      // Continue the platform rows across wide concourses. Recycle each
      // light only after it has faded out in both neighbouring rows.
      const offset=walk&&inStation?walk.x-x:0
      const row=12*Math.round(offset/12)
      const height=walk&&inStation?walk.height??0:0
      const pos=hub?.point(dist,x+row,2.75+height)??c.place(fitting?.d??dist,x+row,inStation?3.98+height:fitting?.y??2.55)
      light.color.set(inStation?n%2?0xecf5ff:0xffedcb:fitting?.color??tunnelLight(n))
      light.position.set(pos.x,pos.y,pos.z)
      const power=link?mix(1,.13+.54*sun.windows,outside):
        (hub?underground:c.tunnel(dist))?1:!at.nyc?.42:inStation?.13+.54*sun.windows:0
      const fade=(1-smoothstep(9,15,Math.abs(dist-lampD)))*(1-smoothstep(4,6,Math.abs(offset-row)))
      light.intensity=(inStation?(at.nyc?24:17.8):fitting?fitting.intensity??5.8:3.1)*power*fade
    }
    // Spread the saloon fill over the aisle. Other views reuse this lamp
    // for more localized light, including headlamp spill in chase view.
    this.bounce.decay=this.riding?.5:1.96
    if(this.mode==='platform'&&s.nyc&&station>.1){
      // Diffuse fill keeps the platform legible without a reflection of
      // an invisible lamp travelling above the viewer.
      this.bounce.intensity=0
      this.ambient.intensity+=.18*station
    }else if(this.mode==='exterior'){
      const p=c.place(head+2.4,0,.41)
      this.bounce.position.set(p.x,p.y,p.z)
      this.bounce.color.set(0xffebd3)
      this.bounce.intensity=1.18*(1-.75*station)*(1-light*outside)
    }else this.interiorLight(station)
    this.fog.color.copy(dark).lerp(inside,station*.65)
    // The Astoria bridge towers stand beyond 1 km. Keep the air clear
    // enough for them while retaining the rapid falloff inside tunnels.
    const haze=c.line.nyc?mix(.00056,.00037,light)+twilight*.00008:mix(.00185,.00121,light)+twilight*.00019
    const tunnel=c.line.nyc?.025:.0175
    let clear=station
    // From the last car length at the platform a forward-facing eye
    // already looks into the bore. Side views keep the station's reach.
    if(c.line.nyc&&underground&&(this.mode==='cab'||this.mode==='front')){
      const forward=smoothstep(.28,.91,Math.cos(this.rot.x))
      clear*=1.-forward*(1.-smoothstep(4,55,bounds.z-camd))
    }
    this.fog.density=mix(mix(tunnel,stationFogDensity,clear),haze,outside)
    // Station lamps also reach the cab only through its windows, so keep part
    // of the aperture term underground. Tunnel ambient is too dim to matter.
    cabOpenSky.value=mix(.8,1,outside)
    // Dust hangs in every underground space: thickest in the bore, thinner in halls.
    // The City Hall loop is underground wherever its room model reports a room.
    this.dustTier=dustTier(prefs.quality,mobile,adaptScale)
    this.dust=dustDensity({underground:underground||!!room,outside,station})
    if(this.dustFlag!==null)(globalThis as {__dust?:number}).__dust=this.dust
    if(this.dustFlag==='0')this.dust=0
    aerial.aerialDust.value=hazeCoefficient(this.dust)
    // Unlit bores scatter far less light than lit station halls: keep the far bore dark.
    aerial.aerialDustColor.value.copy(this.fog.color).lerp(sunWhite,.35).multiplyScalar(1.2*mix(DUST_BORE_LIGHT,1,station))
    // Put the ambient part of the haze in the fog colour shared by the
    // tunnel and the clear background. Only local light varies with depth.
    const ambient=this.dustFlag==='0'?0:mix(.048,.10,station)
    this.fog.color.lerp(aerial.aerialDustColor.value,ambient)
    aerial.aerialBore.value.copy(this.fog.color)
    // At a portal the two sides keep distinct fog colours. In a stairwell
    // or concourse the entire view follows the pedestrian's daylight ramp.
    if(ahead.w||behind.w)aerial.aerialHorizon.value.copy(this.horizon)
    else{
      this.fog.color.lerp(this.horizon,outside)
      aerial.aerialHorizon.value.copy(this.fog.color)
    }
    aerial.aerialSigma.value=haze*.6
    aerial.aerialSun.value.set(sun.x,sun.y,sun.z)
    aerial.aerialSunColor.value.setRGB(1,.39,.145).lerp(sunWhite,smoothstep(.04,.47,sun.y)).multiplyScalar(sun.direct)
    // Keep the rail heads visible past the extinction of the concrete.
    // Restore the skyline frustum before the first glimpse of daylight.
    const enclosed=c.line.nyc&&(underground||link!==undefined)&&sky===0&&outside===0
    const range=enclosed?Math.max(railReach,Math.ceil(3.05/this.fog.density)):this.openRange
    this.scene.background=enclosed?this.fog.color:dark
    if(this.camera.far!==range){
      this.camera.far=range
      this.camera.updateProjectionMatrix()
    }
    this.film.exposure=mix(.94-.17*station,mix(1.05,1.62,light),outside)
    // Metering may lift exposure only while the sky is lit; night stays dark.
    this.film.lift=outside*light
    this.film.dust=this.dustTier.halo?haloGain(this.dust):1
    // Headlight cone, plus the oculus shaft while the loop room is lit by direct sun.
    const shaft=room&&this.hallLight?hallSun(sun).shaft:0
    if(this.dustTier.beam&&this.dust>0){
      beamFrame.density=this.dust;beamFrame.spot=this.lamp
      if(shaft>.001){
        shaftFrame.pos=this.hallLight!.crown;shaftFrame.slope=this.hallLight!.slope
        shaftFrame.color=shaftTint.copy(sunWhite).multiplyScalar(SHAFT_LIGHT*shaft)
        beamFrame.shaft=shaftFrame
      }else beamFrame.shaft=undefined
      this.film.beam(beamFrame)
    }else this.film.beam(null)
    // On a mid-line start, warm the first cube face pipeline with the
    // already-built station during loading. A different sample count on
    // the cube can force the driver to compile again on first draw.
    const warm=!this.loaded&&this.stations.has(s.index)
    if(probes&&(warm||station>.02||distanceToPlatform<39)&&prefs.quality!=='low'&&this.film.colorSpace==='HDR'&&
      (s.outside?outside>.95:outside<.15)){
      const changed=Math.abs(light-this.stationLight)>.22||light>.02&&this.stationSun.dot(this.sunDir)<.974
      const probeIndex=room?.old?c.stations.length:s.index
      const probeD=room?.old?(room.a+room.z)/2:s.d
      if(this.reflectionAt!==probeIndex||s.outside&&changed){
        if(this.captureEnvironment(probeIndex,probeD,s.outside)){
          this.reflectionAt=probeIndex
          this.stationLight=light
          this.stationSun.copy(this.sunDir)
        }
      }else this.probe.reset()
      if(this.reflectionAt===probeIndex&&this.localEnv&&station>.02){
        const blend=smoothstep(.02,.96,station)
        this.scene.environment=this.film.blendProbe(environment,this.localEnv,blend,this.scene.environmentRotation.y)
        this.scene.environmentRotation.y=0
        this.scene.environmentIntensity=mix(this.scene.environmentIntensity,.16+.52*station,blend)
      }
    }else this.probe.reset()
  }
  /** A train-free radiance probe so the actual lights and coloured walls of a
   * station are present in the polished paint, steel and cab windows. */
  private captureEnvironment(index:number,d:number,outside:boolean){
    const at=this.course.frame(d)
    const objects=[...this.train.cars,...this.contacts,...(this.commuters?[this.commuters.models.group]:[]),...(this.traffic?.cars??[]),
      ...(this.parallel?.cars??[]),...(this.adjacent?.cars??[]),this.motes.points]
    const flags=objects.map(o=>o.visible)
    objects.forEach(o=>o.visible=false)
    // Zero power, not visibility. Removing a lamp changes the compiled
    // shader's light count and can force a synchronous driver compilation
    // in the very first reflection face as the train enters each station.
    const localLights=[this.bounce,this.fill,this.lamp,...(this.traffic?[this.traffic.light]:[])]
    const power=localLights.map(light=>light.intensity)
    for(const light of localLights)light.intensity=0
    const shadows=this.renderer.shadowMap.autoUpdate
    const ambient=this.ambient.intensity,direct=this.direct.intensity
    if(!outside){
      // The car may still be in the unlit approach tunnel.
      this.ambient.intensity=.67;this.direct.intensity=1.47
    }
    this.renderer.shadowMap.autoUpdate=false
    if(!this.loaded)this.renderer.shadowMap.needsUpdate=true
    try{
      const texture=this.probe.step(this.renderer,this.scene,index,at,!this.loaded)
      if(!texture)return false
      this.localEnv=this.pmrem!.fromCubemap(texture,this.localEnv)
      this.film.invalidateProbe()
      return true
    }finally{
      this.ambient.intensity=ambient;this.direct.intensity=direct
      this.renderer.shadowMap.autoUpdate=shadows
      objects.forEach((o,i)=>o.visible=flags[i])
      localLights.forEach((light,i)=>light.intensity=power[i])
    }
  }
  private updateCommuters(){
    this.commuters?.update(this.sim,this.camera,this.stations.values(),this.sunClock.timestamp,
      this.train.cars[0].parent?this.train:undefined,this.traffic,this.adjacent,this.parallel,this.rivers.ferries)
  }
  private updateReflections(){
    const skyline=this.city
    const enabled=prefs.quality!=='low'&&(prefs.quality==='high'||this.resolution.scale>.71)
    this.film.screenReflections=enabled&&!!this.course.line.nyc&&this.mode!=='cab'&&this.mode!=='front'
    const city=enabled&&skyline instanceof NYCSkyline&&!this.course.tunnel(this.eyeDistance)?skyline.reflection:undefined
    const crossing=this.rivers.reflect(this.renderer,this.camera,city)
    this.carReflection.reset();this.endReflection.reset()
    if(!enabled||!this.course.line.nyc||this.riding)return
    const external=this.mode==='exterior'||this.mode==='platform'
    const objects:T.Object3D[]=[]
    const d=this.eyeDistance,at=this.course.nearestScenery(d)
    const station=this.stations.get(at.index)
    const platform=station&&!station.pending&&(!!this.sim.cityHall||Math.abs(at.d-d)<at.half+55)?station.batch.group:undefined
    if(platform?.visible)objects.push(platform)
    if(station?.cityHall)for(const b of Object.values(station.cityHall))if(b.group.visible)objects.push(b.group)
    const atBridge=this.sim.cityHall&&d>this.sim.cityHall.exit?at.d:d
    for(const [i,b] of this.track)if(b.group.visible&&Math.abs((i+.5)*len-atBridge)<len*.5+47)objects.push(b.group)
    if(this.sky)objects.push(this.sky.mesh)
    if(city&&skyline instanceof NYCSkyline)skyline.reflectionScenery(objects)
    if(crossing&&external)objects.push(crossing.water,crossing.terrain)
    if(this.commuters&&station)objects.push(this.commuters.models.group)
    const high=prefs.quality==='high'
    const trains=[this.train]
    if(this.traffic)trains.push(this.traffic.consist)
    this.adjacent?.eachTrain(t=>trains.push(t))
    const subject=this.mode==='platform'?viewedTrain(this.camera,trains):this.train
    const addCars=(train:Train)=>{
      for(const car of train.cars)if(car.visible&&car.position.distanceToSquared(this.camera.position)<24*24)objects.push(car)
    }
    for(const train of trains)if(train!==subject)addCars(train)
    if(external&&subject)reflectTrain(this.carReflection,this.endReflection,this.renderer,this.camera,this.scene,objects,subject,high?768:512,city)
    // Use the walking surface under the observer at a platform, or
    // follow the grade of the running rail from the driver's position.
    const walking=this.mode==='platform'&&this.platformEye?.index===at.index&&platform
    if(external&&(!walking||!polishedFloor(walking,this.camera.position.y-1.61)))return
    const p=this.course.frame(d),normal=this.groundNormal
    let height:number
    if(walking){
      normal.copy(worldUp)
      height=this.camera.position.y-1.61
      if(subject)addCars(subject)
    }else{
      const slope=Math.tan(p.pitch)
      normal.set(-slope*p.dx,1,-slope*p.dz).normalize()
      height=p.x*normal.x+p.y*normal.y+p.z*normal.z
    }
    this.kit.groundReflection.capture(this.renderer,this.camera,this.scene,objects,normal,height,high?512:320,city)
  }
  // No sightline crosses the full turn. Hide the connected Chambers
  // Street complex, other trains and their reflections behind the bore.
  // Use the eye position, which can be a whole train away from the cab.
  private loopVisibility(){
    const loop=this.course.cityHall
    if(!loop)return
    const parts=this.stations.get(loop.station.index)?.cityHall
    if(!parts)return
    const d=this.eyeDistance,active=this.sim.cityHall
    parts.stair.group.visible=parts.chamber.group.visible=!!active&&d>loop.start-68&&d<loop.finish+68
    parts.approach.group.visible=!active||d<loop.start+68||d>loop.exit-128
    parts.returning.group.visible=!active||d>loop.finish-68||d<loop.edge+86
    if(!active||d<loop.edge+86||d>loop.exit-128)return
    const hidden:T.Object3D[]=[]
    const hide=(q:T.Object3D)=>{if(q.visible){hidden.push(q);q.visible=false}}
    for(const b of this.track.values())hide(b.group)
    for(const s of this.stations.values()){hide(s.batch.group);hide(s.steps.group)}
    for(const car of this.traffic?.cars??[])hide(car)
    for(const car of this.adjacent?.cars??[])hide(car)
    // At a 45 m radius, a chord joining two cars 65 m apart passes
    // through solid masonry. Allow extra distance beyond the bend.
    const sight=d>=loop.start-8&&d<=loop.finish+8?66:122
    for(let i=0;i<this.carPositions.length;i++){
      if(Math.abs(this.carPositions[i]-d)<sight)continue
      hide(this.train.cars[i]);hide(this.contacts[i])
    }
    return hidden
  }
  render(now=performance.now()){
    if(!this.loaded||this.closed)return
    if(prefs.quality==='auto'?this.resolution.sample(now):prefs.quality==='high'&&this.highAdapt.sample(now))this.resize()
    this.kit.groundReflection.reset()
    this.advance();this.locate()
    const hidden=this.loopVisibility()
    try{this.draw()}finally{if(hidden)for(const o of hidden)o.visible=true}
  }
  private litVariants(){
    this.variants??=new LitVariants(this.renderer,this.scene,run=>this.film.compileOnMain(run),()=>{
      const list=this.renderer.renderLists.get(this.scene,0)
      return [...list.opaque,...list.transmissive,...list.transparent]
    })
    // The headlamp pair (and the lamp's shadow pass), the saloon fill and the platform lamps
    // each go dark together. The other train's headlight comes and goes with traffic: leave it.
    this.variants.update(performance.now(),this.camera,this.litGroups??=[[this.lamp,this.fill],[this.bounce],this.dots],this.litWant)
  }
  private collectSSR(){
    const list=this.ssrReceivers
    list.length=0
    if(!this.film.screenReflections)return list
    for(const s of this.stations.values())if(!s.pending&&s.group.visible)list.push(s.group)
    const eye=this.camera.position
    const addCars=(cars?:T.Group[])=>{
      if(!cars)return
      for(const car of cars)if(car.visible&&car.parent&&car.position.distanceToSquared(eye)<28*28)list.push(car)
    }
    addCars(this.train.cars)
    addCars(this.traffic?.cars)
    addCars(this.parallel?.cars)
    addCars(this.adjacent?.cars)
    return list
  }
  private draw(){
    this.train.updateDetail(this.camera.position)
    this.traffic?.updateDetail(this.camera.position)
    this.parallel?.updateDetail(this.camera.position)
    this.adjacent?.updateDetail(this.camera.position)
    this.lights()
    this.litVariants()
    this.updateCommuters()
    const now=performance.now(),camd=this.eyeDistance,axis=this.course.frame(camd)
    this.motes.track(axis.dx,axis.dz)
    // The renderer refreshes these only inside render(): bring them current so the motes match this frame's beam.
    this.lamp.updateMatrixWorld();this.lamp.target.updateMatrixWorld()
    this.motes.update((now-this.motesAt)/1e3,this.camera,{density:this.dust,enabled:this.dustTier.motes,speed:this.sim.speed,
      wake:1-smoothstep(10,45,this.traffic?.passingGap(camd)??Infinity),spot:this.lamp})
    this.motesAt=now
    this.renderer.info.reset()
    this.updateReflections()
    const ssrReceivers=this.collectSSR()
    const loop=this.sim.cityHall
    if(loop){
      const rooms=this.stations.get(loop.station.index)?.cityHall
      if(rooms?.chamber.group.visible){
        const inside=this.mode==='platform'&&cityHallView(loop,this.hallView).x>stairHall.front
        cityHallVisibility(loop,rooms).render(this.camera,this.eyeDistance,inside,()=>this.film.render(this.scene,this.camera,ssrReceivers))
        return
      }
    }
    const origin=this.mode==='platform'&&this.platformEye&&this.stations.get(this.platformEye.index)
    // A walk through a remote concourse can put several city blocks of
    // the active railway inside the frustum, all behind solid walls. Keep
    // the linked station and its traffic. The original course, train and
    // neighbouring stations reappear when on their side of the transfer.
    // Behind two solid floors the subway trains cannot be seen from
    // the street, bus bays or railroad bridge. Keep the walking station
    // itself live, including its stairwells and moving elevator cabs.
    const upper=origin&&regoHeads[origin.st.nyc?.id??'']&&(this.platformEye?.height??0)>regoRise+.716
    const street=upper||origin&&origin.street?.group.visible
    if(origin&&(street||origin.nyc?.times&&!origin.batch.group.visible)){
      const hidden:T.Object3D[]=[]
      const hide=(q:T.Object3D)=>{if(q.visible){hidden.push(q);q.visible=false}}
      for(const b of this.track.values())hide(b.group)
      for(const s of this.stations.values())if(s!==origin){hide(s.batch.group);hide(s.steps.group)}
      for(const car of this.train.cars)hide(car)
      for(const q of this.contacts)hide(q)
      if(street){
        if(upper)hide(origin.batch.group)
        for(const train of [this.adjacent,this.parallel,this.traffic])
          if(train)for(const car of train.cars)hide(car)
        if(this.commuters)hide(this.commuters.models.group)
      }
      try{this.film.render(this.scene,this.camera,ssrReceivers)}
      finally{for(const q of hidden)q.visible=true}
    }else this.film.render(this.scene,this.camera,ssrReceivers)
  }
  private releaseCourse(){
    this.preview?.dispose()
    this.preview=undefined;this.previewFailed=undefined
    this.hallLight?.dispose();this.hallLight=undefined
    this.adjacent?.dispose();this.adjacent=undefined
    this.traffic?.dispose();this.traffic=undefined
    this.parallel?.dispose();this.parallel=undefined
    for(const contact of this.contacts)contact.removeFromParent()
    this.contacts.length=0
    this.train?.dispose()
    for(const b of this.track.values())b.dispose()
    for(const b of this.stations.values())b.dispose()
    this.track.clear();this.stations.clear()
    this.avenues?.dispose();this.avenues=undefined
    this.city?.dispose();this.city=undefined
    this.rivers.dispose()
  }
  dispose(){
    if(this.closed)return
    this.closed=true;this.variants?.dispose();this.signal.abort()
    this.releaseCourse()
    this.commuters?.dispose()
    this.fleet.dispose();this.env?.dispose();this.pmrem?.dispose()
    this.direct.shadow.dispose();this.lamp.shadow.dispose()
    this.carReflection.dispose();this.endReflection.dispose()
    this.releaseSaloonPaint()
    for(const probe of this.saloons.values())probe.dispose()
    this.probe.dispose();this.localEnv?.dispose();this.daylightEnv?.dispose();this.sunlightScene.clear();this.shadowPlane.dispose()
    this.sky?.dispose();this.motes.dispose();this.kit.dispose();this.film.dispose();this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.scene.clear()
  }
}
