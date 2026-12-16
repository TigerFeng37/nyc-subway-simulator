import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {junctionPlan,branchOffset} from '../src/nyc-junctions.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {trackSection} from '../src/scene/way.ts'

function check(c,kit,d,at){
  const b=trackSection(c,kit,d-3,d+3)
  try{
    b.group.updateMatrixWorld(true)
    const rails=b.group.children.filter(q=>q.material.name==='chrome')
    const row=trackOffsets(c,d)
    const x=at(row)
    for(const k of [-1,1]){
      const p=b.coord(d,x+k*(c.line.train.gauge+.068)/2,.311)
      const ray=new Raycaster(p,new Vector3(0,-1,0),0,.367)
      assert.ok(ray.intersectObjects(rails).length>0,'missing turnout rail at '+[d,x,k])
    }
  }finally{b.dispose()}
}

for(const route of ['6','6X'])for(const dir of [1,-1])test('Pelham points · '+route+' '+dir,t=>{
  const c=course(route,dir),kit=mockKit(t)
  const points=stationPoints(c)
  for(const [id,n] of [['619',4],['613',4],['608',route==='6'?4:3],['601',3]]){
    const list=points.filter(q=>q.id===id)
    assert.equal(list.length,n,id)
    for(const q of list){
      const d=(q.a+q.z)/2
      check(c,kit,d,row=>row[q.i]+(row[q.j]-row[q.i])*pointProgress(q,d))
    }
  }
  const merges=junctionPlan(c).arms.filter(q=>q.stop.nyc.id==='619'||q.stop.nyc.id==='601')
  assert.equal(merges.length,2)
  for(const q of merges){
    const d=(q.a+q.z)/2,st=q.stop
    assert.equal(q.kind,'merge')
    assert.equal(trackOffsets(c,q.cut-.01*q.into).length,2)
    assert.equal(trackOffsets(c,q.cut+.01*q.into).length,3)
    assert.ok(Math.abs(oppositeOffset(c,q.cut-.001)-oppositeOffset(c,q.cut+.001))<.001)
    check(c,kit,d,row=>branchOffset(q,d,row))
    if(st.nyc.id==='619'){
      assert.equal(q.index,route==='6X'?0:1)
      assert.equal(q.target,route==='6X'?1:dir>0?2:0)
    }else assert.equal(q.target,dir>0?0:2)
  }
  const inbound=crossovers(c)
  assert.equal(inbound.length,route==='6'?0:1)
  if(inbound.length){
    const q=inbound[0],park=c.scenery.find(s=>s.nyc.id==='608')
    const d=(q.a+q.z)/2
    assert.ok(Math.abs((park.d-d)*dir-(dir>0?260.69:311.675))<.01)
    check(c,kit,d,()=>0)
  }
  const end=terminalPlan(c).ends.find(q=>q.id==='601')
  assert.equal(end.crossings.length,1)
  assert.deepEqual(end.crossings.map(q=>[q.i,q.j,q.single]),[[2,0,true]])
})
