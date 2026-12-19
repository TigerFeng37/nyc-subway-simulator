import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {section,trackOffsets} from '../src/union.ts'
import {alternateLevel} from '../src/nyc-stacks.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {parallelRuns,parallelPosition} from '../src/nyc-passing.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {branchLevel,junctionPlan} from '../src/nyc-junctions.ts'
import {provisions} from '../src/nyc-provisions.ts'
import {trackSection} from '../src/scene/way.ts'

const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b)
const stop=(c,id)=>c.scenery.find(s=>s.nyc.id===id)
function hit(b,d,x,h,e,y,k,meshes){
  const eye=b.coord(d,x,h),v=b.coord(e,y,k).sub(eye)
  return new Raycaster(eye,v.clone().normalize(),0,v.length()).intersectObjects(meshes)[0]
}

for(const dir of [1,-1]){
  for(const route of ['3','4'])test('Utica to Nostrand keeps the local south of the express, '+route+' '+dir,t=>{
    const c=course(route,dir),utica=stop(c,'250'),local=route==='3'
    const index=local===(dir>0)?0:1
    const plan=section(utica)
    assert.deepEqual(plan.decks[0].boards,dir>0?['3','4']:['4','3'])
    assert.equal(utica.side,index===0?-1:1)
    const other=alternateLevel(c,utica)
    close(other.track.x,0)
    close(other.track.y,-dir*5.7)
    assert.ok(!junctionPlan(c).arms.some(p=>p.key==='249/250'||p.key==='248/249'))
    const partner=parallelRuns(c).find(p=>p.route===(local?'4':'3')&&p.marks.some(m=>m.id==='250'))
    for(const id of ['248','249','250']){
      const st=stop(c,id),m=partner.marks.find(m=>m.id===id)
      assert.equal(trackOffsets(c,st.d).indexOf(0),index)
      assert.equal(m.index,1-index)
      assert.equal(m.call,id==='250'||!local)
      const p=parallelPosition(c,partner,st.d),expected=c.place(st.d,section(st).rails[m.index])
      for(const key of ['x','y','z'])close(p[key],expected[key])
    }
    assert.equal(provisions(c).openings.find(o=>o.work==='utica').side,dir)
    const points=stationPoints(c).filter(p=>p.id==='250')
    assert.equal(points.length,1)
    const [q]=points
    assert.equal(q.end,-dir)
    assert.ok(!q.single)
    const kit=mockKit(t),d=q.a+.39*(q.z-q.a),v=pointProgress(q,d)
    const b=trackSection(c,kit,d-3,d+3)
    b.group.updateMatrixWorld(true)
    const finish=q.end<0?'rail-oxide':'chrome' // eastern scissors serve the express relay
    const rails=b.group.children.filter(m=>m.material.name===finish)
    const solids=b.group.children.filter(m=>!m.material.transparent)
    const [x,y]=trackOffsets(c,d)
    assert.ok(!hit(b,d,x,2.4,d,y,2.4,solids))
    for(const u of [v,1-v])for(const k of [-1,1]){
      const rail=x+(y-x)*u+k*(c.line.train.gauge+.068)/2
      assert.ok(hit(b,d,rail,.4,d,rail,-.06,rails),'missing Utica diagonal rail')
    }
    b.dispose()
  })

  test('the Livonia locals reach daylight together clear of the Utica relay, 3 '+dir,t=>{
    const c=course('3',dir),kit=mockKit(t)
    const arms=junctionPlan(c).arms.filter(p=>p.key==='250/251')
    assert.equal(arms.length,2)
    const relay=arms.find(p=>p.stop===stop(c,'250')),ramp=arms.find(p=>p.stop===stop(c,'251'))
    assert.equal(relay.kind,'branch')
    assert.equal(ramp.kind,dir>0?'lower':'upper')
    assert.equal(ramp.cut,relay.cut)
    assert.ok(c.tunnel(ramp.cut+dir*ramp.run))
    for(const offset of [.1,62,125,ramp.run]){
      const d=ramp.cut+dir*offset,y=branchLevel(ramp,d)
      const p=counterPlace(c,d),target=c.place(d,trackOffsets(c,d)[ramp.index],y)
      for(const key of ['x','y','z'])close(p[key],target[key])
      const b=trackSection(c,kit,d-4,d+4)
      b.group.updateMatrixWorld(true)
      const solids=b.group.children.filter(m=>!m.material.transparent)
      for(const x of [-1.3,0,1.3])for(const h of [.52,2.41,3.47]){
        const block=hit(b,d-3,x,h,d+3,x,h,solids)
        assert.ok(!block,'local obstructed at '+d+' by '+block?.object.material.name)
      }
      b.dispose()
    }
  })
}
