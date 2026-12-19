import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {routes} from '../src/nyc-services.ts'
import {tubeAt,tubePlans,tubeSections} from '../src/nyc-tubes.ts'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {stationPoints} from '../src/nyc-station-points.ts'

test('twin, triple and four-track tube extents stay aligned in both directions',()=>{
  const seen=new Set()
  for(const route of routes){
    const c=course(route,1),r=course(route,-1)
    for(const trip of [c,r]){
      const switches=[...stationPoints(trip),...terminalPlan(trip).ends.flatMap(q=>q.crossings)]
      for(const {key,from,to} of tubeSections(trip))for(const x of switches)
        assert.ok(x.z<from||x.a>to,key+' bore blocks a crossover on '+route+' at '+x.a)
    }
    for(const spec of tubeSections(c)){
      const {name,from,to,begin,end,key}=spec
      seen.add(key)
      const q=tubeSections(r).find(t=>t.key===key)
      assert.ok(q&&begin<from&&from<to&&to<end,name)
      assert.ok(Math.abs(from+q.to-c.length)<.001&&Math.abs(to+q.from-c.length)<.001,key)
      const [a,z]=key.split('/').map(id=>section(c.scenery.find(s=>s.nyc.id===id)))
      assert.ok(a.z<from&&z.a>to,key)
      assert.equal(tubeAt(c,from-.01),undefined)
      assert.equal(tubeAt(c,to+.01),undefined)
      for(const d of [from,from+.01,from*.63+to*.37,(from+to)/2,to-.01,to]){
        assert.equal(tubeAt(c,d),spec)
        const f=trackOffsets(c,d),back=trackOffsets(r,c.length-d)
        assert.equal(f.length,spec.tracks??2,name)
        assert.equal(f.length,back.length,name)
        assert.ok(f.includes(0)&&f.every((x,i)=>Number.isFinite(x)&&(!i||x<f[i-1]-3.1)))
        assert.ok(c.tunnel(d)&&r.tunnel(c.length-d),key+' exposed crossing')
        assert.ok(Math.abs(c.frame(d).y-r.frame(c.length-d).y)<1.9,key+' vertical fit')
        const other=oppositeOffset(c,d)
        assert.ok(f.some(x=>Math.abs(x-other)<1e-5))
        assert.ok(Math.abs(other)>spec.radius*2-.02,key+' bore separation')
      }
    }
  }
  assert.deepEqual(seen,new Set(Object.keys(tubePlans)))
})

test('bore mouths have continuous railheads, clear cab sightlines and finite buffers',t=>{
  const kit=mockKit(t),seen=new Set()
  for(const route of routes){
    const c=course(route,1)
    for(const p of tubeSections(c)){
      if(seen.has(p.key))continue
      seen.add(p.key)
      for(const d of [p.from,(p.from+p.to)/2,p.to]){
        const b=trackSection(c,kit,d-3.8,d+3.8)
        b.group.updateMatrixWorld(true)
        const names=new Set()
        for(const m of b.group.children){
          names.add(m.material.name)
          for(const attr of [m.instanceMatrix,m.instanceColor,...Object.values(m.geometry.attributes)])
            if(attr)assert.ok(attr.array.every(Number.isFinite),p.key+' '+m.material.name)
        }
        assert.ok(names.has('chrome')&&names.has('bed')&&names.has('column'),p.key)
        const solids=b.group.children.filter(m=>!m.material.transparent)
        for(const x of [-.79,0,.79]){
          const eye=b.coord(d-2.6,x,2.47)
          const forward=b.coord(d+2.6,x,2.47).sub(eye).normalize()
          const hits=new Raycaster(eye,forward,0,5.18).intersectObjects(solids)
          assert.equal(hits.length,0,p.key+' '+d+' obstruction '+hits[0]?.object.material.name)
        }
        const point=b.coord(d+.29,.7515,.47),down=b.coord(d+.29,.7515,0).sub(point).normalize()
        const contact=new Raycaster(point,down,0,.52).intersectObjects(solids.filter(m=>m.material.name==='chrome'))
        assert.ok(contact.length,p.key+' missing rail head')
        b.dispose()
      }
    }
  }
  assert.equal(seen.size,Object.keys(tubePlans).length)
})
