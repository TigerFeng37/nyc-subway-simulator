// Continuous walks in physical coordinates. Verify both signed selectors
// and collision response in the active station's own track frame.
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'

const compare=(x,y,label)=>assert.ok(Math.abs(x-y)<.001,label+' at '+x+' expected '+y)
export function follow(nyc,points){
  const {axis}=nyc.times.state.main
  const marks=[]
  let p
  for(const [u,v,h=0] of points){
    const target=local(axis,{u,v,h})
    if(!p){p=target;continue}
    const n=Math.ceil(Math.hypot(target.d-p.d,target.x-p.x)/.432)
    const a=(target.d-p.d)/n,b=(target.x-p.x)/n
    for(let i=0;i<n;i++){
      p=nyc.walk(p.d,p.x,a,b,p.height)
      const link=nyc.transfer(p.d,p.x,p.height)
      if(link&&marks.at(-1)!==link)marks.push(link)
    }
    const pos=position(axis,p.d,p.x,p.height)
    compare(pos.u,u,'easting')
    compare(pos.v,v,'northing')
    compare(pos.h,h,'level')
  }
  return marks
}

export function allFlights(nyc){
  const {lines}=nyc.times.state
  for(const line of lines.values())for(const q of line.flights){
    if(q.lift)continue
    const o=q.o,k=o.ascent*(o.motor||1)
    const a=(k>0?o.a:o.z)-k*.42,z=(k>0?o.z:o.a)+k*.665,x=(o.l+o.r)/2
    const low=Math.min(q.from,q.to),high=Math.max(q.from,q.to)
    const axis=q.axis??line.axis
    const start=position(axis,a,x,(o.motor===-1?high:low)-axis.h)
    const end=position(axis,z,x,(o.motor===-1?low:high)-axis.h)
    follow(nyc,[[start.u,start.v,start.h],[end.u,end.v,end.h]])
    if(!o.motor)continue
    const point=position(axis,(o.a+o.z)/2,x,(low+high)/2-axis.h)
    const from=local(nyc.times.state.main.axis,point)
    const step=nyc.walk(from.d,from.x,0,0,from.height,.5)
    const moved=position(nyc.times.state.main.axis,step.d,step.x,step.height)
    compare(local(axis,moved).d,(o.a+o.z)/2+.215*k,'escalator')
    assert.equal(Math.sign(moved.h-point.h),o.motor)
  }
}
