import type {DrawRail} from './way.ts'
import {bedfordPark,bedfordRows,c3,c4,c6,dive,join,level,lowerGap,lowerHeight} from '../nyc-bedford-park.ts'
import type {TrackStop} from '../course.ts'
import type {StationPoint} from '../nyc-station-points.ts'
import type {Batch} from './geometry.ts'
import {chamber} from './ind-inwood-track.ts'
import {stationPointDetail,turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
const shared=348
export function bedfordCuts(b:Batch,a:number,z:number,cuts:number[]){
  const st=bedfordPark(b.course)
  if(st)for(const s of [c4,c3,dive,shared,join,level]){
    const d=st.d+b.course.dir*s
    if(a<d&&d<z)cuts.push(d)
  }
  return st
}

export function bedfordSection(b:Batch,st:TrackStop,a:number,z:number,points:StationPoint[],draw:DrawRail){
  const c=b.course,mid=(a+z)/2,k=c.dir,s=(d:number)=>(d-st.d)*k,u=s(mid)
  if(u<st.span!/2||u>level)return false
  const axes=new Map<number,number[]>()
  const rows=(d:number)=>{
    let row=axes.get(d)
    if(!row){row=bedfordRows(c,st,d,mid);axes.set(d,row)}
    return row
  }
  const right=(d:number)=>rows(d)[0],left=(d:number)=>rows(d).at(-1)!
  const outer=(side:number)=>(d:number)=>(side>0?right:left)(d)+side*lowerGap(s(d),side===k)
  const box=(l:Axis,r=l)=>chamber(b,a,z,d=>l(d)-1.93,d=>r(d)+1.93,false)
  const slope=(fn:()=>void)=>b.grade(d=>lowerHeight(s(d)),fn)
  const nose=(at:number,l:Axis,r:Axis)=>{
    const d=st.d+k*at
    if(d<a||d>=z)return
    b.box('liner',d,(l(d)+r(d))/2,2.28,Math.abs(r(d)-l(d))-3.84,5.33,.16,0x5a5148)
  }
  for(const side of [-1,1])nose(dive,side>0?right:left,outer(side))
  nose(join,left,right)
  slope(()=>nose(shared,outer(-1),outer(1)))
  draw(right,u<dive?0:1,false)
  draw(left,u<dive?0:-1,false)
  if(u<dive){
    // All four turnout legs share the flat chamber. No straight C6
    // continues through the two diagonals.
    box(outer(-1),outer(1))
    if(u<c6.a)draw(d=>rows(d)[1],0,false)
    for(const p of points)if(p.id==='D03'&&p.a<mid&&mid<p.z)
      stationPointDetail(b,a,z,p,rows,draw)
    for(const side of [-1,1]){
      const toe=side===k?c3:c4
      if(u<toe)continue
      const path=outer(side),stock=side>0?right:left
      const from=st.d+k*toe,to=st.d+k*dive
      draw(path,0,true)
      turnoutGear(b,a,z,Math.min(from,to),Math.max(from,to),k>0?stock:path,k>0?path:stock,path,k>0,k<0)
    }
  }else if(u<join){
    // Each outer road has its own roof until both are clear of the
    // local invert. They then share a chamber below the local tracks.
    box(left,right)
    slope(()=>{
      const l=outer(-1),r=outer(1)
      draw(l,u<shared?-1:0,u>=shared&&k>0)
      draw(r,u<shared?1:0,u>=shared&&k<0)
      if(u<shared){box(l);box(r)}
      else{
        box(l,r)
        const from=st.d+k*shared,to=st.d+k*join
        turnoutGear(b,a,z,Math.min(from,to),Math.max(from,to),l,r,k>0?l:r,k<0,k>0)
      }
    })
  }else{
    // C3/4 climbs between the locals into the Kingsbridge Road box.
    box(left)
    box(right)
    const center=(d:number)=>rows(d)[1]
    slope(()=>{box(center);draw(center,k,false)})
  }
  return true
}
