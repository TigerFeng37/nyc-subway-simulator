// Project the city's measured building masses onto the smoothed train
// centreline. Ground and facade details use the same tile translated to
// the local rail frame. The source is scripts/nyc-stations/footprints.py.
import * as T from 'three'
import {streetTiles,type Tile} from '../city.ts'
import {clamp,mix,pointAt,smoothstep} from '../lines.ts'
import {atlasStops,streetElevation} from '../nyc-atlas.ts'
import {prefs} from '../preferences.ts'
import {textureAnisotropy} from '../ios.ts'
import type {Course} from '../course.ts'
import {streetHeight,spanAt,stationFront} from '../nyc-land.ts'
import {plazaClearance} from '../nyc-plaza.ts'
import {oldElClearance} from '../nyc-old-el.ts'
import {fultonReach} from '../nyc-canarsie-fork.ts'
import {yardReach} from '../nyc-canarsie-yard.ts'
import {neckSpur} from '../nyc-brighton-spur.ts'
import {manor} from '../nyc-queens-branch.ts'
import {manorParcel} from './brooklyn-manor.ts'
import {ozoneParcel} from './ozone-branch.ts'
import {coneyClear,coneyDistrict,coneyWeight} from '../nyc-coney.ts'
import {culverClearance} from './avenue-x-leads.ts'
import {junctionOrigin,junctionClear,junctionWeight} from '../nyc-broadway-junction.ts'
import {districtAt,districtClear,districtOrigins,districtWeight} from '../nyc-mixed-stations.ts'
import {section,trackOffsets} from '../union.ts'
import {facade,tower} from './cityscape.ts'
import {loadGround} from './ground-surface.ts'
import {CityHorizon} from './city-horizon.ts'
import {loadRoofscape,Roofscape} from './city-roofscape.ts'
import {CityGround,type Footprint} from './city-ground.ts'
import {curbSurvey} from './curbs.ts'
import {updateVehicleLights} from './vehicle-lights.ts'
import {updateStreetSignals} from './street-signals.ts'
import {loadParcels,streetParcels} from './city-parcels.ts'
import type {solarPosition} from './solar.ts'
import {Batch,random,tint} from './geometry.ts'
import type {Surfaces,LightMode} from './materials.ts'
import {cityLights,loadTrees,prepareStreets,roofDetail,streetFront,swayTrees} from './streetscape.ts'
import {StationViews} from './nyc-vistas.ts'
import {Architecture,mass} from './nyc-architecture.ts'
import {Canopy} from './nyc-canopy.ts'
import {building,Envelope,skin} from './nyc-envelope.ts'
import {loadMasonry} from './nyc-masonry.ts'
import {buildFrontage,frontagePlan,hasParapet,shopRow} from './nyc-frontages.ts'
import {boulevardLimits,queensCurb} from './queens-lanes.ts'
import {shopsAlongBlock} from './nyc-shops.ts'
import {prepareBays} from './nyc-bay-material.ts'
import {prepareShopSigns,shopLights} from './nyc-shop-signs.ts'
import {tankProbes,tankOnRoof,roofline,rowRoof} from './nyc-rooftops.ts'
import {roofDeck} from './roof-finish.ts'
import {house,pitchedHouse} from './nyc-houses.ts'
import {districtSize as size,districtId as cell,loadDistricts,type Districts} from './nyc-districts.ts'

