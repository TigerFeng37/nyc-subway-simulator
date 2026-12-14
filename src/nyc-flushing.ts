// Roosevelt Avenue, metres east from Mets–Willets Point. The three tracks
// climb onto the high span and only then descend into the open cut. Deck
// heights use USGS NYC LiDAR with the same rail offset as the station.
import type {Course,Track} from './course.ts'
import {clamp,mix,smoothstep} from './lines.ts'

export const flushingPortal=1004
export function flushingProfile(profile:Track['profile'],mark:number,dir:number){
  for(const [s,h,flat] of [[224,11.66,0],[356,15.29,0],[632,16.51,55],[flushingPortal,6.1,0]]){
    profile.push([mark-dir*s,h,flat])
  }
  profile.sort(([a],[b])=>a-b)
}

export function willetsDistance(c:Course,d:number){
  if(c.line.code!=='NYC7'&&c.line.code!=='NYC7X')return -Infinity
  const q=c.scenery[c.dir===1?1:c.scenery.length-2]
  return q?.nyc?.id==='702'?(q.d-d)*c.dir:-Infinity
}

// The street rises on the lower deck. Interpolate the approaches into
// the normal ground model on either side. A road elevation here is not
// the elevation of the river running below it.
export function flushingRoad(s:number,rail:number,ordinary:number){
  if(s<=103||s>=flushingPortal)return ordinary
  const west=3+.0185*clamp(s-257,0,308)+.76*smoothstep(403,593,s)
  const road=west-3.65*smoothstep(704,818,s)+1.79*smoothstep(826,948,s)
  const surface=mix(road,rail+ordinary,smoothstep(954,flushingPortal,s))
  return mix(rail+ordinary,surface,smoothstep(103,131,s))-rail
}
