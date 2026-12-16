import test from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hubChoice} from '../src/scene/hub-walk.ts'
import {crossLevel} from './cross-level.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {close} from './atlas-station.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {heights,mPass} from '../src/scene/brighton-kings-plan.ts'
import {floor,streetAndRail,oneWay} from './brighton-rays.mjs'

for(const dir of [-1,1]){
  for(const id of ['D34','D37'])test(id+' Q '+dir+' – local stair geometry, paid crossing and turnstiles',t=>{
    const data=crossLevel(t,id,'Q',dir)
    const {both,allFlights,state}=data
    const deck=(d,x)=>floor(d,x,heights[id])
    assert.equal(allFlights(),3)
    assert.equal(hubLifts(state).length,0)
    const x=9.555,y=-9.126
    if(id==='D34'){
      both('paid transfer',[deck(7.268,y),floor(22.84,y),floor(22.84,0),floor(22.84,x),deck(7.268,x)])
      both('main gate',[floor(42.103,0),floor(22.84,0)])
      both('north side Manhattan only',[floor(57.65,mPass),floor(66.917,mPass),floor(66.917,x),deck(80.735,x)])
      oneWay(data,27.473,1)
    }else{
      both('paid transfer',[deck(-9.481,y),floor(-24.584,y),floor(-24.584,0),
        floor(-10.676,0),floor(-10.676,x),deck(3.707,x)])
      both('main gate',[floor(-38.756,0),floor(-24.584,0)])
      both('opposing stair',[floor(-10.676,x),deck(-24.687,x)])
      oneWay(data,-28.814,-1)
    }
    streetAndRail(data)
  })
  for(const service of ['B','Q'])test('Kings Hwy '+service+' '+dir+' – three controls, two lifts and five turnouts',t=>{
    const data=crossLevel(t,'D35',service,dir)
    const {state,nyc,both,at,allFlights,course:c,main}=data
    const deck=(d,x)=>floor(d,x,heights.D35)
    const links=stationPoints(c).filter(v=>v.id==='D35')
    const expected=[[108.56,147.93,3,2],[150.69,193,0,1],[178.15,219.73,2,1],[205.7,247.18,2,3],[244.13,285.36,1,0]]
    assert.equal(links.length,5)
    for(const [index,p] of links.entries()){
      const [a,z,w,e]=expected[index]
      close(Math.min(Math.abs(p.a-main.d),Math.abs(p.z-main.d)),a,'switch entrance')
      close(Math.max(Math.abs(p.a-main.d),Math.abs(p.z-main.d)),z,'switch end')
      assert.deepEqual(dir>0?[p.i,p.j]:[3-p.j,3-p.i],[w,e])
    }
    assert.equal(allFlights(),10)
    both('main gate',[floor(24.196,0),floor(-8.911,0)])
    both('north gate',[floor(40.38,0),floor(54.607,0)])
    both('Quentin Road',[floor(-44.51,29.194),floor(-44.51,17.723),floor(-49.671,17.723),floor(-49.671,0)])
    oneWay(data,13.919,1)
    for(const k of [-1,1]){
      const x=6.127*k
      both('south island',[floor(-8.911,0),floor(-8.911,x),deck(-24.285,x)])
      both('north island',[floor(-3.46,0),floor(-3.46,x),deck(12.74,x)])
      both('north house',[floor(54.607,0),floor(54.607,x),deck(70.382,x)])
      both('Quentin crossover',[deck(-77.453,x),floor(-49.671,x),floor(-49.671,0),floor(-49.671,-x),deck(-33.71,-x)])
      const q=at(deck(-27.441,k*(service==='B'?7.747:4.507)))
      assert.ok(hubChoice(state,q.d,q.x,q.height).trains.some(v=>v.route!==service&&v.dir===-k))
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(l=>l.spec.code).sort(),['EL760','EL761'])
    for(const lift of cars){
      const x=lift.spec.code==='EL760'?6.127:-6.127
      both('platform to lift',[liftMouth(lift,true),deck(-8.891,Math.sign(x)*7.747)])
      both('street to lift',[floor(24.196,0),floor(-3.46,0),floor(-3.46,x),liftMouth(lift)])
      const far=at(floor(15.494,0))
      for(let j=0;j<149;j++)nyc.walk(far.d,far.x,0,0,far.height,.084)
      const rider={state,data,transfer:p=>{
        const q=at(p)
        return nyc.transfer(q.d,q.x,q.height)
      }}
      ride(rider,lift,true,true)
      ride(rider,lift,false,true)
    }
    streetAndRail(data)
  })
}
