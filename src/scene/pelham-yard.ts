// Double-deck steel above the throat of Westchester Yard. The running
// rails are drawn by way.ts in the same three slots as on the rest of
// the elevated line. Their beams and walkers follow each level separately.
import type {Course} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {streetHeight} from '../nyc-land.ts'
import {yardHeight,courseX,east,here,pm,p3,paths,pwElevation,pwForks,roadY,
        type Wye,type Lead} from '../nyc-westchester-yard.ts'
import type {Batch} from './geometry.ts'
import {walkway} from './el-walk.ts'
import {plateGirder,railing} from './nyc-open.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'

type Shift=(d:number)=>number
type Draw=(offset:Shift,feed:number,diverging:boolean)=>void
const paint=0x35584e,zero=()=>0
const leadNames=Object.keys(paths) as Lead[]
export function edge(b:Batch,a:number,z:number,k:number,x:Shift){
  const outside=(d:number)=>x(d)+k*2.427
  walkway(b,a,z,k,x)
  plateGirder(b,a,z,d=>outside(d)-k*.117,.954,paint)
  railing(b,a,z,outside,-.079,k,paint)
  interval(a,z,2.286,d=>{
    const v=outside(d)
    b.box('column',d,v-k*.414,-.193,1.344,.115,.132,paint)
    b.rod('column',b.coord(d,v-k*1.52,-1.11),b.coord(d,v,-.279),.067,paint,.105)
  })
}
export function trunk(b:Batch,a:number,z:number,x:Shift){
  for(const k of [-1,1])plateGirder(b,a,z,d=>x(d)+k*.777,.783,paint)
  interval(a,z,4.572,d=>{
    const v=x(d)
    b.box('column',d,v,-.852,3.723,.255,.184,paint)
    for(const k of [-1,1])b.rod('column',b.coord(d,v+k*.723,-.82),
      b.coord(d+2.275,x(d+2.275)-k*.723,-.641),.049,paint,.076)
  })
}

export function westchesterDeck(b:Batch,a:number,z:number,q:Wye,rows:(d:number)=>number[]){
  const {k}=q,u=here(q,(a+z)/2)
  const under=(i:number,d:number)=>pwElevation(b.course,d,i)??0
  for(let j=0;j<=2;j++){
    const i=k>0?j:2-j
    const x=(d:number)=>rows(d)[i]
    b.grade(d=>under(i,d),()=>{
      trunk(b,a,z,x)
      if(j===0||j===2)edge(b,a,z,j===0?k:-k,x)
      if(j===1&&u>148&&u<503)edge(b,a,z,k,x)
      if(j===0&&u>148&&u<503)edge(b,a,z,-k,x)
      interval(a,z,13.716,d=>{
        // Leave the bays under P2 open where the branches turn west.
        if(j===0&&(u>273&&u<310||u>381&&u<435))return
        const v=x(d),floor=streetHeight(b.course,d)-under(i,d)
        const pillar=v+(j===0?k:j===1?-k:k)*1.284
        b.box('column',d,v,-1.272,4.544,.477,.46,paint)
        b.box('column',d,pillar,(floor-1.433)/2,.407,-floor-1.403,.44,paint)
        b.box('cement',d,pillar,floor+.243,.971,.501,.975,0x888174)
        for(const s of [-1,1]){
          b.box('column',d+s*.217,pillar,(floor-1.441)/2,.523,-floor-1.425,.073,paint)
          b.rod('column',b.coord(d,pillar,-2.814),b.coord(d,v+1.982*s,-1.434),.099,paint,.198)
        }
      })
    })
  }
  // Raised trusses carry the two long clear spans over the yard fan.
  if(u>264&&u<320.97||u>368.94&&u<447.84){
    const i=k>0?0:2
    const x=(d:number)=>rows(d)[i]+k*2.679
    b.grade(d=>under(i,d),()=>{
      for(const y of [-.646,1.412])b.sweep('column',a,z,[[-.084,y-.157],[-.084,y+.151],
        [.084,y+.151],[.084,y-.157],[-.084,y-.157]],paint,1,2,x)
      interval(a,z,4.572,d=>{
        const back=b.coord(d,x(d),-.573),top=b.coord(d,x(d),1.273)
        b.rod('column',back,top,.082,paint,.124)
        for(const s of [-1,1])b.rod('column',top,b.coord(d+s*2.286,x(d)-.024,-.45),.063,paint,.113)
      })
    })
  }
}

