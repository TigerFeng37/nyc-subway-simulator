import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {fixture} from './atlas-station.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {Simulation} from '../src/simulation.ts'
import {section,unionJourney} from '../src/union.ts'
import {parallelRuns,timetable} from '../src/nyc-passing.ts'
import {prospectMouth} from '../src/nyc-brighton.ts'
import {routes} from '../src/nyc-services.ts'
import {registerPlatform} from '../src/scene/commuter-platform.ts'
import {DepartureTimes,landing,nearestDoor,platformAt,waitingPosition} from '../src/scene/boarding.ts'
import {BoardingPreview} from '../src/scene/boarding-preview.ts'
import {Station} from '../src/scene/station.ts'
import {platformPlan} from '../src/scene/nyc-sign-atlas.ts'
import {AdjacentTraffic,AdjacentTrain} from '../src/scene/nyc-adjacent.ts'
import {Traffic} from '../src/scene/traffic.ts'
import {RailWorld} from '../src/scene/world.ts'
import {carLayout} from '../src/train/fleet.ts'
import {Fleet} from '../src/train/stock.ts'

function trip(route='6',id='635',dir=1,mode='ride'){
  const c=course(route,dir),line=c.line
  return new Simulation(c,{line,start:line.stops.findIndex(s=>s.code===id),dir},mode)
}

test('the train leaves without the rider and comes back without making phantom stops',()=>{
  const s=trip(),origin=s.current,at=s.position,headway=timetable['6'].headway
  assert.equal(s.board(),false)
  assert.ok(s.alight(headway))
  assert.ok(s.canBoard)
  s.step(s.dwell+.25)
  assert.equal(s.phase,'closing')
  assert.equal(s.board(),false)
  assert.equal(s.alight(headway),false)
  s.step(13)
  assert.ok(s.position>at&&s.speed>0)
  assert.equal(s.sceneryPosition,at)
  s.switchMode()
  assert.equal(s.mode,'ride')
  s.step(100)
  assert.equal(s.trainVisible,false)
  assert.equal(s.current,origin)
  s.step(s.nextArrival-11)
  const approach=s.position
  assert.ok(s.trainVisible&&approach<at)
  s.step(11.4)
  assert.equal(s.board(),false)
  s.step(3)
  assert.equal(s.current,origin)
  assert.equal(s.position,at)
  assert.ok(s.canBoard)
  assert.equal(s.distanceTravelled,0)
  assert.deepEqual(s.results,[])
  assert.ok(s.board())
  assert.equal(s.board(),false)
  s.step(30)
  assert.ok(s.distanceTravelled>0)
  assert.equal(s.onFoot,false)
  assert.equal(s.alight(headway),false)
})

test('skipping waits keeps the approach and opening cycle, with the clock and mileage continuing across trains',()=>{
  const s=trip('6','634')
  assert.equal(s.waitForNext(),false)
  for(let i=0;i<200&&(!s.canAlight||!s.results.length);i++)s.step(1)
  assert.equal(s.current.nyc.id,'635')
  const distance=s.distanceTravelled
  assert.ok(distance>0)
  assert.ok(s.alight(240))
  for(let i=0;i<3;i++){
    const arrival=s.elapsed+s.nextArrival
    assert.ok(s.waitForNext())
    assert.equal(s.elapsed,arrival-9)
    assert.equal(s.nextArrival,9)
    assert.equal(s.waitForNext(),false)
    s.step(10)
    assert.equal(s.phase,'opening')
    assert.equal(s.board(),false)
    s.step(2)
    assert.ok(s.canBoard)
  }
  const next=trip('4')
  next.continueFrom(s)
  assert.equal(next.current.nyc.id,'635')
  assert.equal(next.target.nyc.id,'640')
  assert.equal(next.elapsed,s.elapsed)
  assert.equal(next.distanceTravelled,distance)
  assert.equal(next.results.length,1)
  next.step(20)
  assert.ok(next.distanceTravelled>distance)
})

