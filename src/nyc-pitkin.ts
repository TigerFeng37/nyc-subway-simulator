// East of Euclid, the two leads to Grant come off the FOUR through
// trackways. All four of the original roads survive beyond those points.
// Distances are fitted to the playable curve, measured toward Grant.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const pitkin={points:178,heel:251,wall:431}
const pitch=3.86
type Approach={base:number;dir:number;first:number;last:number}
const approaches=new WeakMap<Course,Approach>()
function approach(c:Course){
  if(c.line.code!=='NYCA'&&c.line.code!=='NYCA2')return
  const known=approaches.get(c)
  if(known)return known
  const st=c.scenery.find(s=>s.nyc?.id==='A55'),grant=c.scenery.find(s=>s.nyc?.id==='A57')
  if(!st||!grant)return
  const p={base:st.d,dir:c.dir,first:st.half,last:Math.abs(grant.d-st.d)-grant.half}
  approaches.set(c,p)
  return p
}
export function pitkinCuts(c:Course,cuts:number[]){
  const q=approach(c)
  if(q)for(const v of Object.values(pitkin))cuts.push(q.base+v*q.dir)
}
export function pitkinAt(c:Course,d:number){
  const q=approach(c)
  if(!q)return
  const u=(d-q.base)*q.dir
  if(u>=pitkin.points&&u<pitkin.wall)return q
}
export function pitkinLevel(u:number){
  // Ease both ends of the change in level. The dead ends run below
  // the active pair by the time the latter turn away from Pitkin.
  const r=.133,t=Math.max(0,Math.min(1,(u-pitkin.heel)/(pitkin.wall-pitkin.heel)))
  return -5.38*(t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r/2)/(1-r)
}
export function pitkinRows(c:Course,st:Platform,d:number,branch:number,original:number[]){
  const q=approach(c)
  if(!q)return
  const v=(branch-q.base)*q.dir,u=(d-q.base)*q.dir
  if(v<=q.first||v>=q.last)return
  if(v>=pitkin.wall)return [0,mix(-3*pitch,original[1],smoothstep(pitkin.wall,q.last,u))]
  const side=st.nyc!.id==='A55'?mix(original[0],pitch,smoothstep(q.first,209,u)):pitch
  if(v<pitkin.points)return [side,0,-pitch,-pitch-side]
  const s=pitch*smoothstep(pitkin.points,pitkin.heel,u)
  // The running roads are now indices 1 and 4. Both outside roads
  // and both centre roads continue to the bulkhead.
  return [side,0,-s,-pitch-s,-pitch-2*s,-pitch-2*s-side]
}
