// Derived from the ODbL platform layer in scripts/nyc-stations/platforms.py.
// Indexed by platform group, physical level, then right-to-left in the
// published direction. Keep unknown platforms null, e.g. northbound G13.
import mapped from './data/nyc-platforms.json' with {type:'json'}
import former from './data/nyc-remnants.json' with {type:'json'}
import {clamp} from './lines.ts'
import type {AtlasStop} from './nyc-atlas.ts'

export type MappedAccess=[at:number,type:'stairs'|'lift'|'motor',ascent:number,way:number]
export type Outline={
  length:number;width:number;along:number;across:number;level:number;ways:number[]
  access?:MappedAccess[]
}
export const measurements=mapped as unknown as Record<string,(Outline|null)[][]>
export const formerOutlines=former as Record<string,Outline[]>

// The shell must allow room for stair enclosures, platform signs and two
// unobstructed walking lines. Use the measured width above these bounds.
export function fittedWidth(id:string,island:boolean,m:Outline|null,standard:number){
  // Leave a continuous boarding lane past Roosevelt Island's paired
  // stair bays and the metal barriers along both platform edges.
  if(id==='B06')return 5.38
  if(id==='A06')return 4.55
  // The 53rd Street end wells each accommodate two 40-inch
  // escalators and a separate fixed stair with an outboard aisle.
  if(id==='F11')return 6.92
  if(id==='231')return 5.72
  // South Ferry's 1 terminal. OSM 552726205 omits the stair pockets.
  // IRT-V-1A and V-4A are ~10.52 m apart at the station datum.
  // Leave 65 mm per side for clearance beside the paired escalator.
  if(id==='142')return 7.73
  // Include the inside pockets for the two new lift enclosures next
  // to PATH. The railway centre lines remain fixed at their LRS span.
  if(id==='D19')return 4.116
  // Include part of the stair pockets at Yankee Stadium. A midspan
  // median across each long polygon omits these wide landings.
  if(id==='414')return m?.ways.includes(425510319)?5.15:4.6
  // Match jambs on both floors and keep a clear boarding lane on each
  // side of the lifts and stair enclosures between directional islands.
  if(id==='D14'||id==='250'||id==='621')return 5.96
  if(id==='232')return 4.12
  if(!m||m.width<1.5)return standard
  const minimum=island?5.11:3.68
  if(['H15','L29','S09'].includes(id))return Math.max(4.2,minimum,Math.min(standard,m.width))
  return clamp(m.width,minimum,island?11.7:6.5)
}

export function fittedSpan(stop:AtlasStop,standard:number){
  const values=measurements[stop.gtfs].flat().flatMap(q=>q?[q.length]:[])
  if(!values.length)return standard
  const proposed=values.reduce((a,b)=>a+b)/values.length
  if(stop.gtfs==='414')return Math.round(proposed*10)/10
  // Ignore partial mappings and polygons that include extension walkways.
  // Preserve the full consist length throughout both service directions.
  const lower=stop.division==='SIR'?97:standard===157?152:standard===160?159:standard===177?175:187
  const upper=stop.gtfs==='106'?161:standard===157?187:standard*1.125
  return Math.round(clamp(proposed,lower,upper)*10)/10
}

export function fittedStagger(id:string){
  const decks=measurements[id]
  if(decks.length!==1||decks[0].length!==2)return 0
  const [first,second]=decks[0]
  if(!first||!second)return 0
  const diff=second.along-first.along
  if(Math.abs(diff)<(id==='414'?8:15)||Math.abs(first.length-second.length)>40)return 0
  return Math.round(diff*2)/2
}
