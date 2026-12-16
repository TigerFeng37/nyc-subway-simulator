// The two levels of the Archer Avenue subway share a footprint from
// Sutphin Blvd to Parsons Blvd. Beyond the islands the lower BMT roads
// stay under Archer. The IND pair turns under the York College grounds.
import type {Course,Frame,Platform} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'

// DOS D931/933 and J331/333. The platform centre lies 10.8 m east
// of the GTFS point in the station survey used to lay out these bays.
export const sutphinScissors={near:226.75,far:260.7}

// Stations along the mean of the two projected D1A / D2A polylines.
// [chainage from the platform end, forward, right, centre spacing] in m.
// Use the game's surveyed island width to close the first gap.
type Mark=[number,number,number,number]
const york:Mark[]=[
  [0,0,0,0],[38.73,38.73,.2,6.78],[72.23,72.12,2.67,7.51],
  [101.2,100.47,8.63,7.51],[128.67,126.44,17.54,7.94],
  [155.05,150.01,29.33,8.57],[171.49,163.66,38.45,8.18],
  [184.05,173.32,46.45,8.2],[196.59,182.24,55.26,8.52],
  [209.08,189.75,65.23,8.06],[220.52,195.45,75.1,7.73],
  [231.91,199.71,85.63,7.45],[244.34,202.36,97.76,6.88],
  [261.27,201.93,114.63,5.63],[273.26,199.54,126.38,5.18],
  [292.81,193.43,144.91,4.24],[318.81,184.14,169.2,4.31],
  [337.81,177.36,186.94,4.35],[359.96,170.57,208.02,4.63],
  [403.9,156.96,249.8,4.38],[458.9,139.41,301.92,4.58],
  [500.17,128.18,341.62,4.74],[533.34,121.54,374.11,4.67],
  [604.65,115.97,445.13,4.69],[643.81,117.71,484.25,4.56],
  [673.92,120.62,514.21,4.48],[693.92,122.83,534.08,4.39],
  [709.82,124.59,549.88,4.32]
]
// The LRS for J1/J2 extends past the mapped ends of the running rails.
// Use the two OSM stops under 160th St, about one train past the island.
const archer:Mark[]=[[0,0,0,0],[52.2,52.2,-.91,7.13],[158.46,158.43,-2.79,7.1]]
const marks=(st:Platform)=>st.nyc!.level==='upper'?york:archer
export const archerLength=(st:Platform)=>marks(st).at(-1)![0]

function index(row:Mark[],s:number){
  let i=0
  while(i<row.length-2&&row[i+1][0]<s)i++
  return i
}
function spread(row:Mark[],s:number,initial:number){
  // A full-length berth stays parallel through the platform throat.
  // Ease the wider island onto the narrower DOS track spacing.
  const join=52.2
  if(s<join)return mix(initial,row[1][3],smoothstep(11.5,join,s))
  const i=index(row,s),a=row[i],z=row[i+1]
  return mix(a[3],z[3],smoothstep(Math.max(join,a[0]),z[0],s))
}

// Unit tangents prevent overshoot on the short chords around the bend.
function tangent(row:Mark[],i:number){
  if(!i)return [1,0]
  const a=row[i-1],b=row[Math.min(row.length-1,i+1)]
  const v=b[1]-a[1],u=b[2]-a[2],h=Math.hypot(v,u)
  return [v/h,u/h]
}
function survey(row:Mark[],s:number){
  const i=index(row,s),a=row[i],b=row[i+1]
  const m=tangent(row,i),n=tangent(row,i+1)
  const length=b[0]-a[0],t=(s-a[0])/length
  if(t>1)return {v:b[1]+n[0]*(s-b[0]),u:b[2]+n[1]*(s-b[0]),turn:Math.atan2(n[1],n[0])}
  const position=(j:number)=>a[j+1]+(b[j+1]-a[j+1])*t*t*(3-2*t)+
    length*t*(1-t)*((1-t)*m[j]-t*n[j])
  const derivative=(j:number)=>6*t*(1-t)*(b[j+1]-a[j+1])/length+
    (1-t)*(1-3*t)*m[j]+t*(3*t-2)*n[j]
  return {v:position(0),u:position(1),turn:Math.atan2(derivative(1),derivative(0))}
}

// Keep the reference rail at its normal x even with the other platform
// projected into this scene. Rotating the centre line first keeps both
// views of the terminal congruent through the whole southward bend.
export class ArcherEnd{
  readonly k:Dir
  readonly edge:number
  readonly length:number
  private origin:Frame
  private first:number
  private pitch:number
  private data:Mark[]
  constructor(c:Course,st:Platform){
    this.k=c.dir<0?1:-1
    this.edge=st.d+this.k*st.half
    this.length=archerLength(st)
    this.origin=c.frame(this.edge)
    const rails=st.nyc!.decks!.rails
    this.first=rails[0];this.pitch=rails[0]-rails[1]
    this.data=marks(st)
  }
  // Intersect a cross section with the straight walls of the employee
  // stair shaft. The two railways diverge just outside the opening.
  station(forward:number,u:number){
    let s=forward
    for(let i=0;i<4;i++){
      const p=survey(this.data,s)
      s+=forward-p.v+(u-p.u)*Math.tan(p.turn)
    }
    return s
  }
  relative(d:number,u:number){
    const s=(d-this.edge)*this.k
    const {u:x,turn}=survey(this.data,s)
    return this.first-spread(this.data,s,this.pitch)/2+this.k*(u-x)/Math.cos(turn)
  }
  tracks(d:number){
    return [this.first,this.first-spread(this.data,(d-this.edge)*this.k,this.pitch)]
  }
  frame(d:number):Frame{
    const f=this.origin,s=(d-this.edge)*this.k
    const {u,v,turn}=survey(this.data,s)
    const across=this.first-this.pitch/2+this.k*u
    const center=this.first-spread(this.data,s,this.pitch)/2
    const yaw=f.yaw-turn,dx=-Math.sin(yaw),dz=-Math.cos(yaw)
    return {x:f.x+f.dx*this.k*v-f.dz*across+dz*center,
      z:f.z+f.dz*this.k*v+f.dx*across-dx*center,y:f.y,yaw,dx,dz,pitch:0}
  }
}

// The island fan must finish before the close-set stacked scissors.
// The schematic LRS separation here is narrower than an IND car.
export function archerTracks(c:Course,st:Platform,d:number,pitch:number){
  const s=(st.d-d)*c.dir,id=st.nyc!.id
  if(id==='G05'&&s>st.half)return c.archer?.tracks(d)
  if(s>st.half&&id==='G06'||s< -st.half&&id==='G05'){
    const r=st.nyc!.decks!.rails
    const end=id==='G06'?sutphinScissors.near-9.5:189
    return [0,mix(r[1],-pitch,smoothstep(st.half,end,Math.abs(s)))]
  }
}
