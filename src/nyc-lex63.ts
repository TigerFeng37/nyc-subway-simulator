// Lexington Av/63 St. u increases east along 63 St, positive transverse
// distances point south. The upper pair runs west and the lower pair east.
// G3/G4 (Q) use the north edge and T1/T2 (M) the south edge on both decks.
import {elevation,type Course,type Frame,type Platform,type Track} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {levelRise} from './nyc-grades.ts'

const rise=-levelRise('B08','lower')
// The modeled island width and two platform clearances set the rail pitch.
const pitch=9.32+2*1.642
export type Lex63={st:Platform;q:boolean;west:number;east:number;delta:Track['profile']}
const sites=new WeakMap<Course,Lex63|undefined>()
export const westBox=-444,westEnd=-493,eastEnd=292
const joinWest=(q:boolean)=>q?-804:-925
const splitEast=(q:boolean)=>q?228:392
const joinEast=(q:boolean)=>q?560:540

// On the common incline keep G and T level with each other, including
// through S223. The two directions can trade height only after there is
// room for a solid web between them. Heights between stations are fits.
export function lex63Profile(profile:Track['profile'],mark:number,dir:number,q:boolean,y:number){
  const top=y+(dir<0?rise:0)
  for(const [u,h] of [
    [joinWest(q),top+(q?14.3:21.5)],[-640,y+(q?13.7:17.6)],[-500,y+12.8],
    [splitEast(q),y],[joinEast(q),top+(q?2.9:-3)]
  ])profile.push([mark-dir*u,h,0])
  profile.sort(([a],[b])=>a-b)
}

export function lex63Site(c:Course){
  if(c.line.code!=='NYCQ'&&c.line.code!=='NYCM')return
  if(!sites.has(c)){
    const st=c.scenery.find(s=>s.nyc?.id==='B08')
    if(!st)sites.set(c,undefined)
    else{
      const q=c.line.code==='NYCQ',h=-c.dir*rise
      const i=c.scenery.indexOf(st),next=c.scenery[i-c.dir],prev=c.scenery[i+c.dir]
      const west=q?-Math.abs(c.sceneryBoundary(st,prev)-st.d):joinWest(q)
      sites.set(c,{st,q,west,east:q?(st.d-next.d)*c.dir-next.half:joinEast(q),
        delta:[[joinWest(q),0,0],[-640,h,0],[splitEast(q),h,0],[joinEast(q),0,0]]})
    }
  }
  return sites.get(c)
}
export function lex63At(c:Course,d:number){
  const site=lex63Site(c)
  if(site){
    const u=(site.st.d-d)*c.dir
    if(u>=site.west&&u<=site.east)return site
  }
}

// The two S223 diamonds and the fan east of Lexington follow the MTA
// DOS G3/G4 and T1/T2 centerlines. Fan into separate tunnels before the
// grades converge. G3 takes the inside of the curve to Second Avenue.
function westPitch(u:number){return mix(pitch,4.43,smoothstep(142,285,-u))}
export function lex63Gap(q:boolean,u:number){
  if(u<0)return q?4.65*smoothstep(496,630,-u)-.79*smoothstep(704,810,-u):
    4.43*smoothstep(552,638,-u)-.57*smoothstep(795,915,-u)
  if(q)return 22*smoothstep(138,451,u)**.82-10.241*smoothstep(471,707,u)
  return 4.43*smoothstep(306,390,u)-.57*smoothstep(456,540,u)
}
// Leave half the running pitch for each single-track box at the narrow
// end. Flare the walls away from the car ends through the wider curves.
export function lex63Width(q:boolean,u:number){
  const west=q?smoothstep(667,731,-u):smoothstep(735,805,-u)
  return 2.17-.25*(west+(q?0:smoothstep(294,372,u)))
}
function heading(q:boolean,u:number,dir:number){
  const s=(v:number)=>((q?-1:1)*westPitch(v)-dir*lex63Gap(q,v))*.5
  const turn=q?Math.min(Math.PI*.5,Math.max(0,u-139)/193):0
  return Math.atan((s(u+1)-s(u-1))*.5)-turn
}
export function lex63Bearing(q:boolean,u:number,dir:number,bearing:number){
  const w=smoothstep(-590,-497,u)*(1-smoothstep(q?420:320,q?526:423,u))
  if(!w)return bearing
  const diff=.508+(dir>0?Math.PI:0)+heading(q,u,dir)-bearing
  return bearing+w*Math.atan2(Math.sin(diff),Math.cos(diff))
}