test('an arriving terminal train unloads and never accepts a new outbound rider',()=>{
  const s=trip('6','639')
  for(let i=0;i<160&&s.phase!=='end';i++)s.step(1)
  assert.ok(s.canRideCityHall)
  assert.ok(s.canAlight)
  assert.ok(s.alight(450))
  assert.equal(s.canBoard,false)
  assert.equal(s.board(),false)
  assert.equal(s.waitForNext(),false)
  s.step(80)
  assert.equal(s.current.nyc.id,'640')
  assert.ok(s.onFoot)
  assert.equal(s.results.length,1)
  assert.equal(trip('4','635',1,'drive').alight(300),false)
})

function stock(spec,dispose=()=>{}){
  return {spec,cab:new Group(),coach:new Group(),distant:new Map(),dispose}
}

test('a session reuses in-flight and decoded models without changing counts, bands or ownership',async()=>{
  const one=trip('6').course.line.train,two={...one,count:5,band:0x004fff}
  let loads=0,released=0
  const fleet=new Fleet(async f=>{loads++;return stock(f,()=>released++)})
  const [a,b]=await Promise.all([fleet.load(one),fleet.load(two)])
  const again=await fleet.load(one)
  assert.equal(a.cab,b.cab)
  assert.equal(a.coach,again.coach)
  assert.equal(a.spec,one)
  assert.equal(b.spec,two)
  a.dispose();b.dispose();again.dispose()
  assert.equal(released,0)
  assert.equal(loads,1)
  fleet.dispose();fleet.dispose()
  assert.equal(released,1)
  await assert.rejects(fleet.load(one),/closed/)
})

test('failed decodes can retry and a model finishing after exit is released exactly once',async()=>{
  let attempt=0,released=0
  const fleet=new Fleet(async spec=>{
    if(!attempt++)throw Error('offline')
    return stock(spec,()=>released++)
  })
  const spec=trip('4').course.line.train
  await assert.rejects(fleet.load(spec),/offline/)
  const second=fleet.load(spec)
  fleet.dispose()
  const model=await second
  model.dispose()
  assert.equal(released,1)
})

test('walking away cancels prepared scenery without losing the current platform or its signs',t=>{
  const kit=mockKit(t),s=trip(),c=s.course,scene=new Scene()
  const station=new Station(c,kit,s.current,{[c.line.code]:c.line},scene)
  const signs=new Map(kit.signUsers)
  const painted=kit.material(station.labels.name)
  const train={stock:stock(course('4',1).line.train)}
  const call={train,id:'635',route:'4',dir:1,side:1,dwell:5}
  const renderer={initTexture(){}}
  const original=scene.children.slice()
  for(const frames of [1,3,120]){
    const preview=new BoardingPreview(call)
    assert.equal(preview.matches({...call,dwell:1}),true)
    assert.equal(preview.matches({...call,train:{...train}}),false)
    for(let i=0;i<frames;i++)preview.prepare(kit,renderer,60)
    assert.ok(preview.track.size<=7)
    if(frames===120)assert.equal(preview.track.size,7)
    assert.deepEqual(scene.children,original)
    preview.dispose()
    assert.deepEqual(kit.signUsers,signs)
    assert.equal(kit.material(station.labels.name),painted)
  }
  const preview=new BoardingPreview(call)
  preview.prepare(kit,renderer,60)
  const destination=preview.attach(scene)
  assert.equal(destination.pending,false)
  assert.equal(destination.batch.course,preview.course)
  assert.equal(destination.st.nyc.id,'635')
  assert.equal(preview.plan.line.train,train.stock.spec)
  station.dispose()
  assert.ok(kit.material(destination.labels.name))
  destination.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(kit.signUsers.size,0)
})

test('waiting for another service on the same Union Square track preserves the walking position and view',t=>{
  const four=fixture(t,'635','4',1),five=fixture(t,'635','5',1)
  const eye=landing(four.nyc.station,4,1)
  const platform=platformAt(four.nyc.station,eye)
  assert.ok(platform.edge.trains.some(o=>o.route==='5'))
  const camera=new PerspectiveCamera()
  camera.rotation.set(.26,four.batch.frame(eye.d).yaw-.76,0,'YXZ')
  const place=waitingPosition(platform,camera)
  const next=landing(five.nyc.station,undefined,0,place)
  assert.ok(Math.abs((next.d-five.stop.d)-(eye.d-four.stop.d))<.001)
  assert.ok(Math.abs(next.x-eye.x)<.001)
  assert.ok(Math.abs(next.yaw+.76)<.001)
  assert.ok(Math.abs(next.pitch-.26)<.001)
  const at=platformAt(five.nyc.station,next)
  assert.ok(at.edge.trains.some(o=>o.route==='5'))
  // If a different platform model has a column in this spot, fall
  // back to a safe vestibule on the same edge.
  at.room.ctx.blocks.push({a:next.d-.5,z:next.d+.5,l:next.x-.5,r:next.x+.5})
  const clear=landing(five.nyc.station,undefined,0,place)
  assert.ok(Math.abs(clear.d-next.d)>.8||Math.abs(clear.x-next.x)>.8)
})

