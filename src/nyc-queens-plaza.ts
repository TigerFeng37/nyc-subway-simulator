// West of the Queens Plaza islands. The through local tracks continue
// toward the Crosstown Line, with separate connections to 60th Street.
// Distances projected on the platform axis from the DOS Track LRS.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch} from './nyc-crossovers.ts'

export const gd2={a:101.86,z:163},gd1={a:213.64,z:286}
export const s273=[{a:121.36,z:185.25},{a:129.79,z:181.79}]
export const separate=298,crosstown=484,commonBox=534
const localAxis=6.55,connector=localAxis+4.73
export type PlazaRoad='D1'|'D3'|'D4'|'D2'|'GD1'|'GD2'
type Plan={d:number;dir:Dir;half:number;north:number;south:number;local:boolean;own:PlazaRoad}

export function queensPlazaPlan(points:TrackStop[],dir:Dir,code:string):Plan|undefined{
  const st=points.find(q=>q.nyc?.id==='G21')
  if(!st)return
  const xs=st.nyc!.decks!.rails
  const north=dir>0?xs[0]-xs[1]:xs[2]-xs[3],south=dir>0?xs[2]-xs[3]:xs[0]-xs[1]
  const local=code==='NYCR'
  return {d:st.d,dir,half:st.span!/2,north:north+trackPitch/2,south:south+trackPitch/2,local,
    own:local?dir>0?'GD1':'GD2':dir>0?'D3':'D4'}
}
const plans=new WeakMap<Course,Plan|undefined>()
export function queensPlaza(c:Course){
  if(!plans.has(c))plans.set(c,queensPlazaPlan(c.scenery,c.dir,c.line.code))
  return plans.get(c)
}
export function queensPlazaAt(c:Course,d:number){
  const p=queensPlaza(c)
  if(p){
    const s=(d-p.d)*p.dir
    // On R keep the two connector tracks up to the 60th St tube fit.
    if(s>p.half&&s<=(p.local?1524:commonBox))return p
  }
}

// Right looking toward Manhattan is positive. Carry D1 and D2 straight
// on after their respective switches, each side of the 53rd St pair.
export function plazaX(p:Plan,s:number,r:PlazaRoad):number{
  if(r==='D3'||r==='D4')return (r==='D3'?1:-1)*trackPitch/2
  if(r==='D1')return mix(p.north,localAxis,smoothstep(107,gd1.a,s))
  if(r==='D2')return -mix(p.south,localAxis,smoothstep(gd2.a,167,s))
  if(s<=separate){
    if(r==='GD2')return -p.south
    return plazaX(p,s,'D1')+(connector-localAxis)*pointProgress(gd1,s)
  }
  // After the two chambers part, follow the bend on the R's own axis.
  const t=smoothstep(separate,506,s)
  const gap=mix(connector+p.south,5.5,t)-1.32*smoothstep(655,925,s)
  return (connector-p.south)/2+(r==='GD1'?1:-1)*gap/2
}

// The eastbound connector ducks under Jackson Avenue first. Farther
// west the 53rd St pair passes under the continuing Crosstown tracks.
// Grades are fitted between the station and existing tunnel profiles.
function height(s:number,r:PlazaRoad){
  const move=(a:number,z:number)=>pointProgress({a,z},s)
  if(r==='GD2')return -5.7*move(gd2.z,316)-2.4*move(316,423)
  if(r==='GD1')return -8.1*move(gd1.z,506)
  if(r==='D1'||r==='D2')return 1.5*move(319,472)
  return -4.4*move(355,476)
}
export function plazaHeight(p:Plan,s:number,r:PlazaRoad){
  return height(s,r)-height(s,p.own)
}
export function queensPlazaProfile(p:Plan,profile:Track['profile'],previous?:Track['railLevel']){
  const base=elevation(profile,p.d)
  return (d:number)=>{
    const s=(d-p.d)*p.dir,old=previous?.(d)??0
    if(s<=p.half||s>=660)return old
    return mix(base+height(s,p.own)-elevation(profile,d),old,smoothstep(506,660,s))
  }
}
export function queensPlazaBearing(p:Plan,d:number,bearing:number){
  const s=(d-p.d)*p.dir
  if(s< -120||s>546)return bearing
  const turn=p.local?81*smoothstep(separate,504,s):0
  const axis=(150.2+4.4*smoothstep(121,216,s)+turn)*Math.PI/180+(p.dir<0?Math.PI:0)
  const t=smoothstep(-120,-90,s)*(1-smoothstep(p.local?504:separate,p.local?546:343,s))
  const slope=(plazaX(p,s+1,p.own)-plazaX(p,s-1,p.own))/2
  return bearing+t*Math.atan2(Math.sin(axis-bearing),Math.cos(axis-bearing))+Math.atan(slope)
}

function roads(p:Plan,s:number):PlazaRoad[]{
  if(s<gd2.z)return ['D1','D3','D4','D2']
  if(s<gd1.z)return ['D1','D3','D4','D2','GD2']
  if(s<separate)return ['GD1','D1','D3','D4','D2','GD2']
  if(p.local)return ['GD1','GD2']
  return s<crosstown?['D1','D3','D4','D2']:['D3','D4']
}
export function plazaOffset(p:Plan,s:number,r:PlazaRoad){
  return p.dir*(plazaX(p,s,r)-plazaX(p,s,p.own))
}
export function queensPlazaTracks(p:Plan,d:number,branch:number){
  const row=roads(p,(branch-p.d)*p.dir)
  if(p.dir<0)row.reverse()
  return row.map(r=>plazaOffset(p,(d-p.d)*p.dir,r))
}
export function queensPlazaGrade(p:Plan,d:number,index:number,branch:number){
  if(index<0)return 0
  const r=roads(p,(branch-p.d)*p.dir).at(p.dir>0?index:-index-1)
  return r?plazaHeight(p,(d-p.d)*p.dir,r):0
}
export function plazaOther(p:Plan):PlazaRoad{
  return p.local?p.dir>0?'GD2':'GD1':p.dir>0?'D4':'D3'
}
