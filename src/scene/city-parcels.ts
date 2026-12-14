// Surface features from OSM along the above-ground rights of way. Group
// them into the same districts as the buildings. Paths, parking stripes
// and car positions are materialized only for visible neighbourhoods.
import * as T from 'three'
import {unzip} from '../city.ts'
import {pointAt} from '../lines.ts'
import {districtAt,districtId,districtSize,loadDistricts,type Districts} from './nyc-districts.ts'
import type {Surfaces} from './materials.ts'
import {random,type Batch} from './geometry.ts'
import {parkedCar,type Parked} from './parked-car.ts'
import {parkingStripes} from './nyc-side-streets.ts'
import {inAquariumLot} from './aquarium-lot.ts'
import {inYankeePlaza} from './yankee-plaza.ts'
import {arvernePlanting} from './arverne-coast.ts'
import {roadCar,streetSeed} from './road-fleet.ts'

type Point=[number,number]
type Outline={offset:number;kind:number;points:Point[];x:number;z:number;radius:number;bays?:Bay[]}
type Bay={x:number;z:number;yaw:number;seed:number;occupied?:boolean}
const colors=['','#595754','#907b60','#515c3d','#3e4c32','#5b6b3b','#765e50','#454647','#496a53','#437d85']

function contains(points:Point[],x:number,z:number){
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[u,v]=points[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
  }
  return inside
}

// Keep all four separating axes, including the two of an angled bay.
// Dimensions include a little room for mirrors and imperfect alignment.
const halfWidth=1.073,halfLength=2.56
function overlaps(b:Bay,x:number,z:number,yaw:number,w:number,l:number){
  const dx=b.x-x,dz=b.z-z
  if(Math.max(Math.abs(dx),Math.abs(dz))>w+l+3)return false
  const c=Math.abs(Math.cos(yaw-b.yaw)),s=Math.abs(Math.sin(yaw-b.yaw))
  return Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<w+halfWidth*c+halfLength*s&&
    Math.abs(dz*Math.cos(yaw)+dx*Math.sin(yaw))<l+halfLength*c+halfWidth*s&&
    Math.abs(dx*Math.cos(b.yaw)-dz*Math.sin(b.yaw))<halfWidth+w*c+l*s&&
    Math.abs(dz*Math.cos(b.yaw)+dx*Math.sin(b.yaw))<halfLength+l*c+w*s
}

// A mapped individual parking space takes precedence over a generated
// row. The latter follows the longest edge of a lot. All four corners of
// each bay must fit, including in the notch of an L-shaped parcel.
function parking(lot:Outline,marked:Outline[]){
  const {x,z,points,kind}=lot
  let du=0,dv=0,longest=0
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const dx=points[i][0]-points[j][0],dz=points[i][1]-points[j][1]
    const len=Math.hypot(dx,dz)
    if(len>longest){longest=len;du=dx/len;dv=dz/len}
  }
  const bays:Bay[]=[]
  function add(x:number,z:number,yaw:number){
    const seed=Math.imul(Math.round(4*x),75521)^Math.imul(Math.round(4*z),7837)
    bays.push({x,z,yaw,seed:seed>>>0})
  }
  if(kind===10){
    if(longest>=4&&longest<6.8)add(x,z,Math.atan2(du,dv))
    return bays
  }
  if(longest<7||lot.radius>195||marked.some(q=>contains(points,q.x,q.z)))return bays
  const ring=points.map(([a,b]):Point=>[(a-x)*du+(b-z)*dv,(b-z)*du-(a-x)*dv])
  const u=ring.map(q=>q[0]),v=ring.map(q=>q[1])
  const left=Math.min(...u),bottom=Math.min(...v)
  const width=Math.max(...u)-left,depth=Math.max(...v)-bottom
  const rank=Math.max(1,Math.floor(depth/16)),n=Math.floor((width-.73)/2.71)
  for(let j=0;j<rank;j++)for(const side of depth<14?[1]:[-1,1]){
    const b=bottom+(j+.5)*depth/rank+side*(depth/(2*rank)-3.1)
    for(let i=0;i<n;i++){
      const a=left+width*.5+(i+.5-.5*n)*2.71
      if(!contains(ring,a,b)||!contains(ring,a-1.29,b-2.63)||!contains(ring,a+1.29,b-2.63)||
         !contains(ring,a-1.29,b+2.63)||!contains(ring,a+1.29,b+2.63))continue
      add(x+du*a-dv*b,z+dv*a+du*b,Math.atan2(-dv,du)+(side>0?Math.PI:0))
    }
  }
  return bays
}

