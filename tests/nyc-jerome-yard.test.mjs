import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {jeromeJunction,jeromeLevel,jeromeRoads,westing} from '../src/nyc-jerome-yard.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {leadFrame} from '../src/scene/jerome-yard.ts'
import {trackSection} from '../src/scene/way.ts'

for(const dir of [1,-1]){
  test('Jerome center road reaches the last Woodlawn turnout, direction '+dir,()=>{
    const c=course('4',dir),plan=jeromeJunction(c)
    assert.equal(plan.mark,c.scenery.find(s=>s.nyc.id==='405').d)
    const end=c.scenery.find(s=>s.nyc.id==='401')
    const points=stationPoints(c)
    const found=id=>points.filter(p=>p.id===id)
    assert.deepEqual(found('406').map(p=>p.pair),[1,0])
    assert.deepEqual(found('405').map(p=>p.pair),[1,0,0])
    assert.deepEqual(found('402').map(p=>p.pair),[1])
    assert.deepEqual(found('401').map(p=>p.pair),[1,0,0])
    const arms=junctionPlan(c).arms.filter(arm=>arm.key==='401/402')
    assert.equal(arms.length,1)
    assert.equal(arms[0].target,dir>0?2:0)
    assert.equal(arms[0].index,1)
    for(let s=0;s<406;s+=1){
      const d=end.d+dir*s
      const row=trackOffsets(c,d)
      assert.equal(row.length,s>130.05?3:2)
      assert.equal(row[0],0)
      assert.equal(oppositeOffset(c,d),row.at(-1))
      assert.ok(Math.abs(oppositeOffset(c,d+dir)-row.at(-1))<.02)
    }
  })
  test('Y5 and JM yard leads have railheads and clear running roads, direction '+dir,t=>{
    const c=course('4',dir),p=jeromeJunction(c),kit=mockKit(t)
    assert.equal(westing('JM12',324.61),3.86)
    assert.equal(westing('Y5',-467.11),3.86)
    assert.equal(jeromeLevel('Y5',-90),-7.64)
    assert.equal(jeromeLevel('Y5',-420),0)
    assert.equal(jeromeLevel('JM13',409),0)
    for(let u=324.61;u<461.42;u+=.5)
      assert.ok(westing('JM13',u)-westing('JM12',u)>3.33,'yard clearance '+u)
    const gauge=(c.line.train.gauge+.068)*.5
    for(const u of [-454,-408,-362,-279,-134,-91,96,193,266,337,381,406,430,449]){
      const d=p.mark-dir*u,b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        const visible=b.group.children.filter(m=>!m.material.transparent)
        const chrome=visible.filter(m=>m.material.name==='chrome')
        for(const [name,nodes] of Object.entries(jeromeRoads)){
          if(u<nodes[0][0]||u>nodes.at(-1)[0])continue
          const frame=leadFrame(c,p,name,d)
          for(const k of [-1,1]){
            const start=new Vector3(frame.x-frame.dz*k*gauge,frame.y+.23,frame.z+frame.dx*k*gauge)
            const ray=new Raycaster(start,new Vector3(0,-1,0),0,.32)
            assert.ok(ray.intersectObjects(chrome).length,`${name} ${u} m rail ${k}`)
          }
        }
        for(const x of [0,-3.86,-7.72])for(const side of [-1,1]){
          const start=b.coord(d-3.33,x+side*1.337,1.063)
          const step=b.coord(d+3.33,x+side*1.337,1.063).sub(start)
          const hit=new Raycaster(start,step.clone().normalize(),0,step.length()).intersectObjects(visible)[0]
          assert.ok(!hit,`${u} running road ${x} blocked by ${hit?.object.material.name}`)
        }
      }finally{b.dispose()}
    }
  })
}
