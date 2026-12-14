import * as T from 'three'
import type {Frame} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {Batch,type Shade} from './geometry.ts'
import {parkwaySurvey as survey} from './astoria-survey.ts'

// The profile is independent of the subway spline. Chainage zero is the
// 31 St crossing. Positive distances run towards Wards Island, with Hoyt
// Ave N to the right. See docs/nyc-stations/Astoria-Scenery.md for sources.
export const streetDatum=10.9

function dist(i:number){
  const a=survey[i],b=survey[i-1]
  return Math.hypot(a[0]-b[0],a[1]-b[1])
}
const distances=[0]
for(let i=1;i<survey.length;i++)distances.push(distances[i-1]+dist(i))
const chain=distances.map(d=>d-distances[5])
export const queensTower=chain[15],wardsTower=chain[17]
export const roadStart=chain[0],roadEnd=chain.at(-1)!
const slopes=survey.map((p,i)=>{
  const a=Math.max(0,i-1),b=Math.min(survey.length-1,i+1)
  return p.map((_,k)=>(survey[b][k]-survey[a][k])/(chain[b]-chain[a]))
})

// Cubic Hermite with nonuniform station spacing. Cars, side walls, cables,
// markings and the concrete deck all use the same position and tangent.
export function parkwayFrame(d:number):Frame{
  let i=0,k=survey.length-1
  while(k-i>1){
    const n=(i+k)>>1
    if(d<chain[n])k=n
    else i=n
  }
  const a=survey[i],b=survey[k],u=slopes[i],v=slopes[k]
  const l=chain[k]-chain[i],t=Math.min(1,Math.max(0,(d-chain[i])/l)),s=1-t
  const f=t*t*(3-2*t),g=s*s*t*l,h=s*t*t*l
  const df=6*t*s/l,dg=s*(1-3*t),dh=t*(2-3*t)
  const x=a[0]+(b[0]-a[0])*f+u[0]*g-v[0]*h
  const z=a[1]+(b[1]-a[1])*f+u[1]*g-v[1]*h
  const y=a[2]+(b[2]-a[2])*f+u[2]*g-v[2]*h-streetDatum
  const vx=(b[0]-a[0])*df+u[0]*dg-v[0]*dh
  const vz=(b[1]-a[1])*df+u[1]*dg-v[1]*dh
  const vy=(b[2]-a[2])*df+u[2]*dg-v[2]*dh
  const speed=Math.hypot(vx,vz)
  return {x,y,z,dx:vx/speed,dz:vz/speed,yaw:Math.atan2(-vx,-vz),pitch:Math.atan2(vy,speed)}
}

// Hoyt Avenue N and S taper down into the ramp junction near 29 St.
// Surface streets sit clear of the district mesh in the station block.
export function frontageLevel(d:number){
  return .055-.93*smoothstep(65,130,d)-.55*smoothstep(160,226,d)+.58*smoothstep(28,94,-d)
    +3.64*smoothstep(112,268,-d)+1.94*smoothstep(297,405,-d)
}

const foliage=new T.Color(.39,.49,.59)
export class Parkway extends Batch{
  override add(shape:T.BufferGeometry,key:string,matrix:T.Matrix4,color:Shade){
    super.add(shape,key,matrix,key==='cityTree'?new T.Color(color).multiply(foliage):color)
  }
  private avenue=false
  private terrace?:number
  override frame(d:number){
    const p=parkwayFrame(d)
    if(this.avenue){
      p.y=this.terrace??frontageLevel(d)
      p.pitch=this.terrace===undefined?Math.atan(frontageLevel(d+.5)-frontageLevel(d-.5)):0
    }
    return p
  }
  onHoyt(build:()=>void,terrace?:number){
    this.avenue=true;this.terrace=terrace
    try{build()}finally{this.avenue=false;this.terrace=undefined}
  }
}
