import type { TrainSpec } from './fleet'

/**
 * Route bullets for rolling stock and station signs. Colours follow the
 * route_color values in the public static GTFS feed (see public/data/rail.json).
 * Shapes are drawn here, not copied from any official artwork.
 */
export interface Bullet { text:string; color:string; ink:string; diamond:boolean }

const groups:[string,string,string][]=[
  ['123','#D82233','#FFFFFF'],['456','#009952','#FFFFFF'],['7','#9A38A1','#FFFFFF'],
  ['ACE','#0062CF','#FFFFFF'],['BDFM','#EB6800','#FFFFFF'],['G','#799534','#FFFFFF'],
  ['JZ','#8E5C33','#FFFFFF'],['L','#7C858C','#FFFFFF'],['NQRW','#F6BC26','#000000'],
]
const table=new Map<string,Bullet>()
for(const [keys,color,ink] of groups)for(const k of keys)table.set(k,{text:k,color,ink,diamond:false})
for(const k of ['GS','FS','H','S'])table.set(k,{text:'S',color:'#7C858C',ink:'#FFFFFF',diamond:false})
table.set('SI',{text:'SIR',color:'#08179C',ink:'#FFFFFF',diamond:false})
table.set('SIR',table.get('SI')!)

/** The network loader registers the GTFS colour of every service it loads. */
const registered=new Map<string,string>()
export const registerRouteColor=(code:string,color:string)=>{registered.set(code.replace(/_\d+$/,''),color)}

/** Route key from rail.json (A_2, 6X, FX, GS ...) to its bullet. */
export function bulletOf(code:string):Bullet {
  const key=code.replace(/_\d+$/,'')
  const direct=table.get(key)
  const color=registered.get(key)
  if(direct)return color?{...direct,color}:direct
  const express=/^([0-9A-Z])X$/.exec(key)
  if(express&&table.has(express[1]))return {...table.get(express[1])!,diamond:true}
  return {text:key.slice(0,3),color:'#7C858C',ink:'#FFFFFF',diamond:false}
}

const face='"Inter Variable","Helvetica Neue",Arial,sans-serif'
/** Circle (or diamond for express variants) with the route letter or number.
 * With led=true the bullet is drawn as lit pixels on a dark sign face. */
export function drawBullet(c:CanvasRenderingContext2D,code:string|Bullet,x:number,y:number,r:number,led=false){
  const b=typeof code==='string'?bulletOf(code):code
  c.save()
  c.translate(x,y)
  c.beginPath()
  if(b.diamond){c.moveTo(0,-r*1.08);c.lineTo(r*1.08,0);c.lineTo(0,r*1.08);c.lineTo(-r*1.08,0);c.closePath()}
  else c.arc(0,0,r,0,Math.PI*2)
  c.fillStyle=b.color
  c.fill()
  if(led){
    // A lit bullet keeps a dark rim so it reads against the black LED face.
    c.lineWidth=r*.07;c.strokeStyle='#0d1114';c.stroke()
  }
  c.fillStyle=b.ink==='#000000'?'#111111':b.ink
  const size=b.text.length>2?r*.82:b.text.length>1?r*1.05:r*1.42
  c.font='700 '+size+'px '+face
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(b.text,0,r*.06,r*1.7)
  c.restore()
}

/** NYC car families are told apart by body width: 8 ft 9 in on the numbered
 * routes (A division), 10 ft on the lettered routes (B division). */
export const division=(f:TrainSpec):'A'|'B'=>f.width<2.9?'A':'B'
export const mph=(kmh:number)=>kmh/1.609344

/** Service label from a timetable or GTFS run type, English only. */
export function serviceLabel(type:string|undefined,code:string){
  const t=(type||'').toLowerCase()
  if(/express|exp/.test(t))return 'Express'
  if(/shuttle/.test(t)||bulletOf(code).text==='S')return 'Shuttle'
  return 'Local'
}
