import { CanvasTexture, DoubleSide, FrontSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Group } from 'three'
import {stationName} from '../i18n.ts'
import { mobile } from '../ios.ts'
import { drawMtaLogo } from '../nyc-brand.ts'
import { aisle, circle, paintOps, displayFamily, doorMap, frontDestination, frontRoute, header, rect, sideDestination, sideWidth, text, R46_PAGE_SECONDS, r46Messages, type Display } from './nyc-displays.ts'
import { carNumber, nycRoute, type TrainSpec } from './fleet.ts'
import type { RunLabels, StopLabel } from './index.ts'
import { carMarkers } from './r211-cars.ts'
import { hasPlatform, STATION_SECONDS } from './r211-panels.ts'
import { R211_PAGE_SECONDS, r211Messages } from './r211-led.ts'
import { R160_PAGE_SECONDS, r160Messages } from './r160-led.ts'
import { nttLed, nttMessages } from './ntt-led.ts'
import { deskLegends } from './ntt-desk.ts'
import { nttPlacardArt } from './ntt-placards.ts'
import { placardArt } from './smee-placards.ts'
import { combinedStrip, hoodStrip } from './route-strips.ts'
import { mediaSizes, mediaArt, courtesyPoster, AD_SECONDS, type Media } from './interior-media.ts'
import { matrixArt, MATRIX_SECONDS } from './r143-matrix.ts'
import { mapArt } from './smee-map.ts'
import { paperLight, lightLeaves } from './saloon-lighting.ts'

type Ctx=CanvasRenderingContext2D
const ink='#0b1016', white='#f8faf9'
const sizes={
  ...mediaSizes, rider_map_screen:[1024,1024],
  sign_front_route:[256,256], sign_front_destination:[512,128], sign_front_service:[160,120],
  sign_side_destination_in:[512,128], sign_side_destination:[512,128],
  sign_car_number:[240,96], mta_roundel:[256,256], smee_placards:[1152,768], ntt_placards:[1152,768], ntt_cab_labels:[1024,512],
  display_ad:[640,128], display_aisle:[768,128], display_door:[1152,192], strip_map:[384,192],
  rider_guide:[1024,1024], rider_map:[1024,1024], rider_notices:[384,512], door_notices:[512,256]
} as const
type Panel=keyof typeof sizes
const panels=Object.keys(sizes) as Panel[]

/** Bind the unlettered NY car slots to the actual journey. Keep the textures
 * alive when a coach changes position or the camera moves between cars. */