const books=new WeakMap<Surfaces,Parcels>()
export const streetParcels=(kit:Surfaces)=>books.get(kit)
let pending:Promise<Parcels>|undefined
export async function loadParcels(kit:Surfaces){
  const book=await (pending??=Promise.all([unzip(T.DefaultLoadingManager.resolveURL('/data/nyc-parcels.bin')),loadDistricts()])
    .then(([bytes,atlas])=>new Parcels(new Int16Array(bytes),atlas)).catch(e=>{pending=undefined;throw e}))
  books.set(kit,book)
}

export class Parcels{
  private index=new Map<number,Outline[]>()
  private data:Int16Array
  private atlas?:Districts
  constructor(data:Int16Array,atlas?:Districts){
    this.data=data
    this.atlas=atlas
    // Index offsets instead of allocating tens of thousands of paths.
    for(let i=0;i<data.length;){
      const [kind,n,x,z]=[data[i],data[i+1],data[i+2],data[i+3]]
      if(n<3||kind<1||kind>10||i+4+2*n>data.length)throw Error('Invalid NYC surface feature')
      let r=0
      for(let j=i+4;j<i+4+2*n;j++)r=Math.max(r,Math.abs(data[j]))
      const radius=Math.ceil(r*.25)
      const outline={kind,x,z,radius,points:[] as Point[],offset:i}
      for(let a=Math.floor((x-radius)/districtSize);a<=Math.floor((x+radius)/districtSize);a++){
        for(let b=Math.floor((z-radius)/districtSize);b<=Math.floor((z+radius)/districtSize);b++){
          const cell=districtId(a,b)
          let list=this.index.get(cell)
          if(!list)this.index.set(cell,list=[])
          list.push(outline)
        }
      }
      i+=4+2*n
    }
  }
  private near(x:number,z:number,range:number){
    const seen=new Set<Outline>()
    for(let a=Math.floor((x-range)/districtSize);a<=Math.floor((x+range)/districtSize);a++){
      for(let b=Math.floor((z-range)/districtSize);b<=Math.floor((z+range)/districtSize);b++){
        const list=this.index.get(districtId(a,b))
        if(!list)continue
        for(const q of list){
          if(seen.has(q)||Math.max(Math.abs(q.x-x),Math.abs(q.z-z))>range+q.radius)continue
          if(!q.points.length){
            const start=q.offset
            for(let i=start+4;i<start+4+2*this.data[start+1];i+=2)
              q.points.push([q.x+this.data[i]*.25,q.z+this.data[i+1]*.25])
          }
          seen.add(q)
        }
      }
    }
    return Array.from(seen)
  }
  bays(x:number,z:number,range:number){
    const nearby=this.near(x,z,range)
    const result:Bay[]=[]
    for(const q of nearby){
      if(q.kind!==7&&q.kind!==10)continue
      if(!q.bays){
        const marked=q.kind===7?this.near(q.x,q.z,q.radius).filter(b=>b.kind===10):[]
        q.bays=parking(q,marked)
      }
      for(const bay of q.bays)if(Math.max(Math.abs(bay.x-x),Math.abs(bay.z-z))<=range)result.push(bay)
    }
    return result
  }
  lot(x:number,z:number){
    return this.near(x,z,0).find(r=>r.kind===7&&contains(r.points,x,z))?.offset
  }
  canPark(bay:Bay,curb=false){
    if(bay.occupied!==undefined)return bay.occupied
    bay.occupied=false
    if(bay.seed%11>6)return false
    // Footprints and parking are from different vintages. Reject any
    // conflicts once, independently of train direction and streaming.
    if(this.atlas){
      const {blocks,all}=this.atlas,cell=districtAt(bay.x,bay.z)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const sites=all.get(cell+districtId(i,j))
        if(sites)for(const k of sites){
          if(overlaps(bay,blocks[k]*.25,blocks[k+1]*.25,-blocks[k+4]*.001,
            blocks[k+2]*.05+.36,blocks[k+3]*.05+.36))return false
        }
      }
    }
    for(const q of this.bays(bay.x,bay.z,5.7)){
      // A roadside candidate is always subordinate to a marked space.
      // Only use seed order when comparing members of the same lot.
      if(q!==bay&&(curb||q.seed<=bay.seed)&&q.seed%11<=6&&overlaps(bay,q.x,q.z,q.yaw,halfWidth,halfLength))return false
    }
    bay.occupied=true
    return true
  }
  paint(ctx:CanvasRenderingContext2D,x:number,z:number,range:number){
    const layers=colors.map(()=>new Path2D())
    for(const {points,kind} of this.near(x,z,range)){
      if(kind===10)continue
      const path=layers[kind]
      path.moveTo(...points[0])
      for(let i=1;i<points.length;i++)path.lineTo(...points[i])
      path.closePath()
    }
    for(let i=1;i<colors.length;i++){
      ctx.fillStyle=colors[i];ctx.fill(layers[i])
      if(i===7||i===8){
        ctx.strokeStyle=i===7?'#868379':'#bcba9a';ctx.lineWidth=i===7?.42:.21
        ctx.stroke(layers[i])
      }
    }
    const stripes=new Path2D()
    for(const bay of this.bays(x,z,range)){
      const u=Math.cos(bay.yaw),v=Math.sin(bay.yaw)
      for(const s of [-1,1]){
        const a=bay.x+u*s*1.31,b=bay.z-v*s*1.31
        stripes.moveTo(a-2.47*v,b-2.47*u);stripes.lineTo(a+2.47*v,b+2.47*u)
      }
    }
    ctx.strokeStyle='#ada794';ctx.lineWidth=.12;ctx.stroke(stripes)
  }

  // Beyond the street strip each car is only a few pixels across.
  // Stamp the same make, colour and orientation into the ground map.
  // Break expensive occupancy checks across frames on the first visit.
  *parked(ctx:CanvasRenderingContext2D,x:number,z:number,range:number,scale:number,lamps:Path2D,
    near:(x:number,z:number)=>boolean,cars:Parked[]){
    let count=0
    for(const bay of this.bays(x,z,range)){
      if(++count%128===0)yield
      const u=bay.x-x,v=bay.z-z
      if(bay.seed%37===0){
        lamps.moveTo(u,v);lamps.lineTo(u+.1,v)
      }
      if(near(bay.x,bay.z)||!this.canPark(bay))continue
      const car=model(bay)
      if(u*u+v*v<249*249&&cars.length<400){
        cars.push(car)
        continue
      }
      const {yaw,color,suv}=car
      const c=scale*Math.cos(yaw),s=scale*Math.sin(yaw)
      ctx.save()
      ctx.setTransform(c,-s,s,c,(u+range)*scale,(v+range)*scale)
      ctx.fillStyle='#0d1012c4';ctx.fillRect(-1.15,-2.36,2.41,5.08)
      ctx.fillStyle='#263039';ctx.fillRect(-.98,-2.25,1.96,4.52)
      ctx.fillStyle='#'+color.toString(16).padStart(6,'0')
      ctx.fillRect(-.9,-2.26,1.8,.84)
      ctx.fillRect(-.77,-.78,1.54,suv?2.55:1.84)
      ctx.fillRect(-.9,1.69,1.8,.56)
      ctx.restore()
    }
  }
}

