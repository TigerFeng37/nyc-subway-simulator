import {type Axis,type Line,position,roomFrame} from './hub-plan.ts'
import {box} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import {localSites,type LocalStop} from './broadway-local-sites.ts'
import {track} from './mixed-station.ts'
import {wells} from './paid-wells.ts'
import {stairRun} from './atlas-stack-stairs.ts'

export const number={'113':'157','114':'145','115':'137','117':'116','118':'110','119':'103','121':'86','122':'79'}
export const directions=(k:number)=>k>0?'Uptown & The Bronx':'Downtown'
export const paint=0x235442,steel=0xbcc0ba,dark=0x232729
export const mezzY=2.968,platformY=3.61
export const curb103=(k:number)=>k>0?16.237:-18.27
export const mouth103=(k:number)=>k>0?-62.48:-56.19
export const end103=-3.41
export const exit104=2.962
export const full=8.448,short=6.44
export const line103={...track(localSites['119'],'119','1'),curved:true}
const centre=roomFrame(-6.459,-17.945,27.53,.3869087)
// The east and west pairs of 103rd St stairs share a single horizontal
// floor. Lay it on the tangent through the mezzanine, 58 m south of datum.
export const mezz={...centre,d:-58}

export function cross(axis:Axis,d:number,x:number,k:number){
  const p=position(axis,d,x)
  return {...roomFrame(p.u,p.v,p.h),s:k*axis.c,c:-k*axis.s}
}
export const flipped=(axis:Axis)=>({...axis,s:-axis.s,c:-axis.c,d:-axis.d,x:-axis.x})

// d increases uptown. Positive x is the east sidewalk. The long
// vestibules at 79th Street have steel grilles along their paid face.
export function openings(id:LocalStop,k:number){
  if(id==='119')return k>0?[{d:end103,w:exit104,street:'104 St'}]:[]
  if(id==='121'){
    const bank={d:k>0?-42.89:-48.251,w:full,street:'86 St & Broadway'}
    return k>0?[bank]:[bank,{d:29.04,w:short,street:'87 St & Broadway'}]
  }
  return [{d:k>0?-1.121:-8.626,w:k>0?29.82:26.062,street:'79 St & Broadway'}]
}
export const main79=(k:number)=>k>0?-10.727:-1.619
export const rotor79=(k:number)=>k>0?7.86:-14.85
export const stairs79=(k:number)=>k>0?[-26.103,21.229]:[-27.905,13.647]
export const stairs86=(k:number)=>k>0?[[-55.349,30.461],[-30.388,32.805]]:
  [[-58.462,30.397],[-38.039,30.184],[29.04,29.363]]

// The cutouts at either end of the 103 Street bridge follow the
// curve of the railway. Both lie wholly between the platform edges.
export function bridgeCuts(axis:Axis,north:number){
  return [-1,1].map(k=>box({...axis,h:mezz.h},axis.d+north*(-58+k*4.162),
    axis.d+north*(-58+k*11.936),axis.x-5.084,axis.x+5.084))
}

export function platform(ctx:BayContext,line:Line){
  const {deck,north,id}=ctx,k=deck.uptown?1:-1
  for(const {d,w,street} of openings(id as LocalStop,k))
    ctx.fare((line.axis.d-deck.d)*north+d,street,w,undefined,true)
  if(id!=='119')return
  if(deck.uptown)for(const {a,z,l,r} of bridgeCuts(line.axis,north))
    ctx.openings.push({a,z,l,r,opening:'up'})
  const bank=wells(ctx,line,mezz.h,mezzY,directions(k),'1',undefined,'Exit 103 St & Broadway')
  // The platform row of white tile piers continues beside the wells.
  // Tuck the stair against the wall, leaving the trackside aisle free.
  const length=stairRun(mezz.h-line.axis.h)
  for(const sign of [-1,1])bank.stairs(-58+sign*(3.73+length/2),-sign,1.907,k*1.164)
}
