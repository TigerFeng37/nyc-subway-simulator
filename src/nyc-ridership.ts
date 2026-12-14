import profiles from './data/nyc-ridership.json' with {type:'json'}
import {atlasComplexes,atlasStops} from './nyc-atlas.ts'
import {clamp} from './lines.ts'

export const hourlyEntries:Record<string,number[]>=profiles
export type ServiceHour={weekend:boolean;hour:number}

const ny=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export function serviceHour(date:number):ServiceHour{
  const parts=ny.formatToParts(date)
  const field=(type:string)=>parts.find(p=>p.type===type)!.value
  const day=field('weekday')
  return {weekend:day==='Sat'||day==='Sun',hour:+field('hour')+Number(field('minute'))/60}
}

export function entriesAt(id:string,{weekend,hour}:ServiceHour){
  const {complexId}=atlasStops[id]
  // Only two SIR stops have fare gates. Give the remainder a share
  // of the St George curve instead of treating missing counts as zero.
  const data=hourlyEntries[complexId]??hourlyEntries['501']
  const h=(hour+23.5)%24,start=weekend?24:0,i=Math.floor(h)
  const a=data[start+i],b=data[start+(i+1)%24]
  const paid=a+(b-a)*(h-i)
  return hourlyEntries[complexId]?paid:paid/19
}

// Entry counts are by complex. Allocate them by public service group,
// adding an allowance for interchange passengers inside fare control.
// This is an impression of loading, not an origin/destination model.
const groups=new Map<string,number>()
for(const stop of Object.values(atlasStops)){
  const c=atlasComplexes[stop.complexId]
  const routes=new Set(c.stops.flatMap(k=>atlasStops[k].routes))
  groups.set(stop.gtfs,Math.max(.12,stop.routes.length/Math.max(1,routes.size)))
}

export function platformDemand(id:string,clock:ServiceHour,headway:number,deckCount:number){
  const stop=atlasStops[id],hub=atlasComplexes[stop.complexId].stops.length
  const late=clock.hour<5||clock.hour>=23
  const plaza=id==='718'||id==='R09'
  const share=plaza?1:groups.get(id)??1
  const interchange=plaza?1.92:hub>1?1.26:1
  const meanWait=clamp(headway*.5*(clock.weekend?1.22:1)*(late?1.82:1),110,540)
  const rate=entriesAt(id,clock)*share*interchange/Math.max(1,deckCount)
  const waiting=rate*meanWait/3600
  // Compress peak crowds to keep both transfer paths and GPU time
  // usable. A little through traffic also remains between arrivals.
  const footfall=late?0:Math.min(3,rate*.025)
  return footfall+64*(1-Math.exp(-waiting/64))
}
