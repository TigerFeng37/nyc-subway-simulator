// IND B on the McDonald Avenue elevated. Distances increase south
// from Avenue X. Both timetable services remain on the outside roads.
import type {Course,Platform} from './course.ts'
import type {Branch} from './nyc-junctions.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {mix,type Dir} from './lines.ts'

export const centerToe=129.02,centerEnd=152.74
export const westLead=129.08
export const leadHeel=2*centerEnd-westLead
const pitch=trackPitch

// B5 leaves B1 before B6. The blades open onto a nearly constant
// tangent with 4.3 m between centres by the common steelwork.
export const yardPitch=4.3/(centerEnd-westLead)
export function westRunning(dir:Dir){return dir>0?0:-2*pitch}
export function leadX(dir:Dir,s:number,toe:number){
  const x=Math.max(0,s-toe)
  return westRunning(dir)+dir*yardPitch*(x<5?x*x/10:x-2.5)
}

export function kingsRails(rails:number[],v:number,dir:Dir){
  // The first north switch (B32) only requires the east gap to
  // close. Let B1 finish its flare on the way to B36/38. Closing
  // both together would force too sharp a bend in the return road.
  const gap=(index:number)=>{
    const east=index===(dir>0?1:0)
    const z=v<0?171.76:east?145.13:190.43
    const t=pointProgress({a:93.65,z},Math.abs(v))
    return mix(rails[index]-rails[index+1],pitch,t)
  }
  const first=gap(0)
  return [0,-first,-first-gap(1)]
}

export function avenueXMerge(c:Course):Branch|undefined{
  if(c.line.code!=='NYCF'&&c.line.code!=='NYCFX')return
  const stop=c.scenery.find(p=>p.nyc?.id==='F38')
  if(!stop)return
  const cut=stop.d+c.dir*centerEnd,start=stop.d+c.dir*centerToe
  return {key:'F38/F39',kind:'merge',stop,cut,limit:cut,index:1,target:c.dir>0?0:2,into:-c.dir,
    gap:c.dir*pitch,a:Math.min(cut,start),z:Math.max(cut,start),run:centerEnd-centerToe}
}

export function avenueXPair(c:Course,st:Platform,branch:number){
  if((branch-st.d)*c.dir>=centerEnd)return [0,-2*pitch]
}
