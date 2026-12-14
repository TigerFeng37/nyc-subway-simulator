// The four trunk lines of the Times Square complex share a pedestrian
// coordinate system. The origin is W 41st at Seventh. East and grid north
// are positive u and v, in metres. The shuttle concourse meets the north
// transept. Eighth Avenue is reached below the Seventh Avenue line.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {westPortal} from './shuttle-plan.ts'
import {roomFrame,position,local,type Axis,type Point,type Line as HubLine,type Layout as HubLayout} from './hub-plan.ts'
export * from './hub-plan.ts'

export const upper=5.043,lower=-4.776,flushing=-9.842
export const west=-246.735,east=-82.65,passageWidth=6.03
export function passageHeight(u:number){
  if(u< -218)return upper+(Math.max(u,west)-west)*(6.367-upper)/(-218-west)
  if(u> -143)return lower+(east-Math.min(u,east))*(6.367-lower)/(east+143)
  return 6.367
}
export const services={'127':'1','725':'7','902':'S',R16:'R',A27:'A'} as const
export type Stop=keyof typeof services
export const timesStation=(id:string):id is Stop=>Object.hasOwn(services,id)
export type Line=HubLine<Stop>
export type Layout=HubLayout<Stop>
export const registered=new WeakMap<Batch,Line>()
export const threshold=142.94+westPortal.u
export const toShuttle=(p:Point)=>p.u>=threshold&&p.v>=85.86-westPortal.hi-.01&&p.h>1.57
export const broadway=(h:number)=>roomFrame(86.92,-33.04,h,-16.47*Math.PI/180)

export function courseAxis(st:Platform,course:Course,id:Stop):Axis{
  const {rails}=section(st)
  const axis=id==='902'?roomFrame(142.94,85.86,upper,-Math.PI/2):
    id==='725'?roomFrame(-26.43,0,flushing,Math.PI/2):
    id==='R16'?broadway(0):id==='A27'?roomFrame(-271.51,course.dir===1?5.8:172.3,0):
    roomFrame(0,-16.98,0)
  // Use the centre of the two express rails as datum. The two local
  // track offsets at Port Authority are asymmetric across the stagger.
  const j=rails.length/2
  axis.x=(rails[j]+rails[j-1])*.5
  axis.d=st.d
  axis.s*= -course.dir
  axis.c*= -course.dir
  return axis
}

// Reconstruct the adjacent grids relative to the active track. Use the
// tangent outside the active station footprint. Continuing to sample the
// course at large offsets would bend 41st St around the Broadway curve.
export function grid(main:Line){
  const {axis,batch:{course},st,id}=main
  const f=section(st).site.floor
  const d0=id==='902'?st.d+course.dir*westPortal.u:st.d
  const ref=course.frame(d0)
  function view(d:number,x:number,height:number){
    const reach=Math.abs(x-axis.x)
    const flat={...ref,x:ref.x+ref.dx*(d-d0)-ref.dz*x,
      z:ref.z+ref.dz*(d-d0)+ref.dx*x,y:ref.y+f+height}
    if(id!=='R16'||reach>=36||Math.abs(d-st.d)>135)return flat
    const q=course.place(d,x,f+height)
    const t=Math.min(1,(36-reach)/19,(135-Math.abs(d-st.d))/25)
    if(t===1)return q
    const yaw=ref.yaw+t*(q.yaw-ref.yaw)
    return {...flat,x:flat.x+(q.x-flat.x)*t,z:flat.z+(q.z-flat.z)*t,
      y:flat.y+(q.y-flat.y)*t,dx:-Math.sin(yaw),dz:-Math.cos(yaw),yaw}
  }
  function frame(target:Axis,d:number){
    const loc=local(axis,position(target,d,0))
    const a=view(loc.d,loc.x,loc.height)
    const yaw=a.yaw-Math.atan2(target.s*axis.c-target.c*axis.s,
      target.c*axis.c+target.s*axis.s)
    return {...a,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  return {view,frame,yaw:ref.yaw}
}
