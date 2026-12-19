import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {jeromeJunction,jeromeLevel,jeromeRoads,westing} from '../src/nyc-jerome-yard.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {branchOffset,junctionPlan} from '../src/nyc-junctions.ts'
import {leadFrame} from '../src/scene/jerome-yard.ts'
import {trackSection} from '../src/scene/way.ts'

for(const dir of [1,-1]){
  test('138 St · 4 and 5 share the JM fork, through tracks and Harlem approach · '+dir,t=>{
    const kit=mockKit(t)
    const runs=['4','5'].map(route=>{
      const c=course(route,dir),st=c.scenery.find(v=>v.nyc.id==='416')
      const at=s=>st.d+dir*s
      const west=stationPoints(c).find(p=>p.id==='416')
      const arms=junctionPlan(c).arms.filter(q=>q.stop===st&&q.key==='416/621')
      assert.equal(arms.length,1)
      const [east]=arms
      assert.equal(east.kind,'merge')
      assert.deepEqual([west.i,west.j],dir>0?[1,0]:[2,1])
      assert.deepEqual([east.index,east.target],[1,1+dir])
      assert.equal(dir>0?west.a:west.z,at(81.5))
      assert.equal(dir>0?west.z:west.a,at(116.07))
      assert.equal(east.cut,at(135.06))
      assert.equal(dir>0?east.a:east.z,at(81.5))
      // Both paths begin on JM. Keep its reference axis for probes
      // whose wheelbase straddles the change from three rails to two.
      const row=d=>trackOffsets(c,d,st,at(85))
      const samples=process.env.ATLAS_RAYS?Array.from({length:99},(_,i)=>80+i):
        [81,92,100,114,118,125,132,136,160]
      for(const s of [...samples,225,310])inspect(c,kit,at(s),(contact,b)=>{
        contact((d,x,y)=>b.coord(d,x,y),'running')
        contact((d,x,y)=>b.coord(d,x+oppositeOffset(c,d),y),'return')
        if(s<=116.07)contact((d,x,y)=>{
          const r=row(d)
          return b.coord(d,x+r[west.i]+(r[west.j]-r[west.i])*pointProgress(west,d),y)
        },'251')
        if(s<=135.06)contact((d,x,y)=>b.coord(d,x+branchOffset(east,d,row(d)),y),'255')
      })
      return s=>trackOffsets(c,at(s))
    })
    for(let s=0;s<318;s+=.5){
      const row=runs[0](s)
      assert.deepEqual(row,runs[1](s))
      assert.equal(row.length,s<=135.06?3:2)
      assert.equal(row[0],0)
      if(s>=168)assert.ok(Math.abs(row[1]+5.19)<1e-6)
    }
  })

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
        const surfaces=visible.filter(isRailSurface)
        for(const [name,nodes] of Object.entries(jeromeRoads)){
          if(u<nodes[0][0]||u>nodes.at(-1)[0])continue
          const frame=leadFrame(c,p,name,d)
          for(const k of [-1,1]){
            const start=new Vector3(frame.x-frame.dz*k*gauge,frame.y+.23,frame.z+frame.dx*k*gauge)
            const ray=new Raycaster(start,new Vector3(0,-1,0),0,.32)
            assert.ok(ray.intersectObjects(surfaces).length,`${name} ${u} m rail ${k}`)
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
