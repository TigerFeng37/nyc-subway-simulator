import {doorCentres} from '../src/train/fleet.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pointAt,position} from '../src/lines.ts'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {services} from '../src/nyc-services.ts'
import {stockOptions} from '../src/rolling-stock.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'
const network=nycNetwork()
const codes=Object.keys(network)
const tracks=Object.fromEntries(codes.map(code=>[code,unionTracks(network[code])]))
const course=(code='NYC6',dir=1)=>new Course(network[code],dir,tracks[code])
const shared=(a,b)=>{let i=0;while(a.stops[i]&&b.stops[i]&&a.stops[i].code===b.stops[i].code)i++;return i}
// The Rockaway-bound A skips Aqueduct Racetrack (H01), which only has a
// Manhattan-bound platform.
const calls=(line,dir)=>line.code==='NYCA'&&dir===1?line.stops.filter(s=>s.code!=='H01'):line.stops
// Stacked platforms sit a fixed height from the published rail level:
// Canal St (Q01) is on the Manhattan Bridge level and the 4/5 use the
// lower level at Lexington Av/59 St (629).
const stacked={'NYC4 629':-6.7,'NYC5 629':-6.7,'NYCN Q01':-5.52,'NYCQ Q01':-5.52}

test('30 services, shared branch trunks and stops on their mapped paths',()=>{
  assert.equal(codes.length,Object.keys(services).length)
  assert.equal(codes.length,30)
  assert.equal(Object.values(network).flatMap(l=>l.stops).length,865)
  assert.equal(Object.values(network).reduce((x,l)=>x+l.length,0),806184)
  assert.equal(shared(network.NYC6,network.NYC6X),7)
  assert.equal(shared(network.NYCA,network.NYCA2),27)
  assert.equal(shared(network.NYCF,network.NYCFX),25)
  assert.equal(network.NYCA.stops.at(-1).code,'H11')
  assert.equal(network.NYCA2.stops.at(-1).code,'A65')
  assert.equal(network.NYCSR.stops[0].code,'H04')
  assert.ok(network.NYCA.stops.some(s=>s.code==='H04'))
  for(const line of Object.values(network)) for(const s of line.stops){
    const p=pointAt(line.path,s.d)
    assert.ok(Math.hypot(p.x-s.x,p.y-s.y)<.1,line.code+' '+s.en)
  }
})
for(const code of codes)for(const dir of [1,-1]){
  test(code+' '+dir+' end-to-end physical track and automatic stops',()=>{
    const c=course(code,dir),stops=calls(c.line,dir)
    assert.equal(c.stations.length,stops.length)
    assert.ok(Math.abs(c.length-c.line.length)<450,code)
    const order=dir===1?stops:stops.toReversed()
    for(let i=0;i<c.stations.length;i++){
      const s=c.stations[i]
      assert.ok(Math.abs(c.chainage(s.d)-s.stop.d)<.01)
      assert.ok(i===0 || s.d>c.stations[i-1].d+250)
      assert.equal(s.nyc.id,order[i].code)
      assert.equal(c.line.stops[s.i].code,s.nyc.id)
    }
    const sim=new Simulation(c,{line:network[code],dir,start:c.stations[0].i},'ride')
    const events=[]
    sim.events=n=>events.push(n)
    while(sim.elapsed<7000&&sim.phase!=='end'){
      sim.step(.2)
      assert.equal(sim.doors*sim.speed,0)
      assert.ok(sim.velocity>=0&&sim.velocity<=c.line.max+.1)
    }
    assert.equal(sim.phase,'end',sim.current.stop.en+' rem '+sim.remaining+' speed '+sim.speed)
    assert.equal(sim.results.length,c.stations.length-1)
    assert.ok(sim.results.every(r=>!r.corrected&&Math.abs(r.error)<.14))
    for(const n of ['depart','lock','unlock','arrival','close','approach'])assert.equal(events.filter(e=>e===n).length,c.stations.length-1)
  })
}
test('manual door interlock, traction and emergency brake, auto recovery',()=>{
  // Parkchester (608) to St Lawrence Av (609) on the 6.
  const c=course(),s=new Simulation(c,{line:c.line,start:8,dir:1},'drive')
  s.setNotch(5);s.step(1);assert.equal(s.speed,0)
  s.useDoor();s.step(3.8);s.setNotch(5);s.step(15);assert.ok(s.velocity>35)
  s.useDoor();assert.equal(s.doors,0)
  s.setNotch(-9);s.step(18);assert.equal(s.velocity,0)
  s.setNotch(5);s.step(64);assert.equal(s.phase,'missed')
  s.recover();assert.equal(s.phase,'stopped');s.useDoor();s.step(3)
  assert.equal(s.current.i,9);assert.equal(s.doors,1);assert.equal(s.score,0)
})
test('reverse boarding, interpolation and express calls',()=>{
  const c=course('NYCR',-1)
  const train={from:18,to:17,progress:.46,segmentSeconds:90,destinationIndex:13,dir:-1,stopIndices:[18,16,13]}
  const p=position(train,c.line,15)
  assert.ok(c.line.stops[17].d<p&&p<c.line.stops[18].d)
  const s=new Simulation(c,{line:c.line,start:18,dir:-1,train},'ride')
  assert.equal(s.phase,'driving');assert.equal(s.target.i,16)
  s.step(900);assert.equal(s.phase,'end');assert.equal(s.current.i,13);assert.equal(s.results.length,2)
})

