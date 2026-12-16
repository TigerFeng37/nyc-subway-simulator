import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Vector3} from 'three'
import {flushingPortal,willetsDistance} from '../src/nyc-flushing.ts'
import {trackOffsets} from '../src/union.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {terminalPlan,terminalPowerGap} from '../src/scene/nyc-terminal-plan.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {escalators,front,liftRise,mezz,platform,stairs,track} from '../src/scene/main-street-plan.ts'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const T=(d,x,h=0)=>position(track,d,x,h),M=(d,x)=>position(mezz,d,x)

// Read the throat in fixed west-to-east order regardless of which route
// and cab face provided the scenery frame. All five paths stay inside
// the three-track tunnel and each branch must have both rail heads.
function throat({course:c,batch:b},q){
  const {st,k}=q,pair=[]
  const rail=i=>k>0?['2','M','1'][i]:['1','M','2'][i]
  const chrome=b.group.children.filter(m=>m.material.name==='chrome'&&!m.isInstancedMesh)
  for(const {a,z,i,j,single} of q.crossings.toSorted((u,v)=>k*(u.a-v.a))){
    for(let t=0;t<=20;t++){
      const d=a+(z-a)*t/20
      assert.equal(c.nearestScenery(d),st)
      assert.ok(willetsDistance(c,d)>flushingPortal)
      assert.ok((q.edge-d)*k>2*st.half)
      const offsets=trackOffsets(c,d)
      assert.equal(offsets.length,3)
      assert.deepEqual(trackOffsets(c,d,st,(a+z)/2),offsets)
      for(const l of [0,1,2])assert.equal(terminalPowerGap(c,d,l),l===i||l===j)
    }
    for(const [u,v] of single?[[i,j]]:[[i,j],[j,i]]){
      pair.push(k>0?rail(u)+rail(v):rail(v)+rail(u))
      if(!process.env.ATLAS_RAYS)continue
      for(const t of [.35,.65]){
        const d=a+(z-a)*t,x=trackOffsets(c,d),progress=(t-.1235)/.753
        for(const side of [-1,1]){
          const offset=x[u]+progress*(x[v]-x[u])+side*(c.line.train.gauge+.068)/2
          const ray=new Raycaster(b.coord(d,offset,.52),new Vector3(0,-1,0),0,.576)
          const hit=ray.intersectObjects(chrome)[0]
          assert.ok(hit,'rail missing at '+pair.at(-1)+' '+t+' side '+side)
          close(hit.distance,.518)
        }
      }
    }
  }
  assert.deepEqual(pair,['1M','2M','M2','1M','M1'])
}

for(const route of ['7','7X'])for(const dir of [1,-1]){
  test('Main Street from '+route+' direction '+dir+' via Main St and Lippmann Plaza',t=>{
    const data=crossLevel(t,'701',route,dir)
    const {nyc,course,state,at,both,trace,allFlights,batch,steps}=data
    const {main}=state
    const doors=passengerDoors(course,main.st)
    assert.equal(doors.length,33)
    let checks=0
    const terminal=terminalPlan(course).ends.find(q=>q.id==='701')
    assert.ok(terminal.concourse)
    assert.equal(terminal.buffers.length,3)
    throat(data,terminal)
    close(local(track,position(main.axis,terminal.end+terminal.k*.224,main.axis.x)).d,front)
    assert.equal(main.ctx.length,2)
    for(const ctx of main.ctx){
      const {deck}=ctx,x=(deck.left+deck.right)/2
      assert.equal(ctx.openings.filter(q=>q.rise&&q.l<x&&q.r>x).length,4)
      const k=Math.sign(local(track,position(main.axis,deck.d,x)).x)
      for(const side of [-1,1]){
        const point=at(T(-48.25,k*platform+side*1.476))
        const departures=platformDepartures(course,main.st,deck,point.x)
        const service=k===side?'7':'7X'
        assert.deepEqual(departures.trains.map(q=>[q.route,q.dir,q.destination]),[[service,1,'34 St–Hudson Yards']])
        const active=nyc.choice(point.d,point.x,0)
        if(route!==service||active)assert.deepEqual(active.trains,departures.trains)
        const barriers=intervals(ctx,side)
        assert.ok(barriers.length>20)
        const facing=side>0?deck.left:deck.right
        for(const {d,edge} of doors)if(Math.abs(facing-edge)<.001){
          const clearance=course.line.train.doorWidth/2+.4
          assert.ok(barriers.every(({a,z})=>d+clearance<a||d-clearance>z),'barrier at open door '+d)
          checks++
        }
        both('aisle '+k+'/'+side,[T(-84,k*platform+side*1.477),T(85,k*platform+side*1.477)])
      }
      const end=at(T(90.966,k*platform))
      assert.equal(nyc.choice(end.d,end.x,end.height),undefined)
    }
    assert.equal(checks,doors.length)
    assert.equal(allFlights(),13)
    assert.deepEqual(main.flights.filter(q=>q.o.motor).map(q=>[q.o.motor,q.to]),[[1,41*.3048],[-1,43*.3048],[1,40*.3048]])
    both('Main St bridge',[T(-22.432,-platform),M(-32.88,-platform),M(-32.88,platform),T(-22.432,platform)])
    both('mezzanine cross aisle',[M(-36.449,.645),M(33.816,.645)])
    const outer=platform+1.477
    both('buffer walkway',[T(71.939,-outer),T(90.966,-outer),T(90.966,outer),T(71.939,outer)])
    const before=at(T(90.966,0)),after=at(T(87,0))
    const foot=nyc.walk(before.d,before.x,after.d-before.d,0,0)
    assert.ok(local(track,position(main.axis,foot.d,foot.x)).d>front,'buffer railing intact')
    for(const k of [-1,1]){
      const x=stairs+k*.713
      both('Roosevelt Avenue stair '+k,[T(90.966,6.527),T(101.002,6.527),T(101.002,x),
        T(114.798,x),T(141.516,x,40*.3048)])
    }
    for(const {a,x,down,rise,code} of escalators){
      const len=(Math.ceil(rise/.196)+6)*.35
      const lane=Math.sign(x)*6.502
      const route=[T(90.966,lane),T(101.275,lane),T(101.275,x),T(a+len+1.089,x,rise)]
      trace(code,down?route.toReversed():route)
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code),['EL414'])
    const car=cars[0]
    close(car.spec.rise,liftRise)
    both('street lift',[T(81.705,-outer),T(91.031,-outer),T(91.031,-6.59),
      T(99.711,-6.59),liftMouth(car)])
    const rider={data,state,transfer(p){
      const q=at(p)
      return nyc.transfer(q.d,q.x,q.height)
    }}
    for(const down of [false,true]){
      for(let i=0;i<124;i++)nyc.walk(before.d,before.x,0,0,0,.084)
      ride(rider,car,down,true)
    }
    for(const key of ['bmt-flushing-polygons','bmt-main-street-tablet','bmt-flushing-miniatures',
      'flushing-track-1','flushing-track-M','flushing-track-2','flushing-subway-station'])
      assert.ok(batch.kit.has(key),key+' present')
    for(const group of [batch.group,steps.group])group.traverse(o=>{
      if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),'finite '+o.material.name)
    })
  })
}