test('changing from the 6 to the 4 preserves the original departure and the next local arrival',async()=>{
  const s=trip(),times=new DepartureTimes()
  s.elapsed=440
  s.dwell=32
  s.alight(240)
  s.step(4)
  times.remember(s)
  const express=trip('4'),c=express.course,st=express.current
  const traffic=new AdjacentTraffic(new Scene(),c,stock(c.line.train),async f=>stock(f),times)
  await traffic.prepare(st.d)
  const localAt=elapsed=>{
    traffic.update(st.d,elapsed,st)
    let local
    traffic.eachService(t=>{if(t.run.route==='6')local=t})
    return local
  }
  const local=localAt(s.elapsed)
  assert.ok(Math.abs(local.call.dwell-s.dwell)<.001)
  assert.ok(Math.abs(local.nextArrival('635',s.elapsed)-s.nextArrival)<.001)
  assert.ok(Math.abs(localAt(471).call.dwell-1)<.001)
  assert.equal(localAt(473).call,undefined)
  assert.equal(localAt(549).call,undefined)
  assert.equal(localAt(681).call,undefined)
  assert.equal(localAt(684).call.id,'635')
  traffic.dispose()
})

test('boarding a train in the other direction keeps the first train on its own departure clock',()=>{
  const s=trip('L','L03'),times=new DepartureTimes()
  s.dwell=32
  s.alight(180)
  s.step(6)
  times.remember(s)
  const back=trip('L','L03',-1),c=back.course,st=back.current
  const traffic=new Traffic(new Scene(),c,stock(c.line.train),st.d,[],0,s.elapsed,times)
  traffic.update(st.d,s.elapsed)
  const call=traffic.callAt(st)
  assert.equal(call.dir,1)
  assert.ok(Math.abs(call.dwell-26)<.001)
  traffic.update(st.d,33)
  assert.equal(traffic.callAt(st),undefined)
  traffic.update(st.d,48)
  assert.ok(traffic.distance>35)
  traffic.dispose()
})

test('the adjacent timetable offers a doorway only during the actual stop, on the correct side and level',async()=>{
  const s=trip(),c=s.course,st=s.current
  s.elapsed=345
  s.alight(240)
  const traffic=new AdjacentTraffic(new Scene(),c,stock(c.line.train),async f=>stock(f))
  await traffic.prepare(st.d)
  traffic.update(st.d,345,st)
  let other
  traffic.eachService(t=>{if(t.run.route==='4')other=t})
  const {call}=other
  assert.equal(call.route,'4')
  assert.equal(call.id,'635')
  assert.equal(call.dir,1)
  assert.ok(call.dwell>15)
  const {train,side}=call,car=4,layout=train.layout[car]
  const z=(side<0?layout.left:layout.right)[1]
  const at=(x,y=0)=>train.cars[car].localToWorld(new Vector3(x,train.floor+1.61+y,z))
  const door=nearestDoor(at(side*2.6),call)
  assert.equal(door.car,car)
  assert.equal(door.z,z)
  assert.equal(nearestDoor(at(-side*2.6),call),undefined)
  assert.equal(nearestDoor(at(side*2.6,4.1),call),undefined)
  assert.equal(nearestDoor(at(side*8),call),undefined)
  assert.equal(nearestDoor(at(side*2.6),{...call,id:'250'}),undefined)
  const row=side<0?layout.left:layout.right
  const point=train.cars[car].localToWorld(new Vector3(side*2.6,train.floor+1.61,(row[0]+row[1])/2))
  const camera=new PerspectiveCamera()
  camera.position.copy(point)
  assert.equal(nearestDoor(point,call),undefined)
  assert.match(nearestDoor(point,call,undefined,camera).guide,/^[↑↓←→]$/)
  const next=345+other.nextArrival('635',345)
  const world=Object.assign(Object.create(RailWorld.prototype),{
    course:c,sim:s,adjacent:traffic,advance(){traffic.update(st.d,s.elapsed,st)},locate(){}
  })
  assert.equal(world.nextArrival(call),next-345)
  assert.ok(world.waitFor(call))
  assert.ok(Math.abs(s.elapsed-(next-9))<.001)
  assert.equal(other.call,undefined,'cannot board the previous service between keypress and animation frame')
  traffic.update(st.d,next-1,st)
  assert.equal(other.call,undefined)
  traffic.update(st.d,next+4,st)
  assert.equal(other.call.id,'635')
  traffic.dispose()
})

