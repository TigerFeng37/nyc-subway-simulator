// Each fare array replaces a measured length of wall. Its back and the
// unpaid stairs extend outward from the paid floor, including along an
// oblique boundary between two different street grids.
import type {Batch} from './geometry.ts'
import {wall,type XY} from './hub-room.ts'
import {gate} from './hub-paid.ts'
import {roomFrame,type Layout,type Line} from './hub-plan.ts'

export type Entrance={
  edge:number;fraction:number;width:number;street:string
  line:Line;lanes:number;lift?:string
}
export function perimeter(state:Layout,b:Batch,shape:XY[],h:number,y:number,band:number,
  entries:Entrance[]=[],open:number[]=[]){
  const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,cz=shape.reduce((s,p)=>s+p[1],0)/shape.length
  shape.forEach(([u,v],i)=>{
    if(open.includes(i))return
    const [x,z]=shape[(i+1)%shape.length]
    const d=Math.hypot(x-u,z-v)
    const q=roomFrame(u,v,h,Math.atan2(x-u,z-v))
    const sign=Math.sign((cx-u)*q.c-(cz-v)*q.s)
    const at=(s:number):XY=>[u+q.s*s,v+q.c*s]
    let cursor=0
    for(const e of entries.filter(e=>e.edge===i).sort((a,b)=>a.fraction-b.fraction)){
      const mid=d*e.fraction
      wall(state,b,at(cursor),at(mid-e.width/2),h,y,band)
      gate(state,b,e.line,q,mid,0,sign,e.width,e.street,e.lanes,y,e.lift)
      cursor=mid+e.width/2
    }
    wall(state,b,at(cursor),[x,z],h,y,band)
  })
}
