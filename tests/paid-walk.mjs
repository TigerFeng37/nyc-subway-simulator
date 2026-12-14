// Exercise the walker's own movement, world transforms and signed
// landings. ATLAS_RAYS adds true mesh clearance along the entire walk.
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {headroom} from './hub-rays.mjs'
const short=n=>Math.round(n*100)/100
const coord=p=>[p.u,p.v,p.h].map(short).join(' ')

export function inspectCrossing(data){
  const {nyc}=data
  const {state}=nyc.times
  const {main,lines}=state,axis=main.axis
  for(const line of lines.values()){
    const p=local(axis,position(line.axis,line.axis.d,line.axis.x))
    nyc.times.view(p.d,p.x,p.height)
    assert.ok(line.drawn&&line.batch.group.visible)
  }
  const ray=headroom(data)
  function path(points,label='hall'){
    let p=local(axis,points[0])
    for(const pt of points.slice(1)){
      const z=local(axis,pt)
      const n=Math.ceil(Math.hypot(z.d-p.d,z.x-p.x)/.34)
      const dd=(z.d-p.d)/n,dx=(z.x-p.x)/n
      for(let i=0;i<n;i++){
        const q=nyc.walk(p.d,p.x,dd,dx,p.height,0)
        const at=coord(position(axis,p.d,p.x,p.height))
        if(Math.max(Math.abs(q.d-p.d-dd),Math.abs(q.x-p.x-dx))>.002)
          assert.fail(label+' blocked at '+at+' toward '+coord(pt))
        ray?.(p,q,label+' near '+at)
        p=q
      }
      if(Math.abs(p.height-z.height)>.01)assert.fail(label+' wrong floor '+coord(position(axis,p.d,p.x,p.height))+' expected '+coord(pt))
    }
    return p
  }
  function ends(line,q,pad=.816){
    const {o,axis:r=line.axis,from,to,divided}=q
    const k=o.ascent*Math.sign(to-from)
    const x=(o.l+o.r)/2+(divided?.572:0)
    const a=position(r,(k>0?o.a:o.z)-pad*k,x,from-r.h)
    const z=position(r,(k>0?o.z:o.a)+pad*k,x,to-r.h)
    return [a,z]
  }
  function check(){
    const errors=[]
    let count=0
    for(const line of lines.values())for(const q of line.flights){
      const {o}=q
      if(!o.rise)continue
      const [a,z]=ends(line,q)
      for(const k of o.motor?[o.motor]:[1,-1])try{
        const forward=k>0
        const label=line.id+' '+coord(a)+' to '+coord(z)+(forward?'':' return')
        const arrival=path(forward?[a,z]:[z,a],label)
        if(q.link&&forward)assert.equal(nyc.transfer(arrival.d,arrival.x,arrival.height),q.link,label)
        count++
      }catch(e){errors.push(e.message)}
    }
    assert.ok(!errors.length,count+' walks passed, '+errors.length+' failed\n'+errors.join('\n'))
    return count
  }
  return {state,path,ends,check}
}
