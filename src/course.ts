import {gardenSwitch} from './nyc-brighton.ts'
import type {BuiltDecks} from './nyc-decks.ts'
import {clamp, hasCityHallLoop, mix, segment, type Dir, type Line, type Point, type Stop} from './lines.ts'
import {drawgearProfile,type TrainSpec} from './train/fleet.ts'
import {ArcherEnd} from './nyc-archer.ts'
import {CityHallLoop} from './nyc-city-hall.ts'

export interface TrackStop {
  d:number;i:number;side:Dir;src:number;span?:number;width?:number;level?:string
  layout?:'side'|'island'|'stacked'|'twin';platform?:string
  nyc?:{id:string;decks?:BuiltDecks;level?:'upper'|'lower';edge:number;uptown:boolean;passing?:boolean}
  ground?:number;railZ?:number;platformDepth?:number;elevationSource?:'shared'|'published'|'model'
}
export type Platform = TrackStop & {stop:Stop; index:number; half:number; outside:boolean; edge:number}
export type Track = {path:Point[];turnouts?:[from:number,to:number][];railLevel?:(d:number)=>number;stops:TrackStop[];passing?:(TrackStop&{stop:Stop})[];zones:[distance:number,tunnel:0|1,kmh:number][];profile:[d:number,altitude:number,half:number][]}
export type Tracks = Record<string,[Track,Track]>
export type Frame = {x:number;y:number;z:number;dx:number;dz:number;yaw:number;pitch:number}
export type Profile = {tunnel:boolean;limit:number;curve:number;grade:number}
const STEP=2
const margin=500

const range=(arr:{d:number}[],d:number)=>segment(arr,d,s=>s.d)
function mixAngle(a:number,b:number,t:number){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t}

/** A rigid body follows the chord between the two trucks on either track. */
export function truckChord(a:Frame,b:Frame):Frame{
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,
    dx:dx/n,dz:dz/n,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(b.y-a.y,n)}
}

// Each half of the drawbar pivots under the end sill. Keep their sum
// constant on a curve, including the shift of the pivots on a grade.
function couplerGap(a:Frame,b:Frame,length:number,arm:number,h:number){
  const ca=Math.cos(a.pitch),cb=Math.cos(b.pitch),sa=Math.sin(a.pitch),sb=Math.sin(b.pitch)
  const reach=length/2-arm
  const front=reach*ca+h*sa,rear=reach*cb-h*sb
  const dx=a.x-b.x-a.dx*front-b.dx*rear,dz=a.z-b.z-a.dz*front-b.dz*rear
  const dy=a.y-b.y+h*(ca-cb)-reach*(sa+sb)
  return Math.hypot(dx,dy,dz)-2*arm
}

/** Highest track coordinate first. Keep the centre of the consist at the
 * stopping mark. On sharp bends smoothing shortens the sampled track,
 * so equal map intervals can bury a cab nose in the adjacent car. */
export function carCentres(train:TrainSpec,d:number,coach:(s:number)=>Frame){
  const {length,count}=train
  const centres=Array.from({length:count},(_,i)=>d+length*((count-1)/2-i))
  const gear=drawgearProfile(train.series)
  if(!gear)return centres
  const offsets=[0]
  for(let pass=0;pass<4;pass++){
    let previous=coach(centres[0]),worst=0
    for(let i=1;i<count;i++){
      const next=coach(centres[i]),gap=couplerGap(previous,next,length,gear.drawbarLength,gear.drawbarHeight)
      offsets[i]=offsets[i-1]+gap
      worst=Math.max(worst,Math.abs(gap))
      previous=next
    }
    if(worst<.0001)break
    const middle=(offsets[Math.floor((count-1)/2)]+offsets[Math.floor(count/2)])/2
    for(let i=0;i<count;i++)centres[i]+=offsets[i]-middle
  }
  return centres
}

/** Smooth the changes of grade into the level stretches in stations.
 * Heights are based on the GSI surface, public depths and estimates.
 * They are not as-built rail survey elevations. */
