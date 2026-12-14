import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,MeshStandardMaterial,Scene,Vector3} from 'three'
import {Course} from '../src/course.ts'
import {atlasComplexes,atlasStops,routeLabel} from '../src/nyc-atlas.ts'
import {connections,transferJourney,transferLinks,transferStation} from '../src/nyc-selection.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {Station} from '../src/scene/station.ts'
import {assignedPassages,passageBoard} from '../src/scene/nyc-sign-passages.ts'
import {landingConnection} from '../src/scene/union-gallery-layout.ts'

test('each transfer button starts the selected service at the signed platform',()=>{
  for(const [passage,choices] of Object.entries(connections)){
    assert.ok(choices.length,passage)
    assert.equal(new Set(choices.map(routeLabel)).size,choices.length,passage+' duplicated bullet')
    for(const route of choices){
      const id=transferStation(passage,route)
      const journey=transferJourney(route,passage,-1)
      assert.equal(journey.line.stops[journey.start].code,id,passage+' '+route)
    }
  }
  assert.equal(transferStation('times-east','2'),'127')
  assert.equal(transferStation('times-east','S'),'902')
  assert.equal(transferStation('times-west','A'),'A27')
  assert.equal(transferStation('times-west','7X'),'725')
})

test('a whole interchange has the same passage destinations for every stair order',()=>{
  const flights=[-66,-40,-11,5,29,44,75]
  for(const id in atlasStops){
    const links=transferLinks(id)
    if(!links.length)continue
    for(const link of links){
      const {name,routes}=passageBoard(link)
      assert.equal(routes,atlasStops[transferStation(link)].routes.join(''))
      assert.ok(name&&!name.includes(' - '),id+' '+name)
    }
    const chosen=assignedPassages(id,flights,links,'J',true)
    assert.deepEqual(chosen.filter(Boolean).sort(),[...links].sort(),id)
  }
  const where=(id,to,offsets)=>offsets[assignedPassages(id,offsets,transferLinks(id),'C',true).indexOf('to-'+to)]
  for(const order of [flights,flights.toReversed()]){
    assert.equal(where('A36','E01',order),-66)
    assert.equal(where('E01','A36',order),75)
    assert.equal(where('E01','R25',order),-66)
    assert.equal(where('R27','142',order),-66)
    assert.equal(where('D24','235',order),-66)
    assert.equal(where('D24','R31',order),-11)
  }
})

function surfaces(t){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class{}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}

function sampleStation(kit,route,id,dir){
  const {line}=unionJourney(route,dir,false,true)
  const c=new Course(line,dir,unionTracks(line)),st=c.stations.find(q=>q.nyc.id===id)
  return new Station(c,kit,st,{[line.code]:line},new Scene())
}

test('sparse post grids alternate pairs of longitudinal plates at signed bays',t=>{
  const kit=surfaces(t)
  for(const [route,id] of [['A','A24'],['1','125'],['A','A28'],['N','R03'],['F','F22'],['D','D43']]){
    const station=sampleStation(kit,route,id,1)
    const {pole,alternatePole}=station.nyc.decks[0].panels
    assert.ok(pole&&alternatePole&&pole!==alternatePole,id)
    const hits=[],matrix=new Matrix4()
    for(const item of station.batch.group.children){
      const key=item.material.name
      if(!item.isInstancedMesh||key!==pole&&key!==alternatePole)continue
      for(let i=0;i<item.count;i++){
        item.getMatrixAt(i,matrix)
        const at=new Vector3().setFromMatrixPosition(matrix)
        const normal=new Vector3(0,0,1).transformDirection(matrix)
        hits.push({key,at,normal})
      }
    }
    // Check the actual instances, including faces rendered by different
    // helpers. Each pair must agree on the name and face opposite ways.
    for(const key of [pole,alternatePole]){
      const group=hits.filter(q=>q.key===key)
      assert.ok(group.length>=4,id+' '+key)
      for(const q of group){
        const samePost=hits.filter(p=>q.at.distanceTo(p.at)<.6)
        assert.equal(samePost.length,2,id+' '+key)
        assert.ok(samePost.every(p=>p.key===key),id+' '+key)
        assert.ok(samePost[0].normal.dot(samePost[1].normal)<-.9999,id+' '+key)
      }
    }
    station.dispose()
  }
})

