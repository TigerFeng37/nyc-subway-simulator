// The last lengths of the two joining roads. Only one active sleeper
// bed continues through each switch. The extra rails sit on long ties.
import type {Batch} from './geometry.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {grantLead,endLead,grantToe,grantHeel,endToe,endHeel,endK75} from '../nyc-liberty.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Row=(d:number)=>number[]
type Draw=(x:Axis,feed:number,points:boolean)=>void

export function switchEnd(b:Batch,a:number,z:number,from:Axis,to:Axis,heel:number,toe:number,draw:Draw){
  const limits={a:Math.min(heel,toe),z:Math.max(heel,toe)}
  const lead=heel<toe
  const left=lead?from:to,right=lead?to:from
  const route=(d:number)=>mix(left(d),right(d),pointProgress(limits,d))
  draw(route,0,true)
  turnoutGear(b,a,z,limits.a,limits.z,left,right,route,!lead,lead,true,'service')
}

export function libertyLeads(b:Batch,a:number,z:number,row:Row,draw:Draw){
  const c=b.course,m=(a+z)/2,k=c.dir
  const east=endLead(c,m)
  if(east!==undefined){
    const center=(d:number)=>row(d)[1]/2,heel=east-k*endHeel
    for(const s of [-1,1]){
      const v=s>0?endK75:endToe
      if((east-m)*k<v)continue
      switchEnd(b,a,z,center,d=>row(d)[k===s?0:1],heel,east-k*v,draw)
    }
    return 3
  }
  const yard=grantLead(c,m)
  if(!yard)return 0
  const stock=(d:number)=>row(d)[k>0?0:2],extra=(d:number)=>stock(d)+k*3.86
  if((m-yard.grant)*k<grantHeel){
    draw(extra,k,false)
    return 0
  }
  switchEnd(b,a,z,extra,stock,yard.grant+k*grantHeel,yard.grant+k*grantToe,draw)
  return k>0?1:4
}
