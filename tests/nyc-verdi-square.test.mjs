import assert from 'node:assert/strict'
import test from 'node:test'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {plaza,rise} from '../src/scene/verdi-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const street=(u,v)=>point(u,v,rise)
function walks(exam){
  const {path,state,services,data}=exam
  assert.deepEqual(Object.fromEntries(services),{'123':'123'})
  assert.deepEqual(exam.flights(),{'123':9})
  const {main}=state
  const site=districtOrigins(data.course).find(o=>o.site.site==='313')
  const {u,v,angle}=site.site.tracks['123']
  const at=state.frame(plaza,0)
  assert.ok(Math.abs(at.x-(site.x+site.site.x+u))<.005)
  assert.ok(Math.abs(at.z-(site.z+site.site.z-v))<.005)
  assert.ok(Math.abs(at.y-site.site.street)<.005)
  // Even with the opposite stopping point and bearing, every opening
  // fits inside the actual hole in the district pavement.
  for(const {o} of main.flights)for(const x of [o.l,o.r]){
    const head=o.ascent>0?o.z:o.a,back=o.exposed?head-o.ascent*o.exposed:o.ascent>0?o.a:o.z
    for(const d of [head,back]){
      const p=data.course.place(d,x),dx=p.x-at.x,dz=p.z-at.z
      const t=dx*Math.sin(angle)-dz*Math.cos(angle)
      const cross=dx*Math.cos(angle)+dz*Math.sin(angle)
      assert.ok(site.site.trenches.some(([,a,z,w])=>t>a&&t<z&&Math.abs(cross)<w))
    }
  }
  const cars=hubLifts(state)
  assert.deepEqual(cars.map(q=>q.spec.code),['EL239','EL240'])
  for(const key of ['field','carpet','extension'])assert.ok(data.keys.has('verdi-'+key))
  assert.equal(state.rooms.length,2)
  const lanes=hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes
  assert.equal(lanes.filter(q=>q.a<0).length,2)
  assert.equal(lanes.filter(q=>q.a>0).length,2)
  const groups=[]
  for(const up of [true,false]){
    const s=up?1:-1
    const deck=main.ctx.find(q=>q.deck.uptown===up).deck
    const center=position(main.axis,deck.d,main.axis.x).v
    assert.equal(center,-s*10.75)
    const flights=main.flights.filter(q=>q.ctx.deck.uptown===up&&q.o.rise).map(q=>pair(main,q))
    const old=flights.filter(([a])=>a.v<10),recent=flights.filter(([a])=>a.v>10)
    assert.equal(old.length,up?3:2)
    assert.equal(recent.length,2)
    groups.push({old,recent})
    for(const edge of [3.987*s,7.917*s]){
      path('through route beside the train',[point(edge,center-81),point(edge,center+81)],true)
      for(const [a,z] of flights){
        // On the staggered downtown island turn around the adjacent
        // red column before entering each stair in the north bank.
        const d=up||a.v<10?a.v:a.v<32?28.291:39.088
        path('platform to crossover',[point(edge,d),point(a.u,d),a,z,street(0,z.v)],true)
      }
      const lift=liftMouth(cars[up?0:1])
      path('platform to car',[point(edge,lift.v),lift],true)
    }
  }
  const [east,west]=groups
  for(const key of ['old','recent']){
    for(const a of east[key])for(const z of west[key]){
      path('island to island via '+key,[...a,street(0,a[1].v),street(0,z[1].v),...z.toReversed()],true)
    }
    const [a,z]=key==='old'?[-14.789,-4.504]:[36.96,54.56]
    path('paid aisle to both banks',[street(0,a),street(0,z)],true)
    for(const [v,k] of [[a,-1],[z,1]]){
      const p=local(main.axis,street(0,v))
      const blocked=data.nyc.walk(p.d,p.x,main.axis.c*4*k,0,rise)
      const q=position(main.axis,blocked.d,blocked.x,blocked.height)
      assert.ok(Math.abs(v-q.v)<.57,'stay behind control')
    }
  }
  const [a,z]=cars.map(lift=>liftMouth(lift,true))
  path('accessible crossover',[a,street(0,a.v),street(0,z.v),z],true)
  for(const v of [-10,46]){
    const sample=h=>state.daylight(point(0,v,h))
    assert.deepEqual(sample(0),{sky:0,outside:0})
    assert.equal(sample(rise).sky,1)
    assert.ok(sample(rise).outside>sample(2).outside)
    assert.ok(sample(2).outside>0&&sample(2).sky<1)
  }
}

for(const service of ['1','2','3'])for(const dir of [-1,1]){
  test('72 St via '+service+' '+dir+' has two walkable houses and both elevators',t=>{
    const exam=crossing(t,'123',service,dir)
    for(const lift of hubLifts(exam.state))for(const top of [false,true])ride(exam,lift,top,service==='1')
    walks(exam)
    exam.tracks()
  })
}
