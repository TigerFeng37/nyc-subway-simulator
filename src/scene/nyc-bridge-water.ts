import * as T from 'three'
import type {Course} from '../course.ts'
import {pointAt} from '../lines.ts'
import {citySpans,type Span,waterLevel} from '../nyc-land.ts'
import shoreline from '../data/nyc-hydrography.json' with {type:'json'}
import type {Surfaces} from './materials.ts'
import {Batch,PI} from './geometry.ts'
import {center} from './nyc-bridge-steel.ts'
import {FerryTraffic} from './nyc-ferry.ts'
import {liftSkyline} from './nyc-bridge-lift.ts'
import {shorelineFeatures} from './nyc-bridge-shore.ts'
import {Marsh,saltMeadow,waterfront} from './tidal-marsh.ts'
import {bayCrossings} from './bay-crossings.ts'
import {airport} from './bay-airport.ts'
import {RoadTraffic} from './nyc-bridge-traffic.ts'
import {shoreSilhouette} from './reflections.ts'
import {suspensionSkyline} from './nyc-bridge-suspension.ts'
import {eastRiverApproaches} from './nyc-bridge-approach.ts'

type Region=keyof typeof shoreline
type Shapes=number[][][]
const region=(p:Span):Region=>p.kind.endsWith('Channel')?'jamaica':p.kind as Region
const suspensionBridge=(p:Span)=>p.kind==='manhattan'||p.kind==='williamsburg'
const reach=1220

// The flat shore extends inland at tide level. On the grade to Canal
// Street that would put a solid sheet through the rails and both blind
// approaches. Cut a narrow corridor only on the landward side, where a
// covered alignment actually passes through this plane.
function clearApproach(c:Course,ground:T.Shape,origin:number,start:number,step:number,h:number){
  const frame=c.frame(origin),pitch=18
  let first=Infinity,last=-Infinity
  for(let u=0;u<=reach+320;u+=pitch){
    const d=start+u*step
    if(!c.tunnel(d))continue
    const y=c.frame(d).y
    if(y<h-9||y>h+1.08)continue
    first=Math.min(first,u-pitch);last=u+pitch
  }
  if(first>last)return
  const left:T.Vector2[]=[],right:T.Vector2[]=[]
  for(let u=first;u<=last;u+=pitch){
    const {x,z,dx,dz}=c.frame(start+u*step)
    const at=(w:number)=>new T.Vector2(x-frame.x-dz*w,frame.z-z-dx*w)
    left.push(at(-34));right.push(at(34))
  }
  ground.holes.push(new T.Path(left.concat(right.reverse())))
}

// Project decimetre shoreline vectors into the smoothed railway frame
// once per crossing. Keep the water horizontal across the entire channel,
// including bends and islands, independent of the train's vertical grade.
function harbor(c:Course,p:Span,material:T.ShaderMaterial,kit:Surfaces){
  const key=region(p),area=shoreline[key] as Shapes
  const d=center(p),frame=c.frame(d)
  const point=pointAt(c.line.path,c.dir===1?d:c.length-d)
  const h=waterLevel(p.kind)
  const polygon=(r:number[])=>{
    const points:T.Vector2[]=[]
    for(let i=0;i<r.length;i+=2)points.push(new T.Vector2(.1*r[i]-point.x,point.y-.1*r[i+1]))
    return points
  }
  // Cut water out of the land. Overlapping kilometre-wide planes have
  // unreliable depth ordering at the low viewing angle of the cab.
  const ground=new T.Shape([[-12600,-12600],[-12600,12600],[12600,12600],[12600,-12600]]
    .map(([x,y])=>new T.Vector2(x,y)))
  const land=[ground]
  const shapes=area.map(([outline,...holes])=>{
    const border=polygon(outline)
    const shape=new T.Shape(border)
    ground.holes.push(new T.Path(border))
    shape.holes=holes.map(hole=>{
      const shore=polygon(hole)
      land.push(new T.Shape(shore))
      return new T.Path(shore)
    })
    return shape
  })
  const geometry=new T.ShapeGeometry(shapes)
  geometry.rotateX(-PI/2)
  const origin={x:frame.x-point.x,z:frame.z-point.y,y:h}
  const marsh=key==='jamaica'?new Marsh(kit,material,area,origin):undefined
  const mesh=new T.Mesh(geometry,marsh?.water??material)
  mesh.name='Tidal water / '+key
  mesh.position.set(frame.x,h,frame.z)
  if(suspensionBridge(p)){
    clearApproach(c,ground,d,p.from,-1,h)
    clearApproach(c,ground,d,p.to,1,h)
  }
  const bank=new T.ShapeGeometry(land)
  bank.rotateX(-PI/2)
  const coat=key==='jamaica'?'grass':'cityGround'
  if(coat==='cityGround'){
    const {position,uv}=bank.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,point.x+position.getX(i),point.y+position.getZ(i))
  }
  const fallback=marsh||kit.has(coat)?undefined:new T.MeshStandardMaterial({roughness:.971,color:0x655f52})
  const terrain=new T.Mesh(bank,marsh?.ground??fallback??kit.material(coat))
  terrain.receiveShadow=true
  terrain.position.set(frame.x,h+.019,frame.z)
  return {water:mesh,terrain,fallback,marsh,origin}
}

