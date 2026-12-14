import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Vector3} from 'three'
import {atlasStops} from '../src/nyc-atlas.ts'
import {hourlyEntries,entriesAt,platformDemand,serviceHour} from '../src/nyc-ridership.ts'
import {getTrainSpec,carLayout} from '../src/train/fleet.ts'
import {readCommuters} from '../src/scene/commuter-models.ts'
import {coachSeats} from '../src/scene/commuter-car.ts'
import {passengerPlatforms,walkCycle} from '../src/scene/commuter-platform.ts'
import {Boarding,Crossing} from '../src/scene/commuter-boarding.ts'
import {Simulation} from '../src/simulation.ts'
import {fixture} from './atlas-station.mjs'

test('weekday and weekend entry profiles use the simulated New York date',()=>{
  assert.equal(Object.keys(hourlyEntries).length,426)
  for(const a of Object.values(hourlyEntries)){
    assert.equal(a.length,48)
    assert.ok(a.every(n=>Number.isInteger(n)&&n>=0))
  }
  const morning=serviceHour(Date.parse('2026-10-15T12:30:00Z'))
  const weekend=serviceHour(Date.parse('2026-12-12T13:30:00Z'))
  assert.deepEqual(morning,{hour:8.5,weekend:false})
  assert.deepEqual(weekend,{hour:8.5,weekend:true})
  assert.equal(entriesAt('718',morning),entriesAt('R09',morning))
  assert.ok(entriesAt('718',morning)>3*entriesAt('718',weekend))
  assert.ok(entriesAt('S29',morning)>0)
  for(const id of Object.keys(atlasStops)){
    for(const t of [morning,weekend,{hour:.15,weekend:true},{hour:23.98,weekend:false}]){
      const n=platformDemand(id,t,300,2)
      assert.ok(Number.isFinite(n)&&n>=0&&n<=67,id)
    }
  }
})

test('all four resolutions have valid skin weights, wrist poses and grounded shoes',()=>{
  const bytes=gunzipSync(readFileSync('public/models/commuters.bin'))
  const bodies=readCommuters(Uint8Array.from(bytes).buffer)
  assert.equal(bodies.length,16)
  for(const [index,{rig,geometry}] of bodies.entries()){
    const {position,joints,weights,cloth}=geometry[0].attributes
    assert.equal(geometry.length,4)
    for(let i=0;i<4;i++){
      const idx=geometry[i].index
      assert.equal(idx.count%3,0)
      assert.ok(idx.array.every(n=>n<position.count))
      if(i)assert.ok(idx.count<geometry[i-1].index.count)
    }
    const count=position.count,shoe=[]
    for(let v=0;v<count;v++){
      let sum=0
      for(let k=0;k<4;k++){
        assert.ok(joints.getComponent(v,k)<20)
        sum+=weights.getComponent(v,k)
      }
      assert.ok(Math.abs(sum-1)<.001)
      if(cloth.getX(v)===4)shoe.push(v)
    }
    assert.ok(shoe.length>50)
    for(let i=0;i<17;i++){
      const state={seed:.41,seat:i===0?.46:0,stride:i/15,pace:i<2?0:1,phone:i%2===0,bag:false,gaze:.09}
      const out=new Float32Array(256)
      rig.pose(out,0,state,4.17)
      assert.ok(out.every(Number.isFinite))
      const repeat=out.slice()
      rig.pose(out,0,state,4.17)
      assert.deepEqual(out,repeat,'a paused pose must not creep')
      let low=10
      for(const v of shoe){
        let h=0
        for(let j=0;j<4;j++){
          const a=joints.getComponent(v,j)*12+4
          h+=weights.getComponent(v,j)*(out[a]*position.getX(v)+out[a+1]*position.getY(v)+
            out[a+2]*position.getZ(v)+out[a+3])
        }
        low=Math.min(low,h)
      }
      assert.ok(Math.abs(low)<.021,'body '+index+' phase '+i+' at '+low)
    }
    geometry.forEach(g=>g.dispose())
  }
})

