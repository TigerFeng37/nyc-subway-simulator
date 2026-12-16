// IRT-BB, north along Broadway. Track order is A B C 1 M 4 D E looking
// north. The outside roads lie beyond the trains, so the three through
// roads retain their indices on either side of the yard.
import type {Course} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {clamp,smoothstep} from './lines.ts'

export const cityCollegeMouth=183.8,campusMouth=458
export const westSidePoints:PointPlan[]=[
  {id:'115',end:-1,pair:1,midpoint:true,near:243.1,far:272.3,single:'west'},
  {id:'115',end:-1,pair:0,midpoint:true,near:209.6,far:238.6,single:'east'},
  {id:'115',end:1,pair:1,midpoint:true,near:117.2,far:141.5,single:'west'},
  {id:'115',end:1,pair:0,midpoint:true,near:134.5,far:160.7,single:'east'},
  // Hold the surveyed lengths, pulled clear of the stagger at 145.
  {id:'114',end:-1,pair:1,near:40,far:62.5,single:'west'},
  {id:'114',end:-1,pair:0,near:7.6,far:34.4,single:'east'},
  {id:'114',end:1,pair:0,near:78,far:108,single:'east',roads:2}
]
const pitch=3.86,start=5,span=57
// The M road stays on line. 4 runs left into it beyond the station.
// Apply that deviation to the player only on the northbound journey.
export function collegeBearing(n:number){
  const t=clamp((n-start)/span,0,1)
  return -Math.atan(6*t*(1-t)*pitch/span)
}
export type Layup={name:string;sign:number;number:number;last:boolean;from:number;to:number;run:number}
export type UpperWest={dir:number;mark:number;merge:number;stop:number;yard:Layup[];cuts:number[];shift:number[]}
const cache=new WeakMap<Course,UpperWest|null>()
export function upperWest(c:Course){
  if(c.line.code!=='NYC1')return
  if(cache.has(c))return cache.get(c)??undefined
  const a=c.scenery.find(s=>s.nyc?.id==='115'),b=c.scenery.find(s=>s.nyc?.id==='114')
  if(!a||!b){cache.set(c,null);return}
  const dir=c.dir,mark=a.d
  const stagger=b.nyc!.decks!.stagger
  const gap=(mark-b.d)*dir-(dir>0?stagger:0)-b.half
  const merge=gap+2*b.half+stagger
  const after=c.scenery.find(s=>s.nyc?.id==='113')
  const stop=after?(mark-after.d)*dir-after.half:merge+260
  const cuts=[merge+start,merge+start+span]
  const shift=cuts.map(n=>mark-n*dir).sort((a,b)=>a-b)
  const yard:Layup[]=[]
  // Open each ladder off the local beyond the platform. Keep the north
  // ends clear of the whole station box, including the far-side platform.
  for(const west of [true,false]){
    const names=west?'CBA':'DE',sign=west?dir:-dir
    const run=west?22.35:22.8,lo=a.half+(west?6.5:5.3),hi=gap-(west?4.2:12.8)
    for(let j=0;j<names.length;j++){
      const from=lo+run*j,to=hi-run*j,last=j===names.length-1
      yard.push({name:names[j],sign,number:j+1,last,from,to,run})
      cuts.push(from,from+run,to-run,to)
    }
  }
  const result={dir,mark,merge,stop,yard,shift,cuts:cuts.map(n=>mark-n*dir)}
  cache.set(c,result)
  return result
}
export function collegeOffsets(p:UpperWest,d:number,branch:number){
  const n=(p.mark-branch)*p.dir
  if(n<p.merge+start||n>p.stop)return
  const progress=smoothstep(start,start+span,(p.mark-d)*p.dir-p.merge)
  return [0,-pitch*(2-progress)]
}
export function collegeCenter(p:UpperWest,d:number){
  return p.dir>0?-pitch:-pitch*(1-smoothstep(start,start+span,(p.mark-d)*p.dir-p.merge))
}
export function collegeMerge(p:UpperWest,d:number){
  const n=(p.mark-d)*p.dir-p.merge-start
  return n>=0&&n<span
}
export function collegeYard(p:UpperWest,d:number){
  const n=(p.mark-d)*p.dir
  return n>=p.yard[3].from&&n<=p.yard[0].to
}
export function divergingRoad(p:UpperWest,d:number,s:number){
  const n=(p.mark-d)*p.dir
  return p.yard.find(q=>q.sign===s&&n>=q.from&&n<=q.to&&(n<=q.from+q.run||n>=q.to-q.run))
}
export const outsideRoad=(sign:number)=>sign>0?0:-2*pitch
// One diagonal fans out into the parallel roads. The nonterminal leg
// through each switch keeps its tangent to the following branch.
export function yardOffset(p:UpperWest,q:Layup,d:number){
  const n=(p.mark-d)*p.dir
  const u=clamp(Math.min(n-q.from,q.to-n)/q.run,0,1)
  const t=q.last?u+u*u*(1-u):q.number===1?u*u*(2-u):u
  return outsideRoad(q.sign)+q.sign*pitch*(q.number-1+t)
}
export function yardEdge(p:UpperWest,d:number,side:number){
  const n=(p.mark-d)*p.dir
  let x=outsideRoad(side)
  for(const q of p.yard)if(q.sign===side&&n>=q.from&&n<=q.to)x=yardOffset(p,q,d)
  return x
}
