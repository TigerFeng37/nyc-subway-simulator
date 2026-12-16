// The 7 follows 23 Street. The Crosstown and 53 Street Line grid
// origins stay fixed when the player enters from another platform.
import {court} from '../nyc-mixed-stations.ts'
import {track,bankRun} from './mixed-station.ts'
import {roomFrame,position,type Axis} from './hub-plan.ts'
import {tower} from './flushing-lift.ts'

export const lower=1.829,upper=8.448,under=2.466,over=2.884
export const seven=track(court,'719','7'),cross=track(court,'G22','G'),queens=track(court,'F09','E')
export const flush=(h=upper)=>({...seven.grid,h})
export const g={...cross.grid,h:lower},e={...queens.grid,h:lower}
export const pass=roomFrame(74.577,10.19,lower,-.29831)
export const across=(q:Axis,d:number,x:number,sign=1)=>{
  const a=position(q,d,x)
  return roomFrame(a.u,a.v,q.h,Math.atan2(q.s,q.c)+sign*Math.PI/2)
}
export const slope=across(flush(lower),-94.6,0,-1)
export const railEnd=-12.42,esStart=railEnd-bankRun(upper-lower)
export const curb=flush(court.street)
export const step7=-79.422
export const lift7=-70.479
export const lip=9.143,depth=2.368
export const platformTower=(k:number)=>tower(across(flush(k>0?lower:upper),lift7,0,-1),
  -k*(lip+depth/2),0,depth/2,1.166)
export const crosstownCar=tower(cross.grid,-16.213,0,1.185,1.17)
export const white=0xb1b9b8,green=0x2d634d,red=0x82463b
export const jade=0x125756,black=0x181c1d,cream=0xebe1ce,sky=0xb6c8c8,steel=0x9ca6a7
