// Walkers may reach an elevated station from a train whose entire service
// is underground. Sample the shared station coordinates, since d and the
// primary course's tunnel flag stay fixed on the originating service.
import type {Course} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {citySpans} from '../nyc-land.ts'
import {position,type Layout} from './hub-plan.ts'

const surfaceLinks=new Set('D11 414 F09 G22 719 R33 F23 G14 710 A51 J27 L22 S04 239 S01 A45 M08 L17'.split(' '))
export function cityVisibleFrom(c:Course,start:number){
  // Distances always increase. A turn or a transfer starts a new world.
  // Check the END of each open interval, retaining the rear scenery window
  // (including the beach view at 2275 m). Bridge scenery is built up front
  // and needs the street materials even when the crossing is behind us.
  return c.track.zones.some((z,i,a)=>!z[1]&&(a[i+1]?.[0]??Infinity)>=start-2500)||
    c.scenery.some(s=>s.nyc&&(surfaceLinks.has(s.nyc.id)||s.nyc.id==='L20'))||
    citySpans(c).length>0
}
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