test('single-sided islands do not advertise the unused face as a boarding track',t=>{
  const kit=surfaces(t)
  for(const [route,id] of [['4','420'],['L','L22']])for(const dir of [1,-1]){
    const station=sampleStation(kit,route,id,dir)
    const island=station.nyc.decks.find(q=>q.island),{panels}=island
    assert.equal(panels.plan.kind,'single')
    assert.equal(panels.plan.edges[1],undefined)
    assert.notEqual(panels.clock,panels.clockReverse)
    const items=station.batch.group.children
    const markers=items.filter(item=>item.material.name==='nyc-zebra')
    assert.equal(markers.reduce((s,q)=>s+q.count,0),2,id+' one marker per used edge')
    const signs=items.filter(item=>item.material.name===panels.local)
    const m=new Matrix4()
    let count=0
    for(const q of signs)for(let i=0;i<q.count;i++){
      q.getMatrixAt(i,m)
      const pt=new Vector3().setFromMatrixPosition(m)
      const dist=x=>{
        let min=Infinity
        for(let d=island.a;d<island.z;d+=2)
          min=Math.min(min,pt.distanceTo(station.batch.coord(d,x,3.6)))
        return min
      }
      assert.equal(dist(island.left)>dist(island.right),panels.plan.firstRight,id+' edge '+dir)
      count++
    }
    assert.ok(count>=2,id)
    station.dispose()
  }
})

test('staggered Port Authority islands show the same exits and columns on A, C and E',t=>{
  const kit=surfaces(t)
  const front=new Map()
  for(const service of ['A','C','E'])for(const dir of [1,-1]){
    const station=sampleStation(kit,service,'A27',dir)
    const {batch,nyc}=station
    const keys=batch.group.children.map(item=>item.material.name)
    assert.ok(keys.some(k=>k.includes('Port Authority Bus Terminal')))
    assert.ok(keys.some(k=>k.includes('W 40 St'))&&keys.some(k=>k.includes('W 44 St')))
    for(const deck of nyc.decks){
      assert.ok(!deck.panels.alternatePole)
      const signs=deck.panels.plan.edges.map(edge=>edge.routes.join(''))
      assert.deepEqual(signs,['CE','A'])
      const links=nyc.openings.filter(q=>q.l<deck.right&&q.r>deck.left&&landingConnection(batch,q))
      const at=links.map(q=>Math.round((deck.d-(q.a+q.z)*.5)*dir)).sort((a,b)=>a-b)
      assert.equal(at.length,4)
      if(deck.uptown)assert.ok(at.every(d=>d<0))
      if(front.has(deck.uptown))assert.deepEqual(at,front.get(deck.uptown))
      front.set(deck.uptown,at)
    }
    station.dispose()
  }
})

test('where every stair has a transfer destination, the approach also signs a street exit',t=>{
  const kit=surfaces(t)
  for(const [r,id] of [['E','E01'],['J','M20'],['J','M22'],['J','J27'],['L','L22'],['S','902']]){
    const station=sampleStation(kit,r,id,-1)
    const keys=station.batch.group.children.map(item=>item.material.name)
    assert.ok(keys.some(k=>k.startsWith('602-to-to-')),id)
    assert.ok(keys.some(k=>/^nyc-gate-|^nyc-way-stair-|^union-.*-(exit|stair)$/.test(k)),id)
    station.dispose()
  }
})

