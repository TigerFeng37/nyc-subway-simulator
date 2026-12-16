import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {wtcServices as services,park,mezz,eighth,local as e,church,parkV,under,split,broadway} from '../src/scene/wtc-plan.ts'
import {allFlights,follow} from './downtown-walk.mjs'

// IND island tips and Park Place meet at one end. Continue through
// the terminal headwall to the downtown R/W, then walk underneath
// Church Street for either the uptown R/W or the public Dey passage.
const R=(d,x,h=0)=>{const {u,v}=position(church(h),d,x);return [u,v,h]}
const points={
 tip:[[eighth,112.225],[eighth,100.198,mezz],[eighth,91.141,mezz],[e,91.141,mezz],[e,108.001]],
 park:[[-48.517,parkV,park],[-34.598,parkV],[-31.266,86],[-18.821,86],[-18.821,97.772,mezz],[-10.716,97.772,mezz],[-10.716,91.533,mezz],[eighth,91.533,mezz],[eighth,112.669]],
 through:[[eighth,112.225],[eighth,100.198,mezz],[eighth,91.141,mezz],[e,91.141,mezz],[e,107.592],[e+2.028,107.592],[e+2.028,-73.731],[e,-73.731],[e,-133.143],[3.64,-144.766],[2.883,-175.763],[2.883,-181.643],R(89.241,-5.293)],
 paid:[R(89.232,-5.29),R(84.412,-5.29),R(84.412,-4.031),R(16.313,-4.031),R(16.313,-6.329),R(.171,-6.329,under),R(.171,6.329,under),R(16.466,6.329)],
 dey:[R(16.313,-6.329),R(.171,-6.329,under),R(.171,111.341,under)],
 ramp:[[e,47.978,mezz],[e,-2.823],[e+.854,-2.823],[e+.854,-73.531],[e,-75.444]],
 broad:[[66.34,parkV,park],[78.87,parkV,split],[78.87,parkV-2.443,split],[67.72,parkV-2.443,broadway]],
}

const steps={
  tip:['to-E01','to-A36'],park:['to-A36','to-E01'],
  through:['to-E01','to-A36','to-R25','to-E01','to-R25','to-E01'],
  paid:['to-E01'],dey:['to-418'],ramp:['to-R25'],broad:[]
}
for(const [id,route] of Object.entries(services))for(const dir of [1,-1]){
  test('Park Place to Cortlandt St and Dey Street from '+id+' dir '+dir,t=>{
    const {nyc}=fixture(t,id,route,dir)
    const {lines}=nyc.times.state
    assert.deepEqual([...lines.keys()].sort(),Object.keys(services).sort())
    assert.equal(lines.get('228').flights.filter(q=>q.o.motor).length,2)
    assert.equal(lines.get('E01').flights.filter(q=>q.o.ramp).length,1)
    assert.equal(lines.get('A36').flights.length,8)
    assert.deepEqual(lines.get('R25').flights.flatMap(q=>q.lift?[q.lift]:[]).sort(),['EL726X','EL727X'])
    for(const [k,list] of Object.entries(points)){
      assert.deepEqual(follow(nyc,list),steps[k],k)
      assert.deepEqual(follow(nyc,list.toReversed()),steps[k].toReversed(),k+' return')
    }
    allFlights(nyc)
    for(const q of lines.values())assert.ok(q.drawn,q.id+' remained unbuilt')
  })
}
