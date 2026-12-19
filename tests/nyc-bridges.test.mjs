import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks,trackOffsets} from '../src/union.ts'
import {citySpans,spanAt,waterLevel} from '../src/nyc-land.ts'
import {Batch} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {bridgeSection} from '../src/scene/nyc-bridges.ts'
import {center,rhythm} from '../src/scene/nyc-bridge-steel.ts'
import {pivot} from '../src/scene/nyc-bridge-bay.ts'
import {suspension,suspensionSkyline,suspensionRoads} from '../src/scene/nyc-bridge-suspension.ts'
import {liftSkyline} from '../src/scene/nyc-bridge-lift.ts'
import {NYCWaters} from '../src/scene/nyc-bridge-water.ts'

function build(route,dir=1){
  const {line}=unionJourney(route,dir,true,true)
  return new Course(line,dir,unionTracks(line))
}

function surfaces(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const kit=new Surfaces()
  for(const name of ['grime','column','sleeper','bed','cement','stone'])kit.set(name,new T.MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document})
  return kit
}

const east=p=>p.kind==='manhattan'||p.kind==='williamsburg'
const draw=p=>p.kind==='northChannel'||p.kind==='southChannel'

test('bridge stations and shores reverse at the same physical positions',()=>{
  const variants={B:['manhattan'],D:['manhattan'],N:['manhattan'],Q:['manhattan'],
    M:['williamsburg'],J:['williamsburg'],Z:['williamsburg'],'1':['broadway'],F:['gowanus'],G:['gowanus'],
    A:['northChannel','broadChannel','southChannel'],SR:['broadChannel','southChannel'],L:[]}
  for(const [route,kinds] of Object.entries(variants)){
    const a=build(route),b=build(route,-1),forward=citySpans(a),reverse=citySpans(b).toReversed()
    assert.deepEqual(forward.map(q=>q.kind),kinds,route)
    assert.deepEqual(reverse.map(q=>q.kind),kinds,route)
    for(const [i,p] of forward.entries()){
      const q=reverse[i]
      for(const [v,w] of [[p.from,q.to],[p.shore,q.farShore],[p.farShore,q.shore],[p.to,q.from]])
        assert.ok(Math.abs(v+w-a.length)<.01,route+' '+p.kind)
      for(const [c,t] of [[a,p],[b,q]]){
        assert.ok(t.from<t.shore&&t.shore<t.farShore&&t.farShore<t.to)
        assert.equal(spanAt(c,center(t)),t)
        assert.equal(c.tunnel(center(t)),false)
        if(t.kind==='gowanus')continue
        const expected=t.kind==='broadway'?[0,-3.86,-7.72]:[0,-3.86]
        for(const d of [t.shore,center(t),t.farShore])assert.deepEqual(trackOffsets(c,d).map(x=>+x.toFixed(6)),expected,route)
        if(draw(t)){
          const mid=pivot(t,c.dir)
          const source=c.scenery.find(st=>st.nyc.id===(t.kind==='southChannel'?'H04':'H03'))
          const mark=c.dir===1?source.stop.d:c.length-source.stop.d
          assert.ok(Math.abs(c.dir*(mid-mark)-(t.kind==='southChannel'?1450:1835))<1)
          assert.ok(c.frame(mid).y-waterLevel(t.kind)>9.3)
        }
      }
    }
  }
})

test('one transverse frame per stationing when a stream tile cuts a panel',()=>{
  const full=[],pieces=[]
  rhythm(-40,40,0,5,(d,i)=>full.push([d,i]))
  const cuts=[-40,-10.3,-10,.001,2.44,15.00000001,34,40]
  for(let i=1;i<cuts.length;i++)rhythm(cuts[i-1],cuts[i],0,5,(d,i)=>pieces.push([d,i]))
  assert.deepEqual(full,pieces)
})

function finite(group){
  group.traverse(o=>{
    if(!o.isMesh)return
    for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),o.material.name)
    if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.material.name)
  })
}

for(const [route,kind,dir] of [['D','manhattan',1],['Q','manhattan',-1],['J','williamsburg',1],
  ['1','broadway',-1],['A','northChannel',1],['A','broadChannel',1],['SR','southChannel',-1]]){
  test(route+' '+kind+' car envelope passes the trusses, posts and tower legs',t=>{
    const c=build(route,dir),p=citySpans(c).find(p=>p.kind===kind)
    const kit=surfaces(t),b=new Batch(c,kit,'Test crossing')
    const mid=draw(p)?pivot(p,dir):center(p)
    const windows=draw(p)?[mid-39,mid,mid+39]:[mid]
    const rails=trackOffsets(c,mid).slice()
    if(east(p)){
      const q=suspension(c,p)
      suspensionSkyline(b,p)
      windows.push(p.from+24,p.to-24,mid-q.half,mid+q.half,mid-q.anchor,mid+q.anchor)
      if(q.man)rails.push(q.x-10.92*q.side+1.93,q.x-10.92*q.side-1.93)
    }
    if(kind==='broadway'){
      liftSkyline(b,p)
      windows.push(mid-46.33,mid+46.33)
    }
    if(kind==='northChannel')windows.push(p.shore-116)
    for(const d of windows)assert.ok(bridgeSection(b,d-12,d+12))
    assert.equal(bridgeSection(b,p.from-19,p.from-11),false)
    b.finish()
    t.after(()=>b.dispose())
    b.group.updateMatrixWorld(true)
    finite(b.group)
    const materials=b.group.children.map(o=>o.material.name)
    assert.ok(materials.includes('column')&&materials.includes('steel'))
    if(east(p)||kind==='broadway'||draw(p))assert.ok(materials.includes('bridge-laced-steel'))
    for(const d of windows)for(const rail of rails)for(const x of [-1.54,0,1.54])for(const y of [.39,2.1,3.78]){
      const start=b.coord(d-11,rail+x,y),v=b.coord(d+11,rail+x,y).sub(start)
      const ray=new T.Raycaster(start,v.clone().normalize(),0,v.length())
      const hits=ray.intersectObjects(b.group.children)
      assert.ok(!hits.length,[kind,d-mid,rail,x,y,hits[0]?.object.material.name,hits[0]?.distance].join(' '))
    }
  })
}

