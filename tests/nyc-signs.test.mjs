import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {unionJourney,unionTracks,sites,section} from '../src/union.ts'
import {Course} from '../src/course.ts'
import {Batch} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'
import {bespoke,serviceInfo,signData,stepFree,sharedIsland} from '../src/scene/nyc-sign-content.ts'
import {placeSigns,postNotices} from '../src/scene/nyc-sign-placement.ts'
import {unionSigns,updateClock} from '../src/scene/union-signs.ts'
import {helpPoint,litterBin,woodBench} from '../src/scene/nyc-furniture.ts'

const atlas=JSON.parse(readFileSync(new URL('../docs/nyc-stations/NYC-Station-Atlas.json',import.meta.url)))
const course=(route,dir=1)=>{
  const {line}=unionJourney(route,dir,true,true)
  return new Course(line,dir,unionTracks(line))
}

test('signs advertise the physical services and accessible directions of each modeled stop',()=>{
  for(const id of Object.keys(sites).filter(bespoke)){
    const {routes,ada}=atlas.stops[id]
    assert.ok(signData[id].wall)
    for(const uptown of [false,true]){
      const advertised=serviceInfo(id,uptown).map(board=>board.routes).join('')
      assert.deepEqual(new Set(advertised),new Set(routes),id)
      assert.equal(stepFree(id,uptown),uptown?ada.north:ada.south,id)
      for(let t=0;t<800;t+=7){
        const pair=clockRows(id,uptown,t)
        assert.equal(pair.length,2)
        assert.equal(pair[0].ordinal,1)
        assert.ok(pair[1].ordinal>=2&&pair[1].minutes>=pair[0].minutes)
        for(const row of pair){
          assert.ok(routes.includes(row.route))
          assert.ok(row.minutes>0&&Number.isInteger(row.minutes))
          if(!sharedIsland(id))assert.equal(row.uptown,uptown)
          if(id==='L01')assert.equal(row.uptown,false)
          if(id==='640'&&!uptown)assert.notEqual(row.route,'6','no departing 6 to Brooklyn')
        }
      }
    }
  }
  assert.equal(signData['635'].transfer,'LNQRW')
  assert.equal(signData.R20.transfer,'L456')
  assert.equal(signData.L03.transfer,'NQRW456')
  assert.equal(signData['636'].alternate,'Cooper|Union')
  assert.notEqual(signData.Q01.transfer,signData.R23.transfer)
})

test('countdowns honor the active tracks at Union Square, the terminus and bypassed locals',()=>{
  const both=clockRows('635',false,38,'6','4')
  assert.deepEqual(both.map(r=>[r.route,r.minutes]),[['6',0],['4',0]])
  assert.equal(clockRows('635',false,40,undefined,'4')[0].minutes,0)
  assert.equal(clockRows('640',false,18,'6')[0].minutes,0)
  assert.ok(clockRows('638',true,750,'4').every(r=>r.route==='6'&&r.minutes>0))
  assert.ok(clockRows('R22',false,75,'N').every(r=>r.route!=='N'&&r.minutes>0))
  for(const id of ['L02','L03','L08'])for(const up of [true,false]){
    const reverse=clockRows(id,up,0,undefined,'L')
    assert.deepEqual(reverse.map(r=>r.uptown),[!up,up])
    assert.equal(reverse[0].minutes,0)
    const shared=clockRows(id,up,2,'L','L')
    assert.deepEqual(shared.map(r=>[r.uptown,r.minutes]),[[up,0],[!up,0]])
  }
  assert.equal(clockRows('635',true,50)[0].minutes,clockRows('635',true,0)[0].minutes-1)
  assert.notEqual(clockRows('635',true,7)[1].ordinal,clockRows('635',true,0)[1].ordinal)
})

