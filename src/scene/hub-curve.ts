// An arc is expressed in the tangent plane at one surveyed tie.
// A passenger's d/x, the visible rails and all four corners of every
// stairwell use the same alignment, even from a different main route.
import type {Course} from '../course.ts'
import {flatGrid} from './hub-corridor.ts'
import {avenue,local,position,roomFrame,type Axis,type Line} from './hub-plan.ts'

export function followCourse(axis:Axis,course:Course,a:number,z:number):Axis{
  // Capture the source method before satellite() projects its frame.
  const read=course.frame.bind(course),ref=read(axis.d)
  function station(d:number){
    // Continue on the end tangent outside the surveyed platform. A
    // return loop farther along must not fold over the concourse.
    const near=Math.max(a,Math.min(z,d)),p=read(near)
    const u=p.x-ref.x+(d-near)*p.dx,v=p.z-ref.z+(d-near)*p.dz
    return {along:u*ref.dx+v*ref.dz,side:-u*ref.dz+v*ref.dx,
      s:-p.dx*ref.dz+p.dz*ref.dx,c:p.dx*ref.dx+p.dz*ref.dz}
  }
  const project=(d:number,x:number)=>{
    const q=station(d)
    return {d:q.along-q.s*x,x:q.side+q.c*x}
  }
  function inverse(along:number,side:number){
    let d=axis.d+along,x=side
    for(let i=0;i<10;i++){
      const q=station(d),u=along-q.along,v=side-q.side
      x=-u*q.s+v*q.c
      const e=u*q.c+v*q.s
      if(Math.abs(e)<1e-8)break
      // A far transfer may be several radii beyond the main platform.
      // Correct for angular change along the curve at the passenger's
      // lateral offset, where unit steps can oscillate across the end.
      if(i>=1&&Math.abs(x)>38){
        const step=e>0?.018:-.018,r=station(d+step)
        const change=(e-(along-r.along)*r.c-(side-r.side)*r.s)/step
        if(change>.24){d+=e/change;continue}
      }
      d+=e
    }
    return {d,x}
  }
  return {...axis,curve:{project,inverse,station}}
}

export function curveGrid(main:Line){
  const source=main.axis
  const axis={...source,curve:undefined}
  const grid=flatGrid({...main,axis})
  function tangent(q:Axis,d:number){
    const {s,c}=q.curve!.station(d)
    return {s:q.s*c+q.c*s,c:q.c*c-q.s*s}
  }
  function view(d:number,x:number,h:number){
    if(!source.curve)return grid.view(d,x,h)
    const p=local(axis,position(source,d,x,h))
    const q=grid.view(p.d,p.x,h)
    const {s,c}=source.curve.station(d)
    const yaw=q.yaw-Math.atan2(s,c)
    return {...q,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
  function frame(q:Axis,d:number){
    if(!q.curve)return grid.frame(q,d)
    return grid.frame({...position(q,d,0),...tangent(q,d),d:0,x:0},0)
  }
  return {view,frame}
}

// A mezzanine that follows a line along the station north axis.
// Its coordinates stay in signed metres from the station midpoint
// when the train and the traveller change directions.
export function curvedAvenue(line:Line,height:number):Axis{
  const {axis}=line,n=line.ctx[0].north
  const along=(d:number)=>axis.d+d*n
  const arc=axis.curve!
  return {...avenue(height),curve:{
    project(d,x){
      const p=position(axis,along(d),axis.x+n*x)
      return {d:p.v,x:p.u}
    },
    inverse(v,u){
      const p=arc.inverse(n*v,axis.x+n*u)
      return {d:(p.d-axis.d)*n,x:(p.x-axis.x)*n}
    },
    station:d=>arc.station(along(d))
  }}
}

export function crossAxis(axis:Axis,d:number,x=0){
  const {u,v}=position(axis,d,x)
  const {s,c}=axis.curve?.station(d)??axis
  return roomFrame(u,v,axis.h,Math.atan2(s,c)+Math.PI/2)
}
