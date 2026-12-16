// P2 is the Manhattan-bound local, P3 the Pelham Bay local, and PM
// the reversible express. Distances follow the MTA IRT-P-2 stationing
// from each GTFS anchor. West and east look north on the track map.
import type {Course,Platform} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import type {Branch} from './nyc-junctions.ts'
import {mix,smoothstep} from './lines.ts'

const pitch=3.86,thirdToe=182.71,thirdHeel=138.61,bayToe=85.32,bayHeel=161.67
export const parkchester={
  // Ease the two running moves over 28.5 m around the measured centers
  // so the passing train's lateral speed stays within the cab envelope.
  outbound:{near:297.425,far:325.925},
  inbound:{near:246.44,far:274.94}
}
const third={id:'619',midpoint:true} as const
const hunts={id:'613',midpoint:true} as const
const park={id:'608',midpoint:true,end:1} as const
const bay={id:'601',midpoint:true,end:-1,roads:3} as const
export const pelhamPoints:PointPlan[]=[
  {...third,end:-1,pair:0,near:208.08,far:244.58,roads:2,single:'west'},
  {...third,end:-1,pair:0,near:thirdHeel,far:thirdToe,single:'west',running:'NYC6X',runningDir:1},
  {...third,end:1,pair:0,near:121.65,far:153.94,single:'east'},
  {...third,end:1,pair:1,near:170.18,far:194.12,single:'west'},
  {...hunts,end:-1,pair:0,near:86.99,far:148.45,single:'east'},
  {...hunts,end:-1,pair:1,near:126.17,far:172.29,single:'west'},
  {...hunts,end:1,pair:1,near:96.88,far:140.51,single:'west'},
  {...hunts,end:1,pair:0,near:125.6,far:164.32,single:'east'},
  {...park,pair:0,...parkchester.inbound,single:'west',running:'NYC6X',runningDir:1},
  {...park,pair:1,near:255.88,far:278.96,single:'west'},
  {...park,pair:1,...parkchester.outbound,single:'east',running:'NYC6X',runningDir:-1},
  {...park,pair:0,near:307.24,far:329.15,single:'east'},
  {...bay,pair:1,near:256.6,far:279.6,single:'west'},
  {...bay,pair:1,near:306.03,far:336.4,single:'east'},
  {...bay,pair:0,near:320.52,far:343.15,single:'east'}
]

// At 3 Av a local takes the outside road and PM opens from P3. For
// a peak southbound express, PM is the running road into P2 instead.
// Restore the connection to the other local alongside that through path.
export const thirdExpress:PointPlan={...third,end:-1,pair:1,near:thirdHeel,far:thirdToe,single:'east'}

export function pelhamMerges(c:Course):Branch[]{
  if(c.line.code!=='NYC6'&&c.line.code!=='NYC6X')return []
  const out:Branch[]=[]
  for(const stop of c.scenery){
    const id=stop.nyc?.id
    if(id!=='619'&&id!=='601')continue
    const third=id==='619',express=third&&c.line.code==='NYC6X'
    const into=third?-c.dir:c.dir
    const cut=stop.d+c.dir*(third?thirdToe:bayToe)
    const end=stop.d+c.dir*(third?thirdHeel:bayHeel)
    const index=express?0:1,target=express?1:1-into
    out.push({key:third?'619/621':'601/602',kind:'merge',stop,index,target,cut,limit:cut,into,
      gap:(index-target)*pitch,a:Math.min(cut,end),z:Math.max(cut,end),run:Math.abs(end-cut)})
  }
  return out
}

export function pelhamRails(c:Course,st:Platform,d:number,branch:number,rails:number[]){
  const id=st.nyc!.id,u=(d-st.d)*c.dir,at=(branch-st.d)*c.dir
  if(id==='601'){
    const outer=mix(rails[1],-2*pitch,smoothstep(st.half,bayHeel,u))
    return at>bayToe?[0,outer*.5,outer]:[0,outer]
  }
  if(id==='619'&&at>thirdToe){
    return [0,-pitch*(2-smoothstep(thirdToe,298.2,u))]
  }
  const player=rails.indexOf(0)
  // PM and the local rows part for the two islands. The express and
  // local ground grids describe the same physical tracks in the box.
  const reach=id==='619'?(at>0?87:78):id==='613'?91:196
  const t=smoothstep(st.half,st.half+reach,Math.abs(u))
  const row=rails.map((x,i)=>mix(x,(player-i)*pitch,t))
  if(id==='619'&&at>0&&c.line.code==='NYC6X'){
    const delta=pitch*smoothstep(thirdHeel,thirdToe,u)
    row[2]-=delta
  }
  return row
}