test('Prospect Park fits a full B or Q beside the shuttle without crossing the tunnel split',t=>{
  for(const dir of [1,-1]){
    const {course:c,stop,nyc,plan}=fixture(t,'D26','SF',dir)
    const runs=parallelRuns(c).filter(q=>q.marks.some(m=>m.id==='D26'))
    assert.deepEqual(runs.map(q=>q.route).sort(),['B','Q'])
    for(const run of runs){
      assert.ok(Math.abs((dir===1?run.start:run.end)-stop.d+dir*prospectMouth)<.001)
      const {line}=unionJourney(run.route,dir,false,true)
      const train=new AdjacentTrain(new Scene(),c,run,stock(line.train),line)
      train.update(stop.d,0)
      assert.equal(train.call.route,run.route)
      const {side,index}=run.marks[0],x=plan.rails[index]+side*(stop.edge+1)
      const at=platformAt(nyc.station,{d:stop.d,x,height:0})
      assert.ok(at.edge.trains.some(v=>v.route===run.route&&v.dir===dir))
      for(const [i,car] of train.cars.entries()){
        assert.ok(car.visible)
        const row=side<0?train.train.layout[i].left:train.train.layout[i].right
        const eye=car.localToWorld(new Vector3(side*(stop.edge+1),train.train.floor+1.61,row[1]))
        assert.equal(nearestDoor(eye,train.call)?.car,i)
      }
      train.dispose()
    }
  }
})

test('every service can be boarded at its own edge in both directions, including curves and short trains',()=>{
  const failures=[]
  let checks=0
  for(const route of routes)for(const dir of [-1,1]){
    const c=course(route,dir),spec=c.line.train
    const train={stock:stock(spec),floor:spec.floor,
      layout:Array.from({length:spec.count},(_,i)=>carLayout(spec,i,dir)),
      cars:Array.from({length:spec.count},()=>new Group())}
    for(const st of c.stations.slice(0,-1)){
      const {id}=st.nyc
      if(id==='H01'&&dir===1)continue
      const plan=section(st),first=plan.decks[0]
      const uptown=first.direction?first.direction===-1:first.opposite!==st.nyc.uptown
      const panels={plan:first.boards?platformPlan(id,uptown,route,dir,first.boards,first.platform,first.firstRight):undefined}
      const deck={...first,uptown,panels,a:st.d-st.half,z:st.d+st.half}
      const batch={course:c,group:new Group(),frame:d=>c.frame(d)}
      const station={st,batch,steps:{group:new Group()}}
      registerPlatform({station,id,b:batch,deck,f:plan.site.floor,plan,blocks:[],openings:[]},{})
      for(const [i,d] of c.carCentres(st.d).entries()){
        const pose=c.coach(d),car=train.cars[i]
        car.position.set(pose.x,pose.y,pose.z)
        car.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
      }
      const point=landing(station)
      const platform=platformAt(station,point)
      const pos=c.place(point.d,point.x,plan.site.floor+1.61)
      const candidate=nearestDoor(new Vector3(pos.x,pos.y,pos.z),{train,route,dir,id,side:st.side,dwell:7})
      if(!candidate||!platform?.edge?.trains.some(t=>t.route===route&&t.dir===dir))
        failures.push([route,dir,id,!!candidate,platform?.edge?.trains.map(t=>t.route+t.dir)])
      checks++
    }
  }
  assert.ok(checks>1400,checks)
  assert.equal(failures.length,0,JSON.stringify(failures.slice(0,25)))
})
