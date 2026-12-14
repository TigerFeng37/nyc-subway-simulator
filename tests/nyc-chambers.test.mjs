import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {upper,lower,bmt,municipal,rampV} from '../src/scene/chambers-plan.ts'
import {allFlights,follow} from './downtown-walk.mjs'

function walks({lines}){
  const {axis,batch}=lines.get('640')
  function a(d,x,h=0){
    const k=-batch.course.dir,p=position(axis,axis.d+k*d,axis.x+k*x,h)
    return [p.u,p.v,p.h]
  }
  const j=[ [14.213,rampV,upper],[23.482,rampV,municipal] ]
  const on=[ [23.482,-22.188,municipal],[26.903,-22.188,municipal],[26.903,-4.286,bmt] ]
  const east=[ [48.33,rampV,municipal],[48.33,26.612,municipal],[44.151,26.612,municipal],[44.151,9.635,bmt] ]
  return {
    bridge:[a(39.215,-7.11),a(24.446,-7.11,upper),[0,21.773,upper],[0,rampV,upper],...j,...on],
    south:[a(-69.853,7.11),a(-54.332,7.11,upper),[11.67,-52.44,upper],[11.67,rampV,upper],...j,...east],
    reade:[a(57.817,7.11),a(72.855,7.11,lower),[15.644,74.259,lower],[15.644,97.481,municipal],
      [21.775,97.481,municipal],[21.775,78.613,municipal],[44.151,78.613,municipal],[44.151,96.425,bmt]],
    under:[a(57.817,7.11),a(73.182,7.11,lower),a(73.182,-7.11,lower),a(57.817,-7.11)],
    frankfort:[a(-35.61,-7.11),a(-50.024,-7.11,upper),[11.267,-51.181,upper],[11.267,-125.25,upper]],
    cross:[a(3.619,-7.11),a(17.961,-7.11,upper),a(17.961,7.11,upper),a(3.619,7.11)]
  }
}

for(const [id,route] of [['640','4'],['640','6'],['M21','J']])for(const dir of [1,-1]){
  test('Brooklyn Bridge underpass, overpasses and ramp to Chambers from '+route+' dir '+dir,t=>{
    const {nyc,steps}=fixture(t,id,route,dir)
    const {state}=nyc.times
    assert.deepEqual([...state.lines.keys()].sort(),['640','M21'])
    assert.ok(state.lines.get('640').axis.curve)
    const rooms=steps.group.getObjectByName('Brooklyn Bridge–Chambers Street / Municipal Building')
    assert.ok(rooms.children.some(q=>q.material.name==='chambers-lintel'))
    assert.deepEqual([...state.lines.values()].flatMap(line=>line.flights.flatMap(q=>q.lift?[q.lift]:[])).sort(),
      ['EL315','EL316','EL742','EL743'])
    for(const [k,path] of Object.entries(walks(state))){
      const links=['bridge','south','reade'].includes(k)?['to-M21','to-640']:['to-M21']
      assert.deepEqual(follow(nyc,path),links,k)
      assert.deepEqual(follow(nyc,path.toReversed()),links.toReversed(),k+' return')
    }
    allFlights(nyc)
    for(const q of state.lines.values())assert.ok(q.drawn,q.id+' remained unbuilt')
  })
}
