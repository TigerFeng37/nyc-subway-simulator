// Distances east of each platform midpoint in the BMT J track LRS.
// The reversible J3/4 has different leads for the two peak directions.
// In the M timetable Broadway is traversed in the opposite order.
import type {TrackStop} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

const myrtle={id:'M11',end:1,midpoint:true} as const
const marcy={id:'M16',end:1,midpoint:true} as const
const inbound=[
  {...myrtle,pair:0,near:192.74,far:233.81,single:'west'}, // 195
  {...marcy,pair:0,near:141.67,far:216.72,single:'east'}  // 865
] as const
const outbound=[
  {...myrtle,pair:1,near:149.01,far:181.65,single:'east'}, // 183
  {...marcy,pair:1,near:101.74,far:169.12,single:'west'}   // 863
] as const
export const jamaicaPoints:PointPlan[]=[
  ...inbound.map(p=>({...p,running:'NYCZ',runningDir:1 as const})),
  ...outbound.map(p=>({...p,running:'NYCZ',runningDir:-1 as const})),
  {...myrtle,pair:0,near:148.92,far:182.24,single:'east'},
  {...myrtle,pair:1,near:192.96,far:235.93,single:'west'},
  {...marcy,pair:1,near:240.75,far:281.22,single:'east'},
  {...marcy,pair:0,near:268.2,far:308.13,single:'west'}
]
export function jamaicaSwitch(st:TrackStop,dir:Dir){
  const p=(dir>0?inbound:outbound).find(q=>q.id===st.nyc?.id)
  if(p)return {a:st.d+(dir>0?-p.far:p.near),z:st.d+(dir>0?-p.near:p.far)}
}

// Bring both outer roads alongside the center before the first diagonal.
// A straight middle section of the flare keeps the return train within
// its lateral speed limit even when the cab is on the opposite outside.
export function myrtlePitch(st:TrackStop,east:number){
  return mix(st.nyc!.decks!.rails[0]-st.nyc!.decks!.rails[1],trackPitch,
    pointProgress({a:st.span!/2,z:outbound[0].near},east))
}

// The two eastbound tracks at Essex feed one bridge track. Keep the
// westbound road parallel to the J/Z and ease the M across the turn.
// Extend the modeled turnout past the 109 switch to clear the full island.
export const essexCut=180,essexRun=80
export function essexGap(st:TrackStop,east:number){
  const rails=st.nyc!.decks!.rails
  return mix(rails[0]-rails[2]-trackPitch,trackPitch,smoothstep(st.span!/2,essexCut,east))
}
export function essexShift(st:TrackStop,east:number){
  return essexGap(st,east)*smoothstep(0,essexRun,essexCut-east)
}

export function jamaicaHeading(points:TrackStop[],code:string,dir:Dir,turnouts:[number,number][]){
  if(code==='NYCM'&&dir>0){
    const essex=points.find(st=>st.nyc?.id==='M18')!
    const x=(d:number)=>essexShift(essex,d-essex.d)
    turnouts.push([essex.d+essex.span!/2-10,essex.d+essexCut+10])
    return (d:number)=>Math.atan((x(d+1)-x(d-1))*.5)
  }
  if(code!=='NYCZ')return
  const m=points.find(st=>st.nyc?.id==='M11')!,n=points.find(st=>st.nyc?.id==='M16')!
  const a=jamaicaSwitch(m,dir)!,z=jamaicaSwitch(n,dir)!
  for(const p of [a,z])turnouts.push([p.a-10,p.z+10])
  // Relative to the local, the express runs one road to the left.
  const x=(d:number)=>{
    const east=(m.d-d)*dir
    const gap=east>0?myrtlePitch(m,east):mix(m.nyc!.decks!.rails[0],trackPitch,
      smoothstep(m.span!/2,m.span!/2+199,-east))
    return -gap*dir*(pointProgress(a,d)-pointProgress(z,d))
  }
  return (d:number)=>Math.atan((x(d+1)-x(d-1))*.5)
}
