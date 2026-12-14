// Paid walkways that turn between two different track grids. A wide
// opening and an oblique landing can meet without a stepped collision
// edge. The same metres define the walls, floor, ceiling and walking area.
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {avenue,position,local,type Axis,type Layout,type Line,type Room} from './hub-plan.ts'
import {skin,type XY} from './hub-room.ts'

export function flatGrid(main:Line){
  const {axis,batch:{course},st}=main
  const f=section(st).site.floor,ref=course.frame(axis.d)
  function view(d:number,x:number,height:number){
    return {...ref,x:ref.x+ref.dx*(d-axis.d)-ref.dz*x,
      z:ref.z+ref.dz*(d-axis.d)+ref.dx*x,y:ref.y+f+height}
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

// Convex polygon in grid coordinates. Open sides overlap the adjacent
// room by 68 cm so both sides can retain the normal wall setback.
export function convex(state:Layout,points:XY[],h:number,open:number[]=[]){
  const us=points.map(p=>p[0]),vs=points.map(p=>p[1])
  const u=us.reduce((a,x)=>a+x,0)/us.length,v=vs.reduce((a,x)=>a+x,0)/vs.length
  const boundary:[number,number,number][]=[]
  points.forEach(([x,y],i)=>{
    const [r,t]=points[(i+1)%points.length]
    const line=(r-x)*(v-y)-(t-y)*(u-x)
    const mag=Math.sign(line)/Math.hypot(r-x,t-y)
    const a=mag*(y-t),b=mag*(r-x)
    boundary.push([a,b,a*x+b*y-(open.includes(i)?.68:0)])
  })
  const q:Room={a:Math.min(...vs)-.71,z:Math.max(...vs)+.71,
    l:Math.min(...us)-.71,r:Math.max(...us)+.71,axis:avenue(h),boundary}
  state.rooms.push(q)
  return q
}

export function corridor(state:Layout,b:Batch,points:XY[],h:number,y:number,open=[0,2]){
  convex(state,points,h,open)
  skin(state,b,points,h)
  skin(state,b,points,h+y,[],true)
}
