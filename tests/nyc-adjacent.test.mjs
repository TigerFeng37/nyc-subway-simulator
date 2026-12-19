import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {course} from './nyc-render-helpers.mjs'
import {parallelRuns,parallelPosition,levelRuns,timetable} from '../src/nyc-passing.ts'
import {AdjacentSchedule,AdjacentTrack} from '../src/nyc-timetable.ts'
import {serviceLevel,serviceRails} from '../src/nyc-stacks.ts'
import {section} from '../src/union.ts'
import {routes} from '../src/nyc-services.ts'
import {AdjacentTraffic,FloorTraffic,selectRun} from '../src/scene/nyc-adjacent.ts'

const error=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

// The public service patterns are directed. In particular, a return
// service on a bridge runs in the opposite direction to the player.
test('adjacent routes follow a continuous rail with independent stops and pass-throughs',()=>{
  const places=new Set()
  let count=0,calls=0,passes=0,bridges=0
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir),runs=parallelRuns(c)
    if(route==='7'){
      const express=runs.filter(p=>p.route==='7X')
      const marks=['701','702','706','707','708','709']
      assert.deepEqual(express.map(p=>p.marks.map(m=>m.id)),[dir>0?marks:marks.reverse()])
    }
    for(const run of runs){
      const tag=route+' '+dir+' beside '+run.route
      const track=new AdjacentTrack(c,run),clock=new AdjacentSchedule(track)
      assert.equal(clock.headway,timetable[run.route].headway,tag)
      assert.ok(clock.duration>0&&clock.headway>0,tag)
      if(run.bridge!==undefined){
        const middle=(run.end+run.start)*.5
        assert.equal(selectRun(c,runs,middle),run)
        assert.ok(clock.reverse&&run.dir===-c.dir)
        assert.ok(error(c.frame(middle),parallelPosition(c,run,middle))>14)
        bridges++
      }
      for(const m of run.marks){
        const s=track.distance(m.d),t=clock.timeAt(s)
        const p=clock.state(t+(m.call?5:0))
        places.add(m.id)
        assert.equal(p.standing,m.call,tag+' at '+m.id)
        assert.ok(Math.abs(p.s-s)<.02&&Math.abs(track.chain(s)-m.d)<.001,tag+' '+m.id)
        if(m.call){
          calls++
          assert.equal(p.doors,1,tag)
          assert.equal(p.side,m.side)
          assert.equal(p.speed,0)
          assert.equal(p.stop.id,m.id)
          assert.equal(clock.state(t-.2).doors,0)
        }else{
          passes++
          assert.ok(p.speed>0&&p.doors===0)
        }
      }
      let before=clock.state(0)
      for(let t=.5;t<=clock.duration;t+=.5){
        const p=clock.state(t),v=(p.s-before.s)*(clock.reverse?-1:1)
        if(!(v>=-.001&&v<=8.852&&p.speed>=0&&p.speed<=17.701&&Math.abs(p.speed-before.speed)<=.481))
          assert.fail(tag+' kinematics at '+t)
        before=p
      }
      let prev=track.position(0)
      for(let s=2;s<track.length;s+=2){
        const point=track.position(s)
        const delta=error(point,prev)
        if(!(delta>1.9&&delta<2.09&&error(point,c.frame(track.chain(s)))>3.1))
          assert.fail(tag+' unstable separation at '+s+' m, step '+delta)
        prev=point
      }
      count++
    }
  }
  // Ten uptown pairs formerly broke into three separate runs apiece
  // at the two ends of Central Park West. Check the through runs below.
  assert.ok(count>=313&&calls>=1037&&passes>=430&&places.size>=154&&bridges>=8,
    JSON.stringify({count,calls,passes,places:places.size,bridges}))
})

test('Central Park West local and express trains stay together through both flyovers',()=>{
  const stops=['A17','A18','A19','A20','A21','A22','A24']
  for(const route of ['A','A2','B','C','D'])for(const dir of [1,-1]){
    const c=course(route,dir)
    const runs=parallelRuns(c).filter(p=>p.marks.some(m=>stops.includes(m.id)))
    assert.deepEqual(runs.map(p=>p.route).sort(),['B','C'].includes(route)?['A','D']:['B','C'])
    for(const p of runs){
      const ids=p.marks.map(m=>m.id).filter(id=>stops.includes(id))
      assert.deepEqual(ids,dir>0?stops:stops.toReversed())
    }
  }
})

function mockStock(spec,dispose=()=>{}){
  const body=new Group()
  for(const side of ['L','R']){
    const leaf=new Group()
    leaf.name='door_'+side+'1_a'
    body.add(leaf)
  }
  return {cab:body,coach:body,distant:new Map(),spec,dispose}
}

