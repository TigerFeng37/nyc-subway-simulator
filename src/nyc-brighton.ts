// Prospect Park. Distances are north of the midpoint of the long Brighton
// islands. The Franklin tracks flank the two Brighton tracks under Flatbush
// Avenue. They have their own bores and do not merge into the B or Q here.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {brightonLocal,pointProgress,trackPitch} from './nyc-crossovers.ts'

export const prospectMouth=103.7,lincolnMouth=110.6
export const shuttleMouth=184
export const shuttleHeel=208
const shuttleToe=257
export const prospectLead=[166,209] as const
export const gardenSwitch=307.4

// At the crossover the tangent of the *moving* train must change as well
// as the offsets of the two through roads. Use the chord of the same
// switch curve sampled by the 2 m course segments. The northbound shuttle
// starts on track 2 and never takes the diagonal.
function diagonal(a:number,z:number,d:number){
  const run={a,z}
  return Math.atan(trackPitch*(pointProgress(run,d+1)-pointProgress(run,d-1))/2)
}

export function prospectBearing(line:string,dir:number,n:number,bearing:number){
  if(line==='NYCSF'){
    // Fit the island to the Brighton tangent. Franklin track 2 curves
    // east into the outside bore, then follows the open cut to the north.
    const flat=Math.PI/2-.11683+(dir<0?Math.PI:0)
    const bend=flat+.448*smoothstep(96,203,n)
    const delta=Math.atan2(Math.sin(bend-bearing),Math.cos(bend-bearing))
    bearing+=delta*(1-smoothstep(248,387,Math.abs(n)))
    if(dir>0&&n>=shuttleHeel-1&&n<=shuttleToe+1)bearing-=diagonal(shuttleHeel,shuttleToe,n)
  }
  if(line==='NYCQ'&&-n>=brightonLocal[0]-1&&-n<=brightonLocal[1]+1)
    bearing+=dir*diagonal(brightonLocal[0],brightonLocal[1],-n)
  return bearing
}

export function brightonCuts(st:Platform,c:Course,a:number,z:number,split:number[]){
  for(const n of [-brightonLocal[1],-brightonLocal[0],-prospectLead[0],-lincolnMouth,
                  prospectMouth,137,168,shuttleMouth,shuttleHeel,shuttleToe]){
    const d=st.d-c.dir*n
    if(d>a&&d<z)split.push(d)
  }
}

// At the south end, the west shuttle road curves into its neighboring
// express. Continue the empty bed as far as the start of the four-track
// Brighton Line. The east local road remains in place.
export function emptyBrightonRoad(c:Course,st:Platform,d:number){
  const id=st.nyc!.id
  if(id!=='D26'&&id!=='D27')return -1
  const park=id==='D26'?st:c.scenery[c.scenery.indexOf(st)-c.dir]
  if(park?.nyc?.id!=='D26')return -1
  const south=(d-park.d)*c.dir
  if(south<prospectLead[0]||south>brightonLocal[1])return -1
  return c.dir>0?0:3
}

export function shuttleCross(c:Course,st:Platform,mid:number){
  if(c.line.code!=='NYCSF'||st.nyc?.id!=='D26')return
  const n=(st.d-mid)*c.dir
  if(n<shuttleHeel||n>shuttleToe)return
  return {a:st.d-(c.dir>0?shuttleToe:-shuttleHeel),z:st.d-(c.dir>0?shuttleHeel:-shuttleToe)}
}

export function brightonOffsets(c:Course,st:Platform,d:number,branch:number){
  const at=(st.d-branch)*c.dir,n=(st.d-d)*c.dir
  const rails=st.nyc!.decks!.rails
  if(at< -st.half){
    if(at< -306)return
    const player=rails.indexOf(0),t=smoothstep(lincolnMouth,190,-n)
    return rails.map((x,i)=>mix(x,trackPitch*(player-i),t))
  }
  if(at<=prospectMouth)return rails
  if(c.line.code!=='NYCSF')return [0,-trackPitch]
  // Southbound, the scheduled train crosses to track 2 north of the
  // tunnel. On the return journey it stays on 2. The original west bore
  // peels away sharply, with both routes arriving at the east island.
  const width=n>=shuttleHeel?trackPitch:mix(rails[0]-rails[3],trackPitch,smoothstep(132,shuttleHeel,n))
  if(c.dir<0)return [0,-width]
  if(n<=shuttleHeel)return [width,0]
  const x=trackPitch*pointProgress({a:shuttleHeel,z:shuttleToe},n)
  return [width-x,-x]
}