test('riders sit on fixed banks clear of the doors, dividers and player seat in every class',()=>{
  for(const code of 'G M Mb H T C Y Z N F A I S E R R46 R68A R160A R160B R179'.split(' ')){
    const f=getTrainSpec(code)
    for(let i=0;i<f.count;i++)for(const dir of [-1,1]){
      const layout=carLayout(f,i,dir),seats=coachSeats(f,layout)
      assert.ok(seats.length>=4,code)
      for(const {x,z,y,yaw} of seats){
        const row=x<0?layout.left:layout.right
        assert.ok(x*Math.sin(yaw)<0&&y>.41&&y<.46)
        assert.ok(row.every(center=>Math.abs(center-z)>f.doorWidth/2+.42),code+' '+z)
        if(f.length<22)assert.ok(Math.abs(z-(row[1]+row[2])*.5-.47)>.54)
        if(f.series.startsWith('R211')&&layout.cab)assert.ok(layout.reversed?z<row.at(-2):z>row[1])
      }
    }
  }
})

function mockTrain(c,st){
  const spec=c.line.train
  const cars=c.carCentres(st.d).map(d=>{
    const car=new Group(),p=c.coach(d)
    car.position.set(p.x,p.y,p.z)
    car.rotation.set(p.pitch,p.yaw,0,'YXZ')
    return car
  })
  return {cars,width:spec.width,floor:spec.floor}
}

test('a 7 rider changes sides through a staggered R188 doorway after the river crossing',t=>{
  const origin=fixture(t,'721','7',1),dest=fixture(t,'723','7',1)
  const c=origin.course,st=origin.stop,train=mockTrain(c,st)
  const room=passengerPlatforms(origin.batch)[0],next=passengerPlatforms(dest.batch)[0]
  const sim=new Simulation(c,{line:c.line,dir:1,start:st.i},'ride')
  assert.equal(sim.target.nyc.id,'723')
  assert.equal(st.side,-dest.stop.side)
  const flow=new Boarding()
  flow.prepare(sim,train,room,99)
  const from=room.places().filter(p=>p.door)
  const p=from.find(a=>next.places().some(b=>b.door?.key===a.door.key&&Math.abs(b.door.z-a.door.z)>.7))
  assert.ok(p,'no staggered trailer door in the sample')
  const to=next.places().find(b=>b.door?.key===p.door.key)
  const tick=(b,n,dt=.13)=>{sim.step(dt);flow.prepare(sim,train,b,n)}
  while(sim.phase!=='driving'&&sim.elapsed<20)tick(room,99)
  assert.equal(flow.count,from.length)
  while(sim.current===st&&sim.elapsed<650)tick(undefined,0,.37)
  assert.equal(sim.current.nyc.id,'723')
  train.cars=mockTrain(c,sim.current).cars
  while(sim.phase!=='open'&&sim.stage<3)tick(next,0,.04)
  assert.equal(sim.phase,'open')
  const pose=()=>{
    const matches=[]
    flow.draw(train,(who,m)=>{if(who===p.person)matches.push(new Vector3().setFromMatrixPosition(m))})
    assert.equal(matches.length,1)
    return matches[0]
  }
  const car=train.cars[p.door.car]
  car.updateMatrixWorld()
  let crossed=0,previous=pose()
  for(let i=0;i<480;i++){
    tick(next,0,.016)
    const q=pose()
    assert.ok(q.distanceTo(previous)<.03,'continuous crossing')
    previous=q
    const local=car.worldToLocal(q.clone())
    if(Math.abs(local.x-to.door.side*train.width*.5)<.28){
      assert.equal(sim.doors,1)
      assert.ok(Math.abs(local.z-to.door.z)<.001)
      crossed++
    }
  }
  assert.ok(crossed>16)
  const landed=c.place(to.d,to.x,next.elevation+.004)
  assert.ok(pose().distanceTo(new Vector3(landed.x,landed.y,landed.z))<.001)
  while(sim.phase!=='driving'&&sim.stage<10)tick(next,0)
  assert.equal(sim.phase,'driving')
  for(const car of train.cars)car.position.x+=125
  assert.ok(pose().distanceTo(previous)<.001,'the alighting rider remained on the platform')
  assert.ok(flow.count<from.length)
})

