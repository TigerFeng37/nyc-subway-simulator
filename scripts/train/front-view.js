// Offline, orthographic photographs of the same lead cars as RailWorld.
// Render full-detail rolling stock, including its own sign UVs and glass.
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {loadStock,makeTrain} from '../../src/train/index.ts'
import {isExpress} from '../../src/nyc-services.ts'
import {routeLabel} from '../../src/nyc-atlas.ts'
import {nycNetwork} from '../../src/trip-planner.ts'
import {frontFile} from '../../src/train-front.ts'
import {stockOptions} from '../../src/rolling-stock.ts'

const net=nycNetwork()
const scene=new T.Scene()
const width=640,height=768
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(width*2,height*2)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=.96
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
scene.environment=pmrem.fromScene(room,.032,.1,100,{size:256}).texture
scene.environmentIntensity=.77
room.dispose()
pmrem.dispose()
const key=new T.DirectionalLight(0xfff9ed,2.5)
key.position.set(-4,8,-9)
key.castShadow=true
key.shadow.mapSize.set(2048,2048)
Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.05,far:24})
key.shadow.camera.updateProjectionMatrix()
key.shadow.normalBias=.003
key.shadow.bias=-.00008
key.shadow.radius=3
const fill=new T.DirectionalLight(0xd5e7ff,1.12)
fill.position.set(6,4,-5)
const rim=new T.DirectionalLight(0xe9efff,1.9)
rim.position.set(2,5,2)
scene.add(key,key.target,fill,rim,new T.HemisphereLight(0xf3f6ff,0xa49990,1.04))
const camera=new T.OrthographicCamera(-1.65,1.65,1.98,-1.98,.01,60)
camera.position.set(0,1.895,-10)
camera.lookAt(0,1.895,0)
const output=document.createElement('canvas')
output.width=width;output.height=height
const ctx=output.getContext('2d')
ctx.imageSmoothingQuality='high'
let stock

export function jobs(){
  const queue=new Map()
  for(const line of Object.values(net))for(const train of stockOptions(line))for(const dir of [1,-1]){
    const file=frontFile({...line,train},dir)
    if(!queue.has(file))queue.set(file,{file,code:line.code,dir,series:train.series})
  }
  return [...queue.values()].sort((a,b)=>a.series.localeCompare(b.series))
}

export async function portrait({code,dir,series}){
  const line=net[code],spec=stockOptions(line).find(s=>s.series===series)
  if(stock?.spec.series!==spec.series){
    stock?.dispose()
    stock=await loadStock(spec)
  }
  const calls=dir>0?line.stops:line.stops.toReversed()
  const train=makeTrain({...stock,spec},calls.at(-1).name,'21S',line.stops,{
    route:routeLabel(code),type:isExpress(code)&&code!=='NYCF'?'Express':undefined,direction:dir,calls
  })
  for(const [index,car] of train.cars.entries())car.position.z=spec.length*(index+.5)
  const car=train.cars[0]
  scene.add(car)
  car.traverse(obj=>{
    if(!obj.isMesh||obj.material.transparent)return
    obj.castShadow=obj.receiveShadow=true
  })
  train.update(0,0,0,0,0,calls[0].name,true,0)
  renderer.render(scene,camera)
  ctx.clearRect(0,0,width,height)
  ctx.drawImage(renderer.domElement,0,0,width,height)
  const result=output.toDataURL('image/webp',.94)
  train.dispose()
  return result
}