const masonry=[0xd5c4a8,0xffeacc,0xdcc2af,0xfff2d7,0xd39983,0xe0b598,0xf4f2e9]
const modern=[0xced4da,0xd3cab9,0xecf0ee,0xece5d6,0xb1b7bd,0xc9d1d2]
type Fit={x:number;z:number;d:number;dx:number;dz:number;len:number;step:number}
type Patch={batch:Batch;detail:number;footprints:Footprint[]}
// Refitting a different track changes the projection. The map, textures
// and window-light uniforms stay with the renderer between services.
async function loadCity(kit:Surfaces){
  const [tiles,streets,frontage,roofCells]=await Promise.all([
    loadDistricts(),
    streetTiles(T.DefaultLoadingManager.resolveURL('/data/nyc12.bin')).catch(e=>{console.warn('city streets',e);return []}),
    prefs.quality==='low'?undefined:new T.TextureLoader().loadAsync('/art/nyc-facades.png').catch(()=>undefined),
    prefs.quality==='low'?undefined:loadRoofscape().catch(e=>{console.warn('Outer rooflines unavailable',e);return undefined}),
    loadTrees(kit,prefs.quality!=='low'),loadGround(kit),
    loadMasonry(kit,prefs.quality==='low'),
    loadParcels(kit).catch(e=>console.warn('City ground cover unavailable',e))
  ])
  if(frontage){
    frontage.colorSpace=T.SRGBColorSpace;frontage.anisotropy=textureAnisotropy(8)
    kit.keep(frontage)
  }
  return {tiles,streets,frontage,roofCells,night:new T.Uniform(0)}
}
const cities=new WeakMap<Surfaces,ReturnType<typeof loadCity>>()
export function cityAssets(kit:Surfaces){
  let assets=cities.get(kit)
  if(!assets){
    assets=loadCity(kit).catch(error=>{cities.delete(kit);throw error})
    cities.set(kit,assets)
  }
  return assets
}

