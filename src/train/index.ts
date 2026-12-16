import {Group,Matrix4,Mesh,MeshBasicMaterial,MeshStandardMaterial,Vector3,type BufferGeometry,type Material,type Object3D} from 'three'
import type {RollingStock} from './stock.ts'
import {nycSigns} from './nyc-signs.ts'
import {nycCab} from './nyc-cab.ts'
import {lightPrinted,type CabSky} from './cab-sky.ts'
import {carLayout,r211Profile} from './fleet.ts'
import {createGangways} from './gangway.ts'
import {articulate,createIrtGuards,createR160Guards,createR211Guards} from './r160-guards.ts'
import {createSmeeGuards} from './smee-guards.ts'
import {bindTrucks,type PlaceTrucks} from './trucks.ts'

export {getTrainSpec,type TrainSpec} from './fleet.ts'
export {loadStock,type RollingStock} from './stock.ts'
export interface StopLabel {name:string, code:string, en:string, d?:number}
export interface RunLabels {route?:string, calls?:readonly StopLabel[], type?:string, lowDetail?:boolean, direction?:number}

export interface Train {
  readonly stock:RollingStock
  cars:Group[]
  length:number
  width:number
  height:number
  floor:number
  doors:number[]
  layout:ReturnType<typeof carLayout>[]
  openGangway:boolean
  cab:Vector3
  passenger:Vector3
  placeTrucks?:PlaceTrucks
  setInteriorCar:(index:number)=>void
  updateDetail:(eye:Vector3)=>void
  update:(speedKmh:number,notch:number,leftDoor:number,rightDoor:number,timeSeconds:number,stationName:string,atStation?:boolean,lineSpeed?:number)=>void
  dispose:()=>void
}

// Each printed sheet gets the window aperture of the surface it hangs on.
// Sheets are fixed in the car, so the node's car-space matrix is set once.
function shadePrinted(model:Group,sky:CabSky|undefined,partition:number,owned:Material[]){
  if(!sky)return
  const local=new Matrix4()
  model.traverse(o=>{
    const m=(o as Mesh).material
    if(!(o as Mesh).isMesh||!(m instanceof MeshStandardMaterial)||!m.name.startsWith('nyc_')||m.name==='nyc_door_notices'||
       o.parent?.name.startsWith('door_'))return
    local.identity()
    for(let n:Object3D|null=o;n&&n!==model;n=n.parent)local.premultiply(n.matrix)
    ;(o as Mesh).material=lightPrinted(m.clone(),sky,local.clone(),partition)
    owned.push((o as Mesh).material as Material)
  })
}

