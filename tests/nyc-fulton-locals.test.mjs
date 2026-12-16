import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {position,inside} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'

const split=['A43','A44','A47']
for(const id of split)for(const dir of [1,-1])test(id+' Fulton local fare limits and edge path '+dir,t=>{
  const visit=crossing(t,id,'C',dir)
  const {main,rooms}=visit.state,{course,stop,plan}=visit.data
  assert.equal(plan.rails.length,4)
  assert.equal(main.ctx.length,2)
  assert.equal(main.flights.length,id==='A43'?9:0)
  assert.equal(inspectCrossing(visit.data).check(),id==='A43'?18:0)
  visit.tracks()
  visit.flights()
  for(const ctx of main.ctx){
    const {deck}=ctx,s=deck.uptown?1:-1
    const rail=deck.inward>0?deck.left:deck.right
    const choice=platformDepartures(course,stop,deck,rail+.797*deck.inward)
    assert.ok(choice.trains.some(q=>q.route==='C'&&q.dir===-s))
    const mid=position(main.axis,deck.d,rail)
    const aisle=mid.u+.917*s
    const p=v=>point(aisle,mid.v+v)
    visit.path('Clear edge '+s,[p(-90),p(90)],true)
    if(id==='A43'){
      const links=main.flights.filter(q=>q.ctx===ctx)
      assert.equal(links.length,s>0?5:4)
      for(const q of links){
        const [a,z]=pair(main,q)
        const land=v=>point(s*6.871,v,z.h)
        visit.path('Split gallery',[p(a.v),a,z,land(z.v),land(0)],true)
        assert.ok(!rooms.some(room=>inside(room,point(0,z.v,z.h))))
      }
    }else{
      const back=mid.u+s*(deck.right-deck.left)
      const ends=id==='A44'?s>0?[96.876,-92.825]:[90.942,-95.478]:[s>0?5.092:2.123]
      for(const d of ends){
        const front=offset=>point(back+s*offset,mid.v+d)
        visit.path('Platform control',[p(d),front(2.186)],true)
        assert.ok(!rooms.some(r=>inside(r,front(3.894))))
      }
    }
  }
})

for(const id of ['A49','A50'])for(const dir of [1,-1])test(id+' maroon locals and closed stairs '+dir,t=>{
  const visit=crossing(t,id,'C',dir)
  const {main,rooms}=visit.state,{plan}=visit.data,ralph=id==='A49'
  assert.equal(plan.rails.length,4)
  assert.equal(inspectCrossing(visit.data).check(),ralph?12:4)
  visit.flights()
  visit.tracks()
  const left=main.flights.filter(q=>q.ctx.deck.uptown)
  const right=main.flights.filter(q=>!q.ctx.deck.uptown)
  assert.equal(left.length,ralph?3:1)
  assert.equal(left.length,right.length)
  for(const [i,q] of left.entries()){
    const [a,x]=pair(main,q),[e,y]=pair(main,right[i])
    visit.path('Ralph and Boyland crossover',[a,x,y,e],true)
    visit.path('To fare control',[x,point(0,x.v,x.h),point(0,ralph?51.733:110.756,x.h)],true)
  }
  if(ralph){
    assert.equal(main.ctx[0].openings.filter(q=>q.entry===false).length,2)
    for(const u of [-9.447,0,9.447])assert.ok(!rooms.some(q=>inside(q,point(u,-47.244,4.264))))
  }
  for(const {deck} of main.ctx){
    const sign=deck.uptown?1:-1
    const mid=position(main.axis,deck.d,deck.inward>0?deck.left:deck.right)
    const lane=mid.u+sign*.886
    visit.path('Old terminal platform edge',[point(lane,-91),point(lane,91)],true)
    if(!ralph){
      const x=mid.u+sign*(deck.right-deck.left)
      visit.path('Rockaway Avenue',[point(lane,-89.306),point(x+sign*2.113,-89.306)],true)
    }
  }
})

for(const id of ['A52','A53','A54'])for(const dir of [1,-1])test(id+' Pitkin Avenue stair recesses '+dir,t=>{
  const visit=crossing(t,id,'C',dir)
  const {main}=visit.state,{plan}=visit.data
  assert.equal(plan.rails.length,4)
  assert.equal(inspectCrossing(visit.data).check(),id==='A52'?8:4)
  visit.flights()
  visit.tracks()
  for(const {deck} of main.ctx){
    const s=deck.uptown?1:-1
    const edge=position(main.axis,deck.d,deck.inward>0?deck.left:deck.right)
    const along=v=>point(edge.u+s*.921,v)
    visit.path('Pitkin edge aisle',[along(-89),along(89)],true)
    for(const q of main.flights.filter(q=>q.ctx.deck===deck)){
      const [a,z]=pair(main,q)
      assert.ok(Math.abs(a.u)>Math.abs(edge.u)+deck.right-deck.left)
      visit.path('Recess to turnstiles',[along(a.v),a,z,point(0,z.v,z.h)],true)
    }
  }
})
