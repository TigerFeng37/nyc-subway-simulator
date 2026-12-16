// IRT-P-2 (the Manhattan local) is the chainage datum. Geographic
// east is positive. The middle road follows P2 above the four yard
// leads, while P3 joins the lower pair at the two facing connections.
import type {Course,TrackStop} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export const westPitch=3.86
export const extension=(u:number)=>5.55*smoothstep(87.5,148,u)*(1-smoothstep(503,577.4,u))
export const pm=(u:number)=>westPitch+extension(u)
export const p3=(u:number)=>pm(u)+westPitch
const weight=(u:number,a:number,z:number)=>smoothstep(a,z,u)
const lower=(u:number)=>-3.173*weight(u,98,245.55)*(1-weight(u,433.61,589))
const high=(u:number)=>2.847*weight(u,127.5,264)*(1-weight(u,431,538.68))
export const roadY=(u:number,dir:number)=>dir>0?high(u):lower(u)

export function westchesterMark(points:readonly Pick<TrackStop,'d'|'nyc'>[]){
  const stop=points.find(p=>p.nyc?.id==='604')
  return stop?stop.d+(stop.nyc?.decks?.stagger??0)*.5:undefined
}
export function westchesterBearing(u:number,k:number){
  if(u<87||u>579)return 0
  return -k*Math.atan((extension(u+1)-extension(u-1))*.25)
}
export type Wye={mark:number;k:number;cuts:number[]}
const cache=new WeakMap<Course,Wye>()
export function yard(c:Course){
  if(c.line.code!=='NYC6'&&c.line.code!=='NYC6X')return
  const old=cache.get(c)
  if(old)return old
  const mark=westchesterMark(c.scenery)
  if(mark===undefined)return
  const k=c.dir
  const marks=[87.5,94.69,98,104.7,127.5,148,221,245.55,262.2,264,271.4,280.07,289.12,292.38,
    310.69,320.97,332.71,336,350,368.94,379.15,393.55,403.92,407.44,413.86,422.15,431,433.61,
    447.84,471,503,538.68,561.78,569.94,577.4,589]
  const site={mark,k,cuts:marks.map(u=>mark-k*u)}
  cache.set(c,site)
  return site
}
export const here=(q:Wye,d:number)=>(q.mark-d)*q.k
export const courseX=(k:number,u:number,east:number)=>k>0?-east:east-p3(u)
export function pwLocation(c:Course,d:number){
  const q=yard(c)
  if(!q)return
  const u=here(q,d)
  if(u>=87.5&&u<=589)return u
}
export function pwElevation(c:Course,d:number,i:number){
  if(i===0)return 0
  const u=pwLocation(c,d)
  if(u!==undefined)return (i===(c.dir>0?2:0)?lower(u):high(u))-roadY(u,c.dir)
}
export function pwRows(c:Course,d:number){
  const u=pwLocation(c,d)
  if(u===undefined)return
  return [0,c.dir<0?-westPitch:-pm(u),-p3(u)]
}

// Mainline ends of the four connections. The A and B switch ties
// span the shared fork. The A1 and C turnouts lie one level below.
export const pwForks=[
  [94.69,127.5,104.7,4.019],
  [561.78,538.68,569.94,4.187]
] as const
export function switchGap(u:number,i:number,k:number){
  const road=k>0?i:2-i
  return road===2?u>245.55&&u<280.07||u>403.92&&u<433.61:
    u>94.69&&u<127.5||u>538.68&&u<569.94
}

type Node=[u:number,east:number]
export const paths={
  A:[[127.5,4.019],[143.11,4.78],[222,5.066],[262.2,5.087],[271.4,4.583],
    [289.12,1.4],[292.38,0],[310.69,-9.64],[320.97,-17.47]],
  A1:[[245.55,2*westPitch+5.55],[262.44,9.62],[280.07,5.05],[289.12,1.4]],
  B:[[379.15,-32.95],[388.48,-20.99],[393.99,-15.52],[407.44,-6.46],[422.15,0],[431.19,2.84],
    [447.84,5.063],[493,5.043],[538.68,4.187]],
  C:[[368.94,-24.59],[378,-13.24],[393.55,0],[403.92,5.52],[413.86,9.26],
    [425.22,12.358],[433.61,2*westPitch+5.55]]
} satisfies Record<string,Node[]>
export type Lead=keyof typeof paths
const ends:Record<Lead,[number,number]>={A:[0,-.978],A1:[0,-.397],B:[1.592,0],C:[1.438,0]}
export function east(name:Lead,u:number){
  const nodes=paths[name]
  if(u<nodes[0][0])return nodes[0][1]+(u-nodes[0][0])*ends[name][0]
  const slope=(i:number)=>{
    if(!i)return ends[name][0]
    if(i===nodes.length-1)return ends[name][1]
    const [a,p]=nodes[i-1],[z,q]=nodes[i+1]
    return (q-p)/(z-a)
  }
  for(let i=1;i<nodes.length;i++){
    const [z,q]=nodes[i]
    if(u>z)continue
    const [a,p]=nodes[i-1],t=(u-a)/(z-a)
    return mix(p,q,t*t*(3-2*t))+(z-a)*t*(1-t)*((1-t)*slope(i-1)-t*slope(i))
  }
  const [d,x]=nodes.at(-1)!
  return x+(u-d)*ends[name][1]
}
export function yardHeight(name:Lead,u:number){
  if(name==='A')return -3.173*weight(u,127.5,245.55)
  if(name==='B')return -3.173*(1-weight(u,433.61,538.68))
  return lower(u)
}
