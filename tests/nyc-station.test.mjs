import {doorCentres} from '../src/train/fleet.ts'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {Station} from '../src/scene/station.ts'

const net=nycNetwork()

// Exercise the actual geometry, instancing and raycasts in Node. Painting
// the canvas and fetching PBR maps are the only browser work skipped here.
function surfaces(t){
  const context=new Proxy({},{get:()=>()=>context})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  globalThis.Path2D=class {}
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D})
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  t.after(()=>kit.dispose())
  return kit
}

test('NYC platforms keep boarding edges clear through the door cycle',t=>{
  const kit=surfaces(t),scene=new T.Scene(),seen=new Set()
  let plates=0
  for(const line of Object.values(net))for(const dir of [1,-1]){
    const course=new Course(line,dir,unionTracks(line))
    for(const st of course.stations){
      // One platform per layout, plus the Union Square gap-filler site.
      const layout=st.nyc?.id==='635'?'635':[st.side,st.layout,st.outside].join('/')
      if(seen.has(layout))continue
      seen.add(layout)
      const station=new Station(course,kit,st,net,scene,{initTexture(){}})
      assert.ok(station.pending)
      assert.equal(scene.children.length,0)
      station.prepare(true)
      assert.equal(scene.children.length,1)
      const signs=station.labels
      const names=new Set()
      scene.traverse(obj=>{
        if(!obj.isMesh)return
        const coords=obj.isInstancedMesh?obj.instanceMatrix:obj.geometry.attributes.position
        assert.ok(coords.array.every(Number.isFinite))
        names.add(obj.material.name)
      })
      // Every New York platform is built from its atlas site, so the
      // signs are that site's panels rather than the generic sheets.
      assert.ok(st.nyc,st.stop.code)
      for(const key of ['bumps',signs.platform])assert.ok(names.has(key),key)
      assert.ok([...names].some(key=>key.startsWith('union-'+st.nyc.id+'-')),st.nyc.id)
      // Only 14 St–Union Sq has gap fillers on the New York network.
      assert.equal(!!station.nyc.fillers,st.nyc.id==='635',st.nyc.id)
      if(station.nyc.fillers)plates++

      const train=line.train,centres=course.carCentres(st.d)
      for(const open of [1,0]){
        station.update(open)
        scene.updateMatrixWorld(true)
        for(let i=0;i<train.count;i++){
          const center=centres[i]
          for(const dz of doorCentres(train,i,st.side,course.dir)){
            const d=center-dz,x=st.side*st.edge
            const eye=station.batch.coord(d,x,train.floor+.95)
            const out=station.batch.coord(d,x+st.side,train.floor+.95).sub(eye).normalize()
            const ray=new T.Raycaster(eye,out,0,.68)
            assert.equal(ray.intersectObject(scene).length,0,st.stop.code+' at door '+dz)
          }
        }
      }
      station.dispose()
      assert.equal(scene.children.length,0)
      assert.ok(!kit.has(signs.pole))
    }
  }
  assert.ok(plates>0)
  t.diagnostic('Checked '+seen.size+' platform layouts')
})