test('weekday transfers and destinations distinguish branches and platform levels',()=>{
  assert.equal(signData['630'].transfer,'EF')
  assert.equal(signData.L10.transfer,'G')
  assert.equal(signData.R16.transfer,'ACES1237')
  for(const dir of [true,false]){
    for(const [level,routes] of [['upper','6'],['lower','45']]){
      const boards=serviceInfo('629',dir,level)
      assert.deepEqual(boards.map(board=>board.routes),[routes])
      for(const time of [0,219,602]){
        const trains=clockRows('629',dir,time,level==='upper'?'4':'6',undefined,level)
        assert.ok(trains.every(row=>routes.includes(row.route)&&row.minutes>0))
      }
    }
    for(const id of ['R14','R16'])assert.deepEqual(serviceInfo(id,dir).map(a=>a.routes),['NRW','Q'])
    assert.deepEqual(serviceInfo('R17',dir).map(a=>a.routes),['RW','NQ'])
    const lex=clockRows('R11',dir,61,'N','R')
    assert.deepEqual(lex.map(t=>[t.route,t.uptown,t.minutes]),[['N',dir,0],['R',!dir,0]])
    const terminal=clockRows('L01',dir,110,'L')
    assert.equal(terminal[0].uptown,dir)
    assert.equal(terminal[0].minutes,0)
    assert.equal(terminal[1].uptown,false)
    assert.equal(terminal[1].terminalEdge,dir?1:-1)
  }
})