for(const [id,route,dir] of [['718','7',1],['718','7X',-1],['R09','N',-1],['R09','W',1],
  ['635','6',1],['635','4',-1],['902','S',-1],['A27','C',1],['G29','G',-1]]){
  test('clear queues, walking lanes and doorway crossings at '+id+' '+route+' '+dir,t=>{
    const {batch,steps,course:c,stop:st}=fixture(t,id,route,dir)
    const main=passengerPlatforms(batch),others=passengerPlatforms(steps)
    const room=main[0],train=mockTrain(c,st)
    assert.ok(room.boardsHere)
    if(id==='718'||id==='R09'){
      assert.equal(others.length,1)
      assert.ok(Math.abs(others[0].level-5*dir)<.01)
    }
    for(const r of [...main,...others]){
      const {deck,blocks,openings}=r.ctx
      for(const p of r.places()){
        if(p.person.seat)continue
        const a=Math.min(p.d,p.to??p.d),z=Math.max(p.d,p.to??p.d)
        assert.ok(a>deck.a+3&&z<deck.z-3&&p.x>deck.left+.63&&p.x<deck.right-.63)
        const blocked=[...blocks,...openings].some(q=>a<q.z+.34&&z>q.a-.34&&p.x>q.l-.34&&p.x<q.r+.34)
        assert.ok(!blocked,'blocked standing place or walking lane')
        if(p.to)for(let elapsed=0;elapsed<90;elapsed+=.31){
          const {d}=walkCycle(p,elapsed)
          assert.ok(a<=d+.0001&&d<=z+.0001)
        }
      }
    }
    const queues=room.places().filter(p=>p.door)
    assert.ok(queues.length>0)
    for(const p of queues){
      for(const outward of [false,true]){
        const leg=new Crossing(room,p,train,outward?{person:p.person,door:p.door}:undefined)
        let prev,steps=0
        for(let k=0;k<=140;k++){
          const frame=leg.pose(leg.delay+leg.duration*k/140)
          if(prev)assert.ok(prev.distanceTo(frame.point)<.061)
          prev=frame.point.clone()
          assert.ok(frame.point.toArray().every(Number.isFinite))
          if(frame.threshold){
            assert.ok(Math.abs(frame.point.z-p.door.z)<.001)
            steps++
          }
        }
        assert.ok(steps>0)
        for(let t=.01;t<leg.delay+leg.duration;t+=.17){
          // Door warning plays for 1.48 s before the leaves start moving.
          const pos=leg.pose(t+1.48,t)
          assert.ok(!pos.threshold,'a moving leaf would hit the passenger')
          assert.ok(leg.pose(t+6,t).done)
        }
      }
    }
    const state={current:st,final:{index:Infinity},phase:'open',elapsed:0,stage:0,doors:1,stopped:true,position:st.d}
    const flow=new Boarding()
    flow.prepare(state,train,room,99)
    const poses=[]
    flow.draw(train,(_p,m)=>poses.push(new Vector3().setFromMatrixPosition(m)))
    assert.equal(poses.length,queues.length)
    state.phase='closed';state.elapsed=6
    flow.prepare(state,train,room,99)
    assert.equal(flow.count,queues.length)
    const drawn=()=>{const riders=[];flow.draw(train,(_,m)=>riders.push(new Vector3().setFromMatrixPosition(m)));return riders}
    const onboard=drawn()
    for(const car of train.cars)car.position.x+=70
    drawn().forEach((v,i)=>assert.ok(Math.abs(v.x-onboard[i].x-70)<.001))
    state.elapsed=0;state.phase='open'
    flow.prepare(state,train,room,99)
    assert.equal(flow.count,0,'reset at clock rewind')
  })
}
