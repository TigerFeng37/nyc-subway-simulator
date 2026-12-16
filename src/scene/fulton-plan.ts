// The A/C island is the only paid east–west crossing under Nassau St.
// Distances are metres from its midpoint. The west and east mezzanines
// share a datum but are physically disjoint. See docs/nyc-stations/Fulton.md.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {local,position,roomFrame,street,type Axis,type Layout,type Line} from './hub-plan.ts'
import {levelRise} from '../nyc-grades.ts'

export const services={'229':'2','418':'4','A38':'A','M22':'J','M22-alt':'J'} as const
export type Stop=keyof typeof services
export type FLine=Line<Stop>
export type Plan=Layout<Stop>
export const isFulton=(id:string):id is Stop=>Object.hasOwn(services,id)
export const fultonLines=new WeakMap<Batch,FLine>()
export const ac=-5.549
export const lex=(20*12+2.2)*.0254
export const broad=Math.abs(levelRise('M22','lower')-levelRise('M22','upper'))
export const loft=(17*12+2)*.0254
export const grade=12.194
export const hallHeight=3.448
export const kJohn=-53.368
export const middle=-34.766
export const hub=-98.389
export const fultonX=-137.461
export const fultonY=-69.742
export const willX=131.684,willY=-22.656
export const upperY=30.863,lowerY=9.762
export const atriumRadius=11.834
export const cross=(h:number)=>street(h)
export const william=(h:number)=>roomFrame(willX,willY,h,.0471)
export const broadway=(h:number)=>roomFrame(fultonX,fultonY,h,-.0253)
export const nassau=(high:boolean,h=high?broad:0)=>{
  const v=high?upperY:lowerY
  // The running tracks stack under Nassau. The two side platforms are
  // on opposite sides and their southern ends differ by about 21 m.
  return roomFrame(-1.84+v*.084,v,h,Math.atan(.084))
}
export function axisFor(st:Platform,c:Course,id:Stop){
  const plan=section(st)
  const q=id==='A38'?street(ac):id==='418'?broadway(lex):id==='229'?william(0):
    nassau(st.nyc!.level==='upper')
  const k=id==='A38'?c.dir:-c.dir
  q.d=(plan.a+plan.z)/2
  q.x=(Math.min(...plan.rails)+Math.max(...plan.rails))/2
  q.c*=k;q.s*=k
  return q
}

export function grid(main:FLine){
  const {axis,st,batch:{course}}=main
  const f=section(st).site.floor,ref=course.frame(axis.d)
  function view(d:number,x:number,h:number){
    if(main.id==='229'&&Math.abs(x-axis.x)<7.5&&Math.abs(d-axis.d)<81)
      return course.place(d,x,h+f)
    return {...ref,x:ref.x+ref.dx*(d-axis.d)-ref.dz*x,
      z:ref.z+ref.dz*(d-axis.d)+ref.dx*x,y:ref.y+f+h}
  }
  function frame(target:Axis,d:number){
    const p=local(axis,position(target,d,0))
    const base=view(p.d,p.x,p.height)
    const yaw=base.yaw-Math.atan2(target.s*axis.c-target.c*axis.s,target.c*axis.c+target.s*axis.s)
    return {...base,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  return {frame,view}
}

// Physical piers, doorway gaps and walk apertures share the same cuts.
// Offsets in these arrays run along each platform's northbound axis.
export function doorways(id:string,up:boolean){
  if(id==='M22'){
    const v=up?lowerY:upperY
    return [[-4.794-v,4.839-v]] as [number,number][]
  }
  if(id==='418')return (up?
    [[-62.417,-13.097],[-7.223,6.387]]:
    [[-62.081,-39.708],[-6.896,6.102],[-74.461,-63.976]]).map(([a,z])=>[a-fultonY,z-fultonY] as [number,number])
  return []
}

// Transfer stairs cross the IND mezzanines along the platform. Eight
// consecutive bays straddle the three elevator shafts. The westmost
// flight also carries the direct exit sign for Broadway.
export const westStairs:[number,number][]=[[-90.76,-1],[-76.442,-1],[-62.128,-1],
  [-48.998,-1],[-28.136,-1],[-15.661,-1]]
export const eastStairs:[number,number][]=[[26.242,-1],[43.323,1],[56.897,1],[70.988,1]]
// Leave the full width of the Nassau doorway clear of the closed
// EL719 landing doors while the car is returning from the IND.
export const indLifts:[number,string][]=[[-39.076,'EL720'],[7.863,'EL719'],[93.29,'EL721']]
export const williamStairs:[number,number][]=[[41.749,-1],[23.136,1],
  [-16.177,1],[-30.159,1],[-44.333,1],[-61.349,1],[-75.513,1]]
export const el732=-91.392
