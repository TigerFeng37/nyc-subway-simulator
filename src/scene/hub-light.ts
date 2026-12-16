// Walkers may reach an elevated station from a train whose entire service
// is underground. Sample the shared station coordinates, since d and the
// primary course's tunnel flag stay fixed on the originating service.
import type {Course} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {archerStop} from '../nyc-archer-site.ts'
import {levelRise} from '../nyc-grades.ts'
import {citySpans} from '../nyc-land.ts'
import {position,type Layout} from './hub-plan.ts'

const surfaceLinks=new Set('G05 G06 G07 G09 G10 G11 G12 G13 D11 D25 414 F09 G22 719 R33 F23 G14 710 A51 J27 L22 S04 236 237 238 239 241 S01 A45 M08 L17 110 111 112 A02 A03 A05 A06 A07 A09 A10 A11 A14 A15 A16 A17 113 114 115 117 118 119 120 121 122 123 137 613'.split(' '))
export function firstDaylight(c:Course,start:number){
  // Check the END of each open interval, retaining the rear scenery window
  // (including the beach view at 2275 m). Bridge scenery is built up front
  // and needs the street materials even when the crossing is behind us.
  if(citySpans(c).length)return start
  const zones=c.track.zones
  const zone=zones.find((z,i)=>!z[1]&&(zones[i+1]?.[0]??Infinity)>=start-2500)
  const station=c.scenery.find(s=>s.nyc&&(surfaceLinks.has(s.nyc.id)||s.nyc.id==='L20')&&
    (s.d??start)>=start-2500)
  return Math.min(zone?.[0]??Infinity,station?(station.d??start):Infinity)
}
export const cityVisibleFrom=(c:Course,start:number)=>Number.isFinite(firstDaylight(c,start))
export function hubDaylight(state:Layout|undefined,eye?:{d:number;x:number;height?:number}){
  if(state?.daylight&&eye)return state.daylight(position(state.main.axis,eye.d,eye.x,eye.height??0))
}
// Portal lookahead belongs to the train. A pedestrian in a different
// line's sealed station can be hundreds of metres from that alignment.
// A building's foundation must not show inside the other line's subway.
export function enclosedHub(state:Layout|undefined){
  if(!state||state.daylight||surfaceLinks.has(state.main.id))return false
  for(const line of state.lines.values())if(line.st.outside)return false
  return true
}
// In covered stair towers the sky appears in a window one half-flight
// before the walker reaches the directly lit walking surface.
export function daylightRamp(h:number,start:number,end:number){
  return {outside:smoothstep(start,end,h),sky:smoothstep(start-1.76,start+.39,h)}
}

// Both service levels share street entrances. Measure every approach
// from the upper platform, including a walk that started on the J or Z.
export function archerDaylight(id:string,level:string|undefined,v:number,height:number){
  if(!archerStop(id))return
  const h=height+levelRise(id,level)
  const curb=id==='G05'?v<0?9.4284:11.8:id==='G06'?10.236:v<40?11.8872:12.4968
  return daylightRamp(h,curb-3.27,curb-.16)
}
