import type {Feed,Line,Stop} from './lines.ts'
import {pageMeta} from './page-meta.ts'
import {displayLine,serviceKind} from './identity.ts'

// The New York build is English only. `tr` and `isEnglish` remain so that call
// sites written for the bilingual original keep working; the first argument
// of `tr` is ignored. New code should write English strings directly.
export const isEnglish=()=>true
export const tr=(_ja:string,en:string)=>en
export function applyDocumentLanguage(){
  document.documentElement.lang='en'
  const meta=pageMeta.en
  document.title=meta.title
  document.querySelector('meta[name="description"]')?.setAttribute('content',meta.description)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content',meta.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content',meta.social)
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content',meta.locale)
  document.querySelector('#boot img')?.setAttribute('alt','Loading')
}

export const lineName=(code:string)=>displayLine(code).en
/** "Express" or "Local". Shown where the original game named the operator. */
export const operatorName=(code:string)=>serviceKind(code)
export const modelName=(line:Line)=>line.train.series
export const stationName=(s:Pick<Stop,'name'|'en'>)=>s.en||s.name

const stationNames=new Map<string,string>()
export function registerStops(stops:readonly Stop[]){
  for(const s of stops)if(s.en)stationNames.set(s.name,s.en)
}
export const place=(name:string)=>stationNames.get(name)??name

/** Live and timetable feeds give the service type in English already. */
export function serviceType(type:string){
  return type||''
}

type Status=Feed['lines'][string]
export function statusMessage(s?:Status){
  if(!s)return 'No service information'
  if(s.stale)return 'Last report out of date'
  if(s.closed)return 'No scheduled service right now'
  if(s.status==='normal')return 'Good service'
  if(s.status==='unknown')return 'No current service information'
  return s.text?.trim()||'Service alert'
}
