// Sample all levels on the same station instance. Move in the survey
// grid, then ask the production walker and departure picker to resolve
// each point on the active service, including the opposite direction.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {headroom} from './hub-rays.mjs'
import {fixture,close} from './atlas-station.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {railElevation} from '../src/nyc-trackwork.ts'

export const point=(u,v,h=0)=>({u,v,h})
export function pair(line,{o,axis:q=line.axis,from,to,divided},lane=divided?.589:0){
  const k=o.ascent*Math.sign(to-from),x=(o.l+o.r)/2+lane
  return [position(q,(k>0?o.a:o.z)-.825*k,x,from-q.h),
    position(q,(k>0?o.z:o.a)+.825*k,x,to-q.h)]
}

export function crossing(t,id,service,dir){
  const data=fixture(t,id,service,dir)
  const {nyc}=data,{state,view}=nyc.times,{main}=state
  const at=p=>local(main.axis,p)
  const transfer=p=>{
    const q=at(p)
    return nyc.transfer(q.d,q.x,q.height)
  }
  const services=new Map()
  for(const line of state.lines.values()){
    const p=at(position(line.axis,line.st.d,line.axis.x))
    view(p.d,p.x,p.height)
    assert.ok(line.drawn&&line.batch.group.visible,line.id)
    const codes=new Set()
    for(const {deck} of line.ctx){
      for(const x of [deck.left+.787,deck.right-.787]){
        const q=at(position(line.axis,deck.d+1.983,x))
        const choices=nyc.choice(q.d,q.x,q.height)
        if(!choices)continue
        assert.equal(nyc.choice(q.d,q.x,q.height+.228),undefined)
        for(const train of choices.trains){
          if(line!==main)assert.equal(train.link,'to-'+line.st.nyc.id)
          if(!deck.island)assert.equal(train.dir,deck.uptown?-1:1)
          codes.add(train.route.replace(/X$/,''))
        }
      }
    }
    if(line===main)codes.add(service.replace(/X$/,''))
    services.set(line.id,[...codes].sort().join(''))
  }
  const ray=headroom(data)
  function tracks(){
    if(!ray)return
    for(const line of state.lines.values()){
      const c=line.batch.course,{rails}=line.ctx[0].plan
      const half=line.st.edge>1.5?1.482:1.318
      for(const [i,rail] of rails.entries())for(const w of [-half,0,half]){
        let p
        for(let d=-120;d<=120;d+=6){
          const y=line.id==='F21'?railElevation(c,line.st.d+d,i):0
          const q=c.place(line.st.d+d,rail+w,4.299+y)
          const v=new Vector3(q.x,q.y,q.z)
          if(p)ray(p,v,line.id+' train roof '+[d,rail+w])
          p=v
        }
      }
    }
  }
  function path(label,points,reverse=false){
    let p=at(points[0])
    for(const pt of points.slice(1)){
      const target=at(pt)
      const n=Math.ceil(Math.hypot(p.d-target.d,p.x-target.x)/.417)
      const fd=(target.d-p.d)/n,rt=(target.x-p.x)/n
      for(let j=0;j<n;j++){
        const q=nyc.walk(p.d,p.x,fd,rt,p.height)
        const where=label+' at '+JSON.stringify(position(main.axis,p.d,p.x,p.height))
        close(q.d,p.d+fd,where+' along')
        close(q.x,p.x+rt,where+' across')
        ray?.(p,q,label)
        p=q
      }
      close(p.height,target.height,label+' level')
    }
    if(reverse)path(label+' return',points.toReversed())
    return p
  }
  function flights(){
    const counts={}
    for(const line of state.lines.values()){
      let n=0
      for(const q of line.flights){
        const {o,from,to}=q
        if(!o.rise)continue
        const [a,z]=pair(line,q)
        const label=line.id+' '+JSON.stringify(a)
        const reverse=o.motor&&Math.sign(to-from)!==o.motor
        path(label,reverse?[z,a]:[a,z],!o.motor)
        if(q.link)assert.equal(transfer(z),q.link,label)
        const own=q.axis??line.axis
        const d=(o.a+o.z)/2,x=(o.l+o.r)/2+(q.divided?.531:0)
        const p=at(position(own,d,x,(from+to)/2-own.h))
        const {d:along,x:across}=at(position(own,d,x-3))
        const side=nyc.walk(p.d,p.x,along-p.d,across-p.x,p.height)
        const actual=local(own,position(main.axis,side.d,side.x,side.height))
        assert.ok(actual.x>=o.l+.319,label+' side')
        if(q.divided)assert.ok(actual.x>=(o.l+o.r)/2+.271,label+' center divider')
        if(o.motor){
          const next=nyc.walk(p.d,p.x,0,0,p.height,.4)
          close(Math.hypot(next.d-p.d,next.x-p.x),.43*.4,'moving belt')
        }
        n++
      }
      counts[line.id]=n
    }
    return counts
  }
  return {data,services,state,path,tracks,transfer,flights}
}
