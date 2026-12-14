import {TrainFront,TrainFrontTunnel, TramFront, Map as MapIcon, Activity, Volume2, VolumeOff, Fullscreen, Minimize,
 Settings2, Settings, CircleHelp, Compass, Layers, LocateFixed, Scan, Maximize, Plus, Minus, ChevronDown, ChevronUp, ArrowUpDown,
 ChevronRight, ChevronLeft, Search, X, List, Check, CheckCheck, ArrowRight, ArrowLeft, Radio, RadioTower, Circle,
 Gauge, Armchair, Users, Gamepad2, Pause, Play, FastForward, RotateCcw, RefreshCw, Info, Clock, WifiOff, DoorOpen, DoorClosed,
 Camera, Navigation, PersonStanding, MapPin, Keyboard, CircleAlert, Ellipsis, Eye, EyeOff, Zap, Move, ChevronsUp, ChevronsDown,
 ListFilter, Route, MousePointer2, PanelLeftClose, PanelLeftOpen, Sun, Moon, Sunset, CircleCheck, ExternalLink} from 'lucide'
import {type Line,type Vehicle} from './lines.ts'
import {displayCode} from './identity.ts'
import {bulletSvg} from './nyc-brand.ts'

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
export const badge=(line:Line)=>bulletSvg(displayCode(line.code))
export const identityNotice=()=>'<small>Unofficial fan project</small>'
export const basis=(t:Vehicle)=>t.basis==='live'?'Live (interpolated)':t.basis==='timetable'?'Timetable estimate':'Frequency estimate'
export const volumeIcon=(muted:boolean)=>icon(muted?'VolumeOff':'Volume2',19)
export {prefs,defaults,savePrefs,type Preferences} from './preferences.ts'
let timer=0
export function toast(message:string,duration=3100){
  const el=$('#toast')
  el.textContent=message;el.hidden=false
  window.clearTimeout(timer);timer=window.setTimeout(()=>el.hidden=true,duration)
}
export function showError(e:unknown){
  console.error(e)
  toast('Unable to load the 3D scene. Check your connection and WebGL 2 support.',6500)
}
