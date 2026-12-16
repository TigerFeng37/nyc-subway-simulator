// IRT-BB on the elevated north of Dyckman. Three roads between
// the two convergences, with M in the middle and unused in service.
import type {Course,Platform} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'
import {mix,smoothstep} from './lines.ts'

// LRS switches 241/243, 265/267, 357/359/371 and 411/417.
// Move the two sets at 215 and 238 just clear of the longer deck.
export const inwoodPoints:PointPlan[]=[
  {id:'108',end:1,pair:1,midpoint:true,near:164.24,far:203.64,single:'west'},
  {id:'107',end:-1,pair:0,midpoint:true,near:135.35,far:173.96,single:'east'},
  {id:'107',end:1,pair:0,near:5.1,far:37.44,single:'east'},
  {id:'107',end:1,pair:1,near:32.31,far:67.41,single:'west'},
  {id:'103',end:1,pair:0,near:2.13,far:34.8,single:'east'},
  {id:'103',end:1,pair:1,near:20.43,far:45.75,single:'west'},
  {id:'103',end:1,pair:0,near:65.51,far:88.24,single:'west'},
  {id:'101',end:-1,pair:1,midpoint:true,roads:3,near:188.42,far:218.72,single:'east'},
  {id:'101',end:-1,pair:0,midpoint:true,roads:3,near:161.19,far:193.79,single:'west'}
]
const northern=142.61,southern=314.85
export function northIRTRoads(c:Course,st:Platform,d:number,branch:number,pair:number[]){
  const terminal=st.nyc!.id==='101',s=terminal?c.dir:-c.dir
  const mark=st.d+(st.nyc!.decks?.stagger??0)/2
  const at=(branch-mark)*s,limit=terminal?northern:southern
  if(at>=limit)return [0,-3.86,-7.72]
  const v=(d-mark)*s
  return [0,mix(pair[1],-7.72,smoothstep(terminal?82:91.25,terminal?northern:243.59,v))]
}

type Arm={a:number;z:number;root:number;join:number;local:number}
const cache=new WeakMap<Course,Arm[]>()
// At each end the center road splits to both outer roads. Each taper
// is rendered separately, leaving the live train on the outer pair.
export function inwoodForks(c:Course){
  let list=cache.get(c)
  if(list)return list
  list=[]
  if(c.line.code==='NYC1')for(const st of c.scenery){
    const id=st.nyc?.id
    if(id!=='101'&&id!=='109')continue
    const mark=st.d+(st.nyc!.decks?.stagger??0)/2,s=id==='101'?c.dir:-c.dir
    const join=mark+s*(id==='101'?northern:southern)
    for(const west of [true,false]){
      const local=west===(c.dir>0)?0:1
      const root=mark+s*(id==='101'?(west?114.21:114.74):(west?278.21:248.39))
      list.push({a:Math.min(root,join),z:Math.max(root,join),join,root,local})
    }
  }
  cache.set(c,list)
  return list
}

// Northing is positive toward Van Cortlandt Park, offset positive toward
// Tenth Avenue's east sidewalk. A and B go west. C swings east over AT61.
export const yardEntrances={
  '101':[-448.87,-440.76,-413.45,-383.9,-356.1,-339.9,-338.54,-322,-312,-303.8,-294],
  '108':[96.6,108.2,114,133.3]
} as const
export type YardLead='A'|'B'|'C'
export type NorthYard={id:keyof typeof yardEntrances;mark:number;k:number;cuts:number[]}
const sites=new WeakMap<Course,NorthYard[]>()
export function northYards(c:Course){
  let list=sites.get(c)
  if(list)return list
  list=[]
  if(c.line.code==='NYC1')for(const {nyc,d} of c.scenery){
    const id=nyc?.id
    if(id!=='101'&&id!=='108')continue
    list.push({id,mark:d,k:c.dir,cuts:yardEntrances[id].map(v=>d-c.dir*v)})
  }
  sites.set(c,list)
  return list
}
export function yardThroat(c:Course,d:number){
  if(c.line.code!=='NYC1')return
  return northYards(c).find(({id,mark,k})=>{
    const v=(mark-d)*k
    return id==='101'?v> -448.87&&v< -294:v>96.6&&v<133.3
  })
}
export function openYardSide(c:Course,d:number,side:number){
  const p=yardThroat(c,d)
  if(!p)return false
  if(p.id==='108')return side===-p.k
  return side===p.k&&(p.mark-d)*p.k< -312
}

export const westLinks=[[-440.76,-413.45],[-383.9,-356.1]] as const
export function yardOffset(road:YardLead,v:number){
  if(road==='C')return 3.86+4.1*Math.pow(Math.max(0,(133.3-v)/25.1),1.83)
  const a=road==='A',start=a?-338.54:-339.9
  const origin=a?-3.86:-7.92,drift=(a?-14.36:-19.26)-origin
  const t=Math.max(0,(v-start)/(-303.8-start))
  // Tangent into the north-west ladder, common slope of both leads.
  const m=(-303.8-start)*-.401/drift
  return origin+drift*t*t*(3-m+(m-2)*t)
}
