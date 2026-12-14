import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {services,pacific,lower,arena,brightonAxis,fourthAxis,lowerRamp,upperRamp,ml,r1,r2} from '../src/scene/atlantic-plan.ts'
import {mlEnd} from '../src/scene/atlantic-arena.ts'

const point=(u,v,h=lower)=>({u,v,h})
const west=(d,x)=>position(fourthAxis(pacific),d,x)
const east=(d,x)=>position(brightonAxis(lower),d,x)
const groups={'235':'2345',R31:'DNR',D24:'BQ'}
const counts={'235':13,R31:6,D24:10}
const shafts={'235':['EL304','EL305','EL306'],R31:['EL302','EL303'],D24:['EL307']}

function inspect(data){
  const {nyc}=data
  const {state,view}=nyc.times
  assert.equal(state.lines.size,3)
  const {main}=state
  assert.equal([...state.lines.values()].filter(q=>q.batch.group.visible).length,1)
  for(const line of state.lines.values()){
    const {id,axis}=line
    const loc=local(main.axis,position(axis,line.st.d,axis.x))
    view(loc.d,loc.x,loc.height)
    assert.ok(line.drawn&&line.batch.group.visible,id)
    const routes=new Set()
    for(const {deck} of line.ctx){
      for(const x of [deck.left+.845,deck.right-.845]){
        const at=local(main.axis,position(axis,deck.d+2.12,x))
        const choices=nyc.choice(at.d,at.x,at.height)
        if(!choices)continue
        if(line!==main)assert.equal(choices.where,'track')
        assert.equal(nyc.choice(at.d,at.x,at.height+.23),undefined)
        for(const train of choices.trains){
          if(line!==main)assert.equal(train.link,'to-'+id)
          if(id==='235')assert.equal('45'.includes(train.route),deck.island)
          if(!deck.island||id==='R31')assert.equal(train.dir,deck.uptown?-1:1)
          routes.add(train.route)
        }
      }
    }
    if(line===main)routes.add(services[main.id])
    assert.deepEqual(routes,new Set(groups[id]))
    assert.equal(line.flights.filter(q=>q.o.rise).length,counts[id])
    assert.deepEqual(line.flights.flatMap(q=>q.lift?[q.lift]:[]).sort(),shafts[id])
  }
  const ramps=state.lines.get('235').flights.filter(q=>q.o.ramp&&q.to===arena)
  assert.equal(ramps.length,2)
  for(const q of ramps)close(q.o.r-q.o.l,q.from===0?r1:r2)
  const mlFlight=state.lines.get('D24').flights.find(q=>q.to===arena)
  close(mlFlight.o.r-mlFlight.o.l,ml)
  const north=state.lines.get('D24').flights.filter(q=>!q.axis&&
    position(state.lines.get('D24').axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2).v>13)
  assert.equal(north.length,2)
  assert.ok(north.every(q=>!q.link),'Hanson Place stairs have no transfer')
}

function walk(data){
  const {nyc}=data,{state}=nyc.times,{main:{axis}}=state
  const ray=headroom(data)
  function path(label,points,reverse=false){
    let p=local(axis,points[0])
    for(const pt of points.slice(1)){
      const target=local(axis,pt)
      const n=Math.ceil(Math.hypot(p.d-target.d,p.x-target.x)/.46)
      const fd=(target.d-p.d)/n,rt=(target.x-p.x)/n
      for(let j=0;j<n;j++){
        const q=nyc.walk(p.d,p.x,fd,rt,p.height)
        const where=label+' at '+JSON.stringify(position(axis,p.d,p.x,p.height))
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
  function pair(line,{o,axis:q=line.axis,from,to,divided}){
    const k=o.ascent*Math.sign(to-from),x=(o.l+o.r)/2+(divided?.58:0)
    return [position(q,(k>0?o.a:o.z)-.825*k,x,from-q.h),
      position(q,(k>0?o.z:o.a)+.825*k,x,to-q.h)]
  }
  for(const line of state.lines.values()){
    for(const q of line.flights){
      const {o,from,to}=q
      if(!o.rise)continue
      const [a,z]=pair(line,q)
      const label=line.id+' '+JSON.stringify(a)
      const arrival=path(label,[a,z],!o.motor)
      if(q.link)assert.equal(nyc.transfer(arrival.d,arrival.x,arrival.height),q.link)
      const own=q.axis??line.axis
      const d=(o.a+o.z)/2,x=(o.l+o.r)/2+(q.divided?.531:0)
      const p=local(axis,position(own,d,x,(from+to)/2-own.h))
      const {d:along,x:across}=local(axis,position(own,d,x-3))
      const side=nyc.walk(p.d,p.x,along-p.d,across-p.x,p.height)
      const actual=local(own,position(axis,side.d,side.x,side.height))
      assert.ok(actual.x>=o.l+.319,label+' side')
      if(q.divided)assert.ok(actual.x>=(o.l+o.r)/2+.271,label+' center divider')
      if(o.motor){
        const next=nyc.walk(p.d,p.x,0,0,p.height,.4)
        close(Math.hypot(next.d-p.d,next.x-p.x),.43*.4,'ES310 belt')
      }
    }
  }
  // Cross the complete 4th Avenue and Brighton link without changing
  // the active route. The low and high thresholds use different grids.
  path('Pacific to Brighton',[
    west(69.283,-6.529),west(69.283,-1.39),west(86.191,-1.39),
    point(-37.212,10.956,pacific),point(-34.788,10.956,pacific),
    point(-23.84,10.956),point(-21.857,15.627),
    point(4.19,15.627),point(4.19,-1.45),point(23.936,-1.45),
    east(17.582,-5.516),east(17.582,-4.342),east(12.531,-4.342),east(12.531,0)
  ],true)
  path('Pacific ramp onto Brooklyn local',[
    point(-37.212,10.956,pacific),point(-37.212,15.14,pacific),point(-24.168,15.14,pacific),
    point(-13.007,15.14,0)
  ],true)
  const southern=position(brightonAxis(arena),mlEnd-.865,.58)
  const stairs=[point(.58,-63.763,0),point(.58,-77.52),point(lowerRamp,-77.52),
    point(lowerRamp,-118.351,arena),point(28.458,-118.351,arena),southern,
    east(-75.261,.58),east(-75.261,2.452),east(-48.724,2.452),east(-48.724,0)]
  path('express via arena underpass',stairs,true)
  path('Manhattan local via arena ramp',[
    point(13.55,-69.421,0),point(upperRamp,-69.421,0),
    point(upperRamp,-118.351,arena),...stairs.slice(4)
  ],true)
}

for(const [id,route] of Object.entries(services))for(const dir of [1,-1]){
  test('Atlantic Avenue transfers from '+id+' dir '+dir,t=>{
    const data=fixture(t,id,route,dir)
    inspect(data)
    walk(data)
    data.nyc.times.reset()
    assert.ok(data.batch.group.visible)
  })
}
