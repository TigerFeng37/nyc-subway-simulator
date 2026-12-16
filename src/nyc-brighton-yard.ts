// Brighton Beach and Ocean Parkway share the same wide elevated roadway.
// The two extra berths are visible layups between each local / express
// pair. Keep the four through tracks indexed like the two stations, so
// platform choice, express paths and counter-trains retain their tracks.
import type {Course,Platform} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const brightonScissors=[
  // Distance east of D40 centre, then indices from the north edge.
  [-219.57,-174.59,1,2],[202.034,250.182,1,2],
  [269.651,314.482,0,1],[269.651,314.482,2,3]
] as const
export const brightonLayups=[
  // Local turnout, express turnout, common point and stop beam.
  [113.01,133.39,173.11,519.3],
  [116.53,133.32,173.19,520.29]
] as const

type Pair={beach:Platform;ocean?:Platform;from:number;to:number;cuts:number[]}
const sites=new WeakMap<Course,Pair|null>()
function site(c:Course){
  if(!sites.has(c)){
    const beach=c.scenery.find(s=>s.nyc?.id==='D40')
    if(!beach||!['NYCB','NYCQ'].includes(c.line.code))sites.set(c,null)
    else{
      const ocean=c.scenery.find(s=>s.nyc?.id==='D41')
      const from=beach.half,to=ocean?(ocean.d-beach.d)*c.dir-ocean.half:526.5
      const cuts=[-from,-to]
      for(const [a,z] of brightonScissors)cuts.push(a-1.03,z+1.03)
      for(const [l,e] of brightonLayups)cuts.push(-l+1.03,-e+1.03,-e-21.73,-l-21.73)
      sites.set(c,{beach,ocean,from,to,cuts:cuts.map(u=>beach.d-c.dir*u)})
    }
  }
  return sites.get(c)
}

export function beachTracks(c:Course,st:Platform,d:number,branch:number){
  const id=st.nyc?.id
  if(id!=='D40'&&id!=='D41')return
  const pair=site(c)
  if(!pair)return
  const {beach,ocean,from,to}=pair,u=(branch-beach.d)*c.dir
  if(u<from||ocean&&u>to)return
  const first=beach.nyc!.decks!.rails
  if(!ocean)return first
  // Sample at d. The branch value only selects a span at a joint.
  const last=ocean.nyc!.decks!.rails
  const t=smoothstep(from,to,(d-beach.d)*c.dir)
  return first.map((x,i)=>mix(x,last[i],t))
}

export function beachCuts(c:Course,a:number,z:number,split:number[]){
  if(c.line.code!=='NYCQ'&&c.line.code!=='NYCB')return
  const s=site(c)
  if(s)for(const d of s.cuts)if(a<d&&d<z)split.push(d)
}

export function beachPowerGap(c:Course,d:number,i:number){
  if(c.line.code!=='NYCQ'&&c.line.code!=='NYCB')return false
  const s=site(c)
  if(!s)return false
  const u=(s.beach.d-d)*c.dir
  if(u< -221||u>316)return false
  const index=c.dir>0?i:3-i
  for(const [a,z,l,r] of brightonScissors)
    if((index===l||index===r)&&u>a-1.03&&u<z+1.03)return true
  const [l,e]=brightonLayups[index<2?0:1]
  const points=index===0||index===3?l:e
  return -u>points-1.03&&-u<points+21.73
}
