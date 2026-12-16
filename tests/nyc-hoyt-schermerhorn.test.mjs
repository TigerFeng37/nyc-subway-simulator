import test from 'node:test'
import assert from 'node:assert/strict'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {AdjacentSchedule,AdjacentTrack} from '../src/nyc-timetable.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {closedSections} from '../src/scene/nyc-remnants.ts'
import {crossing} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'

for(const route of ['A','C','G'])for(const dir of [1,-1]){
  test('Hoyt–Schermerhorn boarding and mezzanine from '+route+' '+dir,t=>{
    const visit=crossing(t,'A42',route,dir)
    const {data,services}=visit
    const {nyc,course,stop,plan}=data
    const {state,ends,path,check}=inspectCrossing(data)
    const {main}=state,{axis}=main
    assert.equal(services.get('A42'),'AA2CG')
    assert.equal(plan.rails.length,6)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.length,6)
    assert.equal(check(),12)
    visit.tracks()
    const level=main.flights[0].to
    const hall=(west,v)=>({u:-west,v,h:level})
    const both=(points,why)=>{
      path(points,why)
      path(points.toReversed(),why+' return')
    }
    const westbound=route==='G'?dir>0:dir<0
    assert.equal(main.ctx[0].deck.uptown,westbound)
    const pairs=[]
    for(const {deck} of main.ctx){
      const middle=position(axis,deck.d,(deck.left+deck.right)/2)
      const west=middle.v>0
      const towards=west?'Church Av':'Court Sq'
      assert.equal(deck.uptown,west)
      const flights=main.flights.filter(q=>q.ctx.deck===deck)
      assert.equal(flights.length,3)
      const [low,high]=ends(main,flights[1])
      pairs.push([low,high])
      const edge=x=>position(axis,local(axis,low).d,x)
      const left=edge(deck.left+.774),right=edge(deck.right-.774)
      both([left,low,right],'cross-platform transfer')
      const [g,ac]=Math.abs(left.v)<Math.abs(right.v)?[left,right]:[right,left]
      const at=p=>platformDepartures(course,stop,deck,local(axis,p).x).trains
      assert.deepEqual(at(g).map(t=>[t.route,t.dir,t.destination]),[['G',west?1:-1,towards]])
      assert.deepEqual(at(ac).map(t=>t.route).sort(),['A','A2','C'])
      assert.ok(at(ac).every(t=>t.dir===(west?-1:1)))
      const rows=clockRows('A42',west,0,'G',undefined,undefined,deck.panels.plan)
      assert.equal(rows[0].end,towards)
      assert.equal(rows[0].minutes,0)
      assert.equal(rows[0].terminalEdge,-1)
      // Reach each remaining stair by walking around the openings in
      // the paid area. The handrails cut the two stair lanes in half.
      for(const flight of flights){
        assert.ok(flight.divided)
        const [,lip]=ends(main,flight)
        const lane=west?2.48:-2.48
        both([lip,{...lip,v:lane},{...high,v:lane},high],'station stair to crossover')
      }
    }
    const [[a,b],[c,d]]=pairs
    both([a,b,d,c],'reverse direction via the paid mezzanine')
    const door=hall(5.167,15.97)
    const lane=b.v>0?2.48:-2.48
    both([a,b,{...b,v:lane},hall(5.167,lane),door],'wide end gate at N108')
    // The open gate is flanked by a fence and the fixed turnstiles.
    for(const west of [3.17,7.712]){
      const p=local(axis,hall(west,9.628)),q=local(axis,hall(west,12.472))
      const hit=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height)
      assert.ok(position(axis,hit.d,hit.x,hit.height).v<10.92,'passed through fare control')
    }
    for(const west of [-67.2,23.2,86.2]){
      both([door,hall(west,15.97),hall(west,17.93)],'street landing '+west)
    }
    // The outer islands have no open stairwell or departure surface.
    const old=closedSections(main.ctx[0])
    assert.equal(old.length,2)
    for(const q of old){
      assert.ok(!main.flights.some(({o})=>o.l<q.r&&o.r>q.l))
      for(const x of [q.l+.829,q.r-.829])assert.equal(nyc.choice(stop.d,x,0),undefined)
    }
    const beside=parallelRuns(course).filter(p=>p.marks.some(m=>m.id==='A42'))
    assert.deepEqual(beside.map(p=>p.route).sort(),route==='G'?['A','C']:['G'])
    for(const p of beside){
      assert.equal(p.dir,-dir,'opposite schedule directions')
      const train=new AdjacentSchedule(new AdjacentTrack(course,p))
      assert.equal(train.reverse,false,'same physical direction')
      const m=p.marks[0]
      const board=plan.rails[m.index]+m.side*stop.edge
      const q=main.ctx[0].deck
      assert.ok(Math.min(Math.abs(q.left-board),Math.abs(q.right-board))<.01)
      assert.equal(train.state(train.timeAt(train.track.distance(m.d))+3).doors,1)
    }
    for(const key of ['caption','early-post','loeser','loeser-frieze','crossover',
      'bond','striped-panel','agent','district','lift','flaking'])
      assert.ok(data.batch.kit.has('hoyt-'+key),key)
  })
}
