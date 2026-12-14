import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks,section,platformStart} from '../src/union.ts'
import {Station} from '../src/scene/station.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {doorCentres} from '../src/train/fleet.ts'

function kitForTest(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const key of ['ad0','ad1','ad2','ad3','column','bed','cement','liner','sleeper','tile','grime','granite','stone','porcelain']){
    kit.set(key,new T.MeshStandardMaterial())
  }
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}

// Each record gives the expected per-platform count of upward shafts
// (including accessible lifts), downward shafts and platform-level gate banks.
const profiles={
  L02:['L',8,0,0,'L02-frieze','EL609','EL610'],
  L05:['L',0,0,1,'L05-tablet','L05-TO STREET'],
  R11:['R',6,3,0,'R11-letters','R11-badge-LEXINGTON AVE.','ES215','ES248','ES249'],
  R13:['R',2,0,0,'R13-frieze','R13-tablet','R13-butterflies','R13-pond'],
  R14:['R',4,0,0,'R14-frieze','R14-badge-57','EL282','EL283'],
  R15:['R',0,0,2,'R15-terrazzo','R15-glaze'],
  R16:['R',5,0,0,'R16-frieze','R16-badge-42','EL229','EL230'],
  R17:['R',5,0,0,'R17-monogram','inlay-34'],
  R18:['R',0,0,1,'R18-tablet','R18-machine-'],
  R19:['R',0,0,2,'R19-tablet','R19-hat-'],
  R21:['R',1,0,1,'R21-tablet','R21-village-','R21-newsstand','inlay-NEW YORK UNIVERSITY'],
  R22:['R',0,0,1,'R22-tablet','R22-commuters-','running-bond'],
  R23:['R',0,1,1,'R23-tablet','R23-monogram'],
  Q01:['N',4,0,0,'Q01-tablet','Q01-monogram']
}

function load(kit,id,route,dir){
  const {line}=unionJourney(route,dir,false,id>='R11'&&id<='R16')
  const course=new Course(line,dir,unionTracks(line))
  const st=course.stations.find(st=>st.nyc?.id===id)
  assert.ok(st,id+' absent on '+route)
  const scene=new T.Scene()
  const station=new Station(course,kit,st,{[line.code]:line},scene)
  scene.updateMatrixWorld(true)
  return {course,st,station,scene}
}

function testShaft(station,shaft,f){
  const {a,z,l,r,opening}=shaft,down=opening==='down'
  const slabs=station.batch.group.children.filter(m=>
    m.material.name==='bmt-terrazzo'||m.material.name==='cement')
  for(const t of [.17,.5,.83]){
    const eye=station.batch.coord(a+t*(z-a),(l+r)/2,down?f+.066:f+3.1)
    const ray=new T.Raycaster(eye,new T.Vector3(0,down?-1:1,0),0,down?.12:.62)
    assert.equal(ray.intersectObjects(slabs).length,0,opening+' shaft covered by a slab or vault')
  }
}

for(const [id,[route,up,down,gates,...details]] of Object.entries(profiles)){
  test(id+' keeps its access and tilework when reversing',t=>{
    const kit=kitForTest(t)
    for(const dir of [1,-1]){
      const {st,course,station,scene}=load(kit,id,route,dir)
      const {decks,halls,openings}=station.nyc
      const materials=new Set()
      for(const m of station.batch.group.children){
        const data=m.instanceMatrix??m.geometry.getAttribute('position')
        assert.ok(data.array.every(Number.isFinite),m.material.name)
        materials.add(m.material.name)
      }
      assert.ok(materials.has(id==='R15'?'bmt-R15-terrazzo':'bmt-terrazzo'))
      for(const marker of details)assert.ok([...materials].some(k=>k.includes(marker)),marker)
      const {floor}=section(st).site
      for(const deck of decks){
        const shafts=openings.filter(h=>h.l<deck.right&&h.r>deck.left)
        const extra=id==='R16'&&!deck.uptown?1:0
        assert.equal(shafts.filter(h=>h.opening==='up').length,up+extra)
        assert.equal(shafts.filter(h=>h.opening==='down').length,down)
        const fares=halls.filter(h=>h.x===deck.left||h.x===deck.right)
        assert.equal(fares.length,gates)
        for(const q of [...fares,...shafts]){
          assert.ok(q.a>=deck.a&&q.z<=deck.z,'outside the platform')
          assert.ok(!shafts.some(other=>other!==q&&q.a<other.z&&q.z>other.a&&
            (q.x!==undefined||q.l<other.r&&q.r>other.l)),'overlapping access')
        }
        for(const q of shafts)testShaft(station,q,floor)
      }
      const spawn=platformStart(st)
      assert.ok(station.nyc.walk(spawn.d,spawn.x,.14,0).d>spawn.d,'blocked initial view')
      // Confirm the walking line at the doorways stays clear of the new
      // supports, including the return at the north end of 28 Street.
      const platform=decks[0]
      for(let i=0;i<course.line.train.count;i++){
        const mid=platform.d+course.halfTrain-(i+.5)*course.lengthOfCar
        for(const offset of doorCentres(course.line.train,i,st.side,dir)){
          const d=mid-offset
          const p=station.batch.coord(d,st.side*(st.edge+.002),floor+.971)
          const to=station.batch.coord(d,st.side*(st.edge+1),floor+.971)
          const ray=new T.Raycaster(p,to.sub(p).normalize(),0,.684)
          assert.equal(ray.intersectObject(scene).length,0,'door at '+d)
        }
      }
      station.dispose()
      assert.equal(scene.children.length,0)
      for(const key of materials)if(key.startsWith('bmt-')&&!['bmt-terrazzo','bmt-running-bond','bmt-square-tile'].includes(key)){
        assert.ok(!kit.has(key),'orphaned station texture '+key)
      }
    }
  })
}