export function lex63Tracks(site:Lex63,dir:number,u:number,branch:number){
  // Report the rails of the current chamber. Directly overhead or
  // underneath there is a second deck, never a second oncoming Q or M.
  if(branch>=westEnd&&branch<=site.st.half){
    const other=dir*(site.q?-1:1)*westPitch(u)
    return other>0?[other,0]:[0,other]
  }
  return lex63Gap(site.q,branch)>=3.86?[0,-lex63Gap(site.q,u)]:[0]
}
export function lex63Height(site:Lex63,u:number){
  return elevation(site.delta,u)
}

export function lex63Return(c:Course,site:Lex63,d:number):Frame{
  const u=(site.st.d-d)*c.dir
  const f=c.place(d,-lex63Gap(site.q,u),lex63Height(site,u))
  const slope=lex63Gap(site.q,u+.5)-lex63Gap(site.q,u-.5)
  const yaw=f.yaw-Math.atan(c.dir*slope)
  const pitch=Math.atan(Math.tan(f.pitch)-c.dir*(lex63Height(site,u+.5)-lex63Height(site,u-.5)))
  return {...f,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw),pitch}
}

// On the east side the M continues straight while the Q heads north.
// Accumulate each G tangent in the same frame as the active course,
// rather than bending an M train around the Q's corner (or vice versa).
const arc=new Map<number,Float64Array>()
function bend(u:number,dir:number){
  let table=arc.get(dir)
  if(!table){
    table=new Float64Array(2*(eastEnd+2))
    for(let i=0;i<=eastEnd;i++){
      const h=heading(true,i+.5,dir)
      table[2*i+2]=table[2*i]+Math.cos(h)
      table[2*i+3]=table[2*i+1]+Math.sin(h)
    }
    arc.set(dir,table)
  }
  const i=Math.floor(u),t=u-i
  return [mix(table[2*i],table[2*i+2],t),mix(table[2*i+1],table[2*i+3],t)]
}
export function lex63Partner(c:Course,site:Lex63,d:number,dir:number):Frame{
  const u=(site.st.d-d)*c.dir,back=c.dir!==dir
  if(u<=0){
    const x=c.dir*(site.q?-1:1)
    const p=c.place(d,x*westPitch(u),back?lex63Height(site,u):0)
    const yaw=p.yaw+Math.atan(c.dir*x*(westPitch(u+.5)-westPitch(u-.5)))
    return {...p,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  const f=c.frame(site.st.d),[along,side]=site.q?[u,pitch]:bend(u,dir)
  const v=site.q?side:side-pitch,k=-c.dir
  const yaw=f.yaw-heading(!site.q,u,dir)
  const x=f.x+k*(along*f.dx-v*f.dz),z=f.z+k*(along*f.dz+v*f.dx)
  const rail=f.y+(back?-c.dir*rise:0)
  if(site.q)return {x,z,y:rail,dx:f.dx,dz:f.dz,yaw,pitch:0}
  const levels:Track['profile']=[[splitEast(true),rail,0],[joinEast(true),rail+(dir<0?rise:0)+2.9,0]]
  const slope=k*(elevation(levels,u+.5)-elevation(levels,u-.5))
  return {x,z,y:elevation(levels,u),dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw,pitch:Math.atan(slope)}
}
