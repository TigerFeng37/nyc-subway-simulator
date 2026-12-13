import { nycTrain, type TrainSpec } from './train/fleet.ts'
import { registerRouteColor } from './train/printing.ts'
import { registerLine } from './identity.ts'
import { lineName, registerStops } from './i18n.ts'

export type Dir = 1 | -1
export type Stop = { name:string; en:string; code:string; d:number; x:number; y:number; id?:string }
export type Point = [x:number, y:number, d:number]
export type Line = {
  code:string; route:string; short:string; express:boolean; division:'A'|'B'|'S'
  /** Scenery template from the original game. Scene code keys its styling on this, not on the service. */
  style:string
  name:string; en:string; color:string; ink:string; operator:string
  max:number; accel:number; brake:number; train:TrainSpec; model:string; home:number
  stops:Stop[]; path:Point[]; length:number
}
export type Network = Record<string,Line>
export type Journey = { line:Line; start:number; dir:Dir; train?:Vehicle }
export type Vehicle = {
  id:string; number:string; line:string; from:number; to:number|null; dir:Dir; destination:string; type:string
  delay:number|null; updatedAt:number; progress:number; segmentSeconds:number; destinationIndex:number
  basis:'live'|'timetable'|'pattern'; stopIndices:number[]
}
export type Feed = {
  now:number
  lines:Record<string,{status:'normal'|'disrupted'|'unknown';text:string;updatedAt:number|null;source:'metro'|'odpt'|null;stale:boolean;trainsAvailable:boolean;closed?:boolean}>
  trains:Vehicle[]; estimates:Vehicle[]
  feeds:Record<string,{state:'ok'|'stale'|'unavailable'|'disabled';fetchedAt:number|null;sourceAt:number|null;url:string}>
}

/** Main services in display order, and every playable pattern including branches such as A_2. Filled by networkFrom. */
export const lines:string[] = []
export const branches:string[] = []
/** @deprecated New York has a single operator; always false. Kept until signs.ts drops it. */
export const isToei = (_code:string) => false
export const mainCode = (code:string)=>code.split('_')[0]
/** Stations with the same name are often different places in New York (86 St, Canal St). Match by transfer complex. */
export const stationKey = (s:Pick<Stop,'name'|'id'>)=>s.id??s.name
export const home = (line:Line):Journey=>({line,start:line.home,dir:line.home===line.stops.length-1?-1:1})
export const terminal = (line:Line,dir:Dir)=>dir>0 ? line.stops.length-1 : 0
export const clamp = (v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
export const mix = (a:number,b:number,t:number)=>a+(b-a)*t
export const smoothstep = (a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export const mod = (a:number,m:number)=>(a%m+m)%m
export const sign = (v:number):Dir=>v<0?-1:1
export const km = (m:number)=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m)+' m'
const nyClock = new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
/** Wall-clock time in New York, HH:MM:SS, daylight saving time included. */
export const nyTime = (when:number) => nyClock.format(when)
/** @deprecated Use nyTime. */
export const jst = nyTime
export const jp = (s:string)=>s.normalize('NFKC').toLowerCase().replace(/[ヶケ]/g,'け').replace(/[\s・ー‐\-]/g,'')
export const routeName=(line:Line)=>lineName(line.code)
export const seatName=(plan:Journey)=>plan.line.stops[plan.start].name
export const destIndex=(plan:Journey)=>plan.train?.destinationIndex??terminal(plan.line,plan.dir)
export const destName=(plan:Journey)=>plan.line.stops[destIndex(plan)]?.name??plan.line.stops[terminal(plan.line,plan.dir)].name
export type LineData = Pick<Line,'path'|'stops'|'home'|'color'|'ink'> & {
  route:string; short:string; name:string; express:boolean; division:'A'|'B'|'S'; cars:number
}
export type RailData = { meta:{source:string; feedVersion:string; origin:[number,number]}; lines:Record<string,LineData> }
export function networkFrom(data:RailData):Network {
  lines.length=0; branches.length=0
  for(const code of Object.keys(data.lines)){branches.push(code); if(!code.includes('_'))lines.push(code)}
  return Object.fromEntries(branches.map(code=>{
    const d=data.lines[code]
    const train=nycTrain(d.division,d.cars)
    registerStops(d.stops)
    registerLine(code,d.short,d.name,d.color,d.ink,d.express)
    registerRouteColor(code,d.color)
    const max=d.division==='S'?100:d.express?88:72
    return [code,{code,route:d.route,short:d.short,express:d.express,division:d.division,
      style:'H',name:d.name,en:d.name,operator:'',color:d.color,ink:d.ink,
      // Approximate: about 2.5 mph/s acceleration and 3 mph/s service braking.
      max,accel:4,brake:4.8,home:d.home,train,model:train.series,
      stops:d.stops,path:d.path,length:d.stops.at(-1)!.d}]
  }))
}
export async function loadNetwork():Promise<Network> {
  return networkFrom(await (await fetch('/data/rail.json')).json())
}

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
export function optionsAt(network:Network, key:string){
  return Object.values(network).flatMap(line=>line.stops.flatMap((st,index)=>stationKey(st)===key?[{line,st,index}]:[]))
}
