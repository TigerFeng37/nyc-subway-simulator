import assert from 'node:assert/strict'
import test from 'node:test'
import {local,position} from '../src/scene/hub-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {cross,hall,south} from '../src/scene/lincoln-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'

function fittings(data,lc){
  const instances={}
  for(const group of [data.batch.group,data.steps.group])group.traverse(q=>{
    if(!q.isInstancedMesh)return
    const k=q.material.name
    instances[k]=(instances[k]??0)+q.count
  })
  const count=str=>Object.keys(instances).filter(k=>k.includes(str)).reduce((n,k)=>n+instances[k],0)
  const number=lc?'66':'50'
  for(const name of ['tablet','seal'])for(const era of ['','-later']){
    assert.ok(instances['lincoln-'+name+'-'+number+era],name+era)
  }
  assert.equal(count('lincoln-performance-'),lc?22:0)
  assert.equal(count('lincoln-curtain-'),lc?0:4)
  assert.equal(count('lincoln-elevator-'),lc?2:0)
  assert.equal(count('nyc-help-controls'),lc?7:5)
  assert.equal(count('verdi-vendor'),lc?3:2)
  assert.equal(count('verdi-rotor'),lc?2:0)
  assert.equal(count('verdi-tap'),lc?15+3+2:18)
  assert.equal(count('lincoln-egress-true'),lc?3:0)
  assert.equal(count('-clock'),lc?11:10)
  if(lc){
    for(const code of ['EL237','EL238'])assert.ok(instances['lincoln-elevator-'+code])
    assert.ok(instances['lincoln-underpass-east'])
    assert.ok(instances['lincoln-geffen'])
  }else{
    assert.equal(count('lincoln-lintel-50 St • NE corner'),2)
    assert.equal(count('lincoln-lintel-50 St • SE corner'),1)
    assert.equal(count('lincoln-lintel-50 St toward 7 Av'),1)
    assert.ok(instances['lincoln-arcade'])
  }
}

function concourse(exam,q){
  const {state:{main},path,data}=exam
  const s=q.up?1:-1,at=(d,x=0)=>position(q.axis,d,x)
  // Pass through the entire opening, check both ends of the bank, and
  // then make sure the fare line remains a real collision barrier.
  const x=q.loc==='south'?-1.537:0
  const v=at(0,x).v
  path('platform to '+q.loc,[point(s*9.813,v),at(q.gate-1.063,x)],true)
  path('control aisle',[at(.98,-q.w/2+.739),at(.98,q.w/2-.739)],true)
  const p=local(main.axis,at(q.gate-1.063,x))
  const blocked=data.nyc.walk(p.d,p.x,0,s*main.axis.c*4,0)
  const target=local(q.axis,position(main.axis,blocked.d,blocked.x))
  assert.ok(target.d<q.gate-.876&&target.d>q.gate-1.0631)
}

function underpass(exam){
  const {path,state:{main}}=exam
  concourse(exam,south(main))
  for(const lane of [-.712,.673]){
    const stairs=s=>{
      const side=main.flights.filter(f=>f.ctx.deck.uptown===(s===1))
      const [top,turn]=pair(main,side.find(f=>!f.from),lane*s)
      const [elbow,bottom]=pair(main,side.find(f=>f.from<0),lane)
      const angle=point(top.u,elbow.v,turn.h)
      const mid=point(top.u,cross.top-2.054)
      return [point(9.813*s,mid.v),mid,top,turn,angle,elbow,bottom]
    }
    const east=stairs(1),west=stairs(-1)
    path('65 St paid crossover',[...east,...west.toReversed()],true)
    const end=south(main)
    const from=west[1],to=position(end.axis,end.gate-1.078,1.49)
    path('underpass to Lincoln Center entrance',[from,point(from.u,to.v),to],true)
  }
}

for(const [id,name] of [['124','66 St–Lincoln Center'],['126','50 St–Broadway']]){
  for(const dir of [-1,1])test(name+' on the 1 '+dir+' serves both local sides',t=>{
    const exam=crossing(t,id,'1',dir)
    const {data,path,state:{main},services}=exam
    const lc=id==='124'
    fittings(data,lc)
    assert.deepEqual(Object.fromEntries(services),{[id]:'1'})
    assert.equal(data.plan.rails.length,4)
    assert.equal(main.ctx.length,2)
    assert.deepEqual(exam.flights(),{[id]:lc?4:0})
    const lanes=hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes
    assert.equal(lanes.length,lc?5:2)
    for(const q of lanes){
      const {axis,a,z,x}=q
      path('pedestrian aisle',[position(axis,a,x),position(axis,z,x)],true)
    }
    for(const c of main.ctx){
      const s=c.deck.uptown?1:-1
      assert.equal(c.deck.island,false)
      const edge=c.deck.inward>0?c.deck.left:c.deck.right
      assert.ok(Math.abs(position(main.axis,c.deck.d,edge).u-s*7.249)<.001)
      path('full local platform',[point(s*9.813,-77),point(s*9.813,77)],true)
      const q=hall(main,c)
      concourse(exam,q)
      const p=local(main.axis,point(s*9.813,q.axis.v))
      const stop=data.nyc.walk(p.d,p.x,0,-s*main.axis.c*22,0)
      const result=position(main.axis,stop.d,stop.x)
      assert.ok(s*result.u>=7.649)
      assert.equal(result.h,0)
    }
    if(lc)underpass(exam)
    else assert.equal(exam.state.rooms.length,2)
    exam.tracks()
  })
}
