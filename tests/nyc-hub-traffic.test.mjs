import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {fixture} from './atlas-station.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {HubTraffic,hubRuns,shuttlePattern} from '../src/scene/hub-traffic.ts'
import {serviceClocks} from '../src/scene/hub-model.ts'
import {section} from '../src/union.ts'
import {forkRail} from '../src/nyc-canarsie-fork.ts'
import {truckChord} from '../src/course.ts'
import {atlasRoutes} from '../src/nyc-atlas.ts'
import {nearestDoor,platformAt} from '../src/scene/boarding.ts'

function model(spec,dispose=()=>{}){
  const cab=new Group()
  for(const face of ['L','R']){
    const leaf=new Group()
    leaf.name='door_'+face+'1_a'
    cab.add(leaf)
  }
  return {cab,coach:cab,spec,dispose,distant:new Map()}
}
function entered(hub,line){
  const {main}=hub.state,{deck}=line.ctx[0]
  const p=local(main.axis,position(line.axis,deck.d,(deck.left+deck.right)*.5))
  hub.view(p.d,p.x,p.height)
  assert.ok(line.drawn&&line.batch.group.visible)
}

for(const [id,route,dir] of [['635','6',1],['725','7',1],['R16','N',-1],['723','7',-1],['631','6',1],
  ['235','4',-1],['D24','B',1],['A38','C',1],['M22','J',-1],
  ['A51','A',1],['L22','L',-1]]){
  test('walking from '+id+' reaches correctly handed trains and clocks on each linked platform',async t=>{
    const {nyc,course}=fixture(t,id,route,dir)
    const hub=nyc.times,{state}=hub
    const requested=new Set(),released=[]
    const passenger=model(course.line.train,()=>assert.fail('player rolling stock disposed'))
    const services=new HubTraffic(state,passenger,async spec=>{
      assert.notEqual(spec.series,passenger.spec.series)
      assert.ok(!requested.has(spec.series))
      requested.add(spec.series)
      return model(spec,()=>released.push(spec.series))
    })
    services.update(0)
    // At Broadway Junction, both elevated structures are in sight
    // from the first frame. Underground stations load only on entry.
    if(id==='L22')assert.ok(requested.size>0)
    else assert.equal(requested.size,0)
    let elapsed=0,count=0
    for(const line of state.lines.values()){
      if(line===state.main)continue
      entered(hub,line)
      const {st,batch}=line
      const runs=hubRuns(line),plan=section(st)
      services.update(elapsed)
      await services.ready
      services.update(elapsed)
      if(!runs.length){
        assert.ok(['901','902'].includes(line.id))
        for(const index of [0,1]){
          const cycle=shuttlePattern(line,index,0)
          cycle.setPhase(0,0)
          for(const sec of [4,cycle.dwell-6]){
            const active=[]
            cycle.sample(sec,item=>active.push(item))
            assert.equal(active.length,1)
            const [{trip:{schedule:q},state:p}]=active
            assert.equal(p.doors,1)
            const {track}=q
            const k=line.id==='901'?-1:1
            assert.equal(track.run.dir,sec===4?-k:k)
            assert.equal(p.side*track.run.dir,index?1:-1)
            const v=track.position(p.s),target=batch.course.place(st.d,plan.rails[index])
            assert.ok(Math.hypot(v.x-target.x,v.y-target.y,v.z-target.z)<.01)
          }
        }
      }
      const visits=services.platforms.get(line)
      const trains=[...visits.through,...visits.shuttle.values()]
      assert.equal(trains.length,runs.length||1)
      for(const train of trains){
        const {run,train:cars}=train
        const m=run.marks[0],q=train.schedule
        const dt=run.level?q.timeAt(q.track.distance(m.d))+6-train.origin:elapsed
        services.update(dt)
        serviceClocks(state,dt)
        assert.equal(train.doorAt(st.index),1,line.id+' '+run.route)
        assert.ok(line.calls.trains[run.dir<0?'uptown':'downtown'].includes(run.route))
        const k=run.dir*batch.course.dir
        const x=plan.rails[m.index],side=m.side*k
        const platform=plan.decks.find(b=>Math.abs((side>0?b.left:b.right)-x-side*st.edge)<.02)
        assert.ok(platform)
        // A walk through a transfer hall keeps the original station's
        // coordinate system. Check the actual passenger eye at a door
        // of the connecting service, including its rotation and level.
        const route=atlasRoutes[run.route]
        const index=route.indexOf(m.id)
        if(index>=0&&route[index+run.dir]){
          let accessible=false
          for(const [i,layout] of cars.layout.entries()){
            const z=(m.side<0?layout.left:layout.right)[1]
            // The shuttle runs on a short local path with its own zero.
            const d=platform.d+((cars.cars.length/2-i-.5)*cars.length-z)*k
            const eye=local(state.main.axis,position(line.axis,d,x+side*(st.edge+1)))
            const p=hub.view(eye.d,eye.x,eye.height)
            const at=platformAt(nyc.station,eye)
            if(!p||!at?.edge?.trains.some(t=>t.route===run.route&&t.dir===run.dir))continue
            if(nearestDoor(new Vector3(p.x,p.y,p.z),train.call)?.car===i){accessible=true;break}
          }
          assert.ok(accessible,'No boarding position for '+run.route+' at '+m.id+' dir '+run.dir)
        }
        for(const [i,car] of cars.cars.entries()){
          assert.equal(car.parent,batch.group)
          assert.ok(car.visible)
          const offset=(cars.cars.length/2-i-.5)*cars.length*k
          let p=batch.course.place(platform.d+offset,x)
          if(line.id==='L22'){
            // The L tracks diverge within the platform. Check the car against
            // the two truck positions on the rendered arm of the fork.
            const s=q.track.distance(platform.d)+offset,h=cars.stock.spec.truckSpacing/2
            const rail=u=>forkRail(batch.course,q.track.chain(u),run.dir<0)
            p=truckChord(rail(s-h),rail(s+h))
          }
          const v=new Vector3(0,0,-1).applyQuaternion(car.quaternion)
          assert.ok(car.position.distanceTo(new Vector3(p.x,p.y,p.z))<.22,line.id+' '+run.route+' car '+i)
          assert.ok((v.x*p.dx+v.z*p.dz)*k>.99)
          const left=car.getObjectByName('door_L1_a'),right=car.getObjectByName('door_R1_a')
          const hand=cars.layout[i].reversed?-m.side:m.side
          assert.ok(Math.abs((hand<0?left:right).position.z)>.5)
          assert.equal((hand>0?left:right).position.z,0)
        }
        count++
      }
      elapsed+=130
    }
    assert.ok(count>=3)
    hub.reset()
    services.update(elapsed)
    let visible=0
    services.each(train=>{
      visible++
      assert.ok(id==='L22'&&train.run.marks[0].id==='J27','hidden platform still draws passengers')
    })
    assert.equal(visible,id==='L22'?2:0)
    const cars=[]
    for(const s of services.platforms.values())for(const t of [...s.through,...s.shuttle.values()])cars.push(...t.cars)
    services.dispose()
    assert.ok(cars.length&&cars.every(c=>!c.parent))
    assert.deepEqual(new Set(released),requested)
    assert.equal(released.length,requested.size)
  })
}
