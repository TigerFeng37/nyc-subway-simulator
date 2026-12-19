import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Vector3} from 'three'
import {trackOffsets} from '../src/union.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {terminalPlan,terminalPowerGap,terminalRail} from '../src/scene/nyc-terminal-plan.ts'
import {across,foot,lower,top,lifts,main,north,south,secondary,track,upper,plaza,lip,otherLip} from '../src/scene/hudson-yard-plan.ts'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const T=(d,x)=>position(track,d,x)
const M=(d,x)=>position(lower,d,x)
const E=(d,x)=>position(across,d,x)
const U=(d,x)=>position(upper,d,x)
const S=(d,x)=>position(plaza,d,x)

function scissors({course:c,batch:b}){
  const {st,k,edge,end,crossings,count,buffers}=terminalPlan(c).ends.find(q=>q.id==='726')
  assert.equal(count,2)
  assert.equal(crossings.length,2)
  assert.equal(buffers.length,0)
  const sides=[]
  for(const {a,z,i,j,single} of crossings){
    assert.deepEqual([i,j,single],[0,1,false])
    const side=Math.sign(((a+z)*.5-st.d)*k)
    const finish=side>0?'rail-oxide':'chrome'
    const rails=b.group.children.filter(m=>m.material.name===finish&&!m.isInstancedMesh)
    sides.push(side)
    for(let n=0;n<=10;n++){
      const d=a+n*(z-a)/10
      assert.ok((d-st.d)*k*side>st.half)
      assert.equal(c.nearestScenery(d),st)
      assert.equal(trackOffsets(c,d).length,2)
      assert.deepEqual(trackOffsets(c,d,st,(a+z)/2),trackOffsets(c,d))
      for(const index of [0,1])assert.ok(terminalPowerGap(c,d,index))
    }
    if(process.env.ATLAS_RAYS)for(const u of [0,1])for(const t of [.35,.65]){
      const d=a+t*(z-a),x=trackOffsets(c,d)
      for(const s of [-1,1]){
        const offset=x[u]+(t-.1235)/.753*(x[1-u]-x[u])+s*(c.line.train.gauge+.068)/2
        const ray=new Raycaster(b.coord(d,offset,.52),new Vector3(0,-1,0),0,.576)
        const hit=ray.intersectObjects(rails)[0]
        assert.ok(hit,'rail missing at '+side+' scissors, branch '+u+' t='+t)
        close(hit.distance,.518)
      }
    }
  }
  assert.deepEqual(sides.sort(),[-1,1])
  close((end-edge)*k,122+7*80.4672)
  for(const index of [0,1]){
    assert.ok(terminalRail(c,end-k*.1,index))
    assert.equal(terminalRail(c,end+k*.1,index),false)
  }
}

for(const route of ['7','7X'])for(const dir of [1,-1]){
  test('Hudson Yards via '+route+' direction '+dir+' through both entrance galleries',t=>{
    const data=crossLevel(t,'726',route,dir)
    const {nyc,course,state,at,both,trace,allFlights}=data
    const line=state.main,ctx=line.ctx[0]
    const {deck}=ctx
    close(deck.right-deck.left,36*.3048)
    close(deck.z-deck.a,585*.3048)
    scissors(data)
    const doors=passengerDoors(course,line.st)
    assert.equal(doors.length,33)
    for(const q of doors)assert.ok(q.d>deck.a+.661&&q.d<deck.z-.661)
    for(const k of [-1,1]){
      const p=at(T(13.01,k*4.051))
      const departures=platformDepartures(course,line.st,deck,p.x)
      assert.deepEqual(departures.trains.map(q=>[q.route,q.dir,q.destination]),
        [['7',-1,'Flushing–Main St'],['7X',-1,'Flushing–Main St']])
      assert.deepEqual(nyc.choice(p.d,p.x,0).trains.map(q=>q.route),[route==='7'?'7X':'7'])
      both('platform edge '+k,[T(-85,k*4.018),T(85,k*4.018)])
      both('lower hall '+k,[M(-85,k*4.073),M(85,k*4.073)])
    }
    assert.equal(ctx.openings.filter(q=>q.rise).length,8)
    assert.equal(line.flights.filter(q=>q.o.motor).length,16)
    assert.equal(allFlights(),46)

    // Walk both high rises, through the paid gates and out to the street.
    trace('34 St via ES624 and ES629',[
      M(-main-2.5125,3.614),E(foot-1,main+2.5125),U(top+1,main+2.5125),
      U(83,main+2.5125),U(85.918,south),U(96.2,south),U(99.8,south+2.5125),S(lip+1,south+2.5125)
    ])
    trace('35 St via ES635 and two stairs',[
      E(4.627,secondary+.8375),E(foot-1,secondary+.8375),U(top+1,secondary+.8375),
      U(85.178,secondary+.8375),U(91.107,-51.042),U(95.417,-51.042),
      U(102.373,north+2.463),S(otherLip+1,north+2.463)
    ])
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code),['EL600','EL601','EL602','EL603'])
    const rider={data,state,transfer(p){
      const q=at(p)
      return nyc.transfer(q.d,q.x,q.height)
    }}
    for(const car of cars){
      if(car.spec.travel)close(Math.hypot(car.spec.travel,car.spec.rise),172*.3048)
      const upFirst=car.spec.startUp??false
      ride(rider,car,upFirst,true)
      ride(rider,car,!upFirst,true)
    }
    both('EL600 to incline',[
      liftMouth(cars[0],true),M(3.18,4.08),M(-lifts+2.521,4.08),liftMouth(cars[1])
    ])
    both('EL601 to EL603 via wide gate',[
      liftMouth(cars[1],true),U(83.108,lifts-2.521),U(86.152,56.877),
      U(91.344,56.877),U(92.11,67.047),liftMouth(cars[3])
    ])
  })
}
