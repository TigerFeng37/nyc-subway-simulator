import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {local as six,middle,bridge,turn,under,ml,lineAt} from '../src/scene/sixtieth-plan.ts'
import {Vector3} from 'three'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {entriesAt} from '../src/nyc-ridership.ts'

const point=(u,v,h=middle)=>({u,v,h})

function inspect(data){
  const {nyc}=data
  const {state,view}=nyc.times,{main}=state
  assert.equal(state.lines.size,3)
  const hall=hallFlow({batch:main.batch})
  assert.equal(hall.id,'629')
  assert.ok(entriesAt(hall.id,{weekend:false,hour:17})>0)
  const links=new Set(),exposed=new Set()
  for(const line of state.lines.values()){
    const {axis}=line
    const loc=local(main.axis,position(axis,line.st.d,axis.x))
    view(loc.d,loc.x,loc.height)
    assert.ok(line.drawn&&line.batch.group.visible,line.id)
    const routes=new Set()
    for(const {deck} of line.ctx){
      for(const x of [deck.left+.865,deck.right-.865]){
        const at=local(main.axis,position(axis,deck.d+2.21,x))
        const choices=nyc.choice(at.d,at.x,at.height)
        if(!choices)continue
        if(line!==main)assert.equal(choices.where,'track')
        assert.equal(nyc.choice(at.d,at.x,at.height+.232),undefined)
        for(const train of choices.trains){
          if(line!==main)assert.equal(train.link,'to-'+line.st.nyc.id)
          if(line.st.nyc.id==='629')assert.equal(train.dir,deck.uptown?-1:1)
          routes.add(train.route.replace(/X$/,''))
        }
      }
    }
    if(line===main)routes.add(main.batch.course.line.code.slice(3).replace(/X$/,''))
    assert.deepEqual(routes,new Set(axis.h===six?'6':axis.h===0?'45':'NRW'))
    for(const q of line.flights)if(q.link)links.add(q.link)
    for(const q of line.ctx[0].openings)if(q.motor)exposed.add(q)
    assert.equal(line.flights.length,axis.h===six?6:axis.h===0?8:9)
  }
  assert.deepEqual(links,new Set(['629-4','629-6','R11']))
  const train=lineAt(state,bridge)
  const wells=train.flights.filter(q=>q.to===middle)
  for(const [i,{o}] of wells.entries())close(o.r-o.l,ml[i],'transfer width')
  assert.equal(exposed.size,9)
}

function tracks(data,ray){
  if(!ray)return
  const {state}=data.nyc.times
  for(const line of state.lines.values()){
    const c=line.batch.course,{rails}=line.ctx[0].plan
    const half=line.axis.h===bridge?1.482:1.318
    for(const rail of rails)for(const w of [-half,0,half]){
      let p
      for(let d=-120;d<=120;d+=6){
        const q=c.place(line.st.d+d,rail+w,4.299)
        const v=new Vector3(q.x,q.y,q.z)
        if(p)ray(p,v,line.id+' train roof '+[d,rail+w])
        p=v
      }
    }
  }
}

function walk(data){
  const {nyc}=data,{state}=nyc.times,{main:{axis}}=state
  const ray=headroom(data)
  tracks(data,ray)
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
      const arrival=path(label,o.motor===-1?[z,a]:[a,z],!o.motor)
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
        close(Math.hypot(next.d-p.d,next.x-p.x),.43*.4,'moving belt')
      }
    }
  }


  const top=lineAt(state,six),bottom=lineAt(state,0),train=lineAt(state,bridge)
  const bySide=(line,u,to)=>line.flights.filter(q=>q.to===to&&q.ctx.deck.uptown===u)
  const underEnds=[]
  for(const north of [false,true]){
    const k=north?1:-1
    const [cross]=bySide(top,north,under)
    underEnds.push(pair(top,cross))
    const [a,z]=pair(train,train.flights[north?2:1])
    const [south,far]=bySide(top,north,turn)
    for(const q of [south,far]){
      const [b,y]=pair(top,q)
      path('upper turn '+[k,b.v],[a,z,point(z.u,y.v,turn),y,b],true)
    }
    const [p,q]=pair(train,train.flights[north?5:3])
    const express=bySide(bottom,north,middle)
    for(const flight of express){
      const [a,z]=pair(bottom,flight)
      // Walk around the eastern end of ML4 before heading north.
      const aisle=k===1?9.236:z.u
      path('BMT to express '+[k,a.v],[p,q,point(aisle,q.v),point(aisle,z.v),z,a],true)
    }
    const lift=bySide(bottom,north,six).find(q=>q.from===middle)
    const [foot,head]=pair(bottom,lift)
    const [bt,st]=pair(bottom,express[0])
    path('express via intermediate '+k,[bt,st,point(k*4.711,st.v),point(k*4.711,foot.v),foot,head])
  }
  const [[a,w],[b,e]]=underEnds
  path('independent 59 Street crossunder',[a,w,point(w.u,-72.271,under),point(e.u,-72.271,under),e,b],true)
  const origin=local(axis,point(0,-72.271,under))
  assert.equal(nyc.transfer(origin.d,origin.x,origin.height),undefined)
  const [foot,head]=pair(train,train.flights[0])
  path('ES215 to downtown local',[foot,head,point(head.u,28.113,six),point(-5.453,28.113,six)])
}

for(const [id,route] of [['629','6'],['629','4'],['R11','R']])for(const dir of [1,-1]){
  test('60 Street linked levels '+route+' dir '+dir,t=>{
    const data=fixture(t,id,route,dir)
    inspect(data)
    walk(data)
    data.nyc.times.reset()
    assert.ok(data.batch.group.visible)
  })
}