class CrossingView{
  root=new T.Group()
  private water:T.Mesh
  private terrain:T.Mesh
  private fallback?:T.Material
  private scenery:Batch
  private marsh?:Marsh
  private highway?:ReturnType<typeof bayCrossings>
  private flight?:ReturnType<typeof airport>
  private silhouette?:ReturnType<typeof shoreSilhouette>
  private cars?:RoadTraffic
  ferries?:FerryTraffic
  private a:number
  private z:number
  constructor(c:Course,kit:Surfaces,material:T.ShaderMaterial,spans:Span[],houses?:Int16Array){
    const p=spans.find(q=>q.kind==='northChannel'||q.kind==='southChannel')??spans[0]
    this.root.name='Bridge district / '+region(p)
    this.a=spans[0].from
    this.z=spans.at(-1)!.to
    const {water,terrain,fallback,marsh,origin}=harbor(c,p,material,kit)
    this.marsh=marsh
    this.water=water;this.terrain=terrain;this.fallback=fallback
    this.root.add(this.terrain,this.water)
    this.scenery=new Batch(c,kit,'Bridge towers')
    if(p.kind==='manhattan'||p.kind==='williamsburg'){
      suspensionSkyline(this.scenery,p)
      eastRiverApproaches(this.scenery,p)
      this.ferries=new FerryTraffic(p.kind,origin,kit,material,this.root)
    }
    if(p.kind==='broadway')liftSkyline(this.scenery,p)
    shorelineFeatures(this.scenery,p,shoreline[region(p)] as Shapes,spans)
    if(marsh){
      saltMeadow(this.scenery,marsh,spans,origin)
      if(houses)waterfront(this.scenery,marsh,houses,origin)
      this.highway=bayCrossings(this.scenery,origin)
      this.flight=airport(this.scenery,origin)
      this.root.add(this.flight.group)
    }
    this.scenery.finish()
    this.root.add(this.scenery.group)
    if(suspensionBridge(p)||p.kind==='broadway'){
      this.cars=new RoadTraffic(c,p,kit)
      this.root.add(this.cars.mesh)
    }
  }
  update(d:number,time:number,night=0){
    this.root.visible=d>this.a-reach&&d<this.z+reach
    if(!this.root.visible)return
    this.cars?.update(time,d)
    this.highway?.update(time)
    this.flight?.update(time)
    this.ferries?.update(time,night)
  }
  reflection(uniforms:T.ShaderMaterial['uniforms']){
    this.silhouette??=shoreSilhouette(this.scenery.group,uniforms)
    return {shore:this.silhouette,height:this.water.position.y,water:this.water,terrain:this.terrain}
  }
  dispose(){
    this.silhouette?.geometry.dispose()
    this.silhouette?.material.dispose()
    this.silhouette?.dispose()
    this.root.removeFromParent();this.water.geometry.dispose()
    this.scenery.dispose()
    this.terrain.geometry.dispose();this.fallback?.dispose()
    this.marsh?.dispose()
    this.highway?.dispose()
    this.flight?.dispose()
    this.cars?.dispose()
    this.ferries?.dispose()
    this.root.clear()
  }
}

export class NYCWaters{
  private views:CrossingView[]=[]
  constructor(c:Course,kit:Surfaces,scene:T.Scene,material:T.ShaderMaterial,houses?:Int16Array){
    const regions=new Map<Region,Span[]>()
    for(const p of citySpans(c)){
      const key=region(p)
      if(!regions.has(key))regions.set(key,[])
      regions.get(key)!.push(p)
    }
    for(const spans of regions.values()){
      const view=new CrossingView(c,kit,material,spans,houses)
      view.root.userData.noSSR=true
      scene.add(view.root)
      this.views.push(view)
    }
  }
  update(d:number,time:number,night=0){
    for(const view of this.views)view.update(d,time,night)
  }
  get ferries(){
    return this.views.find(v=>v.root.visible&&v.ferries)?.ferries
  }
  reflection(uniforms:T.ShaderMaterial['uniforms']){
    return this.views.find(v=>v.root.visible)?.reflection(uniforms)
  }
  dispose(){
    for(const view of this.views)view.dispose()
    this.views=[]
  }
}
