import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {branchOffset,junctionPlan} from '../src/nyc-junctions.ts'
import {tubeSections} from '../src/nyc-tubes.ts'

const runs=['2','3'].flatMap(route=>[1,-1].map(dir=>{
  const c=course(route,dir),st=c.stations.find(p=>p.nyc.id==='224')
  const at=n=>st.d-dir*n
  const arms=junctionPlan(c).arms.filter(p=>Math.abs(p.cut-st.d)<600)
  return {c,st,at,arms}
}))
function lead(c,p,d){
  const row=trackOffsets(c,d,p.stop,(p.a+p.z)/2)
  return branchOffset(p,d,row)
}

test('135 St layup ties into F-2 to the south and F-3 to the north on both services',()=>{
  for(const {c,st,at,arms} of runs){
    assert.equal(arms.length,2)
    const {decks,rails}=section(st)
    assert.deepEqual(decks.map(p=>p.platform),['side','side'])
    assert.deepEqual(rails.map(x=>Math.round(x*1000)),[0,-3860,-7720])
    assert.ok(Math.abs(decks[0].left-st.edge)<1e-6)
    assert.ok(Math.abs(decks[1].right+st.edge-rails[2])<1e-6)
    for(const [heel,toe] of [[-90.06,-142.92],[96.53,145.98]]){
      const p=arms.find(q=>q.cut===at(toe))
      assert.equal(p.kind,'merge')
      assert.equal(p.index,1)
      assert.equal(p.target,1+Math.sign(toe)*c.dir)
      assert.equal(p.into>0?p.z:p.a,at(heel))
      assert.ok(Math.abs(lead(c,p,at(heel))-rails[1])<1e-6)
      const pair=trackOffsets(c,p.cut-p.into*.001)
      assert.equal(pair.length,2)
      assert.ok(Math.abs(lead(c,p,p.cut)-pair[p.target/2])<1e-6)
    }
  }
  // Project the physical rails onto the platform tangent, referenced to
  // the west running track, so a cab on either side sees the same curves.
  for(let n=-244;n<=244;n+=.5){
    let reference
    for(const {c,st,at,arms} of runs){
      const d=at(n),row=[...trackOffsets(c,d)]
      assert.equal(row.length,n< -142.92||n>145.98?2:3)
      assert.equal(row[0],0)
      assert.equal(row.at(-1),oppositeOffset(c,d))
      assert.ok(Math.abs(oppositeOffset(c,d+.5)-row.at(-1))<.031)
      const arm=arms.find(p=>p.a<=d&&d<p.z)
      if(arm)row[1]=lead(c,arm,d)
      const west=c.place(st.d,c.dir>0?0:-7.72)
      const x=row.map(offset=>{
        const q=c.place(d,offset)
        return -c.dir*((q.z-west.z)*west.dx-(q.x-west.x)*west.dz)
      })
      if(c.dir<0)x.reverse()
      reference??=x
      assert.ok(x.every((u,i)=>Math.abs(u-reference[i])<.022),[c.line.code,c.dir,n,x,reference].join(' '))
      assert.ok(Math.abs(c.frame(d).y-runs[0].c.frame(runs[0].at(n)).y)<.002)
    }
  }
})

test('both 135 St turnouts have two clear through roads and a continuous layup lead',t=>{
  const kit=mockKit(t)
  function check(c,d,p){
    inspect(c,kit,d,(contact,b)=>{
      contact((u,x,h)=>b.coord(u,x,h),'through')
      contact((u,x,h)=>b.coord(u,oppositeOffset(c,u)+x,h),'return')
      if(!p)return
      contact((u,x,h)=>b.coord(u,lead(c,p,u)+x,h),'F-B')
      if(Math.abs(d-p.cut)<1e-6){
        // The empty middle bay remains open at the nose. A generic
        // end wall could sit here without fouling either moving car.
        const from=b.coord(d-.3,-3,2),to=b.coord(d+.3,-3,2)
        const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
        const hit=ray.intersectObjects(b.group.children.filter(m=>!m.material.transparent))[0]
        assert.ok(!hit,p.key+' end wall '+hit?.object.material.name)
      }
    })
  }
  for(const {c,arms,st} of runs){
    for(const p of arms){
      for(const f of [0,.2,.5,.8,1])check(c,p.a+f*p.run,p)
      check(c,p.cut-p.into*50)
    }
    const index=c.scenery.indexOf(st)
    for(const i of [index-1,index]){
      const d=c.sceneryBoundary(c.scenery[i],c.scenery[i+1])
      for(const u of [d-.01,d+.01])assert.equal(trackOffsets(c,u).length,2)
      if(!tubeSections(c).some(q=>d>=q.from&&d<=q.to))check(c,d)
    }
    const tube=tubeSections(c).find(p=>p.key==='222/224')
    if(c.line.code==='NYC2'){
      const d=c.dir>0?tube.end:tube.begin
      for(const u of [d-.01,d+.01]){
        assert.equal(trackOffsets(c,u).length,2)
        assert.ok(Math.abs(oppositeOffset(c,u)+3.86)<1e-6)
        check(c,u)
      }
    }
  }
})
