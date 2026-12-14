import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {bmt,ind,landingH} from '../src/scene/essex-plan.ts'
import {allFlights,follow} from './downtown-walk.mjs'

function walks(){
  const j=[[-25.381,8.417],[-25.381,2.081],[-41.205,2.081,bmt]]
  const m=[[-30.228,8.417],[-30.228,16.601],[-45.611,16.601,bmt]]
  const north=[[-69.507,38.311,ind],[-69.507,53.978],[-56.381,53.978],[-56.381,38.311,ind]]
  const ne=[[-54.061,27.133],[-54.061,49.968,landingH]]
  const se=[[-65.111,-27.557],[-65.111,-48.994,landingH]]
  const n=[[-56.381,27.702,ind],[-56.381,8.417]]
  const s=[[-69.507,27.702,ind],[-69.507,8.417]]
  const lower=[[-56.381,-1.015,ind],[-56.381,-15.413]]
  const upper=[[-69.507,-1.015,ind],[-69.507,-15.413]]
  return {
    exchange:[...n,...j],west:[...s,...m],crossover:north,
    street:[...n,[-53.116,8.417],[-53.116,27.133],...ne],
    south:[...lower,[-65.111,-15.413],...se],
    fork:[...upper,...lower.toReversed()],
    nassau:[...j.toReversed(),...m]
  }
}

for(const [id,route] of [['F15','F'],['M18','J'],['M18','M']])for(const dir of [1,-1]){
  test('Delancey–Essex passage, crossover and former trolley side from '+route+' dir '+dir,t=>{
    const {nyc}=fixture(t,id,route,dir)
    const {state}=nyc.times
    const ind=state.lines.get('F15'),bmt=state.lines.get('M18')
    assert.equal(state.lines.size,2)
    assert.equal(ind.flights.length,10)
    assert.equal(ind.flights.filter(q=>q.o.motor).length,2)
    assert.equal(bmt.flights.length,2)
    assert.equal(bmt.axis.s,(route==='M'?1:-1)*bmt.batch.course.dir)
    // Either end of the IND crossover remains inside fare control.
    // Both Nassau Line platforms have their own stair to the same landing.
    for(const [k,path] of Object.entries(walks())){
      const links=['exchange','west'].includes(k)?['to-M18','to-F15']:[k==='nassau'?'to-F15':'to-M18']
      assert.deepEqual(follow(nyc,path),links,k)
      assert.deepEqual(follow(nyc,path.toReversed()),links.toReversed(),k+' return')
    }
    allFlights(nyc)
    for(const q of state.lines.values())assert.ok(q.drawn,q.id+' remained unbuilt')
  })
}
