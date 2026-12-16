import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {inspect} from './nyc-track-rays.mjs'

for(const route of ['A','A2','B','C','D'])for(const dir of [1,-1])
  test('Five diagonals north of Columbus Circle '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t),st=c.scenery.find(s=>s.nyc.id==='A24')
    const plan=section(st),banks=stationPoints(c).filter(q=>q.id==='A24')
    assert.deepEqual(banks.map(p=>[p.pair,p.single]),[[0,'east'],[2,undefined],[1,'west'],[0,'west']])
    for(const p of banks){
      assert.ok(p.a>plan.z||p.z<plan.a)
      const from=dir>0?p.j:p.i,to=dir>0?p.i:p.j
      if(p.single)assert.equal((to-from)*dir,p.single==='east'?1:-1)
      const d=(p.a+p.z)/2
      const at=(i,q)=>trackOffsets(c,q)[i]
      assert.ok(trackOffsets(c,d).includes(oppositeOffset(c,d)))
      inspect(c,kit,d,(check,b)=>{
        for(const i of [p.i,p.j])check((q,x,h)=>b.coord(q,at(i,q)+x,h),'through '+i)
        check((q,x,h)=>b.coord(q,(at(from,q)+at(to,q))/2+x,h),'switch '+p.pair,false)
      })
    }
  })
