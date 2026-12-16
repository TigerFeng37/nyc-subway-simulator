import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride} from './paid-lift.mjs'

for(const route of ['A','A2'])for(const dir of [1,-1])test('A57 street-level station house '+route+' '+dir,t=>{
  const visit=crossing(t,'A57',route,dir)
  const {state,data}=visit,{main}=state
  assert.equal(data.plan.rails.length,2)
  assert.equal(inspectCrossing(data).check(),6)
  assert.equal(visit.flights().A57,3)
  visit.tracks()
  for(const stair of main.flights){
    const [foot,head]=pair(main,stair)
    assert.equal(head.h,4.421)
    for(const x of [-2.733,2.733])
      visit.path('Grant Av entrance',[foot,head,point(x,head.v,head.h),point(x,37.855,head.h)],true)
  }
  const totals={}
  for(const root of [data.steps,data.batch])root.group.traverse(m=>{
    const key=m.material?.name
    if(m.count)totals[key]=(totals[key]??0)+m.count
  })
  assert.deepEqual([totals['bergen-tap'],totals['verdi-vendor'],totals['nyc-help-controls']],[4,1,4])
})

const layout={
  // stairs, tripod, high entry, high exit, wide, vendors, Help Points
  A59:[4,3,2,2,1,2,6],A60:[2,3,0,0,0,1,4],
  A61:[4,6,3,2,3,3,10],
  A63:[4,3,2,0,0,1,4],A64:[4,3,2,2,1,2,4]
}
function inventory(data){
  const n={}
  for(const root of [data.steps,data.batch])root.group.traverse(m=>{
    const key=m.material?.name
    if(m.count)n[key]=(n[key]??0)+m.count
  })
  const high=n['bergen-heet']??0,exit=n['bergen-hxt']??0,wide=n['culver-autogate']??0
  return [n['bergen-tap']-high-wide,high,exit,wide/2,n['verdi-vendor'],n['nyc-help-controls']]
}
for(const [id,[n,...equip]] of Object.entries(layout))for(const dir of [1,-1]){
  for(const route of id>'A61'?['A2']:['A','A2'])test(id+' Liberty Avenue crossings '+route+' '+dir,t=>{
    const visit=crossing(t,id,route,dir)
    const {state,data}=visit,{main}=state
    assert.equal(data.plan.rails.length,3)
    assert.equal(inspectCrossing(data).check(),n*2)
    assert.equal(visit.flights()[id],n)
    visit.tracks()
    for(const k of n===4?[1,-1]:[-1]){
      const [[a,b],[d,e]]=main.flights.filter(q=>q.o.rise)
        .map(q=>pair(main,q)).filter(([p])=>p.v*k>0)
      const v=b.v+k*3.695
      visit.path('under Liberty Avenue',[a,b,point(b.u,v,b.h),point(e.u,v,e.h),e,d],true)
    }
    assert.deepEqual(inventory(data),equip)
    if(id==='A61'){
      const lifts=hubLifts(state).sort((a,b)=>a.spec.axis.u-b.spec.axis.u)
      assert.deepEqual(lifts.map(car=>car.spec.code),['EL488','EL487'])
      const mid=86.51
      for(const car of lifts){
        const a=liftMouth(car,true),b=liftMouth(car),s=Math.sign(a.u)
        const step=point(7.431*s,83.458)
        visit.path('upper landing',[step,point(a.u,step.v),a],true)
        ride(visit,car,true,true)
        ride(visit,car,false,true)
        visit.path('porch',[b,point(s*9.943,b.v,b.h),point(s*9.943,mid,b.h),point(0,mid,b.h)],true)
      }
    }
  })
}

for(const dir of [1,-1])test('A65 three doors and extension past bumpers '+dir,t=>{
  const visit=crossing(t,'A65','A2',dir)
  const {state,data}=visit,{main}=state
  assert.equal(inspectCrossing(data).check(),4)
  assert.equal(visit.flights().A65,2)
  visit.tracks()
  const [lift]=hubLifts(state)
  assert.equal(lift.spec.code,'EL463')
  const a=liftMouth(lift,true),b=liftMouth(lift)
  const [[top,foot],[west,gate]]=main.flights.filter(q=>q.o.rise).map(q=>pair(main,q))
  for(const s of [-1,1]){
    visit.path('around doors to EL463',[point(s*2.058,-81.117),point(s*2.058,-95.332),point(s*1.891,-96.122),point(s*1.654,-97.334),point(0,-98.738),a],true)
    visit.path('east house',[foot,point(s*2.012,foot.v,foot.h),point(s*2.012,b.v,b.h),b],true)
  }
  visit.path('through center door',[point(0,-82.92),top,foot],true)
  visit.path('116 Street',[west,gate,point(0,86.266,gate.h)],true)
  ride(visit,lift,true,true)
  ride(visit,lift,false,true)
  assert.deepEqual(inventory(data),[8,0,0,1,3,5])
})
