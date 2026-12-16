import test from 'node:test'
import assert from 'node:assert/strict'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {fittedStagger} from '../src/nyc-dimensions.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {counterMark} from '../src/nyc-counter.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position,local,inside} from '../src/scene/hub-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {close} from './atlas-station.mjs'

// One complex per avenue. Each traveler can change direction or change
// between the island and the two sides without crossing a fare line.
const stations=[
  ['128',['1','2','3'],31,['EL214','EL215','EL216'],12],
  ['A28',['A','A2','C','E'],-19,['EL226','EL227','EL228'],10]
]

function geometry(t,id,route,dir,offset,ids,n){
  const walk=crossing(t,id,route,dir)
  const {data,state}=walk,{main}=state
  const {plan,course,stop,nyc,keys}=data
  assert.equal(state.lines.size,1)
  assert.equal(fittedStagger(id),offset)
  assert.equal(plan.decks.length,3)
  assert.equal(plan.rails.length,4)
  for(const {deck} of main.ctx){
    const {u,v}=position(main.axis,deck.d,(deck.left+deck.right)/2)
    close(v,offset*(deck.island?-.5:.5))
    if(!deck.island)assert.equal(deck.uptown,u>0)
  }
  close(counterMark(course,stop),stop.d)
  // A 1 and a 2 stop at different points along Seventh Avenue, even
  // though trains headed the other way use the same two stopping marks.
  const others=parallelRuns(course).flatMap(p=>p.marks.filter(q=>q.id===id&&q.call))
  assert.ok(others.length,route+' has adjacent calls')
  for(const {d,index} of others){
    const rail=plan.rails[index]
    const match=plan.decks.find(q=>Math.abs(q.left-rail-stop.edge)<.02||Math.abs(q.right-rail+stop.edge)<.02)
    assert.ok(match,route+' rail '+rail)
    close(d,match.d)
  }
  const island=main.ctx.find(c=>c.deck.island).deck
  const expected=id==='128'?['2','3']:['A','A2']
  for(const k of [-1,1]){
    const q=local(main.axis,point(k*((island.right-island.left)/2-.842),-offset/2))
    const choices=nyc.choice(q.d,q.x,0)?.trains??[]
    const departures=platformDepartures(course,stop,island,q.x)
    assert.deepEqual(departures.trains.map(c=>[c.route,c.dir]),expected.map(r=>[r,-k]))
    assert.deepEqual(choices.map(c=>[c.route,c.dir]),expected.filter(r=>r!==route).map(r=>[r,-k]))
  }
  assert.ok(keys.has(id==='128'?'penn-irt-PENNSYLVANIA':'penn-ind-street'))
  assert.ok(keys.has(id==='128'?'penn-irt-flight':'penn-ind-garden'))
  if(id==='A28'){
    const panels=new Map()
    data.steps.group.traverse(m=>{
      if(m.material?.name.startsWith('penn-'))panels.set(m.material.name,m)
    })
    for(const item of ['juggling','trapeze','matinee','menagerie','big-top'])
      assert.ok(panels.has('penn-'+item),item)
    for(const item of ['juggling','trapeze'])assert.equal(panels.get('penn-'+item).count,1)
    for(const item of ['matinee','big-top']){
      const mesh=panels.get('penn-'+item)
      assert.ok(mesh.geometry.attributes.position.count>=34&&!mesh.isInstancedMesh)
    }
  }
  assert.deepEqual(walk.flights(),{[id]:n})
  walk.tracks()
  const lifts=hubLifts(state)
  assert.deepEqual(lifts.map(l=>l.spec.code).sort(),ids)
  for(const l of lifts){
    ride(walk,l,true,true)
    ride(walk,l,false,true)
  }
  return walk
}

function landing(state,u,v){
  const {main}=state
  const rows=main.flights.filter(f=>f.o.rise).map(f=>pair(main,f))
  // A divided flight is sampled in a walking lane, 589 mm from its centre rail.
  const entry=rows.find(([p])=>Math.abs(p.u-u)<.63&&Math.abs(p.v-v)<.6)
  assert.ok(entry,'stair '+u+' '+v)
  return entry
}

function cross(walk,local,middle,v,v2=v){
  const {state,path}=walk
  for(const k of [-1,1]){
    const [a,b]=landing(state,local[0]*k,local[1])
    const [d,c]=landing(state,0,middle)
    const edge=state.main.id==='128'?10.94:12.412
    const start=point(k*edge,a.v),foot=point(k*(edge+.455),v,b.h)
    path('crossing '+v+' from '+k,[start,a,b,point(foot.u,b.v,b.h),foot,point(foot.u,v2,b.h),
      point(c.u,v2,c.h),c,d,point(1.711*k,d.v)],true)
  }
}

function accessible(walk){
  const {state,path}=walk
  const seventh=state.main.id==='128'
  const lifts=hubLifts(state).map(l=>liftMouth(l,false)).sort((a,b)=>a.u-b.u)
  const [west,express,east]=lifts
  for(const p of [west,east]){
    const k=Math.sign(p.u),x=k*(seventh?10.4:11.271)
    const y=seventh?11.654:-12.441
    path('paid accessible connection '+k,[p,point(x,p.v,p.h),point(x,y,p.h),
      point(2.583*k,y,p.h),point(2.583*k,express.v,p.h),express],true)
  }
}

for(const [id,routes,offset,lifts,n] of stations)for(const route of routes)for(const dir of [1,-1]){
  test(id+' Penn Station '+route+' direction '+dir+' staggered berths, underpasses and elevators',t=>{
    const walk=geometry(t,id,route,dir,offset,lifts,n)
    const {state,path}=walk
    accessible(walk)
    if(id==='128'){
      cross(walk,[14.75,-61.82],-42.24,-52.66)
      cross(walk,[14.75,76.79],48.98,63.592)
      for(const k of [-1,1]){
        const [a,b]=landing(state,k*14.75,k>0?-7.47:-1.24)
        const [d,c]=landing(state,0,-1.04)
        path('33 Street local to express',[point(k*10.713,a.v),a,b,
          point(10.5*k,b.v,b.h),point(10.5*k,11.614,b.h),point(c.u,11.614,c.h),c,d],true)
      }
      const [up,down]=landing(state,17.585,-7.107)
      path('second R139 stair pair to the crossing',[point(11.45,-9.08),point(up.u,-9.08),
        up,down,point(up.u,5.058,down.h),point(10.5,5.058,down.h),point(10.5,11.614,down.h)],true)
      // The three subpassages are separate. No shortcut through the roadbed.
      for(const v of [-19,40])assert.ok(!state.rooms.some(q=>inside(q,point(0,v,-4.68))))
    }else{
      cross(walk,[16.56,60.58],80.76,70.683,69.473)
      for(const k of [-1,1]){
        const [a,b]=landing(state,k*16.56,k>0?-2.96:1.62)
        const [d,c]=landing(state,0,-29.31)
        path('34 Street local to express',[point(k*12.414,a.v),a,b,
          point(k*10.673,b.v,b.h),point(k*10.673,-14.116,b.h),point(0,-14.116,c.h),c,d],true)
      }
      const [a,b]=landing(state,1.763,-71.53),[d,c]=landing(state,0,-29.31)
      path('33 Street express stair through east passage to 34 Street',[a,b,
        point(8.13,b.v,b.h),point(8.13,-14.116,b.h),point(0,-14.116,b.h),c,d],true)
      for(const p of [point(-16.563,-93.1,-4.86),point(16.563,-93.1,-4.86),point(0,32,-4.86)])
        assert.ok(!state.rooms.some(q=>inside(q,p)))
    }
  })
}