// Follow both platform faces from the bottom of each staircase onto its
// signed landing. The long passages load the next platform on selection.
// Lorimer's separate stair and ramp are covered by canarsie-branch, the
// Union Square gallery by union-gallery, and R11 by bmt-platforms.
test('both directions reach the new transfer landings in the detailed stations',t=>{
  const kit=surfaces(t)
  for(const [route,stops] of [
    ['4',['629','631','640']],['6',['629','630','637','639']],
    ['R',['R16','R17']],['N',['Q01']],['L',['L01','L02']]
  ])for(const dir of [1,-1]){
    const {line}=unionJourney(route,dir,false,true)
    const course=new Course(line,dir,unionTracks(line))
    for(const id of stops){
      const st=course.stations.find(s=>s.nyc.id===id)
      const station=new Station(course,kit,st,{[line.code]:line},new Scene())
      const {nyc}=station
      // Canal's lower bridge platforms form the crossing between the
      // Lexington and Centre St lines. Riders pass through Q01 to M20.
      const siblings=atlasComplexes[atlasStops[id].complexId].stops.filter(other=>
        other!==id&&!(id==='639'&&other==='M20'))
      for(const deck of nyc.decks){
        const found=new Set()
        const label=id+' '+route+' dir '+dir+(deck.uptown?' north':' south')
        // Both Bleecker Street platforms and the uptown 6 at 51 Street
        // open laterally onto the IND links. Cross at platform height.
        if(id==='637'||id==='630'&&deck.uptown){
          const x=deck.inward>0?deck.right:deck.left
          const doors=nyc.halls.filter(h=>h.passage&&h.x===x)
          assert.equal(doors.length,1,label)
          const d=(doors[0].a+doors[0].z)/2,k=deck.inward
          const end=nyc.walk(d,x-k*1.31,0,k*2.26)
          assert.ok(k*(end.x-x)>.88,label+' threshold')
          assert.equal(end.height,0)
          const link=nyc.transfer(end.d,end.x,0)
          assert.equal(link,id==='630'?'to-F11':'to-D21')
          assert.equal(nyc.transfer(end.d,end.x,.52),undefined)
          for(const service of connections[link])found.add(transferStation(link,service))
          const back=nyc.walk(end.d,end.x,0,-k*2.26)
          assert.ok(k*(back.x-x)<-1.22,label+' return')
        }
        for(const q of nyc.openings){
          if(q.entry===false||q.r<=deck.left||q.l>=deck.right||!q.rise)continue
          const k=q.ascent*(q.opening==='down'?-1:1)
          const d=(k>0?q.a:q.z)-.52*k,x=(q.l+q.r)*.5
          const span=q.z-q.a
          const middle=nyc.walk(d,x,(.52+span/2)*k,0)
          if(!middle.height)continue
          assert.equal(nyc.transfer(middle.d,x,middle.height),undefined,label+' half landing')
          const end=nyc.walk(middle.d,x,(span/2+.94)*k,0,middle.height)
          const link=nyc.transfer(end.d,x,end.height)
          if(id==='L02'&&-dir*(d-deck.d)< -27){
            // P4/P5 reach the lower eastern control, outside of either
            // PL5/PL6 transfer. Both stairs now have a physical return.
            assert.equal(link,undefined,label+' eastern fare control')
            assert.equal(nyc.walk(end.d,x,d-end.d,0,end.height).height,0,label+' eastern return')
            continue
          }
          if(id==='629'&&!link){
            // The southern crossunder reaches the opposite local direction only.
            assert.ok(st.nyc.level!=='lower'&&-dir*(d-deck.d)<-50,label)
            assert.equal(nyc.walk(end.d,x,d-end.d,0,end.height).height,0,label+' underpass')
            continue
          }
          assert.ok(link,label+' at '+Math.round((d-deck.d)*-dir))
          assert.equal(nyc.transfer(end.d,x,0),undefined,label+' wrong level')
          for(const service of connections[link])found.add(transferStation(link,service))
          const back=nyc.walk(end.d,x,d-end.d,0,end.height)
          if(id==='629'&&q.motor){
            assert.equal(q.motor,1)
            assert.equal(back.height,end.height,label+' one way')
          }else assert.equal(back.height,0,label+' return')
        }
        if(id==='629'&&st.nyc.level==='lower')assert.ok(found.delete(id),label+' other level')
        assert.deepEqual(found,new Set(siblings),label)
      }
      station.dispose()
    }
  }
})


test('street and transfer stairs on surveyed decks lead to the signed end of the platform',t=>{
  const kit=surfaces(t)
  const cases=[
    ['1','127','902','north'],['1','127','725','south'],
    ['A','A36','E01','south'],['E','E01','A36','north'],
    ['B','D24','235','south'],['R','R31','235','north'],
    ['D','B16','N04','south'],['1','142','R27','south'],
    ['R','R27','142','south'],['F','D19','L02','south'],
    ['E','F11','630','south'],['C','A31','L01','south']
  ]
  for(const [route,id,target,end] of cases)for(const dir of [1,-1]){
    const {line}=unionJourney(route,dir,false,true)
    const c=new Course(line,dir,unionTracks(line)),st=c.stations.find(v=>v.nyc.id===id)
    const station=new Station(c,kit,st,{[line.code]:line},new Scene())
    const {batch,nyc}=station
    const link='to-'+target
    for(const deck of nyc.decks){
      const stairs=nyc.openings.filter(q=>q.l<deck.right&&q.r>deck.left&&q.rise)
      const entry=stairs.find(q=>landingConnection(batch,q)===link)
      const message=id+' dir '+dir+' '+link
      assert.ok(entry,message)
      const offset=q=>-dir*((q.a+q.z)/2-deck.d)
      const sorted=stairs.map(offset).sort((a,b)=>a-b)
      const center=(sorted[0]+sorted.at(-1))/2
      assert.ok(end==='south'?offset(entry)<center:offset(entry)>center,message)
      const k=entry.ascent*(entry.opening==='down'?-1:1)
      const x=(entry.l+entry.r)/2,foot=(k>0?entry.a:entry.z)-k*.52
      const step=k*(1.48+entry.z-entry.a)/27
      let p={d:foot,x,height:0}
      for(let j=0;j<27;j++)p=nyc.walk(p.d,p.x,step,0,p.height)
      assert.equal(nyc.transfer(p.d,p.x,p.height),link,message)
      assert.equal(Math.sign(p.height),entry.opening==='down'?-1:1,message)
      const name='602-to-'+link+'-0'+(p.height<0?'-down':'')
      // A short panel may use a fitted copy of the same destination.
      assert.ok(batch.group.children.some(q=>q.material.name.replace(/-fit-\d+$/,'')===name),message)
      for(let j=0;j<27;j++)p=nyc.walk(p.d,p.x,-step,0,p.height)
      assert.equal(p.height,0,message)
    }
    station.dispose()
  }
})
