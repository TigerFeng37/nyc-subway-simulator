import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {citySpans,streetHeight} from '../src/nyc-land.ts'
import {Batch} from '../src/scene/geometry.ts'
import {trackSection} from '../src/scene/way.ts'
import {baySection} from '../src/scene/nyc-bridge-bay.ts'
import {liftRoad} from '../src/scene/nyc-bridge-lift.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const down=new Vector3(0,-1,0)
for(const dir of [1,-1]){
  test('Broadway lift roadway meets the street at both joints '+dir,t=>{
    const c=course('1',dir),kit=mockKit(t),[p]=citySpans(c)
    for(const d of [p.from,p.to]){
      assert.equal(liftRoad(c,p,d),streetHeight(c,d))
      const b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        for(const at of [d-.16,d+.16])for(const lane of [-4.986,-1.77,1.77,4.986]){
          const origin=b.coord(at,-3.86+lane,streetHeight(c,at)+.24)
          const hit=new Raycaster(origin,down,0,.33).intersectObjects(b.group.children)[0]
          assert.ok(hit&&Math.abs(hit.distance-.24)<.015,[d,at,lane,hit?.distance].join(' '))
        }
      }finally{b.dispose()}
    }
  })

  test('Jamaica Bay trestles retain the fill at split tile boundaries '+dir,t=>{
    const c=course('A',dir),kit=mockKit(t)
    let count=0
    for(const p of citySpans(c))for(const k of [-1,1]){
      if(p.kind==='southChannel'&&k===dir)continue
      const d=k<0?p.shore-9.814:p.farShore+9.814
      const b=new Batch(c,kit)
      try{
        baySection(b,p,d-2,d)
        baySection(b,p,d,d+2)
        b.finish()
        b.group.updateMatrixWorld(true)
        const origin=b.coord(d-k*1.8,-1.93,-2.5)
        const ray=new Raycaster(origin,b.coord(d,-1.93,-2.5).sub(origin).normalize(),0,2)
        assert.equal(ray.intersectObjects(b.group.children)[0]?.object.material.name,'cement',p.kind)
        count++
      }finally{b.dispose()}
    }
    assert.equal(count,5)
  })

  for(const route of ['A','SR'])test('Hammels viaduct carries '+route+' to the adjoining deck '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t)
    const p=citySpans(c).find(p=>p.kind==='southChannel')
    const end=dir>0?p.to:p.from
    for(const d of [end-dir*180,end]){
      const b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        for(const at of [d-1,d+1])for(const x of [-1.31,-2.55]){
          const origin=b.coord(at,x,-.316)
          const hit=new Raycaster(origin,down,0,.12).intersectObjects(b.group.children)[0]
          assert.equal(hit?.object.material.name,'cement')
          assert.ok(Math.abs(hit.distance-.047)<.004)
        }
      }finally{b.dispose()}
    }
  })
}
