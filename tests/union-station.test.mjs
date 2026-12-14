import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import * as T from 'three'
import {unionJourney,unionTracks,sites,section,oppositeOffset,platformStart} from '../src/union.ts'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {Station} from '../src/scene/station.ts'
import {trackSection} from '../src/scene/way.ts'
import {doorCentres} from '../src/train/fleet.ts'

const atlas=JSON.parse(readFileSync(new URL('../docs/nyc-stations/NYC-Station-Atlas.json',import.meta.url)))
const routes=['6','4','N','L']
const journey=(route,dir)=>{
  const plan=unionJourney(route,dir,false)
  return {plan,c:new Course(plan.line,dir,unionTracks(plan.line))}
}
test('Union Square uses the physical line record, island count and track order from the atlas',()=>{
  for(const [id,site] of Object.entries(sites)){
    const data=atlas.stops[id]
    assert.equal(site.section,data.decks[0],id)
    assert.equal(site.name.replaceAll('–','-'),data.name)
    assert.equal(site.union!==undefined,data.complexId==='602')
    assert.equal(data.gapFillers.length,id==='635'?2:0)
  }
  for(const route of routes)for(const dir of [-1,1]){
    const {c,plan}=journey(route,dir)
    const st=c.stations[1],{decks,rails,site,other}=section(st)
    assert.equal(site.union,route==='L'?'L03':route==='N'?'R20':'635')
    assert.equal(st.side,route==='L'||route==='6'?-1:1)
    assert.equal(st.half,site.span/2)
    assert.equal(decks.length,route==='L'?1:2)
    assert.equal(rails.length,route==='L'?2:4)
    assert.ok(rails.includes(0)&&rails.includes(other)&&other<0)
    assert.equal(decks[0].d,st.d)
    if(site.stagger)assert.equal(decks[1].d-st.d,site.stagger)
    assert.ok(Math.abs((st.side>0?decks[0].left:-decks[0].right)-st.edge)<.001)
    assert.ok(Math.abs(c.curvature(st.d-16))<(site.union==='635'?.012:.0002))
    if(site.union==='635'&&dir===1)assert.ok(Math.abs(c.curvature(st.d-24))>.006)
    for(let d=1;d<c.length;d++)
      assert.ok(Math.abs(oppositeOffset(c,d)-oppositeOffset(c,d-1))<.19,'continuous return rail')
    for(const platform of c.stations){
      const train=c.line.train
      for(let i=0;i<train.count;i++){
        const center=c.halfTrain-(i+.5)*train.length
        for(const dz of doorCentres(train,i,platform.side,dir)){
          assert.ok(Math.abs(center-dz)+train.doorWidth/2<platform.half)
          assert.ok(platform.edge-c.bodyEdge(center+platform.d,dz,platform.side)>.026)
        }
      }
    }
    const sim=new Simulation(c,plan,'ride')
    for(let t=0;t<600&&sim.phase!=='end';t++)sim.step(1)
    assert.equal(sim.phase,'end')
    assert.equal(sim.results.length,2)
    assert.ok(sim.results.every(r=>!r.corrected&&Math.abs(r.error)<.2))
  }
})

function kitForTest(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}
function geometry(group){
  const materials=new Set()
  group.traverse(obj=>{
    if(!obj.isMesh)return
    const data=obj.isInstancedMesh?obj.instanceMatrix:obj.geometry.attributes.position
    assert.ok(data.array.every(Number.isFinite),obj.material.name)
    materials.add(obj.material.name)
  })
  return materials
}
test('NYC station meshes stream, clear the doors, cut open stairs, animate and release textures',t=>{
  const kit=kitForTest(t),scene=new T.Scene()
  for(const route of routes)for(const dir of [1,-1]){
    const {c}=journey(route,dir)
    const st=c.stations[1],{site,decks}=section(st),f=site.floor
    const station=new Station(c,kit,st,{[c.line.code]:c.line},scene,{initTexture(){}})
    assert.ok(station.pending)
    assert.equal(scene.children.length,0)
    station.prepare(true)
    const clock=kit.material(station.nyc.decks[0].panels.clock).map
    const before=clock.version
    station.update(1,0,0)
    assert.equal(clock.version,before+1,'train at platform')
    station.update(0,0,.05,true)
    assert.equal(clock.version,before+1,'no upload while still stopped')
    station.update(0,0,.1,false)
    assert.equal(clock.version,before+2,'regular times resume after departure')
    station.update(1,0,0)
    scene.updateMatrixWorld(true)
    const keys=geometry(scene)
    assert.equal(!!station.nyc.fillers,site.union==='635')
    assert.ok(keys.has('union-'+site.union+'-pole'))
    assert.ok(keys.has('bumps'))
    assert.ok([...keys].some(k=>k.endsWith('-clock')),route+' has visible clocks')
    const {openings}=station.nyc
    const down=openings.filter(o=>o.opening==='down')
    assert.equal(down.length,route==='N'?2:0)
    const floor=station.batch.group.children.filter(o=>!o.isInstancedMesh&&['bed','cement'].includes(o.material.name))
    for(const {a,z,l,r,opening} of openings){
      const descend=opening==='down'
      const p=station.batch.coord((a+z)/2,(l+r)/2,descend?f+.2:f+3)
      const ray=new T.Raycaster(p,new T.Vector3(0,descend?-1:1,0),0,descend?.3:.76)
      assert.equal(ray.intersectObjects(floor).length,0,'slab plugged a stair or lift')
    }
    for(let i=0;i<c.line.train.count;i++)for(const dz of doorCentres(c.line.train,i,st.side,dir)){
      const d=st.d+c.halfTrain-(i+.5)*c.lengthOfCar-dz
      const start=station.batch.coord(d,st.side*st.edge,f+.98)
      const end=station.batch.coord(d,st.side*(st.edge+1),f+.98)
      const ray=new T.Raycaster(start,end.sub(start).normalize(),0,.68)
      assert.equal(ray.intersectObject(scene).length,0,'blocked doorway '+st.nyc.id+' '+d)
    }
    const spawn=platformStart(st)
    const eye=station.nyc.walk(spawn.d,spawn.x,.2,0)
    assert.ok(eye.d>spawn.d,'view starts in a clear bay')
    const limit=station.nyc.walk(eye.d,eye.x,0,-st.side*5)
    assert.ok(limit.x>decks[0].left+.39&&limit.x<decks[0].right-.39)
    if(route==='L'){
      const chain=station.batch.group.children.find(o=>o.material.name==='union-ES219-tread')
      const m=chain.instanceMatrix.array.slice()
      station.update(0,0,.2)
      assert.notDeepEqual(m,chain.instanceMatrix.array)
    }
    station.dispose()
    assert.equal(scene.children.length,0)
    assert.ok(!kit.has('union-'+site.union+'-pole'))
  }
})
test('track and station geometry stays finite through both sides of each transition',t=>{
  const kit=kitForTest(t)
  for(const route of routes)for(const dir of [-1,1]){
    const {c}=journey(route,dir)
    for(const st of c.stations){
      const {a,z}=section(st),next=c.stations[st.index+1]
      for(const d of [a,z,...next?[(st.d+next.d)/2]:[]]){
        const b=trackSection(c,kit,d-12,d+12)
        assert.ok(geometry(b.group).has('chrome'))
        b.dispose()
      }
      if(st.index===1)continue
      const scene=new T.Scene(),stop=new Station(c,kit,st,{[c.line.code]:c.line},scene)
      assert.ok(geometry(scene).has('bumps'))
      assert.ok(!stop.nyc.fillers)
      stop.dispose()
    }
  }
})
