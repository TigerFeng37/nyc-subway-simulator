// South of Church Av. s increases toward Ditmas, measured from the
// platform midpoint on either trip. The two express approaches change
// roads at different switches. The yard is beneath the revenue tracks.
import type {Course,TrackStop} from './course.ts'
import {mix,smoothstep,type Dir,type Point} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'
import {churchWest,churchEast} from './nyc-brooklyn-points.ts'

export type Church={d:number;dir:Dir;start:number;end:number;express:boolean}
export const yardToe=132.27,yardFork=163.92,yardCover=churchEast.a
export const storageSplit=323.19,storageCross=349.29,storageEnd=563.79
export const ditmasJoin={a:728.43,z:779.38}
const pitch=trackPitch,half=pitch/2,island=8.394

export function churchPlan(line:string,dir:Dir,points:TrackStop[]):Church|undefined{
  if(line!=='NYCF'&&line!=='NYCFX'&&line!=='NYCG')return
  const st=points.find(p=>p.nyc?.id==='F27')
  if(!st)return
  const next=points.find(p=>p.nyc?.id==='F29')
  return {d:st.d,dir,express:line==='NYCFX',start:st.span!/2,
    end:next?(next.d-st.d)*dir-next.span!/2:Infinity}
}

const cache=new WeakMap<Course,Church|undefined>()
function churchSite(c:Course){
  if(!cache.has(c))cache.set(c,churchPlan(c.line.code,c.dir,c.scenery))
  return cache.get(c)
}
export function churchAt(c:Course,d:number){
  const q=churchSite(c)
  if(q){
    const s=(d-q.d)*q.dir
    if(s>q.start&&s<q.end)return q
  }
}
export function churchMark(q:Church,s:number){return q.d+q.dir*s}
export function churchSouth(q:Church,d:number){return (d-q.d)*q.dir}

export function churchCuts(c:Course,a:number,z:number,cuts:number[]){
  const q=churchSite(c)
  if(!q)return
  for(const s of [yardToe,yardFork,yardCover,storageSplit,storageCross,storageEnd,
    ditmasJoin.a,ditmasJoin.z]){
    const d=churchMark(q,s)
    if(d>a&&d<z)cuts.push(d)
  }
}

// Hold the two outside gaps open until the storage leads have cleared
// the main line. Beyond the portal B3 joins B4 ahead of Ditmas Avenue.
function spread(s:number){
  const space=mix(island,2*pitch,smoothstep(107,yardCover,s))
  return mix(space,pitch,smoothstep(yardCover,churchWest.a,s))
}
function inside(q:Church,s:number){
  return q.end===Infinity?half:half*(1-pointProgress(ditmasJoin,s))
}
function running(q:Church,s:number,dir:Dir){
  return inside(q,s)+spread(s)*(q.express?pointProgress(dir>0?churchWest:churchEast,s):1)
}
export function churchTracks(q:Church,d:number,branch:number){
  const s=churchSouth(q,d),u=inside(q,s),v=u+spread(s),x=running(q,s,q.dir)
  // Once the points begin, B3 is drawn as the converging rail. B4
  // remains the continuous third track throughout this split.
  if(q.end!==Infinity&&churchSouth(q,branch)>=ditmasJoin.a)
    return [v-x,-q.dir*u-x,-v-x]
  return [v-x,u-x,-u-x,-v-x]
}
export function churchReturn(q:Church,d:number){
  const s=churchSouth(q,d)
  return -running(q,s,1)-running(q,s,-1)
}

// OSM ways 46341913, 194911403, 206583270, 814347382. All four roads
// bend about 9.2 m west between the switch bank and McDonald Avenue.
const bend={a:342.01,z:451.31}
export const churchPortal=bend.z
export function churchHeading(q:Church,d:number,raw:number){
  const s=churchSouth(q,d)
  if(s< -234||s>q.end)return raw
  const axis=(u:number)=>9.24*pointProgress(bend,u)
  const base=Math.PI/2-.1495+(q.dir<0?Math.PI:0)+Math.atan((axis(s+1)-axis(s-1))*.5)
  const mixAxis=1-smoothstep(128,234,Math.max(-s,s-340))
  const turn=Math.atan((running(q,s+1,q.dir)-running(q,s-1,q.dir))*.5)
  return raw+Math.atan2(Math.sin(base-raw),Math.cos(base-raw))*mixAxis+q.dir*turn
}

// Continue just the visible railway beyond the G's last passenger
// stop. The course samples up to 500 m either side of its first/last
// service mark. The straight extrapolation would miss the portal bend.
export function extendChurch(q:Church,path:Point[]){
  const dir=q.dir,extra:Point[]=[]
  let [x,z,d]=path.at(dir>0?-1:0)!
  while(churchSouth(q,d)<500){
    const a=churchHeading(q,d+dir,Math.PI/2-.1495+(dir<0?Math.PI:0))
    x+=dir*2*Math.cos(a);z+=dir*2*Math.sin(a);d+=dir*2
    extra.push([x,z,d])
  }
  if(dir>0)path.push(...extra)
  else path.unshift(...extra.reverse())
}

// The upper pair is already climbing at about 2 percent. Ease down
// into the pocket, then hold a level yard under the continuing rise.
export function churchLevel(q:Church,d:number){
  const s=churchSouth(q,d),len=yardCover-yardFork,r=7.8
  const t=Math.max(0,Math.min(len,s-yardFork))
  const x=t<r?t*t/(2*r):t>len-r?len-r-(len-t)**2/(2*r):t-r/2
  const tail=Math.max(0,s-yardCover)
  const rise=.0201*(tail<32?tail*tail/64:tail-16)
  return -5.42*x/(len-r)-rise
}
