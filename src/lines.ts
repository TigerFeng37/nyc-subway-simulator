import type { TrainSpec } from './train/fleet.ts'
import {lineName} from './i18n.ts'

export type Dir = 1 | -1
export type Stop = { name:string; en:string; code:string; d:number; x:number; y:number; id?:string }
export type Point = [x:number, y:number, d:number]
export type Line = {
  nyc?:{origin:number|null}
  code:string; name:string; en:string; color:string; ink:string; operator:string
  max:number; accel:number; brake:number; train:TrainSpec; model:string; home:number
  stops:Stop[]; path:Point[]; length:number
}
export type Network = Record<string,Line>
export type Journey = { line:Line; start:number; dir:Dir; train?:Vehicle; cityHall?:boolean }
export type Vehicle = {
  id:string; number:string; line:string; from:number; to:number|null; dir:Dir; destination:string; type:string
  delay:number|null; updatedAt:number; progress:number; segmentSeconds:number; destinationIndex:number
  basis:'live'|'timetable'|'pattern'; stopIndices:number[]
}
export const home = (line:Line):Journey=>({line,start:line.home,dir:line.home===line.stops.length-1?-1:1})
export const terminal = (line:Line,dir:Dir)=>dir>0 ? line.stops.length-1 : 0
export const hasCityHallLoop=(line:Line)=>!!line.nyc&&/^NYC6X?$/.test(line.code)&&line.stops.at(-1)?.code==='640'
export const clamp = (v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
export const mix = (a:number,b:number,t:number)=>a+(b-a)*t
export const smoothstep = (a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export const mod = (a:number,m:number)=>(a%m+m)%m
export const sign = (v:number):Dir=>v<0?-1:1
// Convert only the display. Line limits, traction and braking stay in SI units.
export const mph = (kmh:number)=>Math.round(kmh/1.609344)
export const km = (m:number)=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m'
export const routeName=(line:Line)=>lineName(line.code)
export const destIndex=(plan:Journey)=>plan.train?.destinationIndex??terminal(plan.line,plan.dir)

export function segment<T>(path:T[],d:number,station:(x:T)=>number) {
  let lo=0,hi=path.length-1
  while(hi-lo>1){const mid=(lo+hi)>>1; if(station(path[mid])<=d)lo=mid;else hi=mid}
  return lo
}
export function pointAt(path:Point[], d:number){
  const n=segment(path,d,p=>p[2]), a=path[n], b=path[n+1]
  const t=clamp((d-a[2])/(b[2]-a[2]),0,1)
  return {x:mix(a[0],b[0],t),y:mix(a[1],b[1],t),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}
}
export function progressAt(v:Vehicle,since=0){
  return v.to===null?0:clamp(v.progress+Math.min(30,Math.max(0,since))/Math.max(1,v.segmentSeconds),0,.982)
}
export function position(v:Vehicle,line:Line,since=0){
  const {from,to}=v
  const origin=line.stops[from].d
  if(to===null)return origin
  return mix(origin,line.stops[to].d,progressAt(v,since))
}
