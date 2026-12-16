// The census records trunk diameter (inches). Negative codes are canopy
// widths (decimetres) inferred from 2017 land cover, beyond that inventory.
// Neither source measures individual tree height.
import * as T from 'three'
import type {Tile} from '../city.ts'
import type {Course} from '../course.ts'
import {clamp,pointAt} from '../lines.ts'
import {streetHeight,spanAt} from '../nyc-land.ts'
import {trackOffsets} from '../union.ts'
import {Batch,random,type Shade} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {tree} from './streetscape.ts'
import {districtAt,districtId,districtSize,type Districts} from './nyc-districts.ts'
import type {CityGround} from './city-ground.ts'
import {parkwayFrame} from './astoria-alignment.ts'
import type {Mouth} from './curbs.ts'
import type {Parcels} from './city-parcels.ts'
import {canopyRange,TreeSites} from './tree-sites.ts'
import {groveDetail,treeForm,watchGrove} from './grove-detail.ts'

export type Plant=[east:number,south:number,height:number,seed:number]
type Street={d:number;dx:number;dz:number}
type StreetRoot={x:number;y:number;z:number;d:number}
type StagedGrove={
  i:number
  j:number
  center:T.Vector2
  nearLine:(x:number,z:number)=>boolean|Street
  indexed:boolean
  cell:number
  plants:Plant[]
  roots:Map<Plant,StreetRoot>
  placed:number
  batch?:Grove
}
const surveys=new WeakMap<Surfaces,{data:Districts;sites:TreeSites;parcels?:Parcels}>()
// Extra planting between mapped trees must clear the actual lots. A
// crown can overhang a roof, but keep the trunk clear of the facade.
export function treeClearance(kit:Surfaces,x:number,z:number){
  const survey=surveys.get(kit)?.data
  if(!survey)return Infinity
  const {all,blocks}=survey,cell=districtAt(x,z)
  let room=9
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const sites=all.get(cell+districtId(i,j))
    if(!sites)continue
    for(const k of sites){
      const dx=x-blocks[k]*.25,dz=z-blocks[k+1]*.25
      const w=blocks[k+2]*.05,l=blocks[k+3]*.05
      if(Math.max(Math.abs(dx),Math.abs(dz))>w+l+room)continue
      const yaw=-blocks[k+4]*.001,s=Math.sin(yaw),c=Math.cos(yaw)
      const u=Math.max(0,Math.abs(dx*c-dz*s)-w),v=Math.max(0,Math.abs(dx*s+dz*c)-l)
      if(u*u+v*v<room*room)room=Math.sqrt(u*u+v*v)
      if(room===0)return 0
    }
  }
  return room
}

function nearTree(kit:Surfaces,x:number,z:number,except=-1){
  const data=surveys.get(kit)?.data
  if(!data)return false
  const {canopy,trees}=data,r=except<0?4:2
  for(let i=Math.floor((x-r)/districtSize);i<=Math.floor((x+r)/districtSize);i++)
    for(let j=Math.floor((z-r)/districtSize);j<=Math.floor((z+r)/districtSize);j++){
      const ids=trees.get(districtId(i,j))
      if(ids?.some(k=>k!==except&&(x-canopy[k])**2+(z-canopy[k+1])**2<r*r))return true
    }
  return false
}

