import assert from 'node:assert/strict'
import test from 'node:test'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {branchOffset,junctionAt,junctionPlan} from '../src/nyc-junctions.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'

const mark=(c,id)=>c.scenery.find(s=>s.nyc.id===id).d
const west=c=>c.line.code==='NYCM'?-c.dir:c.dir
const near=(a,b)=>Math.abs(a-b)<1e-6

// Include the actual diagonals and the running leads, not just the
// parallel stock rails. Measure every road from the northernmost one.
function profile(c,u){
  const k=west(c),d=mark(c,'M16')+u*k,stock=trackOffsets(c,d)
  const roads=[...stock]
  for(const p of junctionAt(c,d))roads[p.index]=branchOffset(p,d,stock)
  for(const p of stationPoints(c))if(d>p.a&&d<p.z)
    roads.push(stock[p.i]+(stock[p.j]-stock[p.i])*pointProgress(p,d))
  for(const p of crossovers(c))if(d>p.a&&d<p.z)roads.push(0)
  const opposite=oppositeOffset(c,d)
  assert.ok(roads.every(Number.isFinite)&&roads.some(x=>near(x,0))&&roads.some(x=>near(x,opposite)),
    'off rail at '+[c.line.code,c.dir,u])
  const north=k>0?Math.max(...roads):Math.min(...roads)
  return roads.map(x=>k*(north-x)).sort((a,b)=>a-b)
}

test('J, M and Z share the same rails and switches from Myrtle to Essex in both directions',()=>{
  const runs=[...'JMZ'].flatMap(route=>[1,-1].map(dir=>course(route,dir)))
  const anchor=id=>mark(runs[0],id)-mark(runs[0],'M16')
  const myrtle=anchor('M11'),essex=anchor('M18')
  for(let u=anchor('J31')+.125;u<essex;u+=1.5){
    const expected=profile(runs[0],u)
    for(const c of runs.slice(1)){
      if(c.line.code==='NYCM'&&u<myrtle)continue
      const row=profile(c,u)
      assert.ok(row.length===expected.length&&row.every((x,i)=>near(x,expected[i])),[c.line.code,c.dir,u,row,expected])
    }
  }
  for(const c of runs){
    const m=c.line.code==='NYCM',express=c.line.code==='NYCZ'
    assert.equal(stationPoints(c).filter(p=>p.id==='M16').length,express?3:4)
    assert.equal(stationPoints(c).filter(p=>p.id==='M11').length,m?0:express?3:4)
    const z=parallelRuns(c).find(q=>q.route===(express?'J':'Z'))
    assert.equal(z.dir,west(c))
    assert.deepEqual(z.marks.filter(s=>s.call).map(s=>s.id).sort(),express?['M11','M12','M13','M14']:['M11'])
    assert.ok(west(c)>0?z.end<=mark(c,'M16')-216.72:z.start>=mark(c,'M16')+169.12)
    const arms=junctionPlan(c).arms
    assert.ok(arms.some(p=>p.stop.nyc.id==='M16'&&p.kind==='siding'&&p.index===1))
    assert.ok(arms.some(p=>p.stop.nyc.id==='M18'&&p.kind==='merge'&&p.target===1&&p.index===1+west(c)))
    for(const p of arms.filter(a=>['M16','M18'].includes(a.stop.nyc.id)))profile(c,(p.cut-mark(c,'M16'))*west(c))
  }
})

for(const dir of [1,-1])test('Z follows its own two leads while the opposite train stays local, direction '+dir,t=>{
  const c=course('Z',dir),kit=mockKit(t),cross=crossovers(c)
  assert.equal(cross.length,2)
  for(const p of cross){
    const id=(dir>0?p.after:p.before).nyc.id
    const range=id==='M11'?dir>0?[192.74,233.81]:[149.01,181.65]:dir>0?[141.67,216.72]:[101.74,169.12]
    const station=mark(c,id)
    assert.ok(near(station-dir*range[0],dir>0?p.z:p.a)&&near(station-dir*range[1],dir>0?p.a:p.z))
    for(const f of [.17,.5,.83]){
      const d=p.a+(p.z-p.a)*f,stock=trackOffsets(c,d)
      assert.ok(near(stock[p.first]+(stock[p.last]-stock[p.first])*pointProgress(p,d),0))
      assert.ok(near(oppositeOffset(c,d),stock[2]))
      inspect(c,kit,d,(contact,b)=>{
        contact((u,x,h)=>b.coord(u,x,h),'Z')
        contact((u,x,h)=>b.coord(u,oppositeOffset(c,u)+x,h),'opposing J')
      })
    }
  }
})

for(const route of ['J','M'])for(const dir of [1,-1])test('Broadway switches and Essex tunnel merge clear the train on '+route+' '+dir,t=>{
  const c=course(route,dir),kit=mockKit(t)
  for(const p of stationPoints(c).filter(q=>['M11','M16'].includes(q.id))){
    const offset=d=>{
      const stock=trackOffsets(c,d)
      return stock[p.i]+(stock[p.j]-stock[p.i])*pointProgress(p,d)
    }
    inspect(c,kit,(p.a+p.z)/2,(contact,b)=>contact((u,x,h)=>b.coord(u,offset(u)+x,h),p.id))
  }
  const p=junctionPlan(c).arms.find(q=>q.stop.nyc.id==='M18')
  for(const f of [.08,.5,.92]){
    const d=p.a+(p.z-p.a)*f
    inspect(c,kit,d,(contact,b)=>{
      contact((u,x,h)=>b.coord(u,branchOffset(p,u,trackOffsets(c,u))+x,h),'M')
      contact((u,x,h)=>b.coord(u,trackOffsets(c,u)[1]+x,h),'J/Z')
      contact((u,x,h)=>b.coord(u,trackOffsets(c,u)[1-west(c)]+x,h),'westbound')
    })
  }
})
