import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import type {Siding} from '../nyc-sidings.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'
import {stopBeam} from './nyc-junction.ts'

type Axis=(d:number)=>number
export function sidingDetail(b:Batch,a:number,z:number,q:Siding,positions:(d:number)=>number[],
                             draw:(axis:Axis,power:number,diverging:boolean)=>void,
                             roadbed:(axis:Axis)=>void,crossing:boolean){
  const mid=(a+z)/2
  const center=(d:number)=>{
    const row=positions(d)
    return (row[q.pair]+row[q.pair+1])/2
  }
  const body=q.start<mid&&mid<q.finish
  const leads=q.leads.filter(p=>p.a<mid&&mid<p.z)
  if(body){
    draw(center,leads.length||crossing?0:-b.course.dir,false)
    if(q.buffer!==undefined&&(a===q.buffer||z===q.buffer))
      stopBeam(b,q.buffer,q.buffer===q.start?-1:1,center(q.buffer))
  }else if(leads.length)roadbed(center)
  for(const p of leads){
    const main=(d:number)=>positions(d)[p.road]
    const from=p.inward?main:center,to=p.inward?center:main
    const shift=(d:number)=>mix(from(d),to(d),pointProgress(p,d))
    draw(shift,0,true)
    turnoutGear(b,a,z,p.a,p.z,from,to,shift,p.inward||p.through,!p.inward||p.through,
      p===leads[0]||leads[0].road!==p.road,'service')
  }
}
