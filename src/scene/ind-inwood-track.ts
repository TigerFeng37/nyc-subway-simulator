import type {DrawRail} from './way.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {inwoodThroat,yardGrade,type Inwood} from '../nyc-ind-inwood.ts'
import type {StationPoint} from '../nyc-station-points.ts'
import {trackOffsets} from '../union.ts'
import type {Batch} from './geometry.ts'
import {stationPointDetail,turnoutGear} from './nyc-points.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {interval} from './tunnels.ts'

type Axis=(d:number)=>number
const rise=4.947,beam=0x59483f
const power=0x2d2c2a
const low=(d:number,_x:number,h:number)=>(.381+.386*Math.cos((d-3.22)*Math.PI/15)**6)*(.563+.437*Math.min(1,Math.max(h,0)))
export function chamber(b:Batch,a:number,z:number,left:Axis,right:Axis,pit:boolean,deck=true){
  const wall=tunnelFinish(b.kit,'wall')
  for(const [s,shift] of [[-1,left],[1,right]] as const){
    const points=([[-.21,-.386],[0,.124],[0,rise-.309],[-.39,rise],[-1.059,rise]] as [number,number][])
    if(s>0)points.reverse()
    b.sweep(wall.key,a,z,points.map(([x,h])=>[s*x,h]),0x9a9087,wall.tile,1.271,shift,low)
    if(pit)b.sweep('bed',a,z,[[s*-.034,-.372],[s*-4.111,-.372]],0x6f655a,1.661,1.43,shift)
    for(const y of [.638,1.08,1.279,2.059]){
      const x=-s*.063
      b.sweep('rubber',a,z,[[x,y-.032],[x-.079*s,y],[x-.079*s,y+.063],[x,y+.09]],power,1.527,1.383,shift)
    }
    interval(a,z,4.572,(d,i)=>{
      const x=shift(d)
      b.box('column',d,x-.047*s,2.235,.106,4.97,.205,beam)
      if(i%3)return
      b.box('column',d,x-.126*s,2.89,.146,.231,.59,0x3a403e)
      b.box('lamp',d,x-.19*s,2.866,.103,.117,.502,0xf5e1a9)
      b.face('reflection',d,x-.259*s,2.866,.91,.524,-s*Math.PI/2,0xe8d1a4)
    })
  }
  const mid=(d:number)=>(left(d)+right(d))/2
  b.sweep(wall.key,a,z,[[1,rise],[-1,rise]],0x564f48,wall.tile,1.331,mid,low,undefined,d=>(right(d)-left(d))/2-.95)
  if(!pit&&deck)b.sweep('bed',a,z,[[-1,-.368],[1,-.368]],0x787269,1.851,1.274,mid,low,undefined,d=>(right(d)-left(d))/2)
  interval(a,z,4.572,d=>{
    b.box('column',d,mid(d),rise-.12,right(d)-left(d),.236,.104,beam)
    b.box('column',d,mid(d),rise-.248,right(d)-left(d),.053,.257,beam)
  })
}

// The tunnel bending to the east sits under both running tracks.
// Sample the tangent in world space to keep the rails at gauge.
export function yardBore(b:Batch,p:Inwood,d:number){
  const at=(q:number)=>{
    const v=(q-p.mark)*p.k,t=Math.max(0,(196-v)/102)
    return b.course.place(q,-5.79-p.k*t*t*(26.78+17.63*t),yardGrade(v))
  }
  const c=at(d),a=at(d-.11),z=at(d+.11),dx=z.x-a.x,dz=z.z-a.z,r=Math.hypot(dx,dz)
  return {...c,dx:dx/r,dz:dz/r,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(z.y-a.y,r)}
}

function incline(b:Batch,p:Inwood,a:number,z:number,u:number,draw:DrawRail){
  b.onRail(d=>yardBore(b,p,d),()=>{
    if(u<212)chamber(b,a,z,()=>-3.856,()=>3.856,false)
    else{
      b.sweep('bed',a,z,[[-3.859,-.369],[3.859,-.369]],0x766f65,1.768,1.79)
      for(const s of [-1,1]){
        const x=s*3.853
        b.sweep('cement',a,z,[[x,-.372],[x,.312]],0x71675c,1.736,1.68,undefined,low)
        b.ribbon('cement',0x6b6156,Math.ceil((z-a)/1.53),(t,edge)=>{
          const d=mix(a,z,t),h=edge?.317:-yardGrade((d-p.mark)*p.k)+.178
          return [b.coord(d,x,h),d/1.762,h/1.762,.654]
        })
        interval(a,z,4.572,d=>{
          const h=rise-yardGrade((d-p.mark)*p.k)
          b.box('column',d,x,.5*h,.132,h,.161,beam)
          b.box('column',d,x,.5*h,.24,h,.065,beam)
        })
      }
    }
    for(const s of [-1,1])draw(()=>s*1.93,s,false,'service')
  })
}

export function indInwoodSection(b:Batch,a:number,z:number,points:StationPoint[],draw:DrawRail){
  const c=b.course,mid=(a+z)/2,p=inwoodThroat(c,mid)
  if(!p)return false
  const k=p.k,u=(mid-p.mark)*k,st=c.nearestScenery(mid)
  const roads=(d:number)=>trackOffsets(c,d,st,mid)
  const outside=(d:number)=>roads(d).at(-1)!
  const near=u<355
  chamber(b,a,z,d=>outside(d)-2.098,()=>2.098,near&&u>=212)
  draw(()=>0,near&&u>=196?1:0,false)
  draw(outside,near&&u>=196?-1:0,false)
  if(near)incline(b,p,a,z,u,draw)
  else if(u<p.south+31.12){
    for(const i of [1,2])draw(d=>roads(d)[i],0,false,'service')
    for(const point of points)if(point.a<mid&&mid<point.z)
      stationPointDetail(b,a,z,point,roads,draw,true,'service')
  }else if(u<p.south+67.36){
    const start=p.mark+k*(p.south+31.12),end=p.mark+k*(p.south+67.36)
    const q={a:Math.min(start,end),z:Math.max(start,end)}
    for(const i of [0,1]){
      const stock=()=>i?-11.58:0,lead=()=>i?-7.72:-3.86
      const from=k>0?lead:stock,to=k>0?stock:lead
      const path=(d:number)=>mix(from(),to(),pointProgress(q,d))
      draw(path,0,true,'service')
      turnoutGear(b,a,z,q.a,q.z,from,to,path,k<0,k>0,true,'service')
    }
  }
  return true
}
