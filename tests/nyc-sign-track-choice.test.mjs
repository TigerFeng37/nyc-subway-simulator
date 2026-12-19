import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks,section} from '../src/union.ts'
import {atlasRoutes,atlasStops} from '../src/nyc-atlas.ts'
import {callsByStation,connections,transferStation,transferJourney} from '../src/nyc-selection.ts'
import {platformChoice} from '../src/nyc-platform-choice.ts'
import {platformPlan} from '../src/scene/nyc-sign-atlas.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'

function courseFor(route,dir){
  const {line}=unionJourney(route,dir,false,true)
  return new Course(line,dir,unionTracks(line))
}

// Use the platform groups and edge labels from the actual service. A test
// stair lets us exercise every transfer without instantiating all 3D meshes.
function options(course,st){
  const {dir}=course,id=st.nyc.id,route=course.line.code.slice(3)
  const island=section(st).decks[0]
  const uptown=island.direction?island.direction===-1:island.opposite!==st.nyc.uptown
  const plan=island.boards?platformPlan(id,uptown,route,dir,island.boards,island.platform,island.firstRight):undefined
  const deck={...island,uptown,panels:{plan},a:st.d-st.half,z:st.d+st.half}
  const mid=(deck.left+deck.right)/2
  const openings=[{a:st.d+13,z:st.d+23,l:mid-1,r:mid+1,ascent:1,opening:'up'}]
  const look=(x,d=st.d,height=0)=>platformChoice(course,st,[deck],openings,d,x,height)
  const left=look(deck.left+1),right=look(deck.right-1),stairs=look(mid,st.d+12)
  assert.equal(look(mid),undefined,'no prompt in the middle of the aisle')
  assert.equal(look(mid,st.d+12,1.7),undefined,'no platform prompt on a flight')
  assert.equal(look(mid,st.d+24),undefined,'no prompt at the wrong end')
  assert.equal(look(deck.left+1),left,'keep the same choice while walking on this side')
  return [left,right,stairs].filter(Boolean)
}

test('all shared station calls offer valid switches at a boarding edge, stair or dedicated landing',()=>{
  for(const route in atlasRoutes)for(const dir of [1,-1]){
    const c=courseFor(route,dir)
    for(const st of c.stations){
      const id=st.nyc.id,label=route+' '+id+' dir '+dir
      const groups=options(c,st)
      const switched=new Set()
      for(const group of groups){
        assert.equal(group.returnTo,group.where==='across'?route:undefined,label)
        const services=group.trains.map(t=>t.route)
        assert.equal(new Set(services).size,services.length,label)
        for(const t of group.trains){
          assert.notEqual(t.route,route,label)
          assert.ok(t.destination,label)
          const dest=transferStation(t.link,t.route)
          const trip=transferJourney(t.route,t.link,t.dir)
          assert.equal(trip.line.stops[trip.start].code,dest,label)
          assert.equal(trip.dir,t.dir,label)
          assert.equal(atlasStops[id].complexId,atlasStops[dest].complexId,label)
          if(dest===id)switched.add(t.route)
        }
      }
      if(id==='629'){
        const link=st.nyc.level==='lower'?'629-6':'629-4'
        for(const r of connections[link])switched.add(r)
      }
      assert.deepEqual(switched,new Set(callsByStation[id].filter(r=>r!==route)),label)
    }
  }
})

function lookup(route,id,dir=1){
  const c=courseFor(route,dir)
  return options(c,c.stations.find(s=>s.nyc.id===id))
}

test('local, express, peak diamonds and A branches match the physical face of the island',()=>{
  const summary=(route,id)=>Object.fromEntries(lookup(route,id).map(q=>[q.where,q.trains.map(t=>t.route)]))
  assert.deepEqual(summary('6','635'),{track:['6X'],across:['4','5']})
  assert.deepEqual(summary('4','635'),{track:['5'],across:['6','6X']})
  assert.deepEqual(summary('N','R16'),{track:['R','W'],across:['Q']})
  assert.deepEqual(summary('N','R20'),{track:['Q'],across:['R','W']})
  assert.deepEqual(summary('C','A31'),{track:['E'],across:['A','A2']})
  assert.deepEqual(summary('4','626'),{track:['5'],stairs:['6','6X']})
  assert.deepEqual(summary('4','640'),{track:['5'],stairs:['6','6X']})
  const a=lookup('C','A31').find(q=>q.where==='across')
  assert.match(a.trains[0].destination,/Far Rockaway/)
  assert.match(a.trains[1].destination,/Lefferts/)
  assert.deepEqual(lookup('6','632')[0].trains.map(t=>t.route),['6X'])
  assert.deepEqual(lookup('L','L03'),[])
})