export function makeTrain(stock:RollingStock,destination:string,service:string,stops:readonly StopLabel[]=[],run?:RunLabels):Train {
  const f=stock.spec
  const signs=nycSigns(f,destination,service,stops,run)
  const lamps=[new MeshBasicMaterial({toneMapped:false}),new MeshBasicMaterial({toneMapped:false})]
  const pilots=[new MeshBasicMaterial({toneMapped:false}),new MeshBasicMaterial({toneMapped:false})]
  const r211=f.series.startsWith('R211')
  const short=f.series.startsWith('R62'),long=f.series==='R46'||f.series.startsWith('R68')
  // Never change the shared GLB light material. It also lights the saloon.
  const lenses={
    head:new MeshStandardMaterial({vertexColors:true,emissive:r211?0xecfbff:0xffe6bb,emissiveIntensity:3.2,roughness:.18}),
    dark:new MeshStandardMaterial({color:0x433e38,metalness:.36,roughness:.17}),
    tail:new MeshStandardMaterial({color:0x95131c,emissive:0xff0914,emissiveIntensity:1.9,roughness:.17})
  }
  const leaves:{node:Group,side:number,z:number,slide:number}[]=[]
  const cars:Group[]=[]
  const layout=Array.from({length:f.count},(_,i)=>carLayout(f,i,run?.direction))
  let instruments:ReturnType<typeof nycCab>|undefined
  // Sun through the windows lays hard patches on desk, seats and floor. Only
  // the car holding the camera casts and receives, so draw cost stays at one car.
  const printed:Material[]=[]
  // 0: exterior shell, 1: interior casters (gel seats, opaque cab_* controls),
  // 2: interior receivers (floor, interior decals, inactive cab screens),
  // 3: exterior-only receivers (running gear, guards/gates),
  // 4: exterior decals & door notices (receive outside and inside, never cast).
  const shadows:{mesh:Mesh,role:0|1|2|3|4}[][]=[]
  const running=/^(truck_|wheelset_|drawgear_)/,decals=/^(ad_|rider_|end_decals|strip_map|display_|sign_|mta_|ntt_|smee_placards|storm_|indicator_|pilot_|lamp_)/
  const exteriorDecals=/^(end_decals|sign_|mta_|ntt_placards|smee_placards|storm_|indicator_|pilot_|lamp_)/,guards=/^(irt_gate_|guard_)/
  let sunlit=-2
  const local=new Vector3()
  let occupied=run?.lowDetail?-1:0
  let visibleInside=!run?.lowDetail
  const details:Array<(eye:Vector3)=>boolean>=[]
  for(let i=0;i<f.count;i++){
    const {cab,reversed:rear,type}=layout[i],root=new Group()
    root.userData.carType=type
    const model=(cab?stock.cab:stock.coach).clone()
    if(rear)model.rotation.y=Math.PI
    root.add(model);cars.push(root)
    signs.bind(model,i)
    if(!run?.lowDetail)shadePrinted(model,cab?stock.sky.cab:stock.sky.coach,-f.length/2+(cab?1.4:0),printed)
    if(i===0&&!run?.lowDetail)instruments=nycCab(model,f)
    const panels:Mesh[]=[],swaps:{mesh:Mesh,near:BufferGeometry,far:BufferGeometry}[]=[]
    const side=(s:string)=>Number((s==='R')!==rear)
    model.traverse(o=>{
      const door=/^door_([LR])\d+_([ab])$/.exec(o.name)
      if(door&&o instanceof Group)leaves.push({node:o,side:side(door[1]),z:o.position.z,slide:f.doorWidth*(door[2]==='a'?-.5:.5)})
      if(!(o instanceof Mesh))return
      if(cab){
        if(o.name==='lamp_head')o.material=i===0?lenses.head:lenses.dark
        if(o.name==='lamp_marker'&&i===f.count-1)o.material=lenses.tail
        if(!short&&o.name.startsWith('sign_front_')&&i!==0&&i!==f.count-1)o.visible=false
      }
      const indicator=/^indicator_(?:inner|edge)_([LR])/.exec(o.name)
      if(indicator)o.material=lamps[side(indicator[1])]
      const pilot=/^pilot_([LR])$/.exec(o.name)
      if(pilot)o.material=pilots[side(pilot[1])]
      if(/^(ad_|rider_|end_decals|strip_map|display_|cab_|ntt_cab_labels|indicator_inner_)/.test(o.name))panels.push(o)
      const far=stock.distant.get(o.geometry)
      if(far)swaps.push({mesh:o,near:o.geometry,far})
    })
    let close=true
    details.push(eye=>{
      if(!root.visible)return false
      const next=i===occupied||eye.distanceToSquared(root.position)<(close?42:36)**2
      if(close===next)return close
      close=next
      for(const mesh of panels)mesh.visible=close
      for(const part of swaps)part.mesh.geometry=close?part.near:part.far
      return close
    })
  }
  const gangways=f.series==='R211T'?createGangways(cars,f.length,f.floor):undefined
  const guardsObj=short||long?createSmeeGuards(cars,layout,f):
    r211?gangways?articulate(cars,layout,f,r211Profile):createR211Guards(cars,layout,f):
    f.coachLeft?createIrtGuards(cars,layout,f):createR160Guards(cars,layout,f)
  const applyShadows=(inside:number)=>{
    const out=inside<0
    for(let i=0;i<shadows.length;i++){
      const on=i===inside
      for(const {mesh,role} of shadows[i]){
        mesh.receiveShadow=role===0||role===4?out||on:role===3?out:on
        mesh.castShadow=role===0?out||on:role===1?on:false
      }
    }
  }
  if(!run?.lowDetail){
    for(let i=0;i<cars.length;i++){
      const list:{mesh:Mesh,role:0|1|2|3|4}[]=[]
      shadows.push(list)
      cars[i].traverse(o=>{
        if(!(o instanceof Mesh))return
        const m=o.material
        if(!(m instanceof MeshStandardMaterial)||m.transparent||m.name==='light'){
          o.castShadow=false;o.receiveShadow=false
          return
        }
        const parent=o.parent?.name??''
        if(running.test(o.name)||running.test(parent)||guards.test(o.name)||/^guard_/.test(parent)||o.name.endsWith('_side_guards'))
          list.push({mesh:o,role:3})
        else if(exteriorDecals.test(o.name)||m.name==='nyc_door_notices')
          list.push({mesh:o,role:4})
        else if(decals.test(o.name)||m.name==='floor')
          list.push({mesh:o,role:2})
        else if((parent==='body'||parent.startsWith('door_'))&&/^(steel|paint|rubber|chrome|door_trim)$/.test(m.name))
          list.push({mesh:o,role:0})
        else if(m.name==='gel'||(o.name.startsWith('cab_')||parent.startsWith('cab_'))&&/^(steel|paint|rubber|chrome)$/.test(m.name))
          list.push({mesh:o,role:/^cab_(screen|speed|systems|velocity)$/.test(o.name)?2:1})
      })
    }
    applyShadows(-1)
  }
  const previous=[0,0],aperture=[0,0]
  return {
    openGangway:!!gangways,
    stock,cars,layout,length:f.length,width:f.width,height:f.height,floor:f.floor,doors:f.doors,
    cab:new Vector3((f.width/2-.1+.368)/2,f.floor+1.47,-f.length/2+1.07),
    passenger:new Vector3(.185,f.floor+1.48,f.doors.at(-1)!+.055),
    placeTrucks:bindTrucks(cars,layout),
    setInteriorCar(index){occupied=index},
    updateDetail(eye){
      if(shadows.length){
        let inside=-1
        for(let k=0;k<2;k++){
          const i=k?occupied:0
          if(k&&i===0||i<0||i>=cars.length)continue
          const car=cars[i]
          car.updateMatrix()
          if(car.parent)car.matrixWorld.multiplyMatrices(car.parent.matrixWorld,car.matrix)
          else car.matrixWorld.copy(car.matrix)
          local.copy(eye);car.worldToLocal(local)
          if(Math.abs(local.x)<f.width/2&&Math.abs(local.z)<f.length/2&&local.y>f.floor&&local.y<f.height){inside=i;break}
        }
        if(inside!==sunlit){
          applyShadows(inside)
          sunlit=inside
        }
      }
      let near=false
      for(const update of details)if(update(eye))near=true
      visibleInside=!run?.lowDetail||near
    },
    update(speed,notch,left,right,time,next,atStation=false,limit=0){
      gangways?.update()
      guardsObj?.update()
      aperture[0]=left;aperture[1]=right
      for(const leaf of leaves)leaf.node.position.z=leaf.z+leaf.slide*aperture[leaf.side]
      for(let i=0;i<2;i++){
        const amount=aperture[i]
        pilots[i].color.setHex(amount>.001?0xff2415:0x531d18)
        lamps[i].color.setHex(amount<=.001?0x2f3436:amount<previous[i]?0xff3222:0x3cff81)
        previous[i]=amount
      }
      signs.update(next,atStation,time,visibleInside)
      instruments?.update(speed,notch,left,right,next,atStation,limit)
    },
    dispose(){
      gangways?.dispose()
      guardsObj?.dispose()
      for(const material of Object.values(lenses))material.dispose()
      for(const material of printed)material.dispose()
      for(const car of cars)car.removeFromParent()
      for(const lamp of lamps)lamp.dispose()
      for(const pilot of pilots)pilot.dispose()
      instruments?.dispose();signs.dispose()
    }
  }
}
