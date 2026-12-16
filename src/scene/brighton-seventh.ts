import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Crossing} from './paid-station.ts'
import type {Lookout} from './nyc-lookouts.ts'
import {position} from './hub-plan.ts'
import {daylightRamp} from './hub-light.ts'
import {seventhStairs} from './brighton-seventh-stairs.ts'
import {seventhHall} from './brighton-seventh-hall.ts'
import {seventhStreet} from './brighton-seventh-street.ts'
import {irtLocal} from './brighton-seventh-irt.ts'
import {seventhPlatform} from './brighton-seventh-platform.ts'
import {curb,floor,hall,street} from './brighton-seventh-plan.ts'

export const seventhBrighton:Crossing={
  tracks:{D25:{service:'Q',grid:floor}},
  access:seventhStairs,
  daylight:p=>daylightRamp(p.h,hall.h+1.252,street.h-.18),
  parts:[
    {name:'7 Avenue tilework and IRT opening',make:seventhPlatform},
    ...irtLocal,
    {name:'Park Place mezzanine and Sterling Place corridor',make:seventhHall},
    {name:'Flatbush Avenue and Park Place sidewalks',make:seventhStreet,show:p=>p.h>3.277}
  ]
}

export function seventhLookouts(c:Course,st:Platform){
  const {a,z,rails}=section(st),k=-c.dir,mid=(rails[0]+rails.at(-1)!)/2
  const angle=-28.67
  const view=(name:string,d:number,x:number,q:number,u:number,tilt:number,fov:number,height=0):Lookout=>{
    const bearing=(360+angle+Math.atan2(u-x,q-d)*180/Math.PI)%360
    return {name,offset:(a+z)/2-st.d+k*d,x:mid+k*x,height,bearing,tilt,fov}
  }
  const p=position(curb,3.438,-2.557),target=position(curb,-1.727,0)
  return [
    view('Park Place',p.v,p.u,target.v,target.u,-2.361,58.048,street.h),
    view('Park Place fare hall',36.611,2.453,31.357,-1.299,-2.371,61.411,hall.h),
    view('7th Avenue mosaic',.748,k*5.468,4.963,k*7.394,1.791,54.619),
    view('Sterling Place stairs',-39.038,k*5.397,-46.313,k*6.061,2.477,57.31),
    view('Eastern Parkway Line',87.418,6.481,88.626,11.225,-34.9,56.483),
    view('7 Avenue platform',-10.165,k*5.597,12.369,k*5.191,1.388,57.991)
  ]
}
