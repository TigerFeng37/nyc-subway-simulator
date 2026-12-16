// 38th Street cut, looking towards the former lower level of 9 Avenue.
// Each road descends between the three West End tracks. The south side
// has one ramp, the yard side two. Only the middle road continues through
// the closed station in this reconstruction. u increases towards 36 St.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const culver={floor:-5.88,stop:116,mouth:155,grade:399,fork:414,points:505,north:646}
export const culverLevel=(u:number)=>culver.floor*(1-smoothstep(culver.mouth,culver.grade,u))
export const culverDistance=(c:Course,st:Platform,d:number)=>(st.d-d)*c.dir
export function westEndTracks(c:Course,st:Platform,d:number,branch:number,rails:number[]){
  const v=culverDistance(c,st,branch)
  if(v<=st.half||v>=culver.north||rails.length!==3)return
  const u=culverDistance(c,st,d)
  const fan=smoothstep(st.half,culver.mouth,u),join=smoothstep(culver.points,culver.north,u)
  const center=c.dir>0?8.16:12.22
  return [0,mix(mix(rails[1],-center,fan),-3.86,join),mix(mix(rails[2],-20.38,fan),-7.72,join)]
}
export function culverCuts(c:Course,st:Platform,a:number,z:number,split:number[]){
  for(const u of [culver.stop,culver.mouth,culver.grade,culver.fork,culver.points,culver.north]){
    const d=st.d-c.dir*u
    if(d>a&&d<z)split.push(d)
  }
}