// Frame of each curved approach, including the change in its normal
// after it parts from the mainline. The third rail ends before the frog.
export function pelhamLead(c:Course,q:Wye,name:Lead,d:number){
  const at=(v:number)=>{
    const u=here(q,v)
    return c.place(v,courseX(q.k,u,east(name,u)),yardHeight(name,u)-roadY(u,q.k))
  }
  const p=at(d),a=at(d-.165),z=at(d+.165),dx=z.x-a.x,dz=z.z-a.z
  const len=Math.hypot(dx,dz)
  return {...p,dx:dx/len,dz:dz/len,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(z.y-a.y,len)}
}
function fork(b:Batch,a:number,z:number,q:Wye,draw:Draw){
  const u=here(q,(a+z)/2),{k,mark}=q
  for(const [middle,heel,local,v] of pwForks){
    const s=Math.sign(heel-middle)
    if((u-heel)*s>0||(u-middle)*s<0&&(u-local)*s<0)continue
    for(const toe of [middle,local]){
      if((u-toe)*s<0)continue
      const track=(d:number)=>{
        const t=here(q,d)
        return courseX(k,t,toe===middle?pm(t):0)
      }
      const lead=(d:number)=>courseX(k,here(q,d),v)
      const rail=(d:number)=>mix(track(d),lead(d),smoothstep(0,Math.abs(heel-toe),(here(q,d)-toe)*s))
      const low=mark-k*toe,high=mark-k*heel,forward=high>low
      b.grade(d=>pwElevation(b.course,d,1)??0,()=>{
        draw(rail,0,true)
        turnoutGear(b,a,z,Math.min(low,high),Math.max(low,high),forward?track:lead,forward?lead:track,rail,true,true,true,'service')
        for(const t of [-1,1])plateGirder(b,a,z,d=>rail(d)+t*.772,.759,paint)
      })
    }
  }
}
export function westchesterTracks(b:Batch,a:number,z:number,q:Wye,draw:Draw){
  const {k,mark}=q,u=here(q,(a+z)/2)
  if(u<94.69||u>569.94)return
  fork(b,a,z,q,draw)
  for(const name of leadNames){
    const nodes=paths[name]
    if(u<nodes[0][0]||u>nodes.at(-1)![0])continue
    const parallel=name==='A'||name==='B'
    b.onRail(d=>pelhamLead(b.course,q,name,d),()=>{
      const power=parallel&&(u<256||u>439)?k:0
      draw(zero,power,false)
      trunk(b,a,z,zero)
    })
    if(parallel)continue
    const low=name==='A1'?245.55:403.92,high=name==='A1'?280.07:433.61
    if(u<low||u>high)continue
    const approach=name==='A1'?low:high,end=name==='A1'?high:low
    const p=mark-k*approach,r=mark-k*end
    const rail=(d:number)=>courseX(k,here(q,d),east(name,here(q,d)))
    const local=(d:number)=>courseX(k,here(q,d),p3(here(q,d)))
    const other=(d:number)=>courseX(k,here(q,d),east(name,end))
    b.grade(d=>pwElevation(b.course,d,k>0?2:0)??0,()=>
      turnoutGear(b,a,z,Math.min(p,r),Math.max(p,r),p<r?local:other,p<r?other:local,rail,p<r,p>r,true,'service'))
  }
}