export class NYCSkyline{
  private tiles?:Districts
  private scene:T.Scene
  private kit:Surfaces
  private c:Course
  private fitting:Fit[]=[]
  private night=new T.Uniform(0)
  private sun?:ReturnType<typeof solarPosition>
  private streets:Tile[]=[]
  private ground?:CityGround
  private horizon?:CityHorizon
  private roofscape?:Roofscape
  private roofCells?:Map<number,Float32Array>
  get reflection(){return this.horizon?.mesh.visible?this.horizon.mirror:undefined}
  // The horizon's reflection draw contains building masses. Include
  // the actual ground and tree cards underneath their street frontage.
  reflectionScenery(objects:T.Object3D[]){
    if(this.ground?.mesh.visible)objects.push(this.ground.mesh)
    if(this.grove?.reflection)objects.push(this.grove.reflection)
  }
  private architecture?:Architecture
  private grove?:Canopy
  private frontage?:T.Texture
  private views:StationViews
  private plaza:ReturnType<typeof plazaClearance>
  private oldEl:ReturnType<typeof oldElClearance>
  private coney:ReturnType<typeof coneyDistrict>
  private culver:ReturnType<typeof culverClearance>
  private junction:ReturnType<typeof junctionOrigin>
  private districts:ReturnType<typeof districtOrigins>
  private previous=''
  private committedI=Infinity
  private committedJ=Infinity
  private committedActive=false
  private targetI=Infinity
  private targetJ=Infinity
  private targetActive=false
  private latestAt?:number
  private patches=new Map<number,Patch>()
  private staged?:Map<number,Patch>
  private jobs:(()=>void)[]=[]
  private deadline=Infinity
  get pending(){return this.jobs.length>0}
  constructor(scene:T.Scene,kit:Surfaces,c:Course){
    this.scene=scene;this.kit=kit;this.c=c
    this.views=new StationViews(scene,c,kit)
    this.plaza=plazaClearance(c)
    this.oldEl=oldElClearance(c)
    this.coney=coneyDistrict(c)
    this.culver=culverClearance(c)
    this.junction=junctionOrigin(c)
    this.districts=districtOrigins(c)
  }
  async load(){
    const {tiles,streets,frontage,roofCells,night}=await cityAssets(this.kit)
    this.night=night;this.frontage=frontage
    this.tiles=tiles;this.streets=streets;this.roofCells=roofCells
    curbSurvey(this.c,streets)
    const {line,dir}=this.c
    const path=line.path
    for(let j=1;j<path.length;j++){
      const [x,z,s]=path[j-1],[u,w,t]=path[j]
      const dx=u-x,dz=w-z,len=dx*dx+dz*dz
      if(len<.0001)continue
      this.fitting.push({x,z,dx,dz,len,d:dir>0?s:line.length-s,step:(t-s)*dir})
    }
  }
  setNight(value:number,sun?:ReturnType<typeof solarPosition>){
    this.sun=sun
    if(sun)this.horizon?.light(sun)
    if(sun)this.architecture?.light(sun)
    this.night.value=value
    cityLights(this.kit,value)
    shopLights(this.kit,value)
  }
  prepare(_mode:LightMode){
    if(!this.tiles)return
    prepareStreets(this.kit)
    if(!this.kit.has('facade'))facade(this.kit,this.night)
    this.ground=new CityGround(this.kit,this.c,this.streets,this.tiles.blocks)
    this.horizon=new CityHorizon(this.kit)
    prepareBays(this.kit,this.night)
    if(prefs.quality!=='low'){
      prepareShopSigns(this.kit,this.night.value)
      this.architecture=new Architecture(this.c,this.kit,this.tiles,this.frontage,this.views)
      if(this.roofCells){
        this.roofscape=new Roofscape(this.roofCells,this.horizon)
        this.architecture.group.add(this.roofscape.group)
      }
      this.grove=new Canopy(this.scene,this.kit,this.c,this.tiles,this.streets,streetParcels(this.kit))
      this.architecture.group.visible=false
      this.scene.add(this.architecture.group)
      if(this.sun)this.architecture.light(this.sun)
    }
    if(this.sun)this.horizon.light(this.sun)
    this.ground.mesh.userData.noSSR=true
    this.horizon.mesh.userData.noSSR=true
    this.horizon.mirror.userData.noSSR=true
    this.scene.add(this.ground.mesh,this.horizon.mesh)
    const b=new Batch(this.c,this.kit,'Building materials')
    b.block('facade',0,0,0,1,1,1)
    this.scene.add(b.finish().group)
    b.group.userData.noSSR=true
    b.group.visible=false
    return b
  }
  private tile(i:number,j:number,ids:number[],detail:number,visible=true){
    const c=this.c,data=this.tiles!.blocks
    const limits=boulevardLimits(c)
    const footprints:Footprint[]=[]
    const b=new Batch(c,this.kit,'NYC buildings '+i+'/'+j)
    const surfaces=new Envelope()
    const cx=(i+.5)*size,cz=(j+.5)*size
    // A block in the distance moves with its whole district. Close to
    // the tracks, refine the fit for each footprint and reserve a gap at
    // platform houses, parapets and multiple parallel tracks.
    const nearest=(x:number,z:number,segments:Fit[])=>{
      let dist=Infinity,d=0,dx=0,dz=0
      for(const f of segments){
        const a=x-f.x,y=z-f.z
        const t=clamp((a*f.dx+y*f.dz)/f.len,0,1)
        const e=a-t*f.dx,s=y-t*f.dz
        const sq=e*e+s*s
        if(sq<dist){dist=sq;dx=e;dz=s;d=f.d+t*f.step}
      }
      return {d,dx,dz,dist}
    }
    const center=nearest(cx,cz,this.fitting)
    const nearby=center.dist<340**2?this.fitting.filter(p=>Math.abs(p.d-center.d)<610+Math.abs(p.step)):[]
    const frame=c.frame(center.d)
    for(const index of ids){
      const w=data[index+2]*.1,l=data[index+3]*.1,h=data[index+5]*.1
      if(detail===1&&h<6)continue
      const east=data[index]*.25,south=data[index+1]*.25
      if(this.views.replaces(east,south))continue
      if(this.junction&&junctionClear(east,south))continue
      if(districtClear(this.districts,east,south))continue
      // The 4 has a detailed arched facade and stands for BIN 2114490.
      // Remove just its 2009 survey mass, preserving the nearby garages.
      if(Math.hypot(east-5360.25,south+10543.75)<2&&
        (c.line.code==='NYC4'||this.districts.some(q=>q.site.site==='604')))continue
      const yaw=-data[index+4]*.001,year=data[index+7]
      const key=(Math.imul(data[index],3317)^Math.imul(data[index+1],9199))>>>0
      const rng=random(key)
      const close=nearby.length>0
      const {d,dx,dz,dist}=close?nearest(east,south,nearby):
        {d:center.d,dx:center.dx+east-cx,dz:center.dz+south-cz,dist:center.dist}
      const p=close?c.frame(d):frame
      const radius=Math.sqrt(dist),st=c.nearestScenery(d)
      const rail=trackOffsets(c,d,st)
      const axis=clamp((rail[0]+rail.at(-1)!)/2,-8.8,8.8)
      let x=p.x+dx-p.dz*axis,z=p.z+dz+p.dx*axis
      if((c.line.code==='NYCA'||c.line.code==='NYCA2')&&ozoneParcel(c,d,x,z,w,l,yaw))continue
      const projection=Math.abs(Math.cos(yaw)*p.dz+Math.sin(yaw)*p.dx)*w*.5+
        Math.abs(Math.cos(yaw)*p.dx-Math.sin(yaw)*p.dz)*l*.5
      if(radius<145+Math.max(w,l)){
        const inStation=Math.abs(d-st.d)<st.half+7+Math.min(28,Math.max(w,l)/2)
        const span=inStation?section(st):undefined
        const left=(span?.left??rail.at(-1)!-2.07)-axis
        const right=(span?.right??rail[0]+2.07)-axis
        const side=-dx*p.dz+dz*p.dx
        const river=spanAt(c,d)
        if(river?.kind==='manhattan'||river?.kind==='williamsburg'){
          const band=river.kind==='manhattan'?(/NYC[NQ]/.test(c.line.code)?1:-1)*c.dir*10.92:0
          if(Math.abs(side+axis+1.93+band)-projection<19.3)continue
        }
        const clear=side>0?side-right:left-side
        if(c.line.code==='NYCL'&&side*c.dir<0){
          const pad=Math.max(w,l)/2
          if(clear-projection<Math.max(fultonReach(c,d,pad),yardReach(c,d,pad)))continue
        }
        const along=(st.d-d+(st.nyc!.decks?.stagger??0)/2)*c.dir
        if(st.nyc!.id==='J14'&&Math.abs(-along-manor.crossing)<130&&manorParcel(c,st.d+c.dir*manor.crossing,x,z,w,l,yaw))continue
        if(st.nyc!.id==='D38'&&neckSpur(-along,Math.max(w,l)/2)&&clear-projection<7.05)continue
        if(stationFront(st.nyc!.id,along,-side*c.dir,Math.hypot(w,l)/2,projection))continue
        // Replace the Rockaway Park fare building with the walkable
        // shell. At a terminal the nearest segment ends at the stop
        // marker, so retain the longitudinal component beyond it.
        if(st.nyc!.id==='H15'){
          const along=(d-st.d+dx*p.dx+dz*p.dz)*c.dir
          const pad=Math.max(w,l)/2
          if(along>114-pad&&along<155+pad&&Math.abs(side)-projection<23.4)continue
        }
        if(st.nyc!.id==='H03'&&side*c.dir<0){
          const {a,z}=section(st)
          const along=((a+z)/2-d)*c.dir,pad=Math.max(w,l)/2
          if(clear-projection<65&&Math.abs(along)<110+pad||
            Math.abs(side)-projection<132&&along>8-pad&&along<65+pad)continue
        }
        // Keep a street under elevated tracks and the service walkway
        // clear. Avoid side projections deleting an entire end block.
        const front=d<1||d>c.length-1?radius-projection:clear-projection
        const margin=inStation?1.65:1.07
        if(front<margin||streetHeight(c,d)<-6&&radius-projection<10.7)continue
      }
      const street=streetHeight(c,d)
      const floor=p.y+street
      const local=streetElevation(st.nyc!.id)??0
      const surveyed=data[index+6]*.1
      const anchor=c.frame(st.d).y+streetHeight(c,st.d)
      // A retained cut or tunnel mouth can be many metres above the
      // adjoining parcel. Keep its elevated street off the nearby roofs.
      const datum=(surveyed||local)+clamp(anchor-local,-1,1)
      const frontage=surveyed?clamp(floor,datum-1.6,datum+1.6):floor
      // The detailed street strip carries a single crossfall. Meet it
      // at the nearest face, even when a parcel's measured centre lies
      // half a storey downhill. Ease back to the survey off the avenue.
      const surveyedBase=mix(frontage,datum,smoothstep(15,71,radius))-.17
      const edge=radius-projection
      const rawBase=street< -5.91?mix(floor-.152,surveyedBase,smoothstep(40,81,edge)):surveyedBase
      const district=districtAt(this.districts,east,south)
      const fit=district?districtWeight(district.site,east,south):0
      const datumAtParcel=district?district.site.street+(district.site.grade?.(east,south)??0):0
      const base=district?mix(rawBase,Math.max(rawBase,datumAtParcel-.083),fit):rawBase
      const top=base+h
      const clearance=this.plaza?.(x,z,w,l,yaw,top)
      if(clearance===null)continue
      if(clearance){x=clearance.x;z=clearance.z}
      if(this.coney&&south>15840){
        const anchor=this.coney,weight=coneyWeight(east,south)
        x=mix(x,east+anchor.x,weight)
        z=mix(z,south+anchor.z,weight)
        if(!coneyClear(x-anchor.x,z-anchor.z,w,l,yaw))continue
        if(this.culver&&!this.culver(x,z,w,l,yaw))continue
      }
      if(this.junction){
        const t=junctionWeight(east,south)
        x=mix(x,east+this.junction.x,t)
        z=mix(z,south+this.junction.z,t)
      }
      if(district){
        const setback=district.site.setback?.(east,south)
        x=mix(x,east+district.x+(setback?.x??0),fit)
        z=mix(z,south+district.z+(setback?.z??0),fit)
      }
      if(this.oldEl?.(x,z,w,l,yaw))continue
      footprints.push([east,south,w,l,yaw,h,x,z,base])
      const colors=year&&year<1965&&h<30?masonry:modern
      const paint=tint(colors[key%colors.length],.65+.44*rng())
      // The footprint also needs a foundation under tall stepped towers,
      // especially along the edge of a higher rail embankment.
      // Keep foundations above the roof of a paid passage. These share
      // the same local street datum even from a train on another line.
      const stem=Math.max(8,base+28,base-floor+8)
      // The lowest corner may sit below the centre on a sloping block.
      const footing=district?.site.grade ? .327+.014*Math.hypot(w,l) : .117
      const depth=district?mix(stem,Math.max(.034,base-datumAtParcel+footing),fit):stem
      // The rectangular podium of One Court Square also covers the
      // recessed circular rooflight. Keep the tower on its own datum.
      const recess=district?.site.site==='606'&&data[index]===15307&&data[index+1]===-5416?8.951:0
      if(district?.site.site==='606'&&data[index]===15369&&data[index+1]===-5779){
        // Skyline Tower retains the surveyed mass and facade. The street
        // stair and EL482X occupy a notch in the 44 Drive foundation.
        const footing=(a:number,c:number,dx:number,dz:number)=>
          b.block('base',x+a*Math.cos(yaw)+c*Math.sin(yaw),base-depth/2,
            z-a*Math.sin(yaw)+c*Math.cos(yaw),dx,depth+.05,dz,0x625d53,yaw)
        footing(11.71,0,w-.04-23.42,l-.04)
        footing(-w/2+11.73,11.727,23.42,l-.04-23.454)
      }else b.block('base',x-recess*Math.cos(yaw),base-depth/2,z+recess*Math.sin(yaw),
        w-.04-recess*2,depth+.05,l-.04,0x625d53,yaw)
      const site=this.architecture?building(this.tiles!,index):undefined
      const inventory=this.tiles!.tanks?.get(index)
      if(site&&!inventory&&!this.tiles!.roofs.has(index)&&pitchedHouse(site)){
        site.x=x;site.z=z;site.base=base
        footprints[footprints.length-1][9]=key
        house(b,site,dx,dz,detail===2&&radius<133&&edge>14)
        continue
      }
      let occupied=false
      // Reserve detailed bays for the closest rectangular street walls.
      // Use distance to the line, so a stationary facade never changes
      // its windows as the train passes. Keep all surveyed setbacks.
      const detailed=site&&detail===2&&h>=3.45&&h<35&&Math.min(w,l)>3.9&&
        edge<(prefs.quality==='high'?49:34)&&radius<95&&w+l<138&&(w+l)*h<2310&&
        !inventory&&!this.tiles!.roofs.has(index)&&this.kit.has('nyc-bay')
      if(detailed){
        site.x=x;site.z=z;site.base=base
        const road=atlasStops[st.nyc!.id]
        const wide=limits&&d>=limits.a&&d<limits.z
        const curb=street< -5.91&&road.division!=='SIR'&&!['F21','F22','F23'].includes(st.nyc!.id)?
          {d,axis,width:wide?queensCurb:road.line==='Flushing'?10.67:8.27}:undefined
        buildFrontage(b,site,dx,dz,edge,shopsAlongBlock(this.tiles!)[index/8],curb)
      }else if(site){
        site.x=x;site.z=z;site.base=base
        // Continue the bays down the exposed river face. Leave the
        // surveyed street entrance, setbacks and roof fittings in place.
        const drop=this.ground!.bankDepth(x,z,base,w,l,yaw)
        if(drop>2.1&&depth>2.5){
          const pitch=clamp(site.pitch,2.9,4.5)
          const bottom=Math.min(depth,.36+Math.ceil(drop/pitch)*pitch)
          const finish=site.finish===skin.glass||site.finish===skin.block?skin.stonePier:site.finish
          surfaces.begin({...site,pitch})
          surfaces.box(-bottom,-.36,w-.009,l-.009,finish)
          surfaces.box(-.36,-.01,w+.118,l+.118,skin.concrete)
        }
        const probes=tankProbes(inventory)
        mass(surfaces,site,this.tiles!.roofs.get(index),probes)
        if(inventory&&probes)for(let j=0;j<probes.length;j++){
          if(tankOnRoof(b,inventory[j],probes[j],x,z,base,site.h,detail===2))occupied=true
        }
        if(h>=35)continue
      }else if(tower(b,x,z,w,l,base,top,yaw,paint))continue
      if(detail<2){
        if(site&&!occupied&&h>7&&key%5<2)roofline(b,x,z,w,l,top,yaw,year,key,false)
        continue
      }
      const roof=[0x545456,0x67615b,0x9b9b95,0x827e77,0x424344,0xabaea8][key%6]
      const inset=detailed&&hasParapet(site)
      b.block(roofDeck(b.kit),x,top+.058,z,w+(inset?-.11:.136),.23,l+(inset?-.11:.123),roof,yaw)
      if(site&&!occupied&&h>7)roofline(b,x,z,w,l,top,yaw,year,key,radius<=130)
      if(radius>130)continue
      if(w>6&&l>7&&!occupied)roofDetail(b,x,z,w,l,top,yaw,!this.tiles!.tanks&&h>=17)
      else if(detailed)rowRoof(b,x,z,w,l,top,yaw,key)
      if(!detailed&&h>=3.45&&radius<71&&Math.min(w,l)>3.9){
        const use=this.tiles!.storeys[index/4+1]
        const retail=use===75||use===83 // K, S
        const storefront=h<35&&(retail||'EFGJ'.includes(String.fromCharCode(use)))?
          {...(site??building(this.tiles!,index)),x,z,base}:undefined
        if(!(storefront&&shopRow(b,storefront,frontagePlan(storefront,dx,dz),shopsAlongBlock(this.tiles!)[index/8])))
          streetFront(b,x,z,w,l,base,h,yaw,-dx,-dz,use?retail:undefined)
      }
      if(!detailed&&h>6&&h<33&&year<2002){
        for(const s of [-1,1]){
          const q=s*(w-.17)/2
          b.block('base',x+Math.cos(yaw)*q,top+.329,z-Math.sin(yaw)*q,.253,.71,l,0x695447,yaw)
          const r=s*(l-.17)/2
          b.block('base',x+Math.sin(yaw)*r,top+.29,z+Math.cos(yaw)*r,w,.56,.24,0x796459,yaw)
        }
      }
    }
    const envelope=surfaces.geometry()
    if(envelope&&this.architecture){
      const shell=b.ownMesh(envelope,this.architecture.material)
      shell.castShadow=detail===2
    }
    b.finish()
    if(detail!==2)b.group.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    b.group.userData.noSSR=true
    b.group.visible=visible
    this.scene.add(b.group)
    return {batch:b,detail,footprints}
  }
  private clearStaged(){
    this.jobs.length=0
    if(this.staged){
      for(const p of this.staged.values())p.batch.dispose()
      this.staged=undefined
    }
    this.grove?.abort()
  }
  private refreshHorizon(i:number,j:number,at?:number){
    this.horizon!.district(i,j,size,this.tiles!,(x,z)=>this.ground!.origin(x,z),
      this.patches.values(),this.architecture?.group.position,
      at===undefined?undefined:(x,z)=>this.views.replaces(x,z,at))
  }
  private treeClearance(i:number,j:number){
    const cx=(i+.5)*size,cz=(j+.5)*size
    const segments=this.fitting.filter(f=>(f.x-cx)**2+(f.z-cz)**2<2*f.len+2*658**2)
    return (x:number,z:number)=>{
      if(this.views.inYard(x,z)||this.junction&&junctionClear(x,z))return true
      if(districtClear(this.districts,x,z))return true
      let best=63**2,near
      for(const f of segments){
        const a=x-f.x,b=z-f.z,t=clamp((a*f.dx+b*f.dz)/f.len,0,1)
        const dx=a-t*f.dx,dz=b-t*f.dz,sq=dx*dx+dz*dz
        if(sq<23**2)return true
        if(sq<best){best=sq;near={d:f.d+t*f.step,dx,dz}}
      }
      // The north and south bridges at Queensboro extend well past
      // the ordinary 23 m tree clearance. Account for crown width.
      if(near&&this.plaza){
        const c=this.c,st=c.nearestScenery(near.d),id=st.nyc?.id
        if(id==='718'||id==='R09'){
          const p=c.frame(near.d),side=near.dz*p.dx-near.dx*p.dz
          if(stationFront(id,(st.d-near.d)*c.dir,-side*c.dir,4.276,5.318))return true
        }
      }
      return near??false
    }
  }
  private pumpJobs(budgetMs=4){
    if(!this.jobs.length)return
    this.deadline=performance.now()+budgetMs
    do{
      this.jobs.shift()!()
    }while(this.jobs.length&&performance.now()<this.deadline)
  }
  update(d:number,_mode:LightMode,elapsed=0,connected=false,enclosed=false,immediate=false){
    if(!this.tiles||!this.ground)return
    swayTrees(this.kit,elapsed)
    updateStreetSignals(this.kit,elapsed)
    updateVehicleLights(this.kit,elapsed,this.night.value)
    const c=this.c,q=pointAt(c.line.path,c.dir>0?d:c.length-d)
    const active=!enclosed&&(connected||!c.tunnel(d)||!c.tunnel(d+366)||!c.tunnel(d-304)||
      c.line.code==='NYCL'&&c.nearestScenery(d).nyc?.id==='L20')
    this.ground.mesh.visible=active
    const i=Math.floor(q.x/size),j=Math.floor(q.y/size)
    const coverage=active?this.views.coverage(d):0
    const here=cell(i,j)+'/'+active+'/'+coverage
    const at=coverage?d:undefined
    this.latestAt=at
    if(active)this.architecture?.locate(d)
    let flush=immediate
    if(here!==this.previous)flush=this.loadDistrict(i,j,here,active,at)||flush
    if(active){
      if(flush&&this.jobs.length){
        this.deadline=Infinity
        while(this.jobs.length&&!this.grove?.readyToPlace)this.jobs.shift()!()
        this.ground.update(q.x,q.y,d,this.patches.values(),this.sun,this.grove?.stagedPlants??this.grove?.plants,connected)
        while(this.jobs.length)this.jobs.shift()!()
      }else{
        this.ground.update(q.x,q.y,d,this.patches.values(),this.sun,this.grove?.plants,connected)
        if(this.jobs.length)this.pumpJobs()
      }
    }
    this.views.update(d,active,elapsed,this.night.value,this.sun,this.patches)
  }
  private loadDistrict(i:number,j:number,here:string,active:boolean,at?:number){
    const first=!this.previous
    this.previous=here
    if(!active){
      if(first||this.committedActive||this.targetActive||this.jobs.length){
        this.clearStaged()
        this.horizon!.mesh.visible=false
        this.architecture?.update(i,j,false)
        this.grove?.select(i,j,false,()=>false)
        for(const {batch} of this.patches.values())batch.dispose()
        this.patches.clear()
      }
      this.committedI=i;this.committedJ=j;this.committedActive=false
      this.targetI=i;this.targetJ=j;this.targetActive=false
      return false
    }
    if(!first&&i===this.targetI&&j===this.targetJ&&active===this.targetActive){
      if(this.committedActive)this.refreshHorizon(this.committedI,this.committedJ,at)
      return false
    }
    const jump=Math.max(Math.abs(i-this.committedI),Math.abs(j-this.committedJ))>1
    this.clearStaged()
    this.targetI=i;this.targetJ=j;this.targetActive=true
    const wanted=new Set<number>()
    const pendingTiles:{id:number;a:number;z:number;ids:number[];detail:number}[]=[]
    for(let a=i-3;a<=i+3;a++)for(let z=j-3;z<=j+3;z++){
      const range=(a-i)**2+(z-j)**2
      if(range>15)continue
      const id=cell(a,z),ids=this.tiles!.all.get(id)
      if(!ids)continue
      const detail=range<=5?2:1
      const old=this.patches.get(id)
      if(!old&&detail<2&&!ids.some(n=>this.tiles!.blocks[n+5]>=60))continue
      wanted.add(id)
      if(old&&old.detail===detail)continue
      pendingTiles.push({id,a,z,ids,detail})
    }
    const staged=this.staged=new Map<number,Patch>()
    if(this.roofscape)this.jobs.push(()=>this.roofscape!.update((i+.5)*size,(j+.5)*size))
    if(this.architecture){
      const stepArch=()=>{
        if(this.architecture!.step(i,j,true,1,false))this.jobs.unshift(stepArch)
      }
      this.jobs.push(stepArch)
    }
    for(const {id,a,z,ids,detail} of pendingTiles){
      this.jobs.push(()=>{staged.set(id,this.tile(a,z,ids,detail,false))})
    }
    this.jobs.push(()=>{
      for(const [id,{batch}] of this.patches)if(!wanted.has(id)||staged.has(id)){
        batch.dispose();this.patches.delete(id)
      }
      for(const [id,patch] of staged){
        patch.batch.group.visible=true
        this.patches.set(id,patch)
      }
      this.staged=undefined
      this.committedI=i;this.committedJ=j;this.committedActive=true
      this.architecture?.step(i,j,true,Infinity,true)
      this.horizon!.mesh.visible=true
      this.refreshHorizon(i,j,this.latestAt)
    })
    if(this.grove){
      this.grove.begin(i,j,true,this.treeClearance(i,j))
      const stepSelect=()=>{
        if(this.grove!.stepSelect(this.deadline))this.jobs.unshift(stepSelect)
      }
      const stepPlace=()=>{
        if(this.grove!.stepPlace(this.ground!,this.deadline))this.jobs.unshift(stepPlace)
      }
      this.jobs.push(stepSelect,stepPlace)
    }
    return first||jump
  }
  dispose(){
    this.clearStaged()
    for(const p of this.patches.values())p.batch.dispose()
    this.patches.clear()
    this.views.dispose()
    this.roofscape?.dispose()
    this.architecture?.dispose()
    this.grove?.dispose()
    this.horizon?.dispose()
    this.ground?.dispose()
  }
}
