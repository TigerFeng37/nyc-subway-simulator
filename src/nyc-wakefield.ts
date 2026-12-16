// North of Nereid the east local climbs over 4B, 1B and 4A.
// The middle road and Manhattan local drop together. Site dimensions
// are projections onto W2. Vertical easements are a clearance fit.
import type {Course,Platform} from './course.ts'
import type {Branch} from './nyc-junctions.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix,smoothstep} from './lines.ts'

export const wSplit=104.23,wtEntry=234.97,wtDivide=256.65,wtWest=231.66
export const wtMerge=119.9,wtEnd=182.88
export const wtRise=3.083,wtDrop=-2.967
export const wtTower=205.35
const pitch=3.86
const near={id:'204',end:1,midpoint:true} as const
const tail={id:'201',end:-1,midpoint:true,roads:3} as const
export const wakefieldPoints:PointPlan[]=[
  {...near,pair:0,near:96.23,far:119.25},
  {...near,pair:0,near:191.98,far:215.04,single:'east'},
  {...tail,pair:1,near:213.76,far:239.89,single:'east'},
  {...tail,pair:0,near:231.71,far:285.76,single:'west'}
]
export type Wakefield={mark:number;k:number;terminal:Platform;length:number;cuts:number[]}
type Site=Wakefield
const cache=new WeakMap<Course,Site>()
export function wakefield(c:Course){
  if(c.line.code!=='NYC2')return
  const prior=cache.get(c)
  if(prior)return prior
  const mark=c.scenery.find(s=>s.nyc?.id==='204')?.d,terminal=c.scenery.find(s=>s.nyc?.id==='201')
  if(mark===undefined||!terminal)return
  const k=c.dir,length=(mark-terminal.d)*k
  const knots=[81.3,96.23,wSplit,119.25,152.88,175.91,191.98,215.04,
    wtEntry,wtWest,244,wtDivide,278,290,312,375,length-wtEnd,length-wtMerge]
  const site={mark,terminal,k,length,cuts:knots.map(u=>mark-k*u)}
  cache.set(c,site)
  return site
}

export function wakefieldMerge(c:Course):Branch|undefined{
  const q=wakefield(c)
  if(!q)return
  const {terminal:stop,k}=q
  const target=1-k,cut=stop.d+wtMerge*k,end=stop.d+wtEnd*k
  return {key:'201/204',kind:'merge',stop,cut,limit:cut,a:Math.min(cut,end),z:Math.max(cut,end),
    index:1,target,into:k,gap:k*pitch,run:wtEnd-wtMerge}
}

export const wtU=(q:Site,d:number)=>(q.mark-d)*q.k
export function raised(c:Course,d:number){
  const q=wakefield(c)
  if(!q)return
  const u=wtU(q,d)
  return u>=81.3&&u<375?q:undefined
}
export const wtWidth=(u:number)=>mix(7.72,8.028,smoothstep(90,372,u))+
  (3.224*smoothstep(99,164,u)+1.463*smoothstep(160,239,u))*(1-smoothstep(263,375,u))
export const wtX=(k:number,u:number,east:number)=>k>0?-east:east-wtWidth(u)
export const yardB=wtWidth(wSplit)
export const leadA=(u:number)=>3.86+4.35*((u-wtWest)/(wtDivide-wtWest))**1.39
export function wtRows(c:Course,d:number,branch:number){
  const q=wakefield(c)
  if(!q)return
  const t=wtU(q,branch)
  if(t<81.3)return
  const w=wtWidth(wtU(q,d))
  return q.length-t>wtMerge?[0,q.k>0?-pitch:pitch-w,-w]:[0,-w]
}

export function wtBearing(u:number,k:number){
  if(k>0||u<98||u>376)return 0
  return Math.atan((wtWidth(u+1)-wtWidth(u-1))*.5)
}
// Preserve most of the ramp for a uniform grade. The upper track has
// to be level with WM by 985, the first switch after the flyover.
function grade(t:number){
  const s=Math.max(0,Math.min(1,t)),ease=.15
  return (s<ease?.5*s*s/ease:s>1-ease?1-ease-.5*(1-s)**2/ease:s-.5*ease)/(1-ease)
}
export function wtHeight(u:number,k:number){
  if(u<wSplit||u>=375)return 0
  const r=grade((u-wSplit)/(244-wSplit))*(1-grade((u-278)/97))
  return (k>0?wtDrop:wtRise)*r
}
export function wtElevation(c:Course,d:number,i:number){
  if(!i)return 0
  const q=wakefield(c)
  if(!q)return 0
  const u=wtU(q,d)
  return wtHeight(u,i===(q.k>0?2:0)?-1:1)-wtHeight(u,q.k)
}
