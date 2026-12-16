import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Scene,Vector3} from 'three'
import {atlasGround,atlasStops,outdoorRailRise,outdoorRailSource,streetElevation} from '../src/nyc-atlas.ts'
import {coneyHeight} from '../src/nyc-coney.ts'
import {physicalNorth} from '../src/nyc-decks.ts'
import {citySpans,streetHeight,waterLevel} from '../src/nyc-land.ts'
import {section,trackOffsets} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {cityPortal,streetScene} from '../src/scene/nyc-open.ts'
import {plazaGround,upperRise} from '../src/scene/outdoor-plaza-access.ts'
import {surfEntrance} from '../src/scene/outdoor-stillwell.ts'
import {Station} from '../src/scene/station.ts'
import {railsAt} from '../src/scene/way.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const near=(a,b,why)=>assert.ok(Math.abs(a-b)<.0001,why+' '+a+' vs '+b)

test('outdoor records distinguish exposed tracks from covered stops and preserve cuts',()=>{
  const outside=Object.keys(atlasStops).filter(id=>atlasStops[id].structure!=='Subway')
  const method=kind=>outside.filter(id=>outdoorRailSource(id)===kind).sort()
  assert.deepEqual(method('interpolated'),['504','L29','S04'])
  assert.deepEqual(method('approach'),['S31'])
  assert.deepEqual(method('published'),['211','601','608','F22'])
  assert.equal(method('lidar').length,205)
  near(outdoorRailRise('211')+1.097,5.08+3.518,'ES122 and ES123 at Pelham Parkway')
  near(outdoorRailRise('601')+1.097,(178+176)*.0254,'EL121 street and EL122 platform cars')
  near(outdoorRailRise('608')+1.097,338.75*.0254,'EL521 and EL522 through cars')
  for(const id of outside){
    assert.ok(Number.isFinite(streetElevation(id)+atlasGround(id)),id)
    const rise=outdoorRailRise(id)
    assert.ok(rise> -10&&rise<27,id)
    if(atlasStops[id].structure==='Elevated'||atlasStops[id].structure==='Viaduct')
      assert.ok(rise>0,id)
  }
  assert.ok(atlasGround('N03')>5&&atlasGround('N03')<6)
  assert.ok(atlasGround('D32')< -2&&atlasGround('D32')> -3)
  assert.ok(Math.abs(atlasGround('L29'))<.5)
  near(streetElevation('S31')-atlasGround('S31'),3,'St George terminal throat')
  assert.ok(atlasGround('504')>7&&atlasGround('504')<8,'Dyre tunnel interpolation')
  assert.ok(atlasGround('S26')< -6,'Old Town Road crossing')
})

test('Astoria and both Queensboro services share the measured street and track levels',()=>{
  for(const route of ['N','W','7','7X'])for(const dir of [1,-1]){
    const c=course(route,dir)
    const astoria=route==='N'||route==='W'
    const plaza=c.scenery.find(s=>s.nyc.id===(astoria?'R09':'718'))
    const rail=dir===1?15.9:20.9
    near(plaza.railZ,rail,route)
    near(plaza.ground,7.3,route)
    near(streetHeight(c,plaza.d),plazaGround-(dir===1?0:upperRise),route)
    for(const end of [-280,astoria?620:240]){
      const join=plaza.d+end*dir
      near(c.frame(join).y+streetHeight(c,join),plaza.ground,route)
      for(let u=0;u<=100;u++){
        const d=join+dir*Math.sign(end)*u
        assert.ok(Math.abs(streetHeight(c,d+.5)-streetHeight(c,d-.5))<.06,route+' at '+d)
      }
    }
    if(astoria){
      const st=c.scenery.find(s=>s.nyc.id==='R03')
      near(st.railZ,19.1,route)
      near(st.ground,10.9,route)
      near(c.frame(st.d).y+section(st).site.floor,20.234,route)
    }
  }
})

test('East River bridge approaches join smoothly while both water planes stay level',()=>{
  for(const route of ['B','D','N','Q','J','M','Z'])for(const dir of [1,-1]){
    const c=course(route,dir)
    const {kind,from,to,shore,farShore}=citySpans(c).find(p=>p.kind==='manhattan'||p.kind==='williamsburg')
    near(waterLevel(kind),0,route)
    for(const d of [shore,(shore+farShore)/2,farShore])
      near(c.frame(d).y+streetHeight(c,d),waterLevel(kind)+1.14,route)
    for(const [join,s] of [[from,1],[to,-1]]){
      near(streetHeight(c,join-.001),streetHeight(c,join+.001),route)
      for(let u=0;u<=180;u++){
        const d=join+s*u
        assert.ok(Math.abs(streetHeight(c,d+.5)-streetHeight(c,d-.5))<.2,route+' at '+d)
      }
    }
  }
})

