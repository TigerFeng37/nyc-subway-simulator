// 135 St on Lenox Avenue. F-B ties into F-3 north of the platforms
// and F-2 south of them. Use the same two ties from all four cabs.
import type {Course,Platform} from './course.ts'
import type {Branch} from './nyc-junctions.ts'
import {trackPitch} from './nyc-crossovers.ts'
import {smoothstep} from './lines.ts'

// Metres from the station midpoint along the avenue, from DOS Track LRS.
const north={heel:96.53,toe:145.98},south={heel:90.06,toe:142.92}
// Keep full stock spacing through the points. Ease the uptown road
// back beside the downtown road beyond each turnout.
export const lenoxEnd=244
function gap(n:number){
  return trackPitch*(2-smoothstep(n>0?north.toe:south.toe,lenoxEnd,Math.abs(n)))
}
export function lenoxHeading(n:number){
  return Math.atan((gap(n+1)-gap(n-1))/2)
}
export function lenoxTracks(st:Platform,dir:number,d:number,branch:number){
  const a=st.d-dir*north.toe,z=st.d+dir*south.toe
  if(branch>=Math.min(a,z)&&branch<Math.max(a,z))return st.nyc!.decks!.rails
  return [0,-gap((st.d-d)*dir)]
}

export function lenoxMerges(c:Course):Branch[]{
  if(c.line.code!=='NYC2'&&c.line.code!=='NYC3')return []
  const stop=c.scenery.find(p=>p.nyc?.id==='224')
  if(!stop)return []
  return [north,south].map(p=>{
    const into=p===north?c.dir:-c.dir,cut=stop.d-into*p.toe,heel=stop.d-into*p.heel
    const key=p===south?'224/225':c.line.code==='NYC2'?'222/224':'302/224'
    return {key,stop,kind:'merge',index:1,target:1+into,into,cut,limit:cut,
      a:Math.min(cut,heel),z:Math.max(cut,heel),run:p.toe-p.heel,gap:-into*trackPitch}
  })
}
