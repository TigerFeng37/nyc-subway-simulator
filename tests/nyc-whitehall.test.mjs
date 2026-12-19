import assert from 'node:assert/strict'
import test from 'node:test'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {branchOffset,junctionPlan} from '../src/nyc-junctions.ts'
import {provisions} from '../src/nyc-provisions.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'

function layout(route,dir){
  const c=course(route,dir),st=c.stations.find(p=>p.nyc.id==='R27')
  const at=s=>st.d+dir*s
  const arms=junctionPlan(c).arms.filter(p=>p.stop===st)
  const points=stationPoints(c).filter(p=>p.id==='R27')
  assert.equal(arms.length,2)
  assert.equal(points.length,2)
  const forks=points.map(p=>{
    const arm=arms.find(q=>q.a===p.a&&q.z===p.z)
    assert.equal(arm.kind,'merge')
    assert.equal(arm.index,1)
    assert.equal(arm.target,1+dir)
    const north=p.end>0
    assert.equal(arm.cut,at(north?-167.17:168.93))
    assert.equal(arm.into>0?p.z:p.a,at(north?-116.07:111.19))
    const stock=d=>trackOffsets(c,d,st,(p.a+p.z)/2)
    const west=d=>{
      const x=stock(d)
      return x[p.i]+(x[p.j]-x[p.i])*pointProgress(p,d)
    }
    const east=d=>branchOffset(arm,d,stock(d))
    return {p,west,east}
  })
  const base=c.place(st.d,trackOffsets(c,st.d)[1])
  const center=(d,x)=>{
    const p=c.place(d,(x[0]+x.at(-1))/2)
    return (p.z-base.z)*base.dx-(p.x-base.x)*base.dz
  }
  return {c,at,forks,center}
}

test('R and W see the same two Whitehall forks, through tracks and Montague descent',()=>{
  const runs=['R','W'].flatMap(r=>[1,-1].map(dir=>layout(r,dir)))
  for(const {c,at} of runs){
    const openings=provisions(c).openings.filter(p=>p.work==='whitehall')
    assert.equal(openings.length,2)
    for(const p of openings){
      assert.equal(p.start,at(151.5))
      assert.equal(p.end,at(232.5))
    }
    if(c.line.code==='NYCW')
      assert.deepEqual(terminalPlan(c).ends.find(q=>q.id==='R27').crossings,[])
  }
  // Include both legs, even when a train follows one through the fork.
  // Compare from B1 in the same physical direction on all four rides.
  for(let s=-494;s<=294;s+=.5){
    let reference
    const axes=new Map()
    for(const {c,at,forks,center} of runs){
      const d=at(s),x=trackOffsets(c,d),roads=[...x]
      assert.equal(x.length,s> -167.17&&s<168.93?3:2)
      assert.equal(oppositeOffset(c,d),x.at(-1))
      // The cab actually changes tracks. Recover the alignment relative
      // to the station tangent after turn smoothing and the 2 m path fit.
      const axis=center(d,x)
      if(axes.has(c.dir))assert.ok(Math.abs(axis-axes.get(c.dir))<.08,'alignment at '+s)
      axes.set(c.dir,axis)
      for(const {p,west,east} of forks)if(d>=p.a&&d<=p.z){
        roads.splice(1,1,west(d),east(d))
        if(c.line.code==='NYCW')assert.ok(Math.abs((c.dir>0?west:east)(d))<1e-8)
      }
      assert.ok(roads.some(v=>Math.abs(v)<1e-8))
      const row=roads.map(v=>c.dir*(x.at(c.dir>0?0:-1)-v)).sort((a,b)=>a-b)
      row.push(c.frame(d).y)
      reference??=row
      assert.ok(row.length===reference.length&&row.every((v,i)=>Math.abs(v-reference[i])<1e-6),
        [s,c.line.code,c.dir,row,reference].join(' '))
    }
  }
})

test('both legs of each Whitehall turnout and both through rails clear a moving car',t=>{
  const kit=mockKit(t)
  for(const route of ['R','W'])for(const dir of [1,-1]){
    const {c,forks}=layout(route,dir)
    for(const {p,west,east} of forks){
      for(const f of [0,.2,.5,.8,1]){
        inspect(c,kit,p.a+f*(p.z-p.a),(contact,b)=>{
          for(const [name,offset] of [['B1 lead',west],['B2 lead',east],
            ['through',d=>trackOffsets(c,d)[0]],['return',d=>oppositeOffset(c,d)]]){
            contact((d,x,h)=>b.coord(d,offset(d)+x,h),name)
          }
        })
      }
    }
  }
})