for(const [route,dir] of [['N',1],['M',-1],['1',1],['A',-1],['F',1]]){
  test(route+' water intersects its mapped shorelines, and animated objects unload',t=>{
    const c=build(route,dir),kit=surfaces(t)
    const scene=new T.Scene(),material=new T.ShaderMaterial()
    const water=new NYCWaters(c,kit,scene,material)
    t.after(()=>{water.dispose();material.dispose()})
    assert.equal(scene.children.length,1)
    const district=scene.children[0]
    const mesh=district.children.find(o=>o.name.startsWith('Tidal water'))
    const bank=district.children.find(o=>o.isMesh&&o!==mesh)
    for(const p of citySpans(c)){
      const mid=center(p)
      water.update(mid,37.61)
      scene.updateMatrixWorld(true)
      assert.ok(district.visible)
      assert.equal(mesh.position.y,waterLevel(p.kind))
      finite(scene)
      for(const t of [-.05,.11,.38,.56,.85,1.06]){
        const d=p.shore+t*(p.farShore-p.shore),v=c.frame(d)
        const ray=new T.Raycaster(new T.Vector3(v.x,30,v.z),new T.Vector3(0,-1,0))
        assert.equal(ray.intersectObject(mesh).length>0,t>0&&t<1,p.kind+' water at '+t)
        assert.equal(ray.intersectObject(bank).length>0,t<0||t>1,p.kind+' bank at '+t)
      }
      if(east(p)||p.kind==='broadway'){
        const road=district.getObjectByName('Bridge road traffic')
        assert.ok(road.children.length>=2)
        const q=road.children[0],before=q.instanceMatrix.array.slice()
        water.update(mid,38.16)
        assert.notDeepEqual(before,q.instanceMatrix.array)
        water.update(mid,37.61)
        assert.deepEqual(before,q.instanceMatrix.array)
      }
      if(east(p)){
        const ferry=district.children.filter(q=>q.name==='East River ferry')
        assert.equal(ferry.length,2)
        const motion=material.uniforms.ferries.value
        assert.equal(motion.length,ferry.length)
        for(let i=0;i<24;i++){
          const now=16.363*i
          water.update(mid,now-.01)
          const previous=ferry.map(b=>b.position.clone())
          water.update(mid,now)
          for(const [j,boat] of ferry.entries()){
            const ray=new T.Raycaster(boat.position.clone().setY(8),new T.Vector3(0,-1,0))
            assert.ok(ray.intersectObject(mesh).length,'ferry stays in the East River')
            // A change of direction in the orbit must also turn the wake.
            const {x,z}=boat.position,v=motion[j]
            assert.equal(v.x,x)
            assert.equal(v.y,z)
            assert.ok(Math.hypot(v.z-(x-previous[j].x)*100,v.w-(z-previous[j].z)*100)<.001)
            const axis=new T.Vector3(0,0,-1).applyQuaternion(boat.quaternion)
            assert.ok((v.z*axis.x+v.w*axis.z)/Math.hypot(v.z,v.w)>.999)
          }
        }
      }
    }
    water.update(-3200,53)
    assert.equal(district.visible,false)
    water.dispose()
    assert.equal(scene.children.length,0)
  })
}

test('Manhattan upper roadways continue over both approach track pairs outside the truss',t=>{
  const kit=surfaces(t)
  for(const route of ['B','D','N','Q'])for(const dir of [-1,1]){
    const c=build(route,dir),p=citySpans(c)[0],q=suspension(c,p)
    const b=new Batch(c,kit,'Upper approaches')
    suspensionRoads(b,p)
    b.finish()
    b.group.updateMatrixWorld(true)
    for(const d of [p.from+22,q.d-q.anchor-35,q.d+q.anchor+35,p.to-22]){
      for(const side of [-1,1]){
        const ray=new T.Raycaster(b.coord(d,q.x+side*10.92,6.2),new T.Vector3(0,-1,0),0,.45)
        assert.ok(ray.intersectObjects(b.group.children).some(hit=>hit.object.material.name==='base'),route+' '+dir+' '+d)
      }
    }
    b.dispose()
  }
})

test('opposite Manhattan track pair runs into a lined throat at each portal',t=>{
  const kit=surfaces(t)
  for(const route of ['D','Q'])for(const dir of [-1,1]){
    const c=build(route,dir),p=citySpans(c)[0],q=suspension(c,p)
    const m=q.x-q.side*10.92
    for(const [d,k] of [[p.from,-1],[p.to,1]]){
      const b=new Batch(c,kit,'Companion tunnel')
      bridgeSection(b,Math.min(d,d-k*5),Math.max(d,d-k*5))
      b.finish()
      b.group.updateMatrixWorld(true)
      for(const s of [-1,1]){
        const x=m+s*1.93
        const start=b.coord(d-k,x,2),v=b.coord(d+k*6,x,2).sub(start)
        const ray=new T.Raycaster(start,v.clone().normalize(),0,v.length())
        assert.equal(ray.intersectObjects(b.group.children).length,0)
        const roof=new T.Raycaster(b.coord(d+k*5,x,6),new T.Vector3(0,-1,0),0,1.6)
        assert.ok(roof.intersectObjects(b.group.children).length)
      }
      b.dispose()
    }
  }
})
