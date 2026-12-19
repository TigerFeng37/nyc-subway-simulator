import {parkAt,parkChain,parkEnds,parkLevel,parkOffset,type ParkRoad} from '../nyc-central-park.ts'
import type {Course} from '../course.ts'
import type {Batch} from './geometry.ts'
import {chamber} from './ind-inwood-track.ts'

export function parkCuts(c:Course,a:number,z:number,cuts:number[]){
  const ends=parkEnds(c)
  if(!ends)return
  for(const p of ends)for(const u of Object.values(p.span)){
    const d=p.d+p.k*u
    if(d>a&&d<z)cuts.push(d)
  }
}

type Draw=(axis:(d:number)=>number,feed:number,points:boolean)=>void
export function parkSection(b:Batch,a:number,z:number,draw:Draw){
  const mid=(a+z)/2,p=parkAt(b.course,mid)
  if(!p)return false
  const u=parkChain(p,mid)
  // The open four-road chamber holds all the Columbus Circle switches.
  if(u<p.span.split)return false
  const axis=(r:ParkRoad)=>(d:number)=>parkOffset(p,parkChain(p,d),r)
  const box=(west:ParkRoad,east=west)=>{
    const left=axis(p.dir>0?east:west),right=axis(p.dir>0?west:east)
    b.grade(d=>parkLevel(p,parkChain(p,d),west),()=>{
      chamber(b,a,z,d=>left(d)-1.93,d=>right(d)+1.93,false)
      draw(left,-1,false)
      if(west!==east)draw(right,1,false)
    })
  }
  box('A1','A3')
  if(u<p.span.join){box('A2');box('A4')}
  else box('A2','A4')
  return true
}
