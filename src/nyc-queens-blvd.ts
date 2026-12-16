// Cross sections from Continental Avenue to the Jamaica Yard return
// leads, in a common geographic frame for all five services. The active
// main line always has four tracks. The lower D5–D10 roads are independent
// of the service plan, even where they are directly below an upper road.
import type {Course,TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {boulevardPitch,forestIsland,forestSwitch,unionIsland} from './nyc-queens-points.ts'

export type Boulevard={
  d:number;dir:Dir;union:number;local:boolean;hillside:boolean
}

export function boulevardPlan(line:string,dir:Dir,points:TrackStop[]):Boulevard|undefined{
  if(!/^NYC(E|FX?|M|R)$/.test(line))return
  const start=points.find(p=>p.nyc?.id==='G08')
  if(!start)return
  const union=points.find(p=>p.nyc?.id==='F06')
  return {d:start.d,dir,union:union?(start.d-union.d)*dir:Infinity,
    local:line==='NYCM'||line==='NYCR',hillside:line==='NYCF'||line==='NYCFX'}
}
const cache=new WeakMap<Course,Boulevard|undefined>()
export function boulevard(c:Course){
  if(!cache.has(c))cache.set(c,boulevardPlan(c.line.code,c.dir,c.scenery))
  return cache.get(c)
}
export function boulevardNorth(q:Boulevard,d:number){return (q.d-d)*q.dir}
export function boulevardMark(q:Boulevard,s:number){return q.d-q.dir*s}

// D3 and D4 are the center pair. Keep each outer gap open for its own
// storage lead. By 75 Avenue both pairs are stacked.
function dimensions(q:Boulevard,s:number){
  let gap=forestIsland,pitch:number=boulevardPitch
  if(s< -94){
    gap=mix(forestIsland,trackPitch,smoothstep(94,282,-s))
    pitch=mix(boulevardPitch,trackPitch,smoothstep(148,282,-s))
  }else if(s>94){
    if(s<543){
      gap=mix(forestIsland,8.44,smoothstep(94,170.5,s))
      gap=mix(gap,boulevardPitch,smoothstep(379,517,s))
    }else{
      const u=s-q.union
      gap=mix(boulevardPitch,unionIsland,smoothstep(-257,-96,u))
      if(u>97){
        gap=mix(unionIsland,8.43,smoothstep(191,305,u))
        gap=mix(gap,trackPitch,smoothstep(429,523,u))
        pitch=mix(boulevardPitch,trackPitch,smoothstep(434,523,u))
      }
    }
  }
  return {gap,half:pitch/2}
}
function running(q:Boulevard,s:number,gap:number,half:number){
  return half+gap*(q.local?1:q.hillside?pointProgress(forestSwitch,s):0)
}
function runningAxis(q:Boulevard,s:number){
  const {gap,half}=dimensions(q,s)
  return running(q,s,gap,half)
}
export function boulevardTracks(q:Boulevard,d:number,branch:number){
  const v=boulevardNorth(q,branch)
  if(v< -289||v>q.union+530)return
  const s=boulevardNorth(q,d),{gap,half}=dimensions(q,s),x=running(q,s,gap,half)
  return [half+gap-x,half-x,-half-x,-half-gap-x]
}
export function boulevardHeading(q:Boulevard,d:number){
  const s=boulevardNorth(q,d)
  if(s< -289||s>q.union+530)return 0
  return -q.dir*Math.atan((runningAxis(q,s+1)-runningAxis(q,s-1))*.5)
}
