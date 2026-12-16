// Longitudinal dimensions are metres from the geometric center of the room,
// independent of train direction and small platform stopping-point offsets.
import type {Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import type {SharedPortal} from './union-gallery-layout.ts'

export const deepStation=(id:string)=>['110','111','112','A05','A06','231'].includes(id)
export const fortGeorge=(id:string)=>id==='111'||id==='112'
export const heights:Record<string,number>={
  // Allow 4.3 m over the rail under the bottom flange of both exposed
  // iron galleries, retaining their two ten-riser flights.
  '110':3.985,'111':3.612,'112':3.612,'231':4.037,A05:3.729,A06:3.816
}
export function rect(a:number,z:number,l:number,r:number):Rect{
  return {a:Math.min(a,z),z:Math.max(a,z),l:Math.min(l,r),r:Math.max(l,r)}
}
export function axes({plan:{left,right,a,z},north}:BayContext){
  const x=(left+right)/2,d=(a+z)/2
  const at=(u:number)=>d+north*u
  const east=north>0?right:left,west=north>0?left:right
  const room=(start:number,end:number,l=left,r=right)=>rect(at(start),at(end),l,r)
  return {x,d,at,east,west,room}
}
export type Stair=Opening&{ascent:number;side:number;head:number;foot:number;steps:number;rise:number}
export type Lobby=Rect&{side:number;x:number;offset:number;depth:number;height:number;ramp:boolean}
export type DeepPlan={
  ridge?:boolean
  flights:Stair[];landings:Rect[];posts:Rect[];risers:Opening[];upper:Opening[]
  portals:SharedPortal[];lobby?:Lobby;h:number;rise:number
}
const states=new WeakMap<Batch,DeepPlan>()
export const deepPlan=(b:Batch)=>states.get(b)
export function createPlan({b,id,f}:BayContext){
  const rise=heights[id]
  const state:DeepPlan={rise,h:f+rise,flights:[],landings:[],posts:[],risers:[],upper:[],portals:[]}
  states.set(b,state)
  return state
}
