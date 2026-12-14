import type {SkyTime} from './scene/solar.ts'

export type Preferences={
  muted:boolean;volume:number;announcements:boolean
  quality:'auto'|'high'|'low';ambientOcclusion:'auto'|'on'|'off';light:SkyTime
  assist:boolean;shake:boolean
}
export const defaults:Preferences={
  muted:false,volume:.74,announcements:true,quality:'auto',ambientOcclusion:'auto',light:'real',assist:false,shake:true
}
export const prefs:Preferences={...defaults}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('ts:prefs:v1')||'{}'))}catch{}
export function savePrefs(){try{localStorage.setItem('ts:prefs:v1',JSON.stringify(prefs))}catch{}}
