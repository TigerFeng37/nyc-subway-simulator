// Exercise the same full-service plan used in the planner, walker and cab.
import assert from 'node:assert/strict'
import test from 'node:test'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {atlasStops,atlasComplexes,atlasRoutes} from '../src/nyc-atlas.ts'
import {routes} from '../src/nyc-services.ts'
import {callsByStation,unionEntry,transferLinks,transferStation} from '../src/nyc-selection.ts'
import {doorCentres} from '../src/train/fleet.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {forkDistance,forkRail,armInset,forkStart} from '../src/nyc-canarsie-fork.ts'
import {unionJourney,unionTracks,section,oppositeOffset,trackOffsets,bridgeApproaches} from '../src/union.ts'

test('all subway and Staten Island station records are reachable through the full network',()=>{
  const records=Object.values(atlasStops)
  assert.equal(routes.length,30)
  assert.equal(records.length,496)
  const counts=stops=>[stops.length,new Set(stops.map(s=>s.stationId)).size,new Set(stops.map(s=>s.complexId)).size]
  assert.deepEqual(counts(records.filter(s=>s.division!=='SIR')),[475,472,424])
  assert.deepEqual(counts(records.filter(s=>s.division==='SIR')),[21,21,21])
  assert.deepEqual(new Set(records.map(s=>s.borough)),new Set(['M','Bk','Bx','Q','SI']))
  assert.deepEqual(new Set(Object.values(atlasRoutes).flat()),new Set(Object.keys(atlasStops)))
  for(const [id,stop] of Object.entries(atlasStops)){
    const entry=unionEntry(id)
    assert.equal(entry?.id,id)
    assert.ok(callsByStation[id].includes(entry.route))
    assert.ok(atlasComplexes[stop.complexId].stops.includes(id))
    assert.ok(stop.name&&Number.isFinite(stop.lat+stop.lon))
    for(const link of transferLinks(id)){
      const target=transferStation(link)
      assert.notEqual(target,id)
      assert.equal(atlasStops[target].complexId,stop.complexId)
      assert.ok(transferLinks(target).some(key=>transferStation(key)===id))
    }
  }
})

test('both directions of all services have continuous rails, boardable platforms and complete automatic runs',()=>{
  const seen=new Set()
  let calls=0,runs=0
  for(const route of routes){
    const plan=unionJourney(route,1,false,true)
    const {line}=plan,tracks=unionTracks(line)
    assert.deepEqual(line.stops.map(s=>s.code),atlasRoutes[route])
    assert.equal(line.stops[0].d,0)
    assert.equal(line.stops.at(-1).d,line.length)
    for(const dir of [1,-1]){
      const course=new Course(line,dir,tracks)
      const expected=dir===1?atlasRoutes[route].filter(id=>id!=='H01'):[...atlasRoutes[route]].reverse()
      assert.deepEqual(course.stations.map(s=>s.nyc.id),expected)
      const verify=(d,previous)=>{
        const frame=course.frame(d),grade=course.grade(d)
        const rails=trackOffsets(course,d),other=oppositeOffset(course,d)
        // The Y at Broadway Junction opens from 11 to 35 metres. The
        // two arms take different curves, so check each rail's continuity
        // along its own tangent instead of assuming parallel centrelines.
        const u=forkDistance(course,d)
        let continuous=Math.abs(other-previous)<=.18
        if(u!==undefined&&u>=0&&u<=318){
          const before=oppositeOffset(course,d-1),after=oppositeOffset(course,d+1)
          continuous=Math.abs(other-previous)<.32&&Math.abs(after-2*other+before)<.014
          for(const east of [true,false]){
            const a=forkRail(course,d-1,east),b=forkRail(course,d,east)
            const dx=b.x-a.x,dz=b.z-a.z,advance=dx*a.dx+dz*a.dz
            const sideways=dx*a.dz-dz*a.dx
            assert.ok(advance>.6&&advance<1.17&&Math.abs(sideways)<.018&&
              a.dx*b.dx+a.dz*b.dz>.99989,'L arm tangent '+dir+' / '+east+' at '+d)
          }
        }
        if(!Number.isFinite(other+frame.x+frame.y+frame.z+frame.yaw+grade)||Math.abs(grade)>.05||
          rails.some((x,i)=>!Number.isFinite(x)||i&&rails[i-1]-x<3.1)||
          railElevation(course,d,rails.indexOf(0))!==0||!continuous)
          assert.fail([route,dir,d,grade,other,previous,rails].join(' '))
        return other
      }
      let last=oppositeOffset(course,0)
      for(let d=0;d<=course.length;d++)last=verify(d,last)
      for(const joint of bridgeApproaches(course))for(const d of [joint.cut,joint.end])
        verify(d+.001,oppositeOffset(course,d-.001))
      for(const st of course.scenery){
        const {id}=st.nyc,info=route+' / '+dir+' at '+id
        const plan=section(st)
        assert.equal(st.outside,atlasStops[id].structure!=='Subway',info)
        assert.ok(plan.decks.length>0&&plan.rails.includes(0),info)
        assert.ok(plan.decks.every(v=>v.right>v.left&&v.left>=plan.left&&v.right<=plan.right),info)
        // A car's end can clip the first few metres of the platform before
        // the doors reach a safe stopped position. Sample the entire sweep,
        // including both leading and trailing cab corners.
        for(const deck of plan.decks){
          const side=deck.left>0?1:-1
          const lip=side>0?deck.left:-deck.right
          if(lip>2)continue
          const half=course.lengthOfCar/2
          for(let d=deck.d-st.half-half;d<=deck.d+st.half+half;d++){
            const coach=course.coach(d)
            for(const z of [-half,-half*.5,0,half*.5,half]){
              if(Math.abs(d-z-deck.d)>st.half)continue
              const edge=id==='L22'&&(d-z-deck.d)*dir>=forkStart?armInset(dir<0):lip
              const room=edge-course.bodyEdge(d,z,side,coach)
              if(!(room>=0))assert.fail(info+' moving clearance '+room+' m')
            }
          }
        }
        if(st.nyc.passing)continue
        seen.add(id)
        assert.equal(course.travelIndex(st.i),st.index,info)
        assert.ok(st.half>=course.halfTrain,info)
        const deck=plan.decks[0]
        assert.ok(Math.abs((st.side>0?deck.left:-deck.right)-st.edge)<1e-5,info)
        for(let car=0;car<line.train.count;car++){
          const d=st.d+course.halfTrain-(car+.5)*line.train.length
          for(const z of doorCentres(line.train,car,st.side,dir)){
            const edge=id==='L22'&&(d-z-st.d)*dir>=forkStart?armInset(dir<0):st.edge
            const clearance=edge-course.bodyEdge(d,z,st.side)
            assert.ok(clearance>=0&&clearance<.5,info+' door gap '+clearance)
          }
        }
      }
      const sim=new Simulation(course,{...plan,dir,start:course.stations[0].i},'ride')
      const stops=[sim.current.nyc.id]
      sim.events=key=>{
        if(key!=='opened')return
        stops.push(sim.current.nyc.id)
        assert.equal(sim.position,sim.current.d)
      }
      for(let i=0;i<150000&&sim.phase!=='end';i++)sim.step(.1)
      assert.equal(sim.phase,'end',route+' direction '+dir)
      assert.deepEqual(stops,expected)
      calls+=stops.length
      runs++
    }
  }
  assert.equal(seen.size,496)
  assert.equal(runs,60)
  assert.equal(calls,1729)
})
