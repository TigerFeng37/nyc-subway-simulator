import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3,DoubleSide} from 'three'
import {CityGround} from '../src/scene/city-ground.ts'
import {atlasStops} from '../src/nyc-atlas.ts'
import {pointAt} from '../src/lines.ts'
import {routes} from '../src/nyc-services.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('Wilson Avenue upper and lower service share an entrance side, with daylight only on the upper track',()=>{
  for(const dir of [1,-1]){
    const c=course('L',dir)
    const s=c.stations.find(s=>s.nyc.id==='L20')
    assert.equal(s.side,dir)
    assert.equal(s.nyc.level,dir===1?'upper':'lower')
    for(const u of [-429,-421,-360,-83,-12,0,42,86,322,467,476]){
      assert.equal(c.tunnel(s.d+u*dir),dir===-1||u< -424||u>=470,dir+' / '+u)
    }
  }
})

test('the rendered district mesh stays beneath every open cut and the visible mouths of portals',t=>{
  const kit=mockKit(t),seen=new Set()
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,52)
  let count=0
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir)
    const stops=c.stations.filter(st=>atlasStops[st.nyc.id].structure==='Open Cut')
    const marks=stops.flatMap(st=>[st.d-st.half,st.d,st.d+st.half])
    for(const [i,[d,under]] of c.track.zones.entries()){
      if(!i||c.track.zones[i-1][1]===under)continue
      marks.push(d,d+(under?-16:16),d+(under?-60:60))
    }
    if(!marks.length)continue
    for(const st of stops)seen.add(st.nyc.id)
    const ground=new CityGround(kit,c,[])
    ground.mesh.material.side=DoubleSide
    for(const d of marks.sort((a,b)=>a-b)){
      const q=pointAt(c.line.path,dir===1?d:c.length-d)
      ground.update(q.x,q.y,d,[])
      const p=c.frame(d)
      ray.ray.origin.set(p.x,p.y+10,p.z)
      for(const hit of ray.intersectObject(ground.mesh,false)){
        assert.ok(hit.point.y<p.y-.38,route+' / '+dir+' at '+d+', ground '+hit.point.y+' rail '+p.y)
        count++
      }
    }
    ground.dispose()
  }
  assert.deepEqual(seen,new Set(Object.values(atlasStops).filter(s=>s.structure==='Open Cut').map(s=>s.gtfs)))
  assert.ok(count>200)
})
