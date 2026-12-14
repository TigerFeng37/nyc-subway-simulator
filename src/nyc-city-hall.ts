// The old station is on a *single* track beyond the last passenger call.
// Fit tangents and circular arcs to the MTA IRT-ML-LOOP plan (see the
// station notes). Work in metres along and right of the south portal,
// with the origin halfway between Brooklyn Bridge's two local tracks.
import type {Course,Frame,Platform} from './course.ts'
import {clamp,segment,smoothstep,type Point} from './lines.ts'
import {oppositeOffset,section} from './union.ts'

const pi=Math.PI
const radius=44.88,axis=125.25,offset=87.2
const enter=79.2*pi/180,leave=29.2*pi/180
const arc=radius*(pi+enter-leave)
// The 240 ft measurement follows the platform edge, on the outside of
// the bend. Centreline chainage is shorter over the same subtended arc.
const edge=1.825,length=240*.3048
// Three tile vaults flank each skylight and separate it from its
// neighbour. The middle of the platform lines up with the stair arch.
export const hall={bays:15,edge,length,span:length*radius/(radius+edge),radius,stairs:7,glass:[3,7,11]}

function approach(start:number,r:number,angle:number,k:number){
  const c=Math.cos(angle),s=Math.sin(angle)
  const tangent=(offset+k*radius*c-start-r*(1-c))/s
  const lead=axis-(k*radius+r)*s-tangent*c
  const bend=lead+r*angle
  return {length:bend+tangent,point(d:number){
    const a=clamp((d-lead)/r,0,angle)
    return {u:Math.min(lead,d)+r*Math.sin(a)+c*Math.max(0,d-bend),
      x:start+r*(1-Math.cos(a))+s*Math.max(0,d-bend),a:k>0?a:a-pi}
  }}
}

// Ramp between level spans with a constant grade and eased ends. The
// loop descends under the express pair on its way back to Park Row.
function ramp(d:number,a:number,z:number,ease:number){
  const l=z-a,t=clamp(d-a,0,l)
  return (t<ease?t*t/(2*ease):t>l-ease?l-ease-(l-t)**2/(2*ease):t-ease/2)/(l-ease)
}

export class CityHallLoop{
  readonly station:Platform
  readonly edge:number
  readonly start:number
  readonly finish:number
  readonly exit:number
  readonly arrival:number
  readonly pitch=hall.span/hall.bays
  readonly origin:Frame
  private outbound:ReturnType<typeof approach>
  private inbound:ReturnType<typeof approach>
  private course:Course
  private back:number[]=[0]
  constructor(c:Course,st:Platform){
    this.course=c
    this.station=st
    const {a,z,other}=section(st)
    this.edge=c.dir>0?z:a
    const base=c.place(this.edge,other/2)
    this.origin=c.dir>0?base:{...base,yaw:base.yaw+pi,dx:-base.dx,dz:-base.dz}
    this.outbound=approach(-other/2,50,enter,1)
    this.inbound=approach(other/2,114,leave,-1)
    // Distances increase from the downtown throat, even when drawing
    // the same static scenery for a trip that starts on the uptown side.
    this.start=this.edge+this.outbound.length+1.6
    this.finish=this.start+hall.span
    this.exit=this.edge+this.outbound.length+arc+this.inbound.length
    // On the curved island the opposite rail and the player rail have
    // different lengths. Integrate the actual offset road, including the
    // far end beyond the stopping mark for the cab and headlight target.
    if(c.dir>0){
      let prev=c.place(this.edge,other)
      for(let i=1;i<=st.half*2+165;i++){
        const d=this.edge-i,p=c.place(d,oppositeOffset(c,d))
        this.back.push(this.back[i-1]+Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z))
        prev=p
      }
    }
    this.arrival=this.exit+(this.back[st.half]??st.half)
  }
  bay(i:number){return this.start+(i+.5)*this.pitch}
  private point(d:number){
    const s=d-this.edge
    if(s<=this.outbound.length)return this.outbound.point(s)
    if(s>=this.outbound.length+arc)return this.inbound.point(this.exit-d)
    const a=enter-(s-this.outbound.length)/radius
    return {u:axis-radius*Math.sin(a),x:offset+radius*Math.cos(a),a}
  }
  private level(d:number){
    const s=d-this.edge
    return -2.55*ramp(s,6,134,18)-3.05*ramp(s,212,289,13)+5.6*ramp(s,312,this.exit-this.edge-4,18)
  }
  // Project straight or curving track into the portal frame. Positive
  // bearing turns to the driver's right, positive pitch climbs.
  project(u:number,x:number,a:number,y=0,pitch=0):Frame{
    const p=this.origin,yaw=p.yaw-a
    return {x:p.x+p.dx*u-p.dz*x,y:p.y+y,z:p.z+p.dz*u+p.dx*x,
      dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch}
  }
  private reverse(d:number){
    const t=d-this.exit
    const i=segment(this.back,t,v=>v)
    const u=this.edge-i-clamp((t-this.back[i])/(this.back[i+1]-this.back[i]),0,1)
    return this.course.place(u,oppositeOffset(this.course,u))
  }
  frame(d:number):Frame{
    if(d>this.exit&&this.back.length>1){
      const p=this.reverse(d)
      return {...p,dx:-p.dx,dz:-p.dz,yaw:p.yaw+pi,pitch:-p.pitch}
    }
    const {u,x,a}=this.point(d)
    return this.project(u,x,a,this.level(d),Math.atan(this.level(d+.5)-this.level(d-.5)))
  }
  curvature(d:number){
    const delta=this.frame(d+2).yaw-this.frame(d-2).yaw
    return Math.atan2(Math.sin(delta),Math.cos(delta))/4
  }
  // Keep the whole train at sightseeing speed from the first cab to
  // the last side window. The posted and suggested speeds use km/h.
  limit(d:number){
    const half=this.course.halfTrain
    const clear=Math.max(this.start-half-d,d-this.finish-half)
    return 16+8*smoothstep(0,45,clear)
  }
  // Distances to the nearer of the closed chamber and the return island.
  // The cab and the last window can be in different rooms simultaneously.
  room(d:number){
    if(d<(this.edge+this.start)/2)return
    const old=d<(this.finish+this.exit)/2
    const a=old?this.start:this.exit,z=old?this.finish:this.arrival+this.station.half
    return {old,a,z,clearance:Math.max(a-d,d-z)}
  }
  // The public shape ends at the downtown stop. Keep the optional loop
  // overlay separate so scheduled service, search and transfers are intact.
  mapPath():Point[]{
    const {x,y}=this.station.stop,stop=this.course.frame(this.station.d)
    const path:Point[]=[]
    const add=(d:number)=>{
      const p=this.course.frame(d)
      const shift=1-smoothstep(0,this.station.half,Math.min(d-this.station.d,this.arrival-d))
      const side=d<this.edge?-1:1
      const middle=section(this.station).other/2*(1+shift*side)
      path.push([x+p.x-stop.x+stop.dz*middle,y+p.z-stop.z-stop.dx*middle,d])
    }
    for(let d=this.station.d;d<this.arrival;d+=3)add(d)
    add(this.arrival)
    return path
  }
}
