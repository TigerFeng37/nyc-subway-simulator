import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {upperWest,collegeCenter,yardOffset} from '../src/nyc-broadway-yard.ts'
import {trackSection} from '../src/scene/way.ts'

function inspect(c,kit,d,check){
  const b=trackSection(c,kit,d-4,d+4)
  try{
    b.group.updateMatrixWorld(true)
    const solid=b.group.children.filter(m=>!m.material.transparent)
    const running=solid.filter(m=>m.material.name==='chrome')
    const contact=x=>{
      for(const side of [-1,1]){
        const origin=b.coord(d,x+side*(c.line.train.gauge+.068)*.5,.233)
        const hit=new Raycaster(origin,new Vector3(0,-1,0),0,.29).intersectObjects(running)[0]
        assert.ok(hit,'missing running rail '+side+' at '+d+' x '+x)
      }
    }
    const clear=at=>{
      for(const v of [-1.312,1.312]){
        const pose=u=>b.coord(u,at(u)+v,2.47)
        const start=pose(d-3.75),step=pose(d+3.75).sub(start)
        const hit=new Raycaster(start,step.clone().normalize(),0,step.length()).intersectObjects(solid)[0]
        assert.ok(!hit,'track at '+d+' x '+at(d)+' blocked by '+hit?.object.material.name)
      }
    }
    contact(0);contact(oppositeOffset(c,d))
    clear(()=>0);clear(u=>oppositeOffset(c,u))
    check(contact,clear,solid)
  }finally{b.dispose()}
}

for(const dir of [1,-1]){
  test('1 '+dir+' uses both Broadway portals, seven single crossovers and the 4 into M switch',t=>{
    const c=course('1',dir),kit=mockKit(t),p=upperWest(c)
    const at=u=>p.mark-dir*u
    const viaduct=c.stations.find(q=>q.nyc.id==='116')
    for(const d of [at(-183.8),viaduct.d+458*dir])
      assert.ok(c.track.zones.some(([u])=>Math.abs(d-u)<.001))
    assert.ok(c.tunnel(at(-181.8))&&!c.tunnel(at(-185.8)))
    assert.ok(!c.tunnel(viaduct.d+456*dir)&&c.tunnel(viaduct.d+460*dir))
    const leads=stationPoints(c).filter(q=>q.id==='114'||q.id==='115')
    assert.equal(leads.length,7)
    for(const q of leads){
      const d=(q.a+q.z)/2,f=pointProgress(q,d),row=trackOffsets(c,d)
      const nearest=c.nearestScenery(d),plan=section(nearest)
      assert.equal(nearest.nyc.id,q.id)
      assert.ok(q.z<plan.a||q.a>plan.z)
      assert.equal(c.tunnel(d),q.id==='114'||q.end>0)
      assert.equal(row.length,q.roads??3)
      const west=dir===1?0:row.length-1
      const i=q.end*dir>0?q.i:q.j
      assert.equal(Math.abs(i-west),q.pair+(q.single==='east'?1:0))
      inspect(c,kit,d,contact=>contact(row[q.i]*(1-f)+row[q.j]*f))
    }
    for(const offset of [11,23,42,55,61]){
      const d=at(p.merge+offset)
      assert.equal(trackOffsets(c,d).length,2)
      inspect(c,kit,d,(contact,clear)=>{
        contact(collegeCenter(p,d));clear(u=>collegeCenter(p,u))
      })
    }
    assert.ok(Math.abs(oppositeOffset(c,at(p.merge+4))+7.72)<1e-8)
    assert.ok(Math.abs(oppositeOffset(c,at(p.merge+62.1))+3.86)<1e-8)
  })
  test('1 '+dir+' streams all eight 137 St Yard tracks, both ladders and two stabled sets',t=>{
    const c=course('1',dir),kit=mockKit(t),p=upperWest(c)
    const at=u=>p.mark-dir*u
    const byName=p.yard.toSorted((a,b)=>a.name.localeCompare(b.name))
    for(const q of p.yard)for(const n of [q.from+q.run*.47,q.to-q.run*.47]){
      const d=at(n)
      inspect(c,kit,d,(contact,clear)=>{
        contact(yardOffset(p,q,d));clear(u=>yardOffset(p,q,u))
      })
    }
    for(const n of [173,228,312,369]){
      const d=at(n),xs=byName.map(q=>Math.round(dir*yardOffset(p,q,d)/3.86)-(dir===1?-1:1))
      assert.deepEqual(xs,[4,3,2,-2,-3])
      inspect(c,kit,d,(contact,clear)=>{
        for(const q of byName){
          contact(yardOffset(p,q,d))
          if(q.name!=='B'&&q.name!=='D')clear(u=>yardOffset(p,q,u))
        }
        for(const x of trackOffsets(c,d)){contact(x);clear(()=>x)}
      })
    }
    const mid=at(298.5),section=trackSection(c,kit,mid-12,mid+12)
    try{
      const stock=section.group.children.find(m=>m.material.name==='137-r62a-sheet')
      assert.ok(stock?.count>=2)
    }finally{section.dispose()}
    assert.ok(!kit.has('137-r62a-sheet'))
  })
}