export function nycSigns(f:TrainSpec,destination:string,service:string,stops:readonly StopLabel[],run?:RunLabels){
  const line=run?.route??nycRoute(f.code), express=/express/i.test(run?.type??'')
  const route=express&&/^[67F]$/.test(line)?line+'X':line
  const family=displayFamily(f.series), legacy=family==='roll'
  const hood=hoodStrip(f.series)
  let skyline=false
  const digitalMap=family==='lcd'||family==='find'
  const calls=run?.calls?.length?run.calls:stops[0]?.name===destination?stops.toReversed():stops
  const name=(raw:string)=>{
    const stop=stops.find(s=>s.name===raw)??calls.find(s=>s.name===raw)
    return stop?stationName(stop):raw
  }
  const first=stops.findIndex(s=>s.name===calls[0]?.name)
  const last=stops.findIndex(s=>s.name===calls.at(-1)?.name)
  const printed=first<0||last<0?calls:first>last?stops.toReversed():stops
  let next=calls[0]?.name??destination, at=true, cursor=0, page=0
  const pullman=f.series==='R46'
  const sideProgram=()=>{
    if(pullman)return r46Messages(route,destination,stops,express)
    const mode=express?'EXPRESS':'LOCAL'
    if(family==='lcd')return r211Messages(route,name(destination),express,mode)
    if(f.series.startsWith('R160'))
      return r160Messages(route,name(destination),mode,calls.map(stop=>stop.en||stop.name))
    if(nttLed(f.series))return nttMessages(f.series,route,name(destination),express,mode)
  }
  let messages=sideProgram(),sidePage=0,platform=false
  let markers:ReturnType<typeof carMarkers>|undefined
  function display():Display{
    return {series:f.series,family,route,express,dest:name(destination),
      origin:name(calls[0]?.name??destination),calls,printed,cursor,next:name(next),at,page,
      platform,lastStop:sidePage<0, sideMessage:sidePage<0?'LAST STOP':messages?.[sidePage]}
  }

  function draw(key:Panel,c:Ctx,index:number){
    const [w,h]=sizes[key]
    if(key==='mta_roundel')return drawMtaLogo(c,w/2,h/2,126)
    if(Object.hasOwn(mediaSizes,key))return paintOps(c,mediaArt(key as Media))
    const number=String(carNumber(f,index))
    switch(key){
      case 'rider_map_screen':
      case 'rider_map':
      case 'ntt_cab_labels':
      case 'ntt_placards':
      case 'smee_placards':
        for(const op of key.startsWith('rider_map')?mapArt():key==='ntt_cab_labels'?deskLegends(f.series,f.number):
          key==='ntt_placards'?nttPlacardArt(f.series):placardArt()){
          const kind=op[0]
          if(kind==='path'||kind==='line'){
            const points=op[1]
            c.beginPath()
            for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
            if(kind==='line'){
              c.lineCap=c.lineJoin='round'
              c.strokeStyle=op[2]
              c.lineWidth=op[3]
              c.stroke()
            }else{
              c.fillStyle=op[2]
              c.fill()
            }
          }else if(kind==='box')rect(c,op[1],op[2],op[3],op[4],op[5])
          else if(kind==='dot')circle(c,op[1],op[2],op[3],op[4])
          else if(kind==='logo')drawMtaLogo(c,op[1],op[2],op[3])
          else text(c,op[1],op[2],op[3],op[4],op[5],op[6],op[7],op[8])
        }
        break
      case 'sign_front_route':
        return frontRoute(c,display())
      case 'sign_front_service':
        return text(c,service,80,60,65,147)
      case 'sign_front_destination':
        return frontDestination(c,display())
      case 'sign_side_destination_in':
      case 'sign_side_destination':
        return sideDestination(c,display(),key==='sign_side_destination_in')
      case 'sign_car_number':
        return text(c,number,120,49,legacy?95:85,222,white,legacy?670:580)
      case 'strip_map':
        return header(c,display())
      case 'display_door':
        return doorMap(c,display())
      case 'display_ad':
        return paintOps(c,matrixArt(skyline))
      case 'display_aisle':
        return aisle(c,display())
      case 'rider_guide':
        return paintOps(c,courtesyPoster())
      case 'rider_notices':
        // Four 3:1 inserts on a common sheet. Order follows the GLB UVs.
        rect(c,0,0,w,128,legacy?'#bd1e22':'#161718')
        text(c,'Emergency',192,34,56,353)
        text(c,'intercom',192,93,53,350)
        rect(c,0,128,w,128,legacy?'#054689':'#161718')
        text(c,'Priority seating',192,171,48,354)
        text(c,'Please offer this seat to someone who needs it.',192,222,23,356)
        text(c,number,192,322,107,344,white,570)
        rect(c,0,384,w,128,hood?'#bd1e22':'#161718')
        text(c,'Emergency',192,419,56,353)
        text(c,'brake',192,478,53,350)
        break
      case 'door_notices':
        text(c,'Do not lean',256,35,60,453)
        text(c,'on door',256,94,60,453)
        c.save()
        c.scale(1,2)
        text(c,'Do not hold doors',256,96,45,470)
        c.restore()
    }
  }

  const cache=new Map<string,{key:Panel,material:MeshBasicMaterial|MeshStandardMaterial,repaint:()=>void}>()
  function materialFor(key:Panel,index:number){
    const id=key==='sign_car_number'||key==='rider_notices'?key+'_'+index:key
    const hit=cache.get(id)
    if(hit)return hit.material
    const exteriorLED=!legacy&&(key==='sign_side_destination'||key==='sign_front_route'||key==='sign_front_destination')
    const aisleLED=key==='display_aisle'&&family==='find'
    // Keep the roll cloth and the R211 glass visible around the bullet.
    const cutout=key==='mta_roundel'||((legacy||family==='lcd')&&key==='sign_front_route')
    const [w,h]=key==='display_door'&&combinedStrip(f.series)?[1536,192]:
      aisleLED&&f.series.startsWith('R160')?[1152,123]:sizes[key]
    const fine=key.startsWith('sign_')||key.endsWith('_placards')||key==='mta_roundel'||key==='display_ad'
    const sharp=exteriorLED||key==='display_door'||key==='strip_map'||legacy&&key.startsWith('sign_')
    const scale=run?.lowDetail?(exteriorLED?1:fine?.5:.25):(sharp?2:1)*(mobile?.5:1)
    const canvas=document.createElement('canvas')
    canvas.width=(key.startsWith('sign_side_destination')?sideWidth(f.series):w)*scale
    canvas.height=h*scale
    const c=canvas.getContext('2d',{alpha:cutout})!
    const map=new CanvasTexture(canvas)
    if(mobile)map.addEventListener('dispose',()=>{canvas.width=canvas.height=0})
    map.flipY=false
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const ad=key.startsWith('ad_screen')
    if(ad)map.wrapS=map.wrapT=RepeatWrapping
    const led=ad||key==='rider_map_screen'||key==='display_ad'
    const lit=led||key==='display_aisle'||(digitalMap&&(key==='strip_map'||key==='display_door'))||
      (key.startsWith('sign_')&&key!=='sign_car_number')
    const material=lit?new MeshBasicMaterial({map,side:aisleLED?FrontSide:DoubleSide}):
      new MeshStandardMaterial({map,roughness:.71,side:DoubleSide})
    if(exteriorLED||aisleLED||led)material.toneMapped=false
    if(material instanceof MeshStandardMaterial&&/^(rider_guide|rider_map|rider_notices|strip_map|display_door|rider_art|rider_art_short|end_decals|ad_cove_wide)$/.test(key)){
      material.emissiveMap=map
      material.emissive.copy(paperLight(f.series))
    }
    material.name='nyc_'+id
    if(cutout)material.alphaTest=.5
    if(key==='door_notices'&&material instanceof MeshStandardMaterial)
      lightLeaves(material,f.series,true)
    const repaint=()=>{
      if(cutout)c.clearRect(0,0,canvas.width,canvas.height)
      else rect(c,0,0,canvas.width,canvas.height,ink)
      c.save()
      c.scale(scale,scale)
      draw(key,c,index)
      c.restore()
      map.needsUpdate=true
    }
    repaint()
    cache.set(id,{key,material,repaint})
    return material
  }

  return {
    bind(car:Group,index:number){
      car.traverse(obj=>{
        if(!(obj instanceof Mesh))return
        const key=obj.name==='storm_notices'||obj.parent?.name.startsWith('door_') && obj.material.name==='paint'?
          'door_notices':obj.name.startsWith('sign_end_route')?'sign_front_route':
            panels.find(k=>obj.name===k||obj.name.startsWith(k)&&/^\d+$/.test(obj.name.slice(k.length)))
        if(!key) return
        // Adjoining trains are visible through their windows at stations.
        // Share small sheets along the consist, with no cab instrumentation.
        if(run?.lowDetail&&key==='ntt_cab_labels')return
        const material=materialFor(key,index)
        if(family==='lcd'&&key==='display_door'&&material instanceof MeshBasicMaterial){
          if(!markers)markers=carMarkers(f,route,run?.direction)
          markers.enabled.value=at
          obj.material=markers.bind(material,index)
        }else obj.material=material
      })
    },
    update(station:string,atStation:boolean,elapsed=0,visibleInside=true){
      // Even distant trains show exterior information. Avoid updating
      // interior textures when all their meshes are hidden by the LOD.
      if(family==='lcd'){
        const frame=atStation&&station===destination?-1:
          Math.floor(Math.max(0,elapsed)/R211_PAGE_SECONDS)%(messages?.length||1)
        if(frame!==sidePage){
          const changeTerminal=frame<0||sidePage<0
          sidePage=frame
          if(changeTerminal)cache.get('sign_front_destination')?.repaint()
          cache.get('sign_side_destination')?.repaint()
        }
      }else if(messages){
        const interval=pullman?R46_PAGE_SECONDS:R160_PAGE_SECONDS
        const frame=!pullman&&atStation&&station===destination?-1:
          Math.floor(Math.max(0,elapsed)/interval)%messages.length
        if(frame!==sidePage){
          sidePage=frame
          cache.get('sign_side_destination')?.repaint()
          if(pullman)cache.get('sign_side_destination_in')?.repaint()
        }
      }
      if(!visibleInside||(legacy&&!hood))return
      const seconds=Math.max(0,elapsed)
      if(f.series==='R143'){
        const night=Math.floor(seconds/MATRIX_SECONDS)%2===1
        if(skyline!==night){
          skyline=night
          cache.get('display_ad')?.repaint()
        }
      }
      // Re-use the whole atlas across a consist, changing UV origin only.
      const slot=Math.floor(seconds/AD_SECONDS)%4
      for(const id of ['ad_screen','ad_screen_wide','ad_screen_poster']){
        const map=cache.get(id)?.material.map
        if(map){
          if(id==='ad_screen_poster')map.offset.set(slot%2/2,Math.floor(slot/2)/2)
          else map.offset.y=slot/4
        }
      }
      const changed=next!==station||at!==atStation
      if(changed){
        next=station
        at=atStation
        const i=calls.findIndex((stop,j)=>j>=cursor&&stop.name===next)
        cursor=i<0?Math.max(0,calls.findIndex(s=>s.name===next)):i
        cache.get('display_aisle')?.repaint()
      }
      const showPlatform=family==='lcd'&&at&&hasPlatform(display())&&
        Math.floor(Math.max(0,elapsed)/STATION_SECONDS)%2===1
      const remaining=calls.length-cursor
      const pages=family==='find'?Math.max(1,Math.ceil((remaining-10)/5)):
        family==='lcd'&&!at?Math.max(1,Math.ceil((remaining-10)/3)):1
      // Only the approaching station flashes. At the platform its light
      // stays on until departure. FIND uses the same clock for page turns.
      const flash=(hood||family==='fixed')&&!at
      const frame=flash?Math.floor(Math.max(0,elapsed)*2)%2:
        pages===1?0:Math.floor(Math.max(0,elapsed)/5)%pages
      if(changed||frame!==page||platform!==showPlatform){
        page=frame
        platform=showPlatform
        if(markers)markers.enabled.value=at
        cache.get('display_door')?.repaint()
      }
    },
    dispose(){
      markers?.dispose()
      for(const {material} of cache.values()){
        material.map?.dispose()
        material.dispose()
      }
      cache.clear()
    }
  }
}