test('J and M share a physical direction and Queensboro Plaza has two boarding IDs',()=>{
  const m=lookup('J','M18').find(q=>q.where==='track').trains.find(t=>t.route==='M')
  assert.equal(m.dir,-1)
  assert.match(m.destination,/Forest Hills/)
  const astoria=lookup('7','718',-1).find(q=>q.where==='across')
  assert.deepEqual(astoria.trains.map(t=>t.route),['N','W'])
  assert.ok(astoria.trains.every(t=>t.link==='to-R09'&&t.dir===-1))
})

test('the C shares the E edge downtown and the A edge uptown at Canal St',()=>{
  for(const dir of [1,-1]){
    const groups=lookup('C','A34',dir)
    const sides=Object.fromEntries(groups.map(g=>[g.where,g.trains.map(t=>t.route)]))
    assert.deepEqual(sides,dir>0?{track:['E'],across:['A','A2']}:{track:['A','A2'],across:['E']})
    for(const choice of groups)assert.ok(choice.trains.every(t=>t.dir===dir))
    for(const route of ['A','A2','E']){
      const option=lookup(route,'A34',dir).find(g=>g.trains.some(t=>t.route==='C'))
      assert.equal(option.where,(route==='E')===(dir>0)?'track':'across')
    }
  }
})

test('a local detour keeps the permanent 7 and diamond signs on their normal tracks',()=>{
  for(const dir of [-1,1])for(const route of ['7','7X']){
    const c=courseFor(route,dir)
    for(const id of ['710','711','712','713']){
      const st=c.stations.find(s=>s.nyc.id===id),deck=section(st).decks[0]
      const p=platformPlan(id,dir<0,route,dir,deck.boards,deck.platform,deck.firstRight)
      assert.deepEqual(p.edges[0].routes,['7'])
      assert.equal(p.edges[0].via,'Flushing Local')
      if(id==='712')assert.deepEqual(p.edges[1].routes,['7X'])
      const rows=clockRows(id,dir<0,18,route,undefined,undefined,p)
      assert.equal(rows[0].route,route)
      assert.ok(rows.every(r=>r.terminalEdge===1))
      const trains=options(c,st)
      assert.equal(trains.length,1)
      assert.equal(trains[0].where,'track')
      assert.equal(trains[0].trains[0].route,route==='7'?'7X':'7')
    }
  }
})

test('return service at the opposite level is available only at that level',()=>{
  for(const [route,id] of [['Q','B08'],['M','B08'],['E','F12'],['F','F12'],['D','D14'],['E','D14']])
  for(const dir of [-1,1]){
    const c=courseFor(route,dir),st=c.stations.find(s=>s.nyc.id===id)
    const deck=section(st).decks[0],uptown=dir>0
    const plan=platformPlan(id,uptown,route,dir,deck.boards,deck.platform,deck.firstRight)
    const other={...deck,uptown,panels:{plan},a:st.d-st.half,z:st.d+st.half,opposite:false}
    const look=(isOther,height=0)=>[deck.left+1,deck.right-1].flatMap(x=>
      platformChoice(c,st,[other],[],st.d,x,height,isOther)?.trains??[])
    assert.ok(!look(false).some(t=>t.route===route))
    const train=look(true).find(t=>t.route===route)
    assert.equal(train.dir,-dir,id+' '+route)
    assert.equal(train.link,'to-'+id)
    assert.deepEqual(look(true,.45),[])
    assert.ok(!look(false).some(t=>t.route===route),'the two floor caches are independent')
  }
})
