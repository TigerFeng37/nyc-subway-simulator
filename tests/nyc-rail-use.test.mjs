import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {routes} from '../src/nyc-services.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {railUse} from '../src/nyc-rail-use.ts'
import {parkchester} from '../src/nyc-pelham-rail.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {sidings} from '../src/nyc-sidings.ts'
import {bay50} from '../src/nyc-west-end.ts'
import yard from '../src/data/nyc-sunnyside.json' with {type:'json'}
import {Batch} from '../src/scene/geometry.ts'
import {ballast} from '../src/scene/sunnyside-ground.ts'
import {weatheredRail} from '../src/scene/rail-oxide.ts'
import {runningSurface} from '../src/scene/rail-seats.ts'
import {trackSection} from '../src/scene/way.ts'
import {course,isRailSurface,mockKit} from './nyc-render-helpers.mjs'

test('dusty rail has a shared, mipmapped brown finish without wheel polish or a ground mirror',t=>{
  const kit=mockKit(t)
  kit.material('bed').map=kit.keep(new T.Texture())
  const polished=kit.material(runningSurface(kit),true)
  assert.ok(!kit.has('rail-oxide'))
  const key=weatheredRail(kit),m=kit.material(key,true),map=m.map
  assert.equal(m.roughness,1)
  assert.equal(m.metalness,0)
  assert.ok(m.color.r>m.color.g&&m.color.g>m.color.b)
  assert.equal(m.bumpMap,map)
  assert.equal(map,kit.material(weatheredRail(kit)).map)
  assert.equal(map,kit.material(key,false,true).map)
  assert.equal(map.colorSpace,T.SRGBColorSpace)
  assert.equal(map.wrapS,T.RepeatWrapping)
  assert.equal(map.wrapT,T.RepeatWrapping)
  assert.ok(map.generateMipmaps)
  assert.equal(map.minFilter,T.LinearMipmapLinearFilter)
  const {data}=map.image
  let dark=0,dust=0
  for(let i=0;i<data.length;i+=4){
    if(data[i]<150)dark++
    if(data[i]>222)dust++
  }
  assert.ok(dark>data.length*.005&&dust>data.length*.005)
  const compile=material=>{
    const shader={...T.ShaderLib.standard,uniforms:{}}
    material.onBeforeCompile(shader,{})
    return shader
  }
  assert.equal(compile(polished).uniforms.groundMap,kit.groundReflection.texture)
  assert.equal(compile(m).uniforms.groundMap,undefined)
  assert.ok(polished.metalness>.8&&polished.roughness<.3)
  let released=0
  map.addEventListener('dispose',()=>released++)
  kit.dispose()
  assert.equal(released,1)
})

test('Sunnyside storage ribbons carry continuous dirt UVs beside the working railroad',t=>{
  const b=new Batch(course('7',1),mockKit(t))
  const {material}=ballast(b,{})
  t.after(()=>{b.dispose();material.dispose()})
  for(const i of yard.through)assert.equal(yard.tracks[i][0]&1,0)
  for(const [flag,key] of [[0,'sunnyside-rail'],[1,'rail-oxide']]){
    const mesh=b.group.children.find(m=>m.material.name===key)
    const uv=mesh.geometry.getAttribute('uv')
    let first=0
    for(const row of yard.tracks)if((row[0]&1)===flag){
      // Two edges for each head at every surveyed point on this road.
      const next=first+2*(row.length-1)
      assert.ok(uv.getX(first+1)>uv.getX(first))
      assert.ok(uv.getY(next-4)>uv.getY(first))
      first=next
    }
    assert.equal(uv.count,first)
  }
})

test('the train and its return road stay polished at every modeled passenger platform',()=>{
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir)
    for(const st of c.scenery){
      const d=st.d,row=trackOffsets(c,d,st),other=oppositeOffset(c,d)
      for(const [i,x] of row.entries())if(x===0||x===other){
        assert.equal(railUse(c,st,d,i,row.length),'running',route+' '+dir+' '+st.nyc.id+' road '+i)
      }
    }
  }
})

