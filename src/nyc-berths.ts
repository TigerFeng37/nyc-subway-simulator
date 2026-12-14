// A train at an island terminal changes ends on one physical track.
// The first working is inbound, the second outbound. Alternate between
// the usable berths without reversing the sign of the rail offset.
import type {Course,Platform} from './course.ts'
import type {Dir} from './lines.ts'
import type {Service} from './nyc-services.ts'
import {atlasRoutes} from './nyc-atlas.ts'
import {Turnback} from './nyc-turnback.ts'

export type Berth={index:number;x:number;y:number;d:number;side:Dir}

export function berthPattern(c:Course,st:Platform,route:Service,berths:Berth[],wait=61){
  const id=st.nyc!.id
  const inward=atlasRoutes[route][0]===id?-1:1
  const k=inward*c.dir
  return new Turnback(c,(second,movement)=>{
    const {x,y,d,index,side}=berths[second&&berths.length>1?1:0]
    const dir=movement*inward as Dir
    const path=(u:number)=>{
      const p=c.place(d+k*u,x,y)
      return k===1?p:{...p,dx:-p.dx,dz:-p.dz,yaw:p.yaw+Math.PI,pitch:-p.pitch}
    }
    return {route,dir,returning:movement<0,start:-st.half-125,end:st.half+5,path,
      level:{x,y,phase:0},layover:{id,seconds:wait},limit:11.1,
      marks:[{id,st,index,d:0,call:true,side:side*dir*c.dir as Dir}]}
  })
}
