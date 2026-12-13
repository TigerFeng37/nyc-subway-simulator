import {TrainFront,TrainFrontTunnel, TramFront, Map as MapIcon, Activity, Volume2, VolumeOff, Fullscreen, Minimize,
 Settings2, Settings, CircleHelp, Compass, Layers, LocateFixed, Scan, Maximize, Plus, Minus, ChevronDown, ChevronUp, ArrowUpDown,
 ChevronRight, ChevronLeft, Search, X, List, Check, CheckCheck, ArrowRight, ArrowLeft, Radio, RadioTower, Circle,
 Gauge, Armchair, Users, Gamepad2, Pause, Play, FastForward, RotateCcw, RefreshCw, Info, Clock, WifiOff, DoorOpen, DoorClosed,
 Camera, Navigation, PersonStanding, MapPin, Keyboard, CircleAlert, Ellipsis, Eye, EyeOff, Zap, Move, ChevronsUp, ChevronsDown,
 ListFilter, Route, MousePointer2, PanelLeftClose, PanelLeftOpen, Sun, Moon, Sunset, CircleCheck, ExternalLink} from 'lucide'
import {type Line,type Feed,type Vehicle} from './lines.ts'
import {DISCLAIMER,displayCode,displayText,operatorSvg,isDiamond} from './identity.ts'
import {operatorName,stationName} from './i18n.ts'

const icons={TrainFront,TrainFrontTunnel,TramFront,MapIcon,Activity,Volume2,VolumeOff,Fullscreen,Minimize,
 Settings2, Settings,CircleHelp,Compass,Layers,LocateFixed,Scan,Maximize,Plus,Minus,ChevronDown,ChevronUp,ArrowUpDown,
 ChevronRight,ChevronLeft,Search,X,List,Check,CheckCheck,ArrowRight,ArrowLeft,Radio,RadioTower,Circle,
 Gauge,Armchair,Users,Gamepad2,Pause,Play,FastForward,RotateCcw,RefreshCw,Info,Clock,WifiOff,DoorOpen,DoorClosed,
 Camera,Navigation,PersonStanding,MapPin,Keyboard,CircleAlert,Ellipsis,Eye,EyeOff,Zap,Move,ChevronsUp,ChevronsDown,
 ListFilter, Route, MousePointer2, PanelLeftClose, PanelLeftOpen, Sun, Moon, Sunset,CircleCheck,ExternalLink}
export type Icon=keyof typeof icons
export const icon=(name:Icon,size=18,width=1.85)=>`<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[name].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
export const $=<T extends HTMLElement=HTMLElement>(selector:string,root:ParentNode=document):T=>root.querySelector<T>(selector)!
export const all=<T extends HTMLElement=HTMLElement>(selector:string,root:ParentNode=document)=>[...root.querySelectorAll<T>(selector)]
export const action=(name:string,ico:Icon,title:string,size=19,cls='')=>`<button type="button" data-do="${name}" title="${title}" aria-label="${title}" class="ib ${cls}">${icon(ico,size)}</button>`
export const escape=(s:unknown)=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
/** Route bullet for a line key, or a station id tag in the line colour. */
export function badge(line:Line, code=line.code, cls=''){
  const label = displayCode(code)
  const route = code===line.code || code.split('_')[0]===line.code.split('_')[0]
  const shape = route ? 'bullet'+(isDiamond(code)?' diamond':'')+(label.length>1?' wide':'') : 'stop'
  const name = route ? label+' '+(isDiamond(code)?'express ':'')+'train' : 'Station '+label
  return `<span class="badge ${shape} ${cls}" style="--line:${line.color};--ink:${line.ink}" aria-label="${escape(name)}"><span>${escape(label)}</span></span>`
}
export const operatorLabel=(code:string)=>`${operatorSvg(code)}${operatorName(code)}`
export const identityNotice=()=>`<small>${DISCLAIMER}</small>`
export const jstatus=(src?:Feed['lines'][string])=>{
  const kind=!src||src.stale?'unknown':src.status
  const label=src?.stale?'Stale':kind==='normal'?'Normal':kind==='disrupted'?'Alert':src?.closed?'Ended':'No data'
  return `<span class="status ${kind}" aria-label="${label}"><i></i>${label}</span>`
}
export const basis=(t:Vehicle)=>t.basis==='live'?'Live (interpolated)':t.basis==='timetable'?'Timetable estimate':'Frequency estimate'
export const rowText=(t:Vehicle,line:Line)=>stationName(line.stops[t.from])+(t.to===null?' · Stopped':' → '+stationName(line.stops[t.to]))
export const dataBadge=(t:Vehicle)=>`<em class="src ${t.basis}">${basis(t)}</em>`
export const volumeIcon=(muted:boolean)=>icon(muted?'VolumeOff':'Volume2',19)
export function clockText(t:string){return t.slice(0,5)+'<small>'+t.slice(5)+'</small>'}
export type Preferences={muted:boolean;volume:number;quality:'auto'|'high'|'low';light:'real'|'day'|'dusk'|'night';assist:boolean;shake:boolean}
export const defaults:Preferences={muted:false,volume:.74,quality:'auto',light:'real',assist:false,shake:true}
export const prefs:Preferences={...defaults}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('ts:prefs:v1')||'{}'))}catch{}
export function savePrefs(){try{localStorage.setItem('ts:prefs:v1',JSON.stringify(prefs))}catch{}}
let timer=0
export function toast(message:string,duration=3100){
  const el=$('#toast')
  el.textContent=displayText(message);el.hidden=false
  window.clearTimeout(timer);timer=window.setTimeout(()=>el.hidden=true,duration)
}
export function showError(e:unknown){
  console.error(e)
  toast('Unable to load the 3D scene. Check your connection and WebGL 2 support.',6500)
}