// The sidewalk follows the cross street's skew and the avenue's grade.
// Use its own surface coordinates for both the soil and the tree base.
export function sideStreetTrees(b:Batch,arm:Mouth,width:number,half:number,end:number,
  at:(x:number,z:number,y:number)=>T.Vector3){
  if(!b.kit.has('cityTree'))return
  const c=b.course,{side,skew}=arm,stretch=Math.hypot(1,skew)
  const seed=Math.round(10*(c.dir>0?arm.d:c.length-arm.d))
  const rng=random(Math.imul(seed,175673)+side*c.dir*48109)
  const start=(rng()<.5?1:-1)*c.dir,survey=surveys.get(b.kit)
  const along=(x:number,z:number)=>arm.d+skew*side*(x-width-2)+z*stretch
  const position=(x:number,z:number):[number,number]=>{
    const d=along(x,z),q=pointAt(c.line.path,c.dir>0?d:c.length-d),p=b.frame(d)
    return [q.x-p.dz*x*side,q.y+p.dx*x*side]
  }
  survey?.sites.arm(arm,width+4.88,end,half,x=>position(x,0))
  for(let i=0;i<4;i++){
    const x=width+11.5+i*9.69+(rng()-.5)*3.76
    if(x>end-4)break
    for(const sign of [start,-start]){
      const bank=sign*(i%2?-1:1),z=bank*(half+1.08)
      const [east,south]=position(x,z)
      const room=treeClearance(b.kit,east,south)
      if(room<1.5||nearTree(b.kit,east,south))continue
      if(survey?.parcels?.lot(...position(x,z+bank*2.3))!==undefined)continue
      const root=at(x,z,.015),limit=Math.min(7.6,room*1.61)
      b.ribbon('bed',0x594734,2,(t,k)=>{
        const u=(t-.5)*1.74/stretch
        return [at(x+u,z+side*(.5-k)*1.14,.034),u,k]
      })
      tree(b,root.x,root.y,root.z,Math.min(6.22+rng()*4.8,limit*1.95),rng,x<35?true:'mid',limit)
      break
    }
  }
}
const shade=[new T.Color(.435,.51,.61),new T.Color(.32,.45,.54),
  new T.Color(.268,.378,.533),new T.Color(.51,.52,.551)]
class Grove extends Batch{
  tint=shade[0]
  override add(shape:T.BufferGeometry,key:string,m:T.Matrix4,color:Shade){
    super.add(treeForm(shape,this.kit.has('cityBranch')),key,m,key==='cityTree'?new T.Color(color).multiply(this.tint):color)
  }
}

// The coarse terrain dips under the rail corridor. At the edges of a
// cut it can be more than a storey below the actual backyards. Use the
// same track offset and street datum as the detailed strip and houses.
function streetRoot(c:Course,{d,dx,dz}:Street){
  if(d<1||d>c.length-1||c.tunnel(d)||spanAt(c,d))return
  const rise=streetHeight(c,d)
  if(rise>=-5.9&&dx*dx+dz*dz>54**2)return
  const p=c.frame(d),tracks=trackOffsets(c,d)
  const axis=clamp((tracks[0]+tracks.at(-1)!)*.5,-12,12)
  return {x:p.x+dx-p.dz*axis,y:p.y+rise-.15,z:p.z+dz+p.dx*axis,d}
}

// Census trees share the soil and local grade of the extra pits. Keep
// the cutout inside the walking slab even when a trunk hugs the curb.
function surveyPit(b:Batch,root:StreetRoot,{u,v,width}:{u:number;v:number;width:number}){
  const p=b.frame(root.d)
  b.ribbon('bed',0x594734,2,(t,k)=>{
    const along=1.74*(t-.5),across=(k-.5)*width
    const x=u*along-v*across,z=v*along+u*across
    const d=root.d+x*p.dx+z*p.dz
    const y=b.frame(d).y+streetHeight(b.course,d)+.034
    return [new T.Vector3(root.x+x,y,root.z+z),along,k]
  })
}
export function crownHeight(size:number,seed:number){
  const variation=.879+.286*((seed>>>15)%997)/997
  return size<0?clamp((4.68-size*.095)*variation,6.3,23.8):
    clamp((3.19+2.63*Math.sqrt(size))*variation,4.1,20.75)
}