const finishes=[0xe2e3e2,0x53595e,0x2f3033,0xb5babd,0x264563,0xdbdcd9,0xc8c6b9,0x2a2c2f,0x782929,0x818483]
function model(bay:Bay){
  const rng=random(bay.seed)
  const yaw=bay.yaw+(rng()>.75?Math.PI:0)+.05*(rng()-.5)
  return {x:bay.x,z:bay.z,yaw,color:finishes[Math.floor(rng()*finishes.length)],suv:rng()<.42,variation:rng()}
}

export type CurbSegment={x:number;z:number;u:number;v:number;length:number;kind:number}
// The pavement atlas keeps whole polylines so the placement phase is
// stable. Leave space before each junction, including crossing lines
// that don't share a node. Reject the same building conflicts as a lot.
export function* atCurb(book:Parcels,roads:CurbSegment[],x:number,z:number,
  near:(x:number,z:number)=>boolean,cars:Parked[],trees:[number,number,number,number][]){
  const parked:Bay[]=[]
  let count=0
  for(const road of roads){
    const {u,v,kind:roadKind,length}=road
    if(roadKind>9||length<21)continue
    const yaw=Math.atan2(u,v)
    const from=Math.max(8,(x-road.x)*u+(z-road.z)*v-238)
    const end=Math.min(length-8,(x-road.x)*u+(z-road.z)*v+238)
    for(let i=Math.ceil(from/7.26);i*7.26<end;i++)for(const side of [-1,1]){
      if(cars.length>=580)return
      const d=i*7.26+side*1.14,offset=side*(roadKind===8?3.01:4.96)
      const a=road.x+d*u+v*offset,b=road.z+d*v-u*offset
      if((a-x)**2+(b-z)**2>236**2||near(a,b))continue
      const seed=(Math.imul(Math.round(a*4),492391)^Math.imul(Math.round(b*4),133871))>>>0
      if(seed%11>5)continue
      if(++count%94===0)yield
      const bay={x:a,z:b,seed,yaw:side>0?yaw:yaw+Math.PI}
      if(!book.canPark(bay,true))continue
      if(roads.some(line=>{
        if(line===road)return false
        const du=a-line.x,dv=b-line.z,along=du*line.u+dv*line.v
        // The same centreline can occur twice at a tile seam. Its
        // second occurrence must not turn the whole road into a junction.
        if(Math.abs(u*line.u+v*line.v)>.9999&&
          Math.abs((du-v*offset)*line.v-(dv+u*offset)*line.u)<.77)return false
        const limit=line.kind===8?6.86:9
        return along>-limit&&along<line.length+limit&&Math.abs(du*line.v-dv*line.u)<limit
      }))continue
      if(parked.some(q=>overlaps(bay,q.x,q.z,q.yaw,halfWidth,halfLength)))continue
      if(trees.some(t=>Math.abs(a-t[0])<3&&Math.abs(b-t[1])<3&&overlaps(bay,t[0],t[1],0,.38,.38)))continue
      parked.push(bay)
      const {kind:style,paint,variation}=roadCar(streetSeed(a,b),'local')
      cars.push({x:a,z:b,yaw:bay.yaw+(variation-.5)*.048,kind:style,color:paint,suv:style==='suv',variation})
    }
  }
}
export function parkedLots(b:Batch,a:number,z:number,width:number,axis:(d:number)=>number,
  vacant?:(d:number,side:number)=>boolean){
  const book=books.get(b.kit)
  if(!book)return
  const c=b.course,mid=(a+z)/2
  const survey=(d:number)=>pointAt(c.line.path,c.dir>0?d:c.length-d)
  const center=survey(mid)
  for(const bay of book.bays(center.x,center.y,(z-a)*.5+64)){
    if(inAquariumLot(bay.x,bay.z)||inYankeePlaza(bay.x,bay.z)||arvernePlanting(bay.x,bay.z))continue
    let d=mid,x=0
    for(let n=0;n<4;n++){
      const q=survey(d),p=c.frame(d)
      d+=(bay.x-q.x)*p.dx+(bay.z-q.y)*p.dz
      x=-(bay.x-q.x)*p.dz+(bay.z-q.y)*p.dx
    }
    if(d<a||d>=z||Math.abs(x)<width+6.93||Math.abs(x)>60)continue
    parkingStripes(b,d,x,axis,bay.yaw,bay.seed)
    if(!book.canPark(bay))continue
    const {yaw,color,suv,variation}=model(bay)
    parkedCar(b,d,x+axis(d),-.146,yaw,color,suv,variation)
  }
  if(!vacant)return
  // Sample just behind the curb so only lots with actual frontage on
  // this avenue get a low fence. Keep cross streets, station exits and
  // a drive opening free, with the same post spacing in either direction.
  const pitch=2.44
  const lo=c.dir>0?a:c.length-z,hi=c.dir>0?z:c.length-a
  for(const side of [-1,1]){
    const x=side*(width+3.97)
    const lot=(d:number)=>{
      const q=survey(d),p=c.frame(d)
      return book.lot(q.x-p.dz*x,q.y+p.dx*x)
    }
    for(let i=Math.floor(lo/pitch);i<=Math.ceil(hi/pitch);i++){
      const d=c.dir>0?i*pitch:c.length-i*pitch
      if(d<a||d>=z||!vacant(d,side))continue
      const parcel=lot(d)
      if(parcel===undefined||lot(d-1)!==parcel||lot(d+1)!==parcel)continue
      const slot=(i+parcel)%11
      if(slot<3)continue
      const u=x+axis(d),edge=0x393e40
      b.box('cement',d,u,-.034,.25,.28,pitch+.01,0x99938b)
      for(const h of [.27,1.15])b.box('column',d,u,h,.065,.066,pitch+.02,edge)
      for(let j=0;j<9;j++){
        const v=d+(j/9-.5)*pitch,w=j?.032:.09
        b.box('column',v,x+axis(v),.675,w,1.18,w,edge)
      }
      if(slot===3||slot===10){
        const v=d+(slot===3?-1:1)*c.dir*pitch*.45
        b.pole('column',v,x+axis(v)+side*.37,.406,.093,1.11,0xe6a143)
      }
    }
  }
}
