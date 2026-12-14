// The Lexington platforms run diagonally beneath E 42 St. All dimensions
// are metres in a local street grid, east and north positive, with the
// upper paid concourse as datum. See docs/nyc-stations/Grand-Central.md.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {eastPortal} from './shuttle-plan.ts'
import {roomFrame,position,local,type Axis,type Layout,type Line,type Point} from './hub-plan.ts'

export const services={'631':'6','723':'7','901':'S'} as const
export type Stop=keyof typeof services
export type GLine=Line<Stop>
export type Plan=Layout<Stop>
export const isGrand=(id:string):id is Stop=>Object.hasOwn(services,id)
export const grandLines=new WeakMap<Batch,GLine>()

// ES207/209 and ES208/210 run in two successive banks. The ES205/206
// landing is higher above the rails. The separate ES203/204 bank
// discharges in the Third Avenue entrance building.
export const westMid=-(19*12+7.875)*.0254
export const seven=westMid-(31*12+10.25)*.0254
export const mid=-40*.3048,third=mid+50*.3048
export const lex=-5.134,under=-9.038
export const lexAngle=46.73*Math.PI/180
export const diagonal=(h:number)=>roomFrame(1.435,1.31,h,lexAngle)
export const sevenCenter=76.034,sevenNorth=.529
export const shuttleCenter=-203.258,shuttleNorth=.936
export const threshold=shuttleCenter+eastPortal.u
export const inShuttle=(p:Point)=>p.u<=threshold&&p.h>-.16
export const split=[44.63,65.514,103.961] as const
export const lift=31.761,thirdStair=162.318
export const bridgeWidth=3.25
export const escalatorStart=-14.03,escalatorRun=19.414
export const around=-50.833,turnLength=12.482
export const westOffset=2.708
export const centralCore=42.272,centralOffset=-11.953,centralRun=23.348
export const thirdOffset=-8.36,thirdRun=28.463

export function grandAxis(st:Platform,c:Course,id:Stop){
  const {rails,a,z}=section(st)
  const q=id==='723'?roomFrame(sevenCenter,sevenNorth,seven,Math.PI/2):
    id==='901'?roomFrame(shuttleCenter,shuttleNorth,0,-Math.PI/2):diagonal(lex)
  const j=rails.length/2
  q.d=(a+z)/2
  q.x=(rails[j-1]+rails[j])/2
  q.s*=-c.dir
  q.c*=-c.dir
  return q
}

// Keep the real 4/5/6 curve within the platform, then blend back to the
// grid outside. This leaves the other station axes and corridors straight.
export function grandGrid(main:GLine){
  const {axis,id,batch:{course},st}=main
  const f=section(st).site.floor,ref=course.frame(axis.d)
  function view(d:number,x:number,height:number){
    const a={...ref,x:ref.x+ref.dx*(d-axis.d)-ref.dz*x,
      z:ref.z+ref.dz*(d-axis.d)+ref.dx*x,y:ref.y+f+height}
    if(id!=='631')return a
    const t=Math.min(1,(31-Math.abs(x-axis.x))/15,(91-Math.abs(d-axis.d))/15)
    if(t<=0)return a
    const p=course.place(d,x,f+height)
    if(t>=1)return p
    const yaw=a.yaw+t*(p.yaw-a.yaw)
    return {...a,x:a.x+t*(p.x-a.x),z:a.z+t*(p.z-a.z),y:a.y+t*(p.y-a.y),
      yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  function frame(target:Axis,d:number){
    const p=local(axis,position(target,d,0))
    const a=view(p.d,p.x,p.height)
    const yaw=a.yaw-Math.atan2(target.s*axis.c-target.c*axis.s,
      target.c*axis.c+target.s*axis.s)
    return {...a,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  return {view,frame}
}
