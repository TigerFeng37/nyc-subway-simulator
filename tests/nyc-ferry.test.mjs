import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {bmt,irt,landingH,south} from '../src/scene/ferry-plan.ts'
import {allFlights,follow} from './downtown-walk.mjs'

function walks(){
  const middle=(d,x=0,h=0)=>{
    const p=position(south(h),d,x)
    return [p.u,p.v,p.h]
  }
  const w=(x,d,h=landingH)=>[x,d,h]
  const aisle=[middle(-13.885,0,irt),middle(-34.667),middle(-34.667,4.761),
    middle(-74.239,4.761),middle(-74.239,10.862),[-5.583,-140.395],[-5.583,-75.871],[0,-75.871]]
  const loop=[...aisle,w(0,-47.818)]
  const west=[w(-4.197,-47.818),w(-4.197,-33.772,bmt)]
  const east=[w(4.197,-47.818),w(4.197,-33.772,bmt)]
  return {
    brooklyn:[...loop,...west],
    queens:[...loop,...east],
    through:[...east.toReversed(),...west],
    return:[w(-4.197,-26.788,bmt),w(-4.197,-12.897),w(4.197,-12.897),w(4.197,-26.788,bmt)],
    stone:[w(-4.197,97.145,bmt),w(-4.197,111.683),w(-1.137,111.683),[-1.137,133.391]],
    house:[w(4.197,97.145,bmt),w(4.197,111.683),w(-4.197,111.683),w(-4.197,97.145,bmt)],
    pearl:[middle(52.443,.951,irt),middle(77.218,.951)],
    ferry:[middle(-79.331,1.528),middle(-79.331,4.761),middle(-74.239,4.761),...aisle.slice(4),w(0,-47.818),...west],
    water:[...west.toReversed(),w(0,-47.818),[0,-105.214],[6.784,-105.214]]
  }
}

for(const [id,route] of [['142','1'],['R27','R'],['R27','W']])for(const dir of [1,-1]){
  test('South Ferry terminal, Whitehall mezzanines and Peter Minuit Plaza from '+route+' dir '+dir,t=>{
    const {nyc}=fixture(t,id,route,dir)
    const {state}=nyc.times
    const terminal=state.lines.get('142'),trunk=state.lines.get('R27')
    assert.equal(state.lines.size,2)
    assert.equal(terminal.flights.length,6)
    assert.equal(terminal.flights.find(q=>q.lift)?.lift,'EL731')
    assert.equal(trunk.flights.length,11)
    for(const line of [terminal,trunk]){
      const motors=line.flights.map(q=>q.o.motor).filter(Boolean).sort()
      assert.deepEqual(motors,line===trunk?[-1,1,1]:[-1,-1,1])
    }
    const signed={brooklyn:['to-R27','to-142'],queens:['to-R27','to-142'],
      through:['to-142'],ferry:['to-142'],water:['to-142']}
    for(const [k,path] of Object.entries(walks())){
      const expected=signed[k]??[]
      assert.deepEqual(follow(nyc,path),expected,k)
      assert.deepEqual(follow(nyc,path.toReversed()),expected.toReversed(),k+' return')
    }
    allFlights(nyc)
    const materials=line=>new Set(line.batch.group.children.filter(q=>q.material).map(q=>q.material.name))
    for(const key of ['ferry-track-wall','ferry-suspended-name','ferry-track-1','ferry-track-4']){
      assert.ok(materials(terminal).has(key),key+' missing')
    }
    assert.ok(!materials(terminal).has('union-142-pole'))
    for(const key of ['whitehall-custom-house','whitehall-letter','union-R27-pole','union-R27-alternate'])
      assert.ok(materials(trunk).has(key),key+' missing')
  })
}
