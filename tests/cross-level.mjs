// Reuse this trace for both daylight/underground and all-exterior
// interchanges. Each leg starts where the previous one actually ended.
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {local,position} from '../src/scene/hub-plan.ts'

export function crossLevel(t,id,service,dir){
  const data=fixture(t,id,service,dir)
  const {nyc}=data,hub=nyc.times,state=hub.state,main=state.main.axis
  const at=p=>local(main,p)
  const visit=p=>{
    const q=at(p)
    return hub.view(q.d,q.x,q.height)
  }
  for(const line of state.lines.values()){
    visit(position(line.axis,line.st.d,line.axis.x))
    assert.ok(line.drawn,line.id+' built on approach')
  }
  const ray=headroom(data)
  const trace=(label,points)=>{
    let p=at(points[0])
    for(const target of points.slice(1)){
      const goal=at(target)
      const count=Math.ceil(Math.hypot(goal.d-p.d,goal.x-p.x)/.371)
      const forward=(goal.d-p.d)/count,across=(goal.x-p.x)/count
      for(let j=0;j<count;j++){
        const q=nyc.walk(p.d,p.x,forward,across,p.height)
        close(q.d,p.d+forward,label+' blocked d at '+j+' of '+count)
        close(q.x,p.x+across,label+' blocked x at '+j+' of '+count)
        ray?.(p,q,label)
        p=q
      }
      close(p.height,goal.height,label+' landing')
    }
    return p
  }
  const both=(label,points)=>{
    const q=trace(label,points)
    trace(label+' return',points.toReversed())
    return q
  }
  const allFlights=(options={})=>{
    let count=0
    for(const [id,line] of state.lines){
      for(const [i,f] of line.flights.entries()){
        const {o,from,to,axis=line.axis}=f
        if(!o.rise||options.skip?.(line,f))continue
        const k=o.ascent*Math.sign(to-from),x=(o.l+o.r)/2+(f.divided?.49:0)
        const label=id+' stair '+i
        const path=[position(axis,(k>0?o.a:o.z)-k*(options.foot??.608),x,from-axis.h),
          position(axis,(k>0?o.z:o.a)+k*(options.head??.627),x,to-axis.h)]
        if(o.motor){
          if(o.motor*Math.sign(to-from)<0)path.reverse()
          trace(label,path)
          const middle=at(position(axis,(o.a+o.z)/2,x,(from+to)/2-axis.h))
          const q=hub.walk(middle.d,middle.x,middle.height,0,0,.275)
          assert.ok((q.height-middle.height)*o.motor>.027,label+' moving belt')
        }else both(label,path)
        count++
      }
    }
    return count
  }
  return {...data,state,main,at,trace,both,allFlights,visit,ray}
}