test('both Canal levels share only the cornice across streamed stations',t=>{
  const kit=kitForTest(t)
  const upper=load(kit,'R23','R',-1),lower=load(kit,'Q01','N',-1)
  const band='bmt-Canal-frieze'
  assert.ok(kit.has(band))
  upper.station.dispose()
  assert.ok(!kit.has('bmt-R23-monogram'))
  assert.ok(kit.has(band)&&kit.has('bmt-Q01-monogram'))
  lower.station.dispose()
  assert.ok(!kit.has(band)&&!kit.has('bmt-Q01-monogram'))
})

test('Union Square keeps its repeated outer walls and open transfer shafts on R, N and L',t=>{
  const kit=kitForTest(t)
  for(const route of ['N','R','L'])for(const dir of [1,-1]){
    const id=route==='L'?'L03':'R20'
    const {st,station}=load(kit,id,route,dir)
    const {a,z,site}=section(st)
    const meshes=station.batch.group.children
    const detail=key=>meshes.find(m=>m.material.name===key)
    const bands=detail('union-'+id+'-frieze')
    const pictures=detail('union-'+id+'-faience')
    assert.ok(bands&&pictures)
    // Two outside walls. Keep a complete five-foot cadence throughout
    // each station with a central pictorial or U insert every third bay.
    assert.ok(Math.abs(bands.count-2*(z-a)/1.524)<4)
    assert.ok(Math.abs(pictures.count*3-bands.count)<9)
    assert.equal(!!detail('union-L03-deck-drain'),id==='L03')
    assert.ok(detail('bmt-square-tile'))
    assert.ok(detail('bmt-terrazzo'))
    for(const q of station.nyc.openings)testShaft(station,q,site.floor)
    station.dispose()
    assert.equal(kit.has('union-'+id+'-faience'),false)
    assert.equal(kit.has('union-L03-deck-drain'),false)
  }
})

test('Lexington and Canal stairs reach the signed platform only at the correct height',t=>{
  const kit=kitForTest(t)
  for(const [id,route] of [['R11','N'],['Q01','N'],['R23','R']])for(const dir of [1,-1]){
    const {station,st}=load(kit,id,route,dir)
    const {openings,decks}=station.nyc,deck=decks[0],floor=section(st).site.floor
    const slabs=station.batch.group.children.filter(m=>['liner','tile','cement','bmt-terrazzo','bmt-square-tile'].includes(m.material.name))
    const reached=[]
    for(const shaft of openings.filter(h=>h.l<deck.right&&h.r>deck.left)){
      const {a,z,l,r,opening,ascent}=shaft
      const off=-dir*((a+z)*.5-deck.d)
      const expected=id==='R11'?off>0?undefined:opening==='down'?'629-4':'629-6':
        id==='R23'?'Q01':off>55?'R23':off>-23?'639':'to-M20'
      const direction=opening==='down'?-ascent:ascent,foot=direction>0?a:z
      const x=(l+r)*.5
      let p={d:foot-direction*.36,x,height:0}
      if(!expected&&shaft.motor===-1){
        assert.equal(id,'R11')
        const stop=station.nyc.walk(p.d,x,direction,0)
        assert.ok(direction*(stop.d-foot)<.01,'ES249 must carry riders toward the platform')
        continue
      }
      for(let j=0;j<37;j++){
        const prev=p
        p=station.nyc.walk(p.d,p.x,direction*(z-a+1.53)/37,0,p.height)
        assert.ok((p.d-prev.d)*direction>.01,'blocked '+id+' '+off)
        const eye=station.batch.coord(prev.d,x,floor+prev.height+1.61)
        const delta=station.batch.coord(p.d,x,floor+p.height+1.61).sub(eye)
        const length=delta.length()
        const ray=new T.Raycaster(eye,delta.normalize(),0,length)
        assert.equal(ray.intersectObjects(slabs).length,0,'low slab '+id+' '+off+' at '+j)
      }
      assert.equal(station.nyc.transfer(p.d,p.x,p.height),expected)
      assert.equal(station.nyc.transfer(p.d,p.x,0),undefined)
      if(expected)reached.push(expected)
      else assert.ok(id==='R11'&&off>0&&Math.abs(p.height-5.83)<1e-5,'Third Avenue gate landing')
    }
    assert.equal(reached.length,id==='R11'?6:id==='Q01'?4:1)
    station.dispose()
  }
})

test('The Midtown balconies are cut into the ceiling above the physical north end',t=>{
  const kit=kitForTest(t)
  for(const [id,offset,rise] of [['R11',63,.587],['R16',74.51,1.091]])for(const dir of [1,-1]){
    const {station,st}=load(kit,id,'R',dir)
    const plan=section(st),x=(plan.left+plan.right)/2,y=plan.site.floor+3.61+rise
    const slabs=station.batch.group.children.filter(m=>m.material.name==='cement')
    for(const [delta,open] of [[0,true],[-4,true],[4,true],[-11,false],[11,false]]){
      const p=station.batch.coord(st.d-dir*(offset+delta),x,y-.11)
      const ray=new T.Raycaster(p,new T.Vector3(0,1,0),0,.42)
      assert.equal(ray.intersectObjects(slabs).length===0,open,id+' ceiling cut at '+delta)
    }
    station.dispose()
  }
})