test('Smith–9 Sts has 87.5 ft from street to the rendered rail base in both directions',t=>{
  const kit=mockKit(t)
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F22')
    assert.equal(st.elevationSource,'published')
    const street=d=>c.frame(d).y+streetHeight(c,d)
    near(street(st.d),2.1,route)
    near(street(st.d)-waterLevel('gowanus'),2.1,route)
    for(const north of [-90,0,68,112,162,191])
      near(street(st.d-dir*north),st.ground,route+' at '+north)
    for(const [north,ground] of [[250,5.3],[280,6.3],[310,6.8],[340,7.1],[370,7.5],
      [400,8.6],[430,9.1],[490,10.7],[560,12.9],[650,15.6]]){
      assert.ok(Math.abs(street(st.d-dir*north)-ground)<.5,route+' at '+north)
    }
    for(const north of [191,250,400,560,650,832]){
      const d=st.d-dir*north
      assert.ok(Math.abs(street(d-.01)-street(d+.01))<.01,route)
    }
    const gate=st.d-dir*650
    assert.equal(c.tunnel(gate-dir*2),true)
    assert.equal(c.tunnel(gate+dir*2),false)
    near(c.limit(gate-2),c.limit(gate+2),route)
    const b=new Batch(c,kit)
    // Isolate the running rails from the lower guard rails and ties.
    railsAt(b,st.d-3,st.d+3,false,true,true,undefined,0,true)
    b.finish()
    const bounds=name=>{
      const mesh=b.group.children.find(m=>!m.isInstancedMesh&&m.material.name===name)
      mesh.geometry.computeBoundingBox()
      return mesh.geometry.boundingBox
    }
    near((bounds('grime').min.y-street(st.d))/.3048,87.5,route)
    near(bounds('chrome').max.y-street(st.d),26.82,route)
    near(st.railZ+section(st).site.floor-street(st.d),27.954,route)
    b.dispose()
  }
})

test('the Culver approach streets and portal clear all four tracks',t=>{
  const kit=mockKit(t)
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F22')
    const b=new Batch(c,kit),approach=st.d-dir*445,gate=st.d-dir*650
    streetScene(b,approach-25,approach+25,false)
    cityPortal(b,gate)
    b.finish()
    b.group.updateMatrixWorld(true)
    for(const [d,length] of [[approach,25],[gate,5]]){
      const rails=trackOffsets(c,d)
      assert.equal(rails.length,4)
      for(const rail of rails)for(const dx of [-1.54,0,1.54])for(const y of [.44,.86,1.5,2.1,3.74]){
        const p=b.coord(d-length,rail+dx,y),v=b.coord(d+length,rail+dx,y).sub(p)
        const hits=new Raycaster(p,v.clone().normalize(),0,v.length()).intersectObjects(b.group.children)
        assert.equal(hits.length,0,route+' at '+d+' '+hits[0]?.object.material.name)
      }
    }
    b.dispose()
  }
})

test('Aquarium running rails, scenic tracks and middle stairs agree across both levels',t=>{
  const kit=mockKit(t)
  for(const route of ['F','FX','Q'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.stations.find(s=>s.nyc.id==='D42')
    const upper=route==='Q',rail=upper?14.5:9,north=physicalNorth(c,'D42')
    near(st.ground,2,route)
    near(st.railZ,rail,route)
    near(coneyHeight(route[0],360),rail,route)
    near(c.frame(st.d+dir*204).y,rail,route)
    const scene=new Scene(),station=new Station(c,kit,st,{[c.line.code]:c.line},scene)
    const {batch,nyc}=station
    const middle=nyc.openings.filter(o=>Math.abs((o.a+o.z)/2-st.d-north*8)<.1)
    assert.equal(middle.length,2)
    for(const o of middle){
      assert.equal(o.opening,upper?'down':'up')
      assert.equal(o.ascent,north)
      near(o.rise,5.5,route)
    }
    if(!upper){
      scene.updateMatrixWorld(true)
      for(const x of nyc.plan.rails){
        const p=batch.coord(st.d+10,x+(c.line.train.gauge+.068)/2,6)
        const ray=new Raycaster(p,new Vector3(0,-1,0),0,1)
        const [head]=ray.intersectObjects(station.steps.group.children)
        assert.equal(head?.object.material.name,'chrome')
        near(head.point.y,14.5,route)
      }
    }
    station.dispose()
  }
})

test('Surf Avenue masonry stays clear of the two central through tracks at Stillwell',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('F',dir),st=c.scenery.find(s=>s.nyc.id==='D43'),plan=section(st)
    const north=physicalNorth(c,'D43'),d=north>0?plan.a:plan.z
    const b=new Batch(c,kit)
    surfEntrance({b,plan},d,-north,streetHeight(c,d)+.01)
    b.finish()
    b.group.updateMatrixWorld(true)
    const ray=(x,h)=>{
      const a=b.coord(d-2,x,h),delta=b.coord(d+2,x,h).sub(a)
      return new Raycaster(a,delta.clone().normalize(),0,delta.length()).intersectObjects(b.group.children)
    }
    for(const track of plan.rails.slice(3,5)){
      assert.ok(ray(track,st.ground-st.railZ+2).length)
      for(const h of [-.2,.3,1.4])assert.equal(ray(track,h).length,0)
    }
    b.dispose()
  }
})
