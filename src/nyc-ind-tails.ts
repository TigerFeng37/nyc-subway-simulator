// Eastward provisions of the IND Second System. u points away from the
// end of the island in either direction of travel. These are scenery
// sidings. Only the outside pair is available to the passenger service.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const houstonScreen=23.5
export const bedford={toe:19,frog:96,ramp:103,deep:286,end:301}
export function tailPosition(c:Course,st:Platform,d:number){
  return (st.nyc?.id==='F14'?1:-1)*(d-st.d)*c.dir-st.half
}
export function indTailCuts(c:Course,cuts:number[]){
  if(c.line.code!=='NYCG'&&c.line.code!=='NYCF'&&c.line.code!=='NYCFX')return
  const g=c.line.code==='NYCG',id=g?'G33':'F14'
  const st=c.scenery.find(s=>s.nyc?.id===id)
  if(!st)return
  for(const u of g?Object.values(bedford):[houstonScreen,191])
    cuts.push(st.d+(g?-1:1)*c.dir*(st.half+u))
}

export function tailRoads(c:Course,st:Platform,d:number,branch:number){
  const {id,decks}=st.nyc!
  if(!decks)return
  const v=tailPosition(c,st,branch),u=tailPosition(c,st,d)
  if(id==='F14'){
    // The sightline along Houston stops at a pair of corrugated screens.
    // Beyond the wall keep both outside tracks on their original curve.
    if(v>=houstonScreen)return [0,mix(decks.other,-11.58,smoothstep(0,199,u))]
    return
  }
  if(v<=0)return
  const end=Math.abs(c.scenery[c.scenery.indexOf(st)-c.dir].d-st.d)/2-st.half
  const other=mix(decks.other,-11.58,smoothstep(0,153,u))+3.86*smoothstep(bedford.end,end,u)
  if(v>=bedford.end)return [0,other]
  const x=other*.5
  if(v<bedford.toe)return [0,x,other]
  const spread=1.93*smoothstep(bedford.toe,bedford.frog,u)
  return [0,x+spread,x-spread,other]
}

export function bedfordLevel(c:Course,st:Platform,d:number,branch=d){
  const v=tailPosition(c,st,branch)
  if(v<bedford.ramp||v>=bedford.end)return 0
  return -5.41*smoothstep(bedford.ramp,bedford.deep,tailPosition(c,st,d))
}