export class Canopy{
  private batch?:Grove
  get reflection(){return this.batch?.group}
  private data:Districts
  private c:Course
  private kit:Surfaces
  private scene:T.Scene
  private parkway:boolean
  private streets:Tile[]
  private sites=new TreeSites()
  private center=new T.Vector2()
  private roots=new Map<Plant,StreetRoot>()
  private staged?:StagedGrove
  plants:Plant[]=[]
  get pending(){return !!this.staged}
  get readyToPlace(){return !!this.staged&&this.staged.indexed&&this.staged.cell>=81}
  get stagedPlants(){return this.staged?.plants}
  constructor(scene:T.Scene,kit:Surfaces,c:Course,data:Districts,streets:Tile[]=[],parcels?:Parcels){
    this.scene=scene;this.c=c;this.kit=kit;this.data=data
    this.streets=streets
    surveys.set(kit,{data,sites:this.sites,parcels})
    this.parkway=c.scenery.some(st=>st.nyc?.id==='R03')
  }
  private selectCell(a:number,b:number,center:T.Vector2,nearLine:(x:number,z:number)=>boolean|Street,
    plants:Plant[],roots:Map<Plant,StreetRoot>){
    const {trees,canopy}=this.data
    const ids=trees.get(districtId(a,b))
    if(!ids)return
    for(const idx of ids){
      const east=canopy[idx],south=canopy[idx+1]
      if((east-center.x)**2+(south-center.y)**2>canopyRange**2)continue
      const site=this.sites.site(east,south,(x,z)=>!nearTree(this.kit,x,z,idx)&&treeClearance(this.kit,x,z)>.84)
      if(!site)continue
      const [x,z]=site
      const street=nearLine(x,z)
      if(street===true)continue
      // The parkway has its own surveyed medians, shoulders and planting.
      if(this.parkway&&x>5480&&x<6510&&z< -3790&&z> -4650){
        let d=(6117-x)*.725+(-3960-z)*.689
        for(let n=0;n<2;n++){
          const p=parkwayFrame(d)
          d+=(x-p.x)*p.dx+(z-p.z)*p.dz
        }
        const p=parkwayFrame(d)
        if(Math.hypot(x-p.x,z-p.z)<50)continue
      }
      const seed=(Math.imul(east,148973)^Math.imul(south,380041))>>>0
      const plant:Plant=[x,z,crownHeight(canopy[idx+2],seed),seed]
      plants.push(plant)
      if(street){
        const root=streetRoot(this.c,street)
        if(root)roots.set(plant,root)
      }
    }
  }
  private placePlant(b:Grove,plant:Plant,ground:CityGround,center:T.Vector2,roots:Map<Plant,StreetRoot>,detailed:boolean){
    const [x,z,h,seed]=plant,root=roots.get(plant)
    const at=root??ground.surface(x,z)
    const pit=root&&this.sites.sidewalk(x,z)
    if(root&&pit)surveyPit(b,root,pit)
    const limit=pit?Math.max(4,1.76*treeClearance(this.kit,x,z)):Infinity
    b.tint=shade[seed%shade.length]
    const y=at.y+(pit?.165:-.14),height=Math.min(h,limit*2.63)
    // Identical seeds keep the same height, species, colour and turn
    // as a crown approaches the viewer or moves into the background.
    const fallback=!detailed&&!!root&&(x-center.x)**2+(z-center.y)**2<208**2
    tree(b,at.x,y,at.z,height,random(seed),fallback,limit)
    if(detailed){
      tree(b,at.x,y,at.z,height,random(seed),'mid',limit)
      tree(b,at.x,y,at.z,height,random(seed),true,limit)
    }
  }
  private finishGrove(b:Grove,center:T.Vector2){
    b.finish()
    b.group.userData.noSSR=true
    // A street tree casts a detailed moving shadow on its neighbours.
    // Distant crowns already cast batched shadows in the ground atlas.
    for(const o of b.group.children)if(o instanceof T.InstancedMesh)
      o.castShadow=o.geometry.userData.streetTree===true
    watchGrove(this.kit,b.group)
    groveDetail(this.kit,{x:center.x,z:center.y})
    this.scene.add(b.group)
  }
  abort(){
    this.staged?.batch?.dispose()
    this.staged=undefined
  }
  begin(i:number,j:number,active:boolean,nearLine:(x:number,z:number)=>boolean|Street){
    this.abort()
    if(!active){
      watchGrove(this.kit)
      this.batch?.dispose();this.batch=undefined;this.plants=[]
      this.roots.clear()
      return
    }
    this.staged={
      i,j,center:new T.Vector2((i+.5)*districtSize,(j+.5)*districtSize),
      nearLine,indexed:false,cell:0,plants:[],roots:new Map(),placed:0
    }
  }
  stepSelect(deadlineMs=Infinity){
    const s=this.staged
    if(!s)return false
    if(!s.indexed){
      this.sites.index(this.streets,s.center.x,s.center.y)
      s.indexed=true
      if(performance.now()>=deadlineMs)return true
    }
    let worked=false
    while(s.cell<81){
      const a=s.i-4+Math.floor(s.cell/9),b=s.j-4+(s.cell%9)
      s.cell++
      if(this.data.trees.has(districtId(a,b))){
        this.selectCell(a,b,s.center,s.nearLine,s.plants,s.roots)
        worked=true
      }
      if(worked&&performance.now()>=deadlineMs)break
    }
    return s.cell<81
  }
  stepPlace(ground:CityGround,deadlineMs=Infinity){
    const s=this.staged
    if(!s)return false
    if(!s.plants.length){
      watchGrove(this.kit)
      this.batch?.dispose();this.batch=undefined
      this.plants=[];this.roots.clear()
      this.center.copy(s.center)
      this.staged=undefined
      return false
    }
    const b=s.batch??=new Grove(this.c,this.kit,'NYC street trees')
    if(s.placed<s.plants.length){
      const detailed=this.kit.has('cityBranch')
      do{
        const end=Math.min(s.placed+24,s.plants.length)
        for(;s.placed<end;s.placed++)
          this.placePlant(b,s.plants[s.placed],ground,s.center,s.roots,detailed)
      }while(s.placed<s.plants.length&&performance.now()<deadlineMs)
      if(s.placed<s.plants.length||performance.now()>=deadlineMs)return true
    }
    this.batch?.dispose()
    this.batch=b
    this.plants=s.plants
    this.roots=s.roots
    this.center.copy(s.center)
    this.staged=undefined
    this.finishGrove(b,this.center)
    return false
  }
  step(ground:CityGround,deadlineMs=Infinity){
    if(!this.staged)return false
    if(!this.staged.indexed||this.staged.cell<81){
      if(this.stepSelect(deadlineMs)||performance.now()>=deadlineMs)return true
    }
    return this.stepPlace(ground,deadlineMs)
  }
  flush(ground:CityGround){
    while(this.step(ground,Infinity)){}
  }
  select(i:number,j:number,active:boolean,nearLine:(x:number,z:number)=>boolean|Street){
    this.abort()
    watchGrove(this.kit)
    this.batch?.dispose();this.batch=undefined;this.plants=[]
    this.roots.clear()
    if(!active)return
    this.center.set((i+.5)*districtSize,(j+.5)*districtSize)
    this.sites.index(this.streets,this.center.x,this.center.y)
    for(let a=i-4;a<=i+4;a++)for(let b=j-4;b<=j+4;b++)
      this.selectCell(a,b,this.center,nearLine,this.plants,this.roots)
  }
  place(ground:CityGround){
    if(this.batch||!this.plants.length)return
    const b=this.batch=new Grove(this.c,this.kit,'NYC street trees')
    const detailed=this.kit.has('cityBranch')
    for(const plant of this.plants)this.placePlant(b,plant,ground,this.center,this.roots,detailed)
    this.finishGrove(b,this.center)
  }
  dispose(){
    this.abort()
    watchGrove(this.kit)
    this.batch?.dispose();this.batch=undefined
    this.plants=[];this.roots.clear()
    surveys.delete(this.kit)
  }
}
