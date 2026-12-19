import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {alley,chain,occupant,railX,railY} from '../src/nyc-ind-harlem-rails.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {coord} from '../src/scene/geometry.ts'
import {trackSection} from '../src/scene/way.ts'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {parallelRuns,parallelPosition} from '../src/nyc-passing.ts'

for(const route of ['A','A2','B','C','D'])for(const dir of [1,-1]){
  test('Homeball Alley, the 135 St layups and Concourse split '+route+' '+dir,t=>{
    const c=course(route,dir),q=alley(c),kit=mockKit(t)
    const lower=route==='B'||route==='D'
    const at=v=>q.origin-v*dir
    const points=stationPoints(c).filter(p=>['A12','D13','A14','A15'].includes(p.id))
    assert.equal(points.length,lower?9:8)
    if(lower){
      const beside=parallelRuns(c).find(s=>s.route===(route==='D'?'B':'D')&&s.marks.some(m=>m.id==='A14'))
      const end=dir<0?beside.end:beside.start
      assert.ok(chain(q,end)<=(dir<0?364.651:474.461))
      for(let d=beside.start;d<=beside.end;d++){
        const p=parallelPosition(c,beside,d),own=c.frame(d)
        assert.ok(Math.hypot(p.x-own.x,p.y-own.y,p.z-own.z)>3.1)
      }
    }
    assert.equal(trackOffsets(c,at(0)).length,6)
    assert.equal(trackOffsets(c,at(145)).length,6)
    assert.equal(trackOffsets(c,at(q.south+183)).length,4)
    assert.equal(trackOffsets(c,at(q.south+337)).length,6)
    assert.equal(trackOffsets(c,at(q.north-119)).length,lower?3:4)
    assert.ok(Math.abs(railX(q,199.956,'A5')-railX(q,199.956,'A1'))<1e-6)
    assert.ok(Math.abs(railX(q,q.south+244.19,'A6')-railX(q,q.south+244.19,'A2'))<1e-6)
    assert.ok(railY(456,'C34')< -5.6)
    let prev
    for(let v=Math.floor(q.south);v<=q.north;v++){
      const d=at(v),row=trackOffsets(c,d),other=oppositeOffset(c,d)
      assert.ok(row.includes(0)&&row.some(x=>Math.abs(x-other)<.0001))
      assert.ok(row.every((x,i)=>!i||row[i-1]-x>=3.1))
      if(prev!==undefined)assert.ok(Math.abs(other-prev)<.18)
      prev=other
    }
    const checks=[-599,-555,-225,163,217,287,380,439,492,586,603,635,672,702]
    for(const p of points)checks.push(chain(q,(p.a+p.z)*.5))
    for(const v of checks){
      const d=at(v),b=trackSection(c,kit,d-3.951,d+3.951)
      try{
        b.group.updateMatrixWorld(true)
        const surfaces=b.group.children.filter(isRailSurface)
        const own=occupant(q,v),roads=v===163?['A5','A6']:v>435?['C1','C2','C34']:[]
        function hit(x,y,finish){
          for(const k of [-1,1]){
            const ray=new Raycaster(coord(c.frame(d),x+k*.7515,y+.174),new Vector3(0,-1,0),0,.231)
            const hits=ray.intersectObjects(surfaces)
            assert.ok(hits.some(h=>h.object.material.name===finish),v+' missing '+finish+' stock '+x+' '+k+' '+y)
          }
        }
        hit(0,0,'chrome')
        for(const road of roads)hit((own.x-railX(q,v,road))*dir,railY(v,road)-own.y,
          road==='C1'||road==='C2'?'chrome':'rail-oxide')
        for(const x of [0,-1.431,1.431])for(const h of [1.334,4.276]){
          const pos=s=>coord(c.frame(d+s),x,h)
          const delta=pos(3.847).sub(pos(-3.847))
          const ray=new Raycaster(pos(-3.847),delta.clone().normalize(),0,delta.length())
          const obstacle=ray.intersectObjects(b.group.children)[0]?.object.material.name
          assert.ok(!obstacle,v+' '+x+' '+h+' blocked by '+obstacle)
        }
      }finally{b.dispose()}
    }
  })
}
