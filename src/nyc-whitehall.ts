// MTA DOS BMT-B-3/4, N23 (311/303A) and S023 (333B/323 and
// 333B/333A). Each end of the middle road fans directly into the
// two through roads. Fit both toes to the farther LRS tie point.
import type {Course,TrackStop} from './course.ts'
import type {Branch} from './nyc-junctions.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {pointProgress} from './nyc-crossovers.ts'
import {mix,smoothstep,type Point} from './lines.ts'
import {montagueStart,montaguePitch,tubePlans} from './nyc-tubes.ts'

// Move the south fork 12 m beyond its LRS projection to clear the
// square ends of the two islands with a 75-foot car on the center road.
const north={a:116.07,z:167.17},south={a:111.19,z:168.93}
// Allow two full track bays between the outer rails up to each fork.
// These pitches include clearance for the wider modeled islands.
const rector=5.8
function pitch(st:TrackStop,s:number){
  const rails=st.nyc!.decks!.rails
  const base=rails[0]-rails[1]
  const t=pointProgress({a:st.span!/2,z:s<0?north.z:south.z},Math.abs(s))
  if(s<0)return mix(base,3.86,t)-(3.86-rector/2)*smoothstep(north.z,215,-s)
  return mix(base,4.55,t)
}

export function rectorTracks(st:TrackStop,s:number){
  return [0,mix(st.nyc!.decks!.other,-rector,smoothstep(st.span!/2,209,s))]
}

function cab(st:TrackStop,s:number,gap:number){
  return st.nyc!.decks!.rails[0]===0?gap:gap*pointProgress(s<0?north:south,Math.abs(s))
}
export function whitehallTracks(c:Course,st:TrackStop,d:number,branch:number){
  const s=(d-st.d)*c.dir,u=(branch-st.d)*c.dir
  if(Math.abs(s)<=st.span!/2)return st.nyc!.decks!.rails
  const gap=pitch(st,s)
  if(u< -north.z-.000001||u>south.z+.000001){
    // The W journey ends here, so the usual R tube transition is absent.
    const blend=c.line.code==='NYCW'?smoothstep(montagueStart,tubePlans['R27/R28'].range[0],s):0
    return [0,-mix(2*gap,montaguePitch,blend)]
  }
  const x=cab(st,s,gap)
  return [gap-x,0-x,-gap-x]
}

// A single diagonal to B1 and a merging B2 leg share the same nose.
// The merge consumes the middle stock road, leaving no third stub.
export const whitehallPoints:PointPlan[]=[
  {id:'R27',pair:0,midpoint:true,end:1,near:north.a,far:north.z,single:'west'},
  {id:'R27',pair:0,midpoint:true,end:-1,near:south.a,far:south.z,single:'west'}
]
export function whitehallMerges(c:Course):Branch[]{
  if(c.line.code!=='NYCR'&&c.line.code!=='NYCW')return []
  const stop=c.scenery.find(st=>st.nyc?.id==='R27')
  if(!stop)return []
  return [north,south].map(p=>{
    const into=p===north?c.dir:-c.dir,cut=stop.d-into*p.z,heel=stop.d-into*p.a
    const key=p===north?'R26/R27':'R27/R28'
    return {key,stop,kind:'merge',index:1,target:1+c.dir,into,cut,limit:cut,
      a:Math.min(cut,heel),z:Math.max(cut,heel),run:p.z-p.a,gap:-c.dir*pitch(stop,-into*c.dir*p.z)}
  })
}

// The outer R tracks flare around the platforms. The W follows the
// west leg arriving and the east leg departing, on the same center road.
function axis(s:number,dir:number){
  return (79.6-50*smoothstep(128,345,s))*Math.PI/180+(dir<0?Math.PI:0)
}
export function whitehallBearing(st:TrackStop,s:number,dir:number,bearing:number){
  if(s< -225||s>365)return bearing
  const x=(u:number)=>cab(st,u,pitch(st,u))
  const diff=axis(s,dir)-bearing
  const w=smoothstep(-225,-171,s)*(1-smoothstep(305,365,s))
  return bearing+w*Math.atan2(Math.sin(diff),Math.cos(diff))+Math.atan(dir*(x(s+1)-x(s-1))*.5)
}

// Continue the bend past the standard 200 m terminal tangent so the
// Montague bellmouths follow the same curve from the W's last platform.
export function extendWhitehall(st:TrackStop,dir:number,path:Point[]){
  const extra:Point[]=[]
  let [x,z,d]=path.at(dir>0?-1:0)!
  while((d-st.d)*dir<350){
    const a=axis((d-st.d)*dir+1,dir)
    x+=dir*2*Math.cos(a);z+=dir*2*Math.sin(a);d+=dir*2
    extra.push([x,z,d])
  }
  if(dir>0)path.push(...extra)
  else path.unshift(...extra.reverse())
}
