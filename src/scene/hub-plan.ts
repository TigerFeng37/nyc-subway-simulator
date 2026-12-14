// Axis transforms for the paid passageways that join several platforms.
// Grid east and grid north are positive u and v. Each line's track
// distances and side offsets retain their original course coordinates.
import type {Frame,Platform} from '../course.ts'
import type {Connection} from '../nyc-selection.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import type {NYCPlatform} from './nyc-platform.ts'
import type {PlatformTrains} from './nyc-adjacent.ts'

export type Point={u:number;v:number;h:number}
export type Local={d:number;x:number;height:number}
export type Axis=Point&{
  s:number;c:number;d:number;x:number
  curve?:{
    project:(d:number,x:number)=>{d:number;x:number}
    inverse:(d:number,x:number)=>{d:number;x:number}
    station:(d:number)=>{s:number;c:number}
  }
}
// A splayed passage may narrow inside its bounding rectangle. The
// optional half planes are inward unit normals and offsets in grid metres.
export type Room=Rect&{axis:Axis;boundary?:[number,number,number][]}

export type Flight={
  ctx:BayContext;o:Opening;from:number;to:number;link?:Connection;lift?:string
  axis?:Axis;profile?:(fraction:number)=>number;divided?:boolean
}
export type Line<S extends string=string>={
  id:S;axis:Axis;batch:Batch;st:Platform;ctx:BayContext[];flights:Flight[]
  model?:NYCPlatform;drawn:boolean
  calls?:{near:boolean;far:boolean;trains:PlatformTrains;local?:number;express?:number}
}
export type Layout<S extends string=string>={
  main:Line<S>;lines:Map<S,Line<S>>;rooms:Room[];blocks:Room[]
  frame:(axis:Axis,d:number)=>Frame
  daylight?:(p:Point)=>{outside:number;sky:number}
}

export const roomFrame=(u:number,v:number,h:number,angle=0):Axis=>
  ({u,v,h,s:Math.sin(angle),c:Math.cos(angle),d:0,x:0})
export const avenue=(h:number)=>roomFrame(0,0,h)
export const street=(h:number)=>roomFrame(0,0,h,Math.PI/2)

export function position(axis:Axis,d:number,x:number,height=0):Point{
  const p=axis.curve?.project(d,x)
  const a=p?p.d:d-axis.d,b=(p?p.x:x)-axis.x
  return {u:axis.u+axis.s*a+axis.c*b,v:axis.v+axis.c*a-axis.s*b,h:axis.h+height}
}
export function local(axis:Axis,p:Point):Local{
  const a=p.u-axis.u,b=p.v-axis.v
  const d=axis.s*a+axis.c*b,x=axis.x+axis.c*a-axis.s*b,height=p.h-axis.h
  return axis.curve?{...axis.curve.inverse(d,x),height}:{d:axis.d+d,x,height}
}

export function mapped(axis:Axis,q:Rect,target:Axis):Rect{
  const a=local(target,position(axis,q.a,q.l)),z=local(target,position(axis,q.z,q.r))
  return {a:Math.min(a.d,z.d),z:Math.max(a.d,z.d),l:Math.min(a.x,z.x),r:Math.max(a.x,z.x)}
}

export function includes(q:Rect,d:number,x:number,p=0){
  return d>=q.a-p&&d<=q.z+p&&x>=q.l-p&&x<=q.r+p
}
export function inside(q:Room,p:Point,pad=0){
  const {d,x,height}=local(q.axis,p)
  return Math.abs(height)<.001&&includes(q,d,x,pad)&&
    (!q.boundary||q.boundary.every(([u,v,c])=>u*p.u+v*p.v>=c-pad))
}
