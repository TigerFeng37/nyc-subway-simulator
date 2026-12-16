import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {sidings} from '../src/nyc-sidings.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {inspect} from './nyc-track-rays.mjs'

const pairs={
  A43:[[-1,0,'east'],[-1,2,'east']],
  A48:[[1,1,'east'],[1,2],[-1,0]],
  A51:[[1,1],[1,2],[-1,0],[-1,1]],
  A55:[[1,1],[1,0],[1,2]]
}
for(const route of ['A','A2','C'])for(const dir of [1,-1])test('Fulton crossover handedness and A5 '+route+' '+dir,()=>{
  const c=course(route,dir)
  for(const [id,expected] of Object.entries(pairs)){
    const st=c.scenery.find(s=>s.nyc.id===id),plan=section(st)
    const banks=stationPoints(c).filter(p=>p.id===id&&(id!=='A55'||p.end>0||p.pair===1))
    const east=id==='A55'&&route!=='C'?[[-1,1]]:[]
    assert.deepEqual(banks.map(p=>[p.end,p.pair,...p.single?[p.single]:[]]),expected.concat(east),id)
    for(const p of banks){
      const west=dir>0?p.pair:2-p.pair
      assert.deepEqual([Math.min(p.i,p.j),Math.max(p.i,p.j)],[west,west+1])
      if(p.single)assert.equal(-p.end*dir>0?p.j:p.i,west+(dir>0?1:0))
      assert.ok(p.z<plan.a||p.a>plan.z)
      for(const d of [p.a,p.z]){
        const row=trackOffsets(c,d)
        assert.equal(row.length,4,id)
        assert.ok(row.includes(0)&&row.includes(oppositeOffset(c,d)),id)
      }
    }
  }
  const roads=sidings(c).filter(q=>q.from==='A43'||q.from==='A48')
  assert.equal(roads.length,2)
  for(const q of roads){
    const st=c.scenery.find(s=>s.nyc.id===q.from)
    assert.deepEqual(q.leads.map(p=>p.road),[q.east,q.west])
    const mid=q.leads.map(p=>dir*((p.a+p.z)/2-st.d))
    const expected=q.from==='A43'?[173.69,429.68]:[188.16,442.745]
    for(let i=0;i<2;i++)assert.ok(Math.abs(mid[i]-expected[i])<.01)
    const d=(q.start+q.finish)/2,u=trackOffsets(c,d)
    assert.ok(Math.abs(u[1]-u[2]-7.72)<.001)
    assert.equal(oppositeOffset(c,d),u[route==='C'?3:2])
  }
})

test('Fulton rail contacts through every crossover, diamond and center storage section',t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['A',1],['C',-1]]){
    const c=course(route,dir)
    for(const p of stationPoints(c).filter(p=>p.id in pairs)){
      const d=(p.a+p.z)/2
      inspect(c,kit,d,(rail,b)=>{
        const at=(i,q)=>trackOffsets(c,q)[i]
        for(const i of [p.i,p.j])rail((q,x,h)=>b.coord(q,at(i,q)+x,h),p.id+' road '+i)
        rail((q,x,h)=>b.coord(q,(at(p.i,q)+at(p.j,q))/2+x,h),p.id+' diagonal',false)
      })
    }
    for(const p of sidings(c).filter(q=>q.from==='A43'||q.from==='A48')){
      const d=(p.start+p.finish)/2
      inspect(c,kit,d,(rail,b)=>{
        const at=(i,q)=>trackOffsets(c,q)[i]
        for(const i of [0,1,2,3])rail((q,x,h)=>b.coord(q,at(i,q)+x,h),p.from+' road '+i)
        rail((q,x,h)=>b.coord(q,(at(1,q)+at(2,q))/2+x,h),p.from+' A5')
      })
    }
  }
})
