import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {junctionPlan,branchOffset} from '../src/nyc-junctions.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {trackSection} from '../src/scene/way.ts'

function check(c,kit,d,at){
  const b=trackSection(c,kit,d-3,d+3)
  try{
    b.group.updateMatrixWorld(true)
    // The Pelham Bay storage leads also have steel at railhead height.
    const rails=b.group.children.filter(isRailSurface)
    const row=trackOffsets(c,d)
    const x=at(row)
    for(const k of [-1,1]){
      const p=b.coord(d,x+k*(c.line.train.gauge+.068)/2,.311)
      const ray=new Raycaster(p,new Vector3(0,-1,0),0,.367)
      assert.ok(ray.intersectObjects(rails).some(hit=>Math.abs(hit.distance-.311)<.015),'missing turnout rail at '+[d,x,k])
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
    assert.equal(q.index,1)
    assert.equal(q.target,st.nyc.id==='619'?1+dir:1-dir)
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

for(const dir of [1,-1]){
  test('6 and 6X share both local rails through the Pelham switches and river approach · '+dir,()=>{
    const local=course('6',dir),express=course('6X',dir)
    const mark=id=>local.scenery.find(st=>st.nyc.id===id).d
    const [a,z]=[mark('607'),mark('621')].sort((x,y)=>x-y)
    for(let d=a;d<=z;d++){
      const l=trackOffsets(local,d),x=trackOffsets(express,d)
      assert.equal(l.length,x.length,'track count at '+d)
      const shift=x[0]-l[0]
      for(let i=1;i<l.length;i++)assert.ok(Math.abs(x[i]-l[i]-shift)<1e-6,'rail '+i+' at '+d)
      assert.ok(Math.abs(oppositeOffset(express,d)-oppositeOffset(local,d)-shift)<1e-6,'return at '+d)
    }
    // The cab changes heading on each running move and the other train
    // leaves the shared segment before the center track joins the local.
    const yaw=q=>{
      const d=(q.a+q.z)/2
      return dir*(express.frame(d).yaw-local.frame(d).yaw)
    }
    assert.ok(yaw(crossovers(express)[0])>.12)
    assert.ok(yaw(junctionPlan(express).arms.find(p=>p.stop.nyc.id==='619'))<-.11)
    for(const c of [local,express]){
      const run=parallelRuns(c).find(p=>p.marks.some(m=>m.id==='619'))
      assert.ok(Math.abs(((dir>0?run.end:run.start)-mark('619'))*dir-138.61)<.001)
    }
  })

  test('Parkchester and 3 Av turnouts carry both services and the other tracks · '+dir,t=>{
    const local=course('6',dir),express=course('6X',dir),kit=mockKit(t)
    const diagonals=stationPoints(local).filter(p=>p.id==='608'||p.id==='619'&&p.end===-1)
    const merges=junctionPlan(local).arms.filter(p=>p.stop.nyc.id==='619')
    const samples=process.env.ATLAS_RAYS?[.17,.47,.75]:[.27]
    for(const q of [...diagonals,...merges])for(const f of samples)for(const c of [local,express]){
      // Use the local's switch position as a physical reference, including
      // when the express takes that diagonal as its own running track.
      const diagonal=u=>{
        const row=trackOffsets(local,u)
        const x=q.kind?branchOffset(q,u,row):row[q.i]+(row[q.j]-row[q.i])*pointProgress(q,u)
        return x+trackOffsets(c,u)[0]-row[0]
      }
      inspect(c,kit,q.a+(q.z-q.a)*f,(contact,b)=>{
        contact((u,x,y)=>b.coord(u,x,y),'player')
        contact((u,x,y)=>b.coord(u,x+oppositeOffset(c,u),y),'return')
        contact((u,x,y)=>b.coord(u,x+diagonal(u),y),'switch')
        if(c===express)contact((u,x,y)=>b.coord(u,x+trackOffsets(c,u)[0],y),'local')
      })
    }
  })
}
