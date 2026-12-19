// D1, D2 and the end of the West End centre road beside Stillwell
// Yard. Neither lead is a passenger route. Their toes must move with
// the eased passenger tracks as the selected direction changes.
import {CatmullRomCurve3,Vector3} from 'three'
import {mix,smoothstep} from '../lines.ts'
import type {Course} from '../course.ts'
import {bay50 as bay} from '../nyc-west-end.ts'
import {coneyAnchor,coneySite} from '../nyc-coney.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'
import {Alignment,trackGrade,yardAlignments} from './outdoor-coney-data.ts'
import {member} from './outdoor-frame.ts'

const rail=3.86,blue=0x405f58
type Draw=(offset:(d:number)=>number)=>void

// The diamond is asymmetrical. The two longer branches share the
// southwestern throat, and the eastern toes are 26.58 metres apart.
export function bay50Scissors(b:Batch,a:number,z:number,draw:Draw){
  const k=-b.course.dir
  const mark=(k>0?0:b.course.length)+k*bay.mark
  const v=(d:number)=>k*(d-mark),lane=(x:number)=>k*x-rail
  const mid=v((a+z)*.5)
  if(mid<bay.west||mid>bay.middle)return
  const main=(s:number)=>mix(-rail,0,smoothstep(bay.west,bay.west+45,s))
  const toe=main(bay.fork)
  // A mild easing at the blades preserves the straight sides of
  // the crossing across both gauges at the centre of the diamond.
  const leg=(s:number,lo:number,hi:number,left:number,right:number)=>{
    const t=(s-lo)/(hi-lo)
    return mix(left,right,t*(.61+.39*t*(3-2*t)))
  }
  const cross=leg(bay.diamond,bay.east,bay.middle,rail,0)
  const arm=(s:number)=>s<bay.diamond?
    leg(s,bay.fork,bay.diamond,toe,cross):leg(s,bay.diamond,bay.d14,cross,rail)
  const road=(lo:number,hi:number,from:number,to:number,x:(s:number)=>number,ties=true)=>{
    if(mid<lo||mid>hi)return
    const path=(d:number)=>lane(x(v(d)))
    const l=mark+k*lo,r=mark+k*hi
    draw(path)
    turnoutGear(b,a,z,Math.min(l,r),Math.max(l,r),()=>lane(k>0?from:to),
      ()=>lane(k>0?to:from),path,true,true,ties,'service')
  }
  road(bay.west,bay.middle,-rail,0,main)
  road(bay.east,bay.middle,rail,0,s=>leg(s,bay.east,bay.middle,rail,0))
  road(bay.fork,bay.d14,toe,rail,arm,false)
  if(mid<bay.east&&mid>bay.fork){
    const d=mark+k*bay.fork
    if(d>=a&&d<z)b.box('paint',d,lane(toe)+.84,-.16,.162,.05,.523,0xd4b359)
  }
}

// The two long OSM ways carry D14 and D15 from the ladder in Coney
// Island Yard. Keep their surveyed coordinates east of the curves.
// Near Stillwell, an interpolation through the photographed platform
// shoulders gives space for the northbound platform and its screen.
export const bay50LeadIDs=[58448892,103081437]
const bay50Old=new Set([194911398,343765682,702926824])
export const oldDiamond=(c:Course,id:number)=>c.line.code==='NYCD'&&bay50Old.has(id)
export function bay50Yard(c:Course){
  const p=coneySite(c)
  if(p?.line!=='D')return
  const k=-c.dir,mark=p.st.d+k*bay.mark,origin=coneyAnchor(c,p)
  const rows=new Map<number,Alignment>()
  for(const [i,id] of bay50LeadIDs.entries()){
    const old=yardAlignments.find(q=>q.id===id)!.line
    const turn=old.points.findIndex(a=>a[0]<645)
    const points=old.points.slice(0,turn)
    const controls=old.points.slice(turn-2,turn+4).map(([x,z])=>new Vector3(x,0,z))
    const shape=i?
      [[43,26.3],[65,18.6],[83,14.38],[103,11.93],[119,7.3],[134,4.61],[bay.d15,rail]]:
      [[-51,39.6],[-65,25.5],[-79,15.57],[-91,9.15],[-101,5.54],[-107,4.27],[bay.d14,rail]]
    for(const [s,x] of shape){
      const a=c.place(mark+k*s,k*x-rail,0)
      controls.push(new Vector3(a.x-origin.x,0,a.z-origin.z))
    }
    const curve=new CatmullRomCurve3(controls)
    const lead=c.frame(mark+k*(i?bay.d15:bay.d14)).y
    const end=controls.at(-1)!,axis=c.frame(mark+k*(i?bay.d15:bay.d14))
    controls.push(end.clone().addScaledVector(new Vector3(axis.dx,0,axis.dz),(i?1:-1)*k*6))
    const last=controls.length-1
    for(let j=1;j<=10*(last-2);j++){
      const point=curve.getPoint((1+j/10)/last)
      points.push([point.x,point.z])
    }
    rows.set(id,new Alignment(points,(x,z,d,len)=>mix(lead,trackGrade(x,z,3),smoothstep(0,91,len-d))))
  }
  return rows
}

// Outside the poles the narrow steel stringers and the running
// boards are visible almost at eye height from the Manhattan side.
export function bay50LeadDetail(b:Batch,id:number,q:Alignment){
  const side=id===bay50LeadIDs[0]?-1:1
  const s=q.length-135,z=q.length
  b.onRail(d=>q.frame(d),()=>{
    for(let d=z-.313;d>s;d-=.625)b.box('sleeper',d,0,-.225,2.761,.147,.228,0x625047)
    for(const k of [-1,1]){
      const outer=k===side
      const a=outer?s:s+10,end=outer?z:z-(side>0?34:18)
      const x=k*2.24
      b.sweep('sleeper',a,end,[[1.26*k,-.185],[x,-.185],[x,-.291],[1.26*k,-.291]],0x827462,1.8,1.32)
      b.sweep('column',a,end,[[x-.094,-.27],[x-.094,-.481],[x+.094,-.481],[x+.094,-.27]],blue,1,1.51)
      for(const h of [.11,.543,1.05])
        b.sweep('column',a,end,[[x-.032,h-.03],[x-.032,h+.03],[x+.032,h+.03],[x+.032,h-.03]],blue,1,1.51)
      for(let d=end-.23;d>a;d-=1.815){
        b.box('column',d,x,.323,.063,1.54,.06,blue)
        b.box('column',d,k*1.742,-.389,1.39,.123,.081,blue)
      }
    }
    for(const k of [-1,1])for(let d=z-2;d>z-22;d-=.625)
      b.box('steel',d,k*.75,-.149,.185,.034,.213,0x82695b)
    b.box('steel',z-3,.85*side,.013,.346,.272,.81,0x433c35)
    b.box('paint',z-3,.85*side,.153,.257,.023,.49,0xf4bd4d)
  })
  for(let d=s+8;d<z-9;d+=8.12)member(b,'column',q.at(d,-2.17,-.817),q.at(d,2.17,-.817),.27,.365,blue)
}
