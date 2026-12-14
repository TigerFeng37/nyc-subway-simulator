import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {gapAt,isTube,trackSection,tunnelLight} from '../src/scene/way.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {trackOffsets,unionTracks} from '../src/union.ts'
import {tubeAt} from '../src/nyc-tubes.ts'
import {boreLight} from '../src/scene/nyc-bore.ts'

const network=nycNetwork()
const course=code=>new Course(network[code],1,unionTracks(network[code]))

// Exercise real Three.js geometry and material lifetimes without decoding
// the photo sheets or needing a browser's 2D canvas implementation.
function surfaces(t){
  const original=globalThis.document
  const gradient={addColorStop(){}}
  const ctx={fillRect(){},fillText(){},strokeRect(){},beginPath(){},arc(){},roundRect(){},fill(){},stroke(){},
    createRadialGradient:()=>gradient,createLinearGradient:()=>gradient}
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const kit=new Surfaces()
  for(const key of ['sleeper','column','cement','bed','liner','stone','grime','tile','granite','porcelain'])kit.set(key,new T.MeshStandardMaterial())
  t.after(()=>{
    kit.dispose()
    if(original===undefined)delete globalThis.document
    else globalThis.document=original
  })
  return kit
}

function checkRails(c,meshes,d,x,side){
  const p=c.place(d,x,-.015)
  const origin=new T.Vector3(p.x,p.y,p.z),right=new T.Vector3(-p.dz,0,p.dx)
  const heads=meshes.filter(m=>m.material.name==='chrome')
  const ray=(direction)=>new T.Raycaster(origin,right.clone().multiplyScalar(direction),0,1).intersectObjects(heads)[0].distance
  assert.ok(Math.abs(ray(-1)+ray(1)-1.435)<.001,'standard gauge measured between the polished inner faces')
  const down=dx=>new T.Raycaster(origin.clone().addScaledVector(right,dx).setY(p.y+1.015),new T.Vector3(0,-1,0),0,2)
    .intersectObjects(meshes)[0]?.distance??Infinity
  for(const rail of [-.7515,.7515])assert.ok(Math.abs(down(rail)-1)<.002,'railheads align with the fleet reference plane')
  assert.ok(down(1.135*side)<.81,'cover board above the conductor')
  assert.ok(down(-1.135*side)>1,'platform side stays clear')
}

// Box sites are two-track cut-and-cover between stations. Tube sites are
// the Clark St, Rutgers St, Cranberry St and Canarsie river crossings,
// where the batch holds one track in its own bore.
for(const [code,a,tube] of [['NYCL',800,false],['NYCG',6000,false],['NYC3',16800,true],['NYCF',26600,true],['NYCA',21000,true],['NYCL',3115,true]]){
  test(code+' keeps the fleet clear of the '+(tube?'iron tube':'steel bents')+' at '+a+' and uses covered third rails',t=>{
    const kit=surfaces(t),c=course(code)
    const d=a+30
    assert.ok(c.tunnel(d))
    assert.equal(isTube(c,d),tube)
    assert.equal(!!tubeAt(c,d),tube)
    const batch=trackSection(c,kit,a,a+60),meshes=batch.group.children
    const side=-c.nearest(d).side
    checkRails(c,meshes,d,0,side)
    if(!tube){
      const tracks=trackOffsets(c,d)
      assert.equal(tracks.length,2)
      assert.ok(Math.abs(tracks[1]+gapAt(c,d))<1e-9,'opposite track at the running gap')
      checkRails(c,meshes,d,tracks[1],-side)
    }
    for(const k of [7,19,30,42,53]){
      const p=c.frame(a+k)
      const origin=new T.Vector3(p.x,p.y+1,p.z)
      const hit=new T.Raycaster(origin,new T.Vector3(0,1,0),0,6).intersectObjects(meshes)[0]
      assert.ok(hit&&hit.distance+1>c.line.train.height+.35,'no overhead wires or missing roof')
    }
    // New York sections measure 46-73k triangles in 25-34 meshes.
    const triangles=meshes.reduce((n,m)=>n+(m.count||1)*m.geometry.index.count/3,0)
    assert.ok(meshes.length<=40&&triangles<75000,'batch repeated details within the 60 m section budget')
    assert.ok(kit.material('wet-bed').roughness<kit.material('bed').roughness)
    // Hundred-foot chain markers are mounted on the box tunnel walls.
    const marker=meshes.find(m=>m.material.name.startsWith('chain-'))?.material.name
    assert.equal(!!marker,!tube)
    if(marker)assert.ok(kit.has(marker))
    batch.dispose()
    if(marker)assert.ok(!kit.has(marker),'release the last reference to a trackside marker')
  })
}

function lampColors(sections){
  const colors=new Set()
  for(const b of sections){
    for(const m of b.group.children.filter(m=>m.material.name==='lamp')){
      for(let i=0;i<m.count;i++){
        const color=new T.Color()
        m.getColorAt(i,color)
        colors.add(color.getHex())
      }
    }
    b.dispose()
  }
  return colors
}

test('adjoining tunnel chunks reuse the same ironwork and alternate warm and cool fixture colors',t=>{
  const kit=surfaces(t)
  // Clark St tube: shared ring geometry and the bore's own lamp cycle.
  const tube=course('NYC3'),bore=tubeAt(tube,16830)
  const rings=[16800,16860].map(a=>trackSection(tube,kit,a,a+60))
  const lathes=rings.map(b=>b.group.children.find(m=>m.geometry.type==='LatheGeometry'))
  assert.ok(lathes.every(m=>m.isInstancedMesh&&m.count>35))
  assert.equal(lathes[0].geometry,lathes[1].geometry)
  const first=Math.ceil((16800-1.25)/7.5)
  const expected=new Set(Array.from({length:16},(_,i)=>boreLight(bore,first+i).color))
  assert.ok(expected.size>1)
  // Blue-light emergency boxes every 150 ft share the lamp material.
  const lit=lampColors(rings)
  assert.ok(lit.delete(0x437cff))
  assert.deepEqual(lit,expected)
  // G box tunnel: wall fittings keep the 7.5 m warm and cool cycle.
  const box=course('NYCG')
  assert.deepEqual(lampColors([6000,6060].map(a=>trackSection(box,kit,a,a+60))),
    new Set(Array.from({length:16},(_,i)=>tunnelLight(6000/7.5+i))))
})
