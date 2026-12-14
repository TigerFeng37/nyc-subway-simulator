// Broadway Junction runs on three skewed grids. Survey coordinates are
// metres east and north of the A51 GTFS stop. The platform centre is
// almost 50 m farther east than that stop, underneath the control house.
// See docs/nyc-stations/Broadway-Junction.md for survey and fit notes.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const junctionCodes={A51:'A',J27:'J',L22:'L'} as const
export type JunctionID=keyof typeof junctionCodes
export const isJunction=(id?:string):id is JunctionID=>!!id&&Object.hasOwn(junctionCodes,id)
export const surveyBase={x:7143.16,z:6305.35}
export const junctionStreet=26.2
export const junctionRise=5.38
export const junctionPortal=[-19.08,-3.21]
// Heights at the walking surface relative to the Van Sinderen entrance.
// Lower rail is fitted to the adjacent grades and the crossing clearance.
export const enYLevel=10.31061,canarsieLevel=enYLevel+junctionRise,fultonLevel=-7.266
export const junctionGrid={
  A51:{u:49.42,v:-5.352,bearing:-.0251,h:fultonLevel},
  J27:{u:73.39,v:125.42,bearing:-2.488431,h:enYLevel},
  L22:{u:175.38,v:52.2,bearing:1.338438,h:canarsieLevel}
}

export function junctionMark(st:Platform,id:JunctionID){
  const rails=st.nyc!.decks!.rails
  const q=junctionGrid[id]
  return {...q,x:(rails[0]+rails.at(-1)!)/2,d:st.d}
}

const origins=new WeakMap<Course,{x:number;z:number;d:number;id:JunctionID}|null>()
export function junctionOrigin(c:Course){
  if(!origins.has(c)){
    const st=c.scenery.find(p=>isJunction(p.nyc?.id))
    const id=st?.nyc?.id
    if(st&&isJunction(id)){
      const m=junctionMark(st,id)
      const p=c.place(m.d,m.x)
      origins.set(c,{x:p.x-m.u-surveyBase.x,z:p.z+m.v-surveyBase.z,d:st.d,id})
    }else origins.set(c,null)
  }
  return origins.get(c)
}

// The Van Sinderen house and the tracks to its east are offset from both
// the GTFS point and Fulton Street. Anchor roads and parcels to the same
// survey origin when entering from any of the three alignments.
export function junctionWeight(x:number,z:number){
  const u=x-surveyBase.x,v=surveyBase.z-z
  return 1-smoothstep(0,94,Math.max(-51-u,u-458,-104-v,v-237))
}
export function junctionClear(x:number,z:number){
  const u=x-surveyBase.x,v=surveyBase.z-z
  if(u< -114||u>542||v< -216||v>292)return false
  const halfWidth=.608*(u-73.39)+.794*(v-125.42)
  const transverse=.973*(u-175.38)+.230*(v-52.2)
  return Math.abs(halfWidth)<17.45||Math.abs(transverse)<14.8||
    u>72&&u<142&&v> -26&&v<83||
    u>=142&&u<241&&v> -68&&v<104||
    u>=115&&u<442&&v> -127&&v<Math.min(175,105+(u-117)*2.514)&&halfWidth> -18.6
}
export function junctionGround(x:number,z:number,ground:number){
  const v=surveyBase.z-z
  const street=junctionStreet-.188-3.4*smoothstep(36,227,-v)
  return mix(ground,street,junctionWeight(x,z))
}