// Trace the two actual contact patches. This also catches accidentally
// laying polished steel on top of the new material in a second pass.
function check(kit,c,d,roads){
  const b=trackSection(c,kit,d-1.47,d+1.47)
  try{
    b.group.updateMatrixWorld(true)
    const meshes=b.group.children.filter(isRailSurface)
    const down=new T.Vector3(0,-1,0),half=(c.line.train.gauge+.068)*.5
    for(const [x,finish] of roads)for(const side of [-1,1]){
      const ray=new T.Raycaster(b.coord(d,x+side*half,.19),down,.181,.199)
      const found=new Set(ray.intersectObjects(meshes).map(h=>h.object.material.name))
      const name=[c.line.code,c.dir,c.nearestScenery(d).nyc.id,d,x,side].join(' ')
      assert.deepEqual([...found],[finish],name)
    }
  }finally{b.dispose()}
}

for(const dir of [1,-1]){
  test('laid sidings, abandoned faces and neighboring running rails, direction '+dir,t=>{
    const kit=mockKit(t)
    for(const [route,id,unused] of [
      ['1','103',[1]],['4','405',[1]],['5','504',[1,2]],['6','604',[1]],
      ['D','B15',[1]],['N','R04',[1]],['F','F14',[1,2]],['G','G33',[1]],
      ['J','M19',[2]],['J','M21',[1,2]],['L','L28',[2]],['Q','D26',[0]],
      ['C','A14',[1,4]],['A','A42',[0,5]],['A','H02',[1,2]],
      // Scheduled express or another passenger service in the same box.
      ['6','613',[]],['D','D06',[]],['7','715',[]],['J','M13',[]]
    ]){
      const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id===id),d=st.d+dir*3.12
      const row=trackOffsets(c,d,st)
      assert.ok(unused.every(i=>i<row.length))
      check(kit,c,d,row.map((x,i)=>[x,unused.includes(dir>0?i:row.length-1-i)?'rail-oxide':'chrome']))
    }
  })
  test('a storage road inside a running pair and the end of the Pelham express, direction '+dir,t=>{
    const kit=mockKit(t),g=course('G',dir),s=sidings(g).find(q=>q.from==='G22')
    const d=(s.start+s.finish)/2,xs=trackOffsets(g,d)
    check(kit,g,d,[[xs[0],'chrome'],[(xs[0]+xs[1])/2,'rail-oxide'],[xs[1],'chrome']])
    for(const route of ['6','6X']){
      const c=course(route,dir),park=c.scenery.find(st=>st.nyc.id==='608')
      for(const n of [parkchester.inbound.near-12,parkchester.outbound.far+12]){
        const d=park.d-dir*n,[l,m,r]=trackOffsets(c,d)
        check(kit,c,d,[[l,'chrome'],[m,n>parkchester.outbound.far?'rail-oxide':'chrome'],[r,'chrome']])
      }
    }
  })
  test('both leads into the Bay 50 St diamond are non-revenue, direction '+dir,t=>{
    const c=course('D',dir),s=-114,k=-dir
    const d=(k>0?0:c.length)+k*(bay50.mark+s)
    const u=(s-bay50.east)/(bay50.middle-bay50.east)
    const east=3.86*(1-u*(.61+.39*u*(3-2*u)))
    check(mockKit(t),c,d,[[-3.86,'rail-oxide'],[k*east-3.86,'rail-oxide']])
  })
  test('42 St shuttle equipment connections begin beyond the berths, direction '+dir,t=>{
    const c=course('S',dir),kit=mockKit(t)
    for(const st of c.stations){
      const {a,z,rails}=section(st)
      const k=st.nyc.id==='901'?dir:-dir,edge=k>0?z:a
      check(kit,c,edge-k*4,rails.map(x=>[x,'chrome']))
      check(kit,c,edge+k*9,[[rails[k>0?0:1],'rail-oxide']])
    }
  })
  test('C relay switches seen from the A at both terminals, direction '+dir,t=>{
    const c=course('A',dir),kit=mockKit(t)
    const relays=stationPoints(c).filter(q=>q.running==='NYCC'&&
      (q.id==='A09'||q.id==='A55'&&q.pair!==1))
    assert.equal(relays.length,3)
    for(const q of relays){
      const d=(q.a+q.z)/2,row=trackOffsets(c,d)
      check(kit,c,d,[[(row[q.i]+row[q.j])/2,'rail-oxide'],[0,'chrome']])
    }
  })
}