test('carried live estimate never overrides the controller or fast forward',()=>{
  const c=course('NYCF',1)
  const train={id:'check',line:'NYCF',dir:1,number:'42',type:'Local',basis:'live',from:0,to:null,
    progress:0,segmentSeconds:0,updatedAt:1000000,destinationIndex:c.line.stops.length-1,stopIndices:[]}
  const s=new Simulation(c,{line:c.line,dir:1,start:0,train},'ride')
  s.observe(train,1000000,1001110,1)
  assert.equal(s.following,true)
  s.step(10)
  assert.equal(s.phase,'open')
  const update={...train,to:1,progress:.7,segmentSeconds:65}
  s.observe(update,1000000,1001120,1)
  assert.equal(s.position,0)
  s.step(9)
  assert.equal(s.phase,'driving')
  const p=s.position
  s.observe(train,1000000,1001125,2)
  assert.equal(s.following,false)
  s.observe(train,1000000,1140000,1)
  assert.equal(s.following,false)
  s.switchMode();s.observe(train,1000000,1001000,1)
  assert.equal(s.following,false)
  assert.equal(s.position,p)
})
test('all profiles have finite gradients and level station centres',()=>{
  for(const code of codes)for(const dir of [1,-1]){
    const c=course(code,dir)
    for(let d=0;d<c.length;d+=5){
      assert.ok(Math.abs(c.grade(d))<.05,code+' '+dir+' '+d)
    }
    for(const st of c.stations){
      assert.ok(Math.abs(c.grade(st.d))<.00001)
      const offset=stacked[code+' '+st.nyc.id]??0
      assert.ok(Math.abs(c.frame(st.d).y-st.railZ-offset)<.012,code+' '+st.nyc.id)
    }
  }
  assert.equal(course('NYC6').stations[0].side,-1)
  assert.equal(course('NYC6').stations[1].side,1)
  assert.equal(course('NYC7',-1).stations[0].side,-1)
})
test('driver assistance can land under power without a premature departure',()=>{
  for(const code of codes)for(const dir of [1,-1]){
    const c=course(code,dir)
    const s=new Simulation(c,{line:c.line,dir,start:c.stations[0].i},'drive')
    s.driverAssist=true;s.useDoor();s.step(4)
    assert.equal(s.phase,'closed')
    s.setNotch(5)
    s.step(240)
    assert.equal(s.phase,'stopped',code+' '+dir+' '+s.remaining)
    assert.ok(!s.results[0].corrected&&Math.abs(s.lastError)<.25)
    assert.equal(s.doors,0)
  }
})

test('clearance at every station and door on both tracks for all train selections',t=>{
  let min=Infinity,largest=0,pairs=0,total=0,fillers=0,poseGap=Infinity,expected=0
  const cases=codes.flatMap(code=>stockOptions(network[code]).map(spec=>[code,spec]))
  for(const [code,spec] of cases)for(const dir of [1,-1]){
    const c=new Course({...network[code],train:spec,model:spec.series},dir,tracks[code])
    assert.equal(c.halfTrain*2,spec.count*spec.length)
    expected+=calls(network[code],dir).length
    for(const station of c.stations){
      pairs++
      assert.ok(station.half>=c.halfTrain+.5,code+' '+spec.series+' '+station.nyc.id)
      const centres=c.carCentres(station.d)
      for(let i=0;i<spec.count;i++){
        const centre=centres[i]
        for(const z of doorCentres(spec,i,station.side,c.dir)){
          total++
          assert.ok(Math.abs(centre-z-station.d)+spec.doorWidth/2<station.half)
          const gap=station.edge-c.bodyEdge(centre,z,station.side)
          assert.ok(gap>.03,station.stop.code+' clearance '+gap)
          min=Math.min(gap,min);largest=Math.max(largest,gap)
          if(gap>.112)fillers++
        }
        for(const z of [-spec.length/2,0,spec.length/2]){
          const gap=station.edge-c.bodyEdge(centre,z,station.side)
          assert.ok(gap>.02,station.stop.code+' body clearance '+gap)
          poseGap=Math.min(gap,poseGap)
        }
      }
    }
  }
  assert.equal(cases.length,59)
  assert.equal(pairs,expected)
  assert.ok(largest<.45)
  t.diagnostic(JSON.stringify({pairs,total,fillers,min,largest,poseGap}))
})