function kitForTest(t){
  globalThis.Path2D=class{}
  globalThis.document={createElement(){
    const calls=[]
    const ctx=new Proxy({},{get:(_,key)=>(...args)=>{
      if(['fillText','scale','rotate'].includes(key))calls.push([key,...args])
      return ctx
    }})
    return {calls,getContext:()=>ctx}
  }}
  const kit=new Surfaces()
  kit.set('column',new T.MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}

function signDeck(b,st,q){
  const uptown=q.opposite!==st.nyc.uptown
  return {...q,uptown,a:q.d-st.half,z:q.d+st.half,panels:unionSigns(b,st.nyc.id,uptown)}
}
const arrows=canvas=>canvas.calls.filter(([op,x,y])=>op==='scale'&&Math.abs(x)===1&&y===1).map(([,x])=>x)

test('displays point to the same service edge on each face and upload only on visible changes',t=>{
  const kit=kitForTest(t)
  for(const dir of [-1,1])for(const route of ['6','4','L','R','N']){
    const c=course(route,dir),b=new Batch(c,kit)
    const st=c.stations.find(s=>sites[s.nyc.id]?.union),id=st.nyc.id
    for(const q of section(st).decks){
      const {uptown,panels:{clock,clockReverse}}=signDeck(b,st,q)
      const a=kit.material(clock).map,z=kit.material(clockReverse).map
      assert.notEqual(a,z)
      const before=[a.version,z.version]
      a.image.calls.length=z.image.calls.length=0
      updateClock(b,id,uptown,clock,true,false,0)
      updateClock(b,id,uptown,clock,true,false,.1)
      updateClock(b,id,uptown,clock,true,false,1)
      assert.deepEqual([a.version,z.version],before.map(v=>v+1))
      const expected=(q.opposite?-1:1)*('4N'.includes(route)?-1:1)
      assert.equal(arrows(a.image)[0],expected)
      assert.deepEqual(arrows(a.image),arrows(z.image).map(x=>-x))
      if(route==='L'){
        updateClock(b,id,uptown,clock,false,false,2,true)
        assert.equal(arrows(a.image).at(-2),-expected)
      }
    }
    b.dispose()
    assert.ok(!kit.has('union-'+id+'-pole'))
  }
})

test('the local N at Times Sq and the Queens/Brooklyn tracks on shared islands have distinct arrows',t=>{
  const kit=kitForTest(t)
  for(const dir of [-1,1]){
    const c=course('N',dir),b=new Batch(c,kit)
    for(const id of ['R11','R14','R16','R17']){
      const st=c.stations.find(s=>s.nyc.id===id)
      for(const q of section(st).decks){
        const {uptown,panels}=signDeck(b,st,q)
        const front=kit.material(panels.clock).map.image
        const back=kit.material(panels.clockReverse).map.image
        front.calls.length=back.calls.length=0
        updateClock(b,id,uptown,panels.clock,true,false,35)
        const expected=(id==='R17'?-1:1)*(q.opposite?-1:1)
        assert.equal(arrows(front)[0],expected)
        assert.equal(arrows(back)[0],-expected)
      }
    }
    b.dispose()
  }
})

test('49 St wall arrivals face the platform and share the overhead train state',t=>{
  const kit=kitForTest(t),c=course('R'),b=new Batch(c,kit)
  const st=c.stations.find(s=>s.nyc.id==='R15')
  const {decks,site:{floor}}=section(st)
  const sides=decks.map(q=>signDeck(b,st,q))
  for(const deck of sides)placeSigns(b,st,deck,[],floor,floor+3.61)
  b.finish()
  b.group.updateMatrixWorld(true)
  const screens=b.group.children
  const map=kit.material('nyc-r15-service').map
  const unchanged=map.version
  for(const {uptown,panels:{clock}} of sides){
    const key=clock+'-information'
    const info=kit.material(key).map
    const version=info.version
    info.image.calls.length=0
    updateClock(b,'R15',uptown,clock,true,false,123)
    updateClock(b,'R15',uptown,clock,true,false,123.4)
    assert.equal(info.version,version+1)
    assert.ok(info.image.calls.some(([op,text])=>op==='fillText'&&text==='Now'))
    assert.ok(info.image.calls.some(([op,text])=>op==='fillText'&&text===(uptown?'Queens Plaza':'Prince St')))
    const screen=screens.find(m=>m.material.name===key),m=new T.Matrix4()
    screen.getMatrixAt(0,m)
    const n=new T.Vector3(0,0,1).transformDirection(m)
    const origin=new T.Vector3().setFromMatrixPosition(m).addScaledVector(n,1.2)
    const first=new T.Raycaster(origin,n.negate()).intersectObjects(screens)[0]
    assert.equal(first.object,screen)
  }
  assert.equal(map.version,unchanged)
  b.dispose()
  assert.ok(!kit.has('nyc-r15-service'))
})

test('a clock and both painted faces remain a rigid assembly around the 635 curve',t=>{
  const kit=kitForTest(t),c=course('6'),b=new Batch(c,kit)
  const st=c.stations.find(s=>s.nyc.id==='635')
  const {decks,site:{floor}}=section(st)
  const deck=signDeck(b,st,decks[0])
  const opening={a:st.d-16,z:st.d-4,l:deck.left+3,r:deck.right-3}
  placeSigns(b,st,deck,[opening],floor,floor+3.61)
  postNotices(b,deck,st.d+4,deck.left+1.35,floor,4)
  b.finish()
  b.group.updateMatrixWorld(true)
  const meshes=b.group.children
  const get=key=>meshes.find(m=>m.material.name===key)
  assert.ok(get('nyc-moving-platform')&&get('nyc-no-clearance')&&get('nyc-moving-card--1'))
  const front=get(deck.panels.clock),back=get(deck.panels.clockReverse)
  assert.equal(front.count,back.count)
  assert.ok(front.count>=2)
  const a=new T.Matrix4(),z=new T.Matrix4()
  const start=new T.Vector3(),end=new T.Vector3()
  for(let i=0;i<front.count;i++){
    front.getMatrixAt(i,a)
    back.getMatrixAt(i,z)
    const normal=new T.Vector3(0,0,1).transformDirection(a)
    start.setFromMatrixPosition(a)
    end.setFromMatrixPosition(z)
    assert.ok(Math.abs(end.sub(start).dot(normal)+.185)<.001)
    for(const face of [a,z])for(const x of [-.42,0,.42]){
      // On an offset rail a second chainage for the screen face would
      // bury some of the letters behind the flat cabinet.
      const n=new T.Vector3(0,0,1).transformDirection(face)
      const point=new T.Vector3(x,0,0).applyMatrix4(face).addScaledVector(n,.06)
      const ray=new T.Raycaster(point,n.negate(),0,.09)
      const first=ray.intersectObjects(meshes)[0]
      assert.equal(first.object,face===a?front:back)
    }
  }
  b.dispose()
  assert.equal(kit.has(deck.panels.clock),false)
  assert.equal(kit.has('nyc-no-clearance'),false)
})

test('opposite sides of a fare sign identify a common exit wall',t=>{
  const kit=kitForTest(t),c=course('R'),b=new Batch(c,kit)
  const st=c.stations.find(s=>s.nyc.id==='R19')
  const {decks,site:{floor}}=section(st)
  const deck=signDeck(b,st,decks[0])
  const hall={a:st.d-7,z:st.d+7,x:deck.right,s:-1,street:'23 St & Broadway'}
  placeSigns(b,st,deck,[],floor,floor+3.61,[hall])
  b.finish()
  for(const side of [-1,1]){
    const key='nyc-gate-'+hall.street+'-'+side+'-false'
    const panel=b.group.children.find(m=>m.material.name===key)
    const a=new T.Matrix4()
    panel.getMatrixAt(0,a)
    const arrow=kit.material(key).map.image.calls.find(([op])=>op==='rotate')[1]
    const axis=new T.Vector3(Math.sign(arrow),0,0).transformDirection(a)
    const p=c.frame(st.d)
    assert.ok(axis.x*(-p.dz)+axis.z*p.dx>.99,side)
  }
  assert.ok(kit.has('nyc-other-end'))
  b.dispose()
})

test('Union Square columns keep the alternating IDs and only carry moving warnings at the moving edge',t=>{
  const kit=kitForTest(t)
  for(const [route,id] of [['R','R20'],['L','L03'],['6','635']]){
    const c=course(route),b=new Batch(c,kit)
    const st=c.stations.find(s=>s.nyc.id===id)
    const {decks,site:{floor}}=section(st)
    const deck=signDeck(b,st,decks[0])
    for(let i=0;i<7;i++)postNotices(b,deck,st.d+i*4.572,deck.left+1.35,floor,i)
    b.finish()
    const names=b.group.children.map(m=>m.material.name)
    assert.ok(!names.some(name=>/^nyc-(?:notice|card)-/.test(name)))
    assert.ok(names.includes(deck.panels.pole)&&names.includes(deck.panels.alternatePole))
    assert.equal(names.some(name=>name.startsWith('nyc-moving-card')),id==='635')
    b.dispose()
    assert.ok(!kit.has(deck.panels.pole))
  }
})

test('NYC fixtures fit their walking clearances and keep the Help Point controls exposed',t=>{
  const kit=kitForTest(t),c=course('6')
  for(const [build,id,material,width,length,height] of [
    [woodBench,'635','nyc-varnished-oak',.36,1.28,.84],
    [woodBench,'633','nyc-laminated-oak',.36,1.28,.84],
    [litterBin,'635','nyc-litter',.29,.29,1.02],
    [helpPoint,'635','nyc-help-beacon',.18,.18,2.16]
  ])for(const side of [-1,1]){
    const b=new Batch(c,kit),st=c.stations.find(s=>s.nyc.id===id)
    const {decks,site:{floor}}=section(st)
    const d=st.d-16,x=(decks[0].left+decks[0].right)/2
    build(b,d,x,floor,side)
    b.finish()
    b.group.updateMatrixWorld(true)
    const meshes=b.group.children.filter(mesh=>mesh.material.name!=='shadow')
    const toLocal=new T.Matrix4().makeRotationY(b.frame(d).yaw).setPosition(b.coord(d,x,floor)).invert()
    const bounds=new T.Box3(),m=new T.Matrix4()
    for(const mesh of meshes){
      mesh.geometry.computeBoundingBox()
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m)
        bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(m.premultiply(toLocal)))
      }
    }
    assert.ok(bounds.min.x>=-width&&bounds.max.x<=width,material)
    assert.ok(bounds.min.z>=-length&&bounds.max.z<=length,material)
    assert.ok(Math.abs(bounds.min.y)<.001&&bounds.max.y<=height&&bounds.max.y>height-.05,material)
    if(build===helpPoint){
      const from=b.coord(d,x-side*.38,floor+1.16)
      const aim=b.coord(d,x,floor+1.16).sub(from).normalize()
      const first=new T.Raycaster(from,aim).intersectObjects(meshes)[0]
      assert.equal(first.object.material.name,'nyc-help-controls')
    }
    if(build===litterBin){
      const from=b.coord(d,x,floor+1.14)
      const first=new T.Raycaster(from,new T.Vector3(0,-1,0)).intersectObjects(meshes)[0]
      assert.equal(first.object.material.name,'rubber')
      assert.ok(first.distance>.22&&first.distance<.24)
    }
    assert.ok(kit.has(material))
    b.dispose()
    assert.ok(!kit.has(material))
  }
})