for(const [id,name] of [['B08','Lexington Av/63 St'],['621','125 St']])
test(name+' shows the adjacent service on each directional island',async()=>{
  for(const line of id==='B08'?['Q','M']:['4','5','6','6X'])for(const dir of [1,-1]){
    const c=course(line,dir),st=c.stations.find(s=>s.nyc.id===id)
    const scene=new Scene(),traffic=new AdjacentTraffic(scene,c,mockStock(c.line.train),async f=>mockStock(f))
    const partner=id==='B08'?line==='Q'?'M':'Q':line.startsWith('6')?'4':'6'
    try{
      await traffic.prepare(st.d)
      for(const [elapsed,returning] of [[0,false],[19,true]]){
        traffic.update(st.d,elapsed)
        const heading=returning?-dir:dir
        const cars=[]
        traffic.eachService(t=>{if(t.run.dir===heading&&t.run.route===partner)cars.push(...t.cars)})
        assert.ok(cars.length&&cars.every(car=>car.visible))
        const y=c.frame(st.d).y+(returning?(id==='B08'?-dir:dir)*5.7:0)
        assert.ok(cars.every(car=>Math.abs(car.position.y-y)<.01))
        assert.equal(returning?traffic.returnDoor(st.index):traffic.doorAt(st.index),1)
        const boards=traffic.arrivals(st,true,true,line)
        const floor=returning?boards.alternate:boards
        assert.deepEqual(floor[heading>0?'downtown':'uptown'],[line,partner])
        assert.deepEqual(floor[heading>0?'uptown':'downtown'],[])
      }
    }finally{traffic.dispose()}
    assert.equal(scene.children.length,0)
  }
})

test('the other station floor carries both directions, with each car at its own boarding face',async()=>{
  const sites=[['6','626'],['4','626'],['6','629'],['5','629'],['E','A32'],['A','A32'],['F','D20'],['D','D20']]
  for(const [route,id] of sites)for(const dir of [1,-1]){
    const c=course(route,dir),st=c.stations.find(s=>s.nyc.id===id)
    const q=serviceLevel(c,st),rails=serviceRails(c,st),runs=levelRuns(c,st)
    const {decks}=section(q.platform)
    assert.equal(runs.length,rails.length)
    assert.deepEqual(runs.map(p=>p.dir),rails.map(p=>p.dir))
    let loaded=0,released=0
    const scene=new Scene(),player=mockStock(c.line.train,()=>assert.fail('released player stock'))
    const floor=new FloorTraffic(scene,c,st,player,async f=>{
      loaded++
      return mockStock(f,()=>released++)
    })
    await floor.ready
    const traffic=new AdjacentTraffic(scene,c,player)
    traffic.floor=floor
    floor.update(st.d,10,0)
    assert.equal(floor.trains.length,runs.length)
    assert.ok(floor.trains.every(t=>t.cars.every(car=>!car.visible)))
    floor.update(st.d,10,q.track.y)
    for(const train of floor.trains){
      const {run,schedule}=train
      const arrived=16-run.level.phase
      train.update(st.d,arrived)
      assert.equal(train.doorAt(st.index),1)
      const list=traffic.arrivals(st,true,false,route)
      assert.ok(list.alternate[run.dir<0?'uptown':'downtown'].includes(run.route))
      const f=train.line.train,side=run.marks[0].side*dir*run.dir
      const target=run.level.x+side*(id.startsWith('6')?1.459:1.642)
      assert.ok(decks.some(b=>Math.abs((side>0?b.left:b.right)-target)<.02))
      for(const [i,car] of train.cars.entries()){
        assert.ok(car.visible)
        const expected=st.d+(f.count/2-i-.5)*f.length*(schedule.reverse?-1:1)
        const loc=c.place(expected,run.level.x,run.level.y)
        assert.ok(car.position.distanceTo(new Vector3(loc.x,loc.y,loc.z))<.05,id+' '+route+' '+i)
        const front=new Vector3(0,0,-1).applyQuaternion(car.quaternion)
        assert.ok((front.x*loc.dx+front.z*loc.dz)*(run.dir===dir?1:-1)>.99)
      }
      train.update(st.d,arrived+31)
      assert.equal(train.doorAt(st.index),0)
      assert.equal(train.stoppedAt(st.index),false)
    }
    floor.update(st.d,90,0)
    assert.ok(floor.trains.every(t=>t.cars.every(car=>!car.visible)))
    traffic.dispose()
    assert.equal(loaded,released)
    assert.ok(loaded<=3)
    assert.equal(scene.children.length,0)
  }
})

test('leaving a transfer before the train assets arrive does not resurrect its scene',async()=>{
  const c=course('A',-1),st=c.stations.find(s=>s.nyc.id==='A32'),scene=new Scene()
  const pending=[]
  let disposed=0
  const floor=new FloorTraffic(scene,c,st,mockStock(c.line.train),f=>new Promise(resolve=>{
    pending.push(()=>resolve(mockStock(f,()=>disposed++)))
  }))
  floor.dispose()
  assert.ok(pending.length>=1)
  for(const finish of pending)finish()
  await floor.ready
  assert.equal(disposed,pending.length)
  assert.equal(scene.children.length,0)
})
