import {inwoodForks} from '../nyc-inwood-yard.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'

type Offset=(d:number)=>number
// Power is interrupted on the stock rail only while the branch peels
// away. Both tapers land on the centerline of M at the same tie.
export function inwoodSwitch(b:Batch,a:number,z:number,at:(d:number)=>number[],draw:(f:Offset)=>void){
  const mid=(a+z)/2
  let mask=0
  for(const p of inwoodForks(b.course)){
    if(mid<p.a||mid>p.z)continue
    mask|=1<<p.local
    const lead=p.root<p.join
    const rail=(d:number)=>at(d)[p.local]
    const center=(d:number)=>(at(d)[0]+at(d)[1])/2
    const from=lead?rail:center,to=lead?center:rail
    const taper=(d:number)=>from(d)+(to(d)-from(d))*pointProgress(p,d)
    draw(taper)
    turnoutGear(b,a,z,p.a,p.z,from,to,taper,lead,!lead,true,'service')
    if(p.local===0)for(const x of [-.821,.821])
      b.sweep('column',a,z,[[x-.133,-.422],[x+.133,-.422],[x+.133,-1.135],[x-.133,-1.135]],0x475a50,1.24,.957,center)
  }
  return mask
}
