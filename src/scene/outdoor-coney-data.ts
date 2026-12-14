// Independent of service direction. All polygon and polyline coordinates
// are decimetres east / south on the same survey as the building atlas.
import {Vector3} from 'three'
import source from '../data/nyc-coney.json' with {type:'json'}
import coast from '../data/nyc-coney-coast.json' with {type:'json'}
import {clamp,mix,smoothstep} from '../lines.ts'
import type {Frame} from '../course.ts'
import {coord} from './geometry.ts'

type Pair=[number,number]
export const coneyData=source
export const unpack=(path:number[],start=0)=>{
  const points:Pair[]=[]
  for(let i=start;i<path.length;i+=2){
    if(i===start||path[i-2]!==path[i]||path[i-1]!==path[i+1])points.push([path[i]/10,path[i+1]/10])
  }
  return points
}
export const yardRings=source.bounds.map(row=>unpack(row))
export const creekRing=unpack(source.creek)
export const coastData=coast
const shedRings=source.buildings.map(row=>unpack(row,2))
function contains(points:Pair[],x:number,z:number){
  let inside=false
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i]
    if((z<b)!==(z<d)&&x<mix(a,c,(z-b)/(d-b)))inside=!inside
  }
  return inside
}
export function inConeyYard(x:number,z:number){
  return x>615&&x<1338&&z>16042&&z<17004&&(
    yardRings.some(p=>contains(p,x,z))||shedRings.some(p=>contains(p,x,z)))
}
export function inConeyPark(x:number,z:number){
  if(z<17749||x<445||x>1200)return false
  if(z>18004-.144*(x-727))return true
  if(x>1016&&x<1059&&z<17912)return true
  if(x>875&&x<945&&z>17818)return true
  if(x>939&&x<1004&&z>17782)return true
  if(x>608&&x<700&&Math.abs(x-630-.144*(z-17760))<15.82)return true
  return Math.hypot(x-coast.wheel[0],z-coast.wheel[1])<23.1||
    Math.hypot(x-coast.jump[0],z-coast.jump[1])<16.1
}

// One continuous terrain datum across both storage fans. Lower the
// coarser city terrain behind the quay and beneath the rail bed.
export function coneyFloor(x:number,z:number,base:number){
  if(z>17360&&z<18270){
    const land=Math.min(x-319,1487-x,z-17360)
    base=mix(base,Math.min(1.626,base),smoothstep(0,47,land))
  }
  if(z>17740){
    const shore=18014-.146*(x-727)
    return mix(base,Math.min(-1.513,base),smoothstep(shore-62,shore+21,z)*smoothstep(-310,123,Math.min(x+490,1888-x)))
  }
  if(x<137||x>1420||z<15900||z>17757)return base
  const yard=Math.min(x-435,1354-x,z-16021,17670-z)
  const river=Math.min(x-206,1304-x,z-16725,17358-z)
  const y=mix(base,Math.min(.78,base),smoothstep(-43,9,yard))
  return mix(y,Math.min(y,-1.235),smoothstep(-45,10,river))
}
export const depotLevel=(x:number,z:number)=>{
  const south=mix(3.12,3.61,smoothstep(16726,16840,z))+
    2.798*smoothstep(16877,17086,z)
  const east=3.044+.412*smoothstep(16614,16197,z)
  const west=mix(east,south,smoothstep(936,761,x))
  return west+.697*smoothstep(16760,16960,z)*smoothstep(797,905,x)
}
export function trackGrade(x:number,z:number,group:number){
  const floor=depotLevel(x,z)
  // Steel shop leads rise to the West End above the Sea Beach pair
  // and to the Culver viaduct near Avenue X.
  if(group===3)return mix(floor,11.5,Math.max(smoothstep(16422,16255,z),smoothstep(942,879,x)))
  if(group===4)return mix(floor,10.4,smoothstep(16443,16292,z))
  // North fan trails into the Sea Beach grade south of Avenue X.
  if(z<16247&&x<1033)return mix(floor,2.724+.0067*(z-16163.1),smoothstep(16247,16201,z))
  // The Stillwell lead descends to the N southbound switch beyond
  // the creek. Match the dip below the timber rather than the flat
  // yard apron across these last few ties.
  const join=Math.min(x-752,784-x,z-16969,17071-z)
  return floor-.233*smoothstep(0,14,join)
}
type Height=(x:number,z:number,d:number,s:number)=>number
export class Alignment{
  points:Pair[]
  dist:number[]=[0]
  length:number
  grade:Height
  constructor(p:Pair[],grade:Height){
    this.points=p
    this.grade=grade
    let s=0
    for(let i=1;i<p.length;i++){
      s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
      this.dist.push(s)
    }
    this.length=s
  }
  private index(d:number){
    let i=0,j=this.dist.length-1
    while(j-i>1){
      const k=(j+i)>>1
      if(this.dist[k]>d)j=k
      else i=k
    }
    return i
  }
  point(d:number){
    const i=this.index(d),a=this.points[i],c=this.points[i+1]
    const t=(d-this.dist[i])/(this.dist[i+1]-this.dist[i])
    const x=mix(a[0],c[0],t),z=mix(a[1],c[1],t)
    return new Vector3(x,this.grade(x,z,d,this.length),z)
  }
  frame(d:number,look=1):Frame{
    const {x,y,z}=this.point(d),q=this.point(d+look).sub(this.point(d-look))
    const r=Math.hypot(q.x,q.z),dx=q.x/r,dz=q.z/r
    return {x,y,z,dx,dz,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(q.y,r)}
  }
  at(d:number,x=0,y=0){return coord(this.frame(d),x,y)}
  // Preserve the individual mapped vertices at switches while reducing
  // the step over a grade transition, even if the plan view is straight.
  stations(step:number){
    const cuts=[0]
    for(let j=1;j<this.dist.length;j++){
      const a=this.dist[j-1],z=this.dist[j],n=Math.ceil((z-a)/step)
      for(let i=1;i<=n;i++)cuts.push(mix(a,z,i/n))
    }
    return cuts
  }
  distance(x:number,z:number){
    let result=Infinity
    for(let i=1;i<this.points.length;i++){
      const [a,b]=this.points[i-1],[e,f]=this.points[i],dx=e-a,dz=f-b
      const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
      result=Math.min(result,Math.hypot(x-a-t*dx,z-b-t*dz))
    }
    return result
  }
}
export const yardAlignments=source.rails.map(([id,group,number,...pairs])=>({
  id,group,number,line:new Alignment(unpack(pairs),(x,z)=>trackGrade(x,z,group))
}))