export function elevation(profile:Track['profile'],d:number){
  const i=segment(profile,d,p=>p[0])
  const [a,y,r]=profile[i],[b,z,s]=profile[i+1]
  const length=b-a-s-r, ease=Math.min(70,length*.145)
  const x=clamp(d-a-r,0,length)
  const run=x<ease?x*x/(2*ease):x>length-ease?length-ease-(length-x)**2/(2*ease):x-ease/2
  return mix(y,z,run/(length-ease))
}
/** Physical metres along the chosen directional track. East +X, north -Z. */
export class Course {
  line:Line
  dir:Dir
  stations:Platform[]
  scenery:Platform[]
  track:Track
  length:number
  halfTrain:number
  lengthOfCar:number
  readonly cityHall?:CityHallLoop
  readonly archer?:ArcherEnd
  private x:Float64Array
  private z:Float64Array
  private y:Float32Array
  private heading:Float64Array
  private curves:Float32Array
  private speed:Float32Array
  private advisory:Float32Array
  private tunnelZones:Track['zones']
  constructor(line:Line,dir:Dir,tracks:Tracks) {
    this.line=line;this.dir=dir
    const data=this.track=tracks[line.code][dir>0?0:1]
    this.length=data.stops.at(-1)!.d
    this.halfTrain=line.train.count*line.train.length/2
    this.lengthOfCar=line.train.length
    const n=Math.ceil((this.length+2*margin)/STEP)+1
    const X=this.x=new Float64Array(n),Z=this.z=new Float64Array(n)
    const H=this.heading=new Float64Array(n),Y=this.y=new Float32Array(n)
    const C=this.curves=new Float32Array(n),V=this.speed=new Float32Array(n)
    // Portal faces split meshes at exact chainages, not the nearest 2 m
    // physics sample. Keep only the few changes of enclosure per trip.
    this.tunnelZones=data.zones.filter((v,i,a)=>!i||v[1]!==a[i-1][1])
    const signs=this.advisory=new Float32Array(n)
    const raw=new Float64Array(n)
    let j=0,q=0
    for(let i=0;i<n;i++){
      const d=i*STEP-margin
      while(j+2<data.path.length && data.path[j+1][2]<d)j++
      while(q+1<data.zones.length && data.zones[q+1][0]<=d)q++
      const a=data.path[j],b=data.path[j+1],f=(d-a[2])/(b[2]-a[2])
      X[i]=mix(a[0],b[0],f); Z[i]=mix(a[1],b[1],f)
      V[i]=Math.min(line.max,data.zones[q][2]||line.max)
      Y[i]=elevation(data.profile,d)+(data.railLevel?.(d)??0)
    }
    const xs=X.slice(),zs=Z.slice()
    // Flatten cartographic vertices into a continuous tangent. Smoothing is
    // stronger inside a platform, preventing a sharp kink across a 20 m car.
    for(let i=0;i<n;i++){
      let x=0,z=0,w=0
      // Keep authored switch easements. A full 68 m filter would round
      // off the two ends of a short diagonal and bend the stock rails.
      const d=i*STEP-margin
      let taper=1
      if(data.turnouts)for(const [from,to] of data.turnouts){
        taper=Math.min(taper,clamp(Math.max(from-d,d-to)/36,0,1))
      }
      const width=1+60*taper*taper
      for(let h=-17;h<=17;h++){
        const p=clamp(i+h,0,n-1),a=Math.exp(-h*h/width)
        x+=xs[p]*a;z+=zs[p]*a;w+=a
      }
      X[i]=x/w; Z[i]=z/w
    }
    for(let i=0;i<n;i++){
      const a=Math.max(i-3,0),b=Math.min(n-1,i+3)
      raw[i]=Math.atan2(X[a]-X[b],Z[a]-Z[b])
      H[i]=i>0?mixAngle(H[i-1],raw[i],1):raw[i]
    }
    let guide=line.max
    for(let i=n-1;i>=0;i--){
      const a=Math.max(0,i-7),b=Math.min(n-1,i+7)
      C[i]=(H[b]-H[a])/((b-a)*STEP)
      const curveV=Math.max(28,Math.sqrt(1.02/Math.max(.0001,Math.abs(C[i])))*3.6)
      const upper=Math.min(V[i]-.8,curveV)
      guide=Math.min(Math.sqrt((guide/3.6)**2+1.18*STEP)*3.6,upper)
      signs[i]=guide
    }
    this.stations=data.stops.map((s,index)=>{
      const half=s.nyc&&s.span!==undefined?s.span/2:clamp((s.span||0)/2,this.halfTrain+5,this.halfTrain+16)
      // Wilson Av uses a single double-deck station kit even when its
      // upper track is in daylight.
      // The old NYW&B roof and twin islands at Pelham Parkway are
      // part of the Dyre station kit, inside the Esplanade bore.
      const outside=s.nyc?.id==='504'||s.nyc?.id!=='L20'&&!this.tunnel(s.d)
      return {...s,stop:line.stops[s.i],half,index,outside,edge:s.nyc?.edge??this.platformEdge(s,half)}
    })
    // A local platform passed by an express needs geometry, lighting and
    // continuous rails, without becoming a stop, traffic target or HUD call.
    this.scenery=data.passing?.length?[...this.stations,...data.passing.map((s,i)=>({
      ...s,index:-1-i,half:s.span!/2,outside:!this.tunnel(s.d),edge:s.nyc!.edge
    }))].sort((a,b)=>a.d-b.d):this.stations
    const archer=dir>0?this.stations[0]:this.stations.at(-1)
    if(archer?.nyc?.id==='G05'&&archer.nyc.decks)this.archer=new ArcherEnd(this,archer)
    const bridge=dir>0?this.stations.at(-1):this.stations[0]
    if(hasCityHallLoop(line)&&bridge?.nyc?.id==='640')
      this.cityHall=new CityHallLoop(this,bridge)
  }
  // Stream both halves of a staggered station together. The gap between
  // its outermost platform ends sets the room for approach curves.
  sceneryBoundary(a:Platform,b:Platform){
    // Leave room inside the tunnel for the two Livonia locals to
    // reach a common grade after the Utica express tracks peel away.
    if(a.nyc?.id==='250'&&b.nyc?.id==='251')return a.d+345
    if(b.nyc?.id==='250'&&a.nyc?.id==='251')return b.d-345
    // The second track rejoins below the Aberdeen portal, past the
    // midpoint between stations. Keep it out of the open viaduct.
    if(a.nyc?.id==='L20'&&b.nyc?.id==='L21')return a.d+472
    if(b.nyc?.id==='L20'&&a.nyc?.id==='L21')return b.d-472
    // The BMT layup pair stays between the locals on the descent
    // from Canal, disappearing below the upper City Hall approach.
    if(a.nyc?.id==='R23'&&b.nyc?.id==='R24')return b.d-202
    if(b.nyc?.id==='R23'&&a.nyc?.id==='R24')return a.d+202
    // The Park Place single track divides just north of Botanic Garden.
    if(a.nyc?.id==='S03'&&b.nyc?.id==='S04')return b.d-gardenSwitch
    if(a.nyc?.id==='S04'&&b.nyc?.id==='S03')return a.d+gardenSwitch
    const first=a.nyc?.decks?.stagger??0,second=b.nyc?.decks?.stagger??0
    if(!first&&!second)return (a.d+b.d)/2
    return (a.d+a.half+Math.max(0,first)+b.d-b.half+Math.min(0,second))/2
  }
  nearestScenery(d:number){
    const i=range(this.scenery,d),a=this.scenery[i],b=this.scenery[i+1]
    return d<this.sceneryBoundary(a,b)?a:b
  }
  /** The wheelsets follow the track. A long rigid coach joins the two
   * bogie pivots on a chord and overhangs the outside of bends at each end. */
  coach(d:number):Frame{
    const span=this.line.train.truckSpacing/2
    return truckChord(this.frame(d-span),this.frame(d+span))
  }
  carCentres(d:number){
    return carCentres(this.line.train,d,s=>this.coach(s))
  }
  /** Lateral extent of the coach at the longitudinal coordinate z in that
   * coach's local frame. Use the outer threshold for boarding plates and
   * as a conservative envelope for the sweep between openings. */
  bodyEdge(centre:number,z:number,side:Dir,body=this.coach(centre)){
    const p=this.frame(centre-z)
    const x=body.x-body.dx*z-body.dz*side*this.line.train.thresholdWidth*.5
    const y=body.z-body.dz*z+body.dx*side*this.line.train.thresholdWidth*.5
    return side*((x-p.x)*(-p.dz)+(y-p.z)*p.dx)
  }
  private platformEdge(st:TrackStop,half:number){
    const car=this.line.train,extent=car.length*.5
    let swept=car.thresholdWidth*.5+.028
    // Sample moving and stopped cars. Use a small additional allowance for
    // suspension movement, track tessellation and the curved screen-door sill.
    for(let centre=st.d-half-extent;centre<=st.d+half+extent;centre+=1){
      const p=this.coach(centre)
      for(let z=-extent;z<=extent+.01;z+=1){
        if(Math.abs(centre-z-st.d)>half+.5)continue
        swept=Math.max(swept,this.bodyEdge(centre,z,st.side,p))
      }
    }
    return swept+.06
  }
  travelIndex(i:number){
    const candidate=this.dir===1?i:this.stations.length-1-i
    if(this.stations[candidate]?.i===i||this.stations.length===this.line.stops.length)return candidate
    return this.stations.findIndex(st=>st.i===i)
  }
  before(d:number){return this.stations[range(this.stations,d)]}
  nearest(d:number){const first=this.before(d),second=this.stations[first.index+1]; return d-first.d<second.d-d?first:second}
  surfaceLevel(d:number){
    const a=this.before(d),b=this.stations[a.index+1]
    return mix(a.ground??0,b.ground??0,clamp((d-a.d)/(b.d-a.d),0,1))
  }
  /** Route distance for the generalised map. */
  chainage(d:number){
    const a=this.before(d),b=this.stations[a.index+1]
    return mix(a.stop.d,b.stop.d,clamp((d-a.d)/(b.d-a.d),0,1))
  }
  private ix(d:number){return clamp(Math.round((d+margin)/STEP),1,this.x.length-2)}
  limit(d:number){return this.speed[this.ix(d)]}
  tunnel(d:number){
    const zones=this.tunnelZones
    let i=zones.length-1
    while(i>0&&zones[i][0]>d)i--
    return !!zones[i][1]
  }
  suggested(d:number){return this.advisory[this.ix(d)]}
  curvature(d:number){
    if(this.cityHall&&this.dir>0&&d>this.cityHall.edge)return this.cityHall.curvature(d)
    return this.curves[this.ix(d)]
  }
  grade(d:number){
    if(this.cityHall&&this.dir>0&&d>this.cityHall.edge)return Math.tan(this.cityHall.frame(d).pitch)
    const i=this.ix(d);return (this.y[i+1]-this.y[i-1])/(2*STEP)
  }
  frame(d:number):Frame{
    if(this.archer&&(d-this.archer.edge)*this.archer.k>0)return this.archer.frame(d)
    if(this.cityHall&&this.dir>0&&d>this.cityHall.edge)return this.cityHall.frame(d)
    const t=clamp((d+margin)/STEP,1,this.x.length-2), i=t|0, f=t-i
    const yaw=mix(this.heading[i],this.heading[i+1],f)
    return {x:mix(this.x[i],this.x[i+1],f),y:mix(this.y[i],this.y[i+1],f),z:mix(this.z[i],this.z[i+1],f),
      dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch:Math.atan(this.grade(d))}
  }
  place(d:number,lateral:number,height=0){
    const p=this.frame(d)
    p.x-=p.dz*lateral;p.z+=p.dx*lateral;p.y+=height
    return p
  }
}
