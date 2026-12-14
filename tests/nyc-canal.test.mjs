import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {services,bridge,main,lex,centre,centreGates} from '../src/scene/canal-plan.ts'
import {allFlights,follow} from './downtown-walk.mjs'

// The long transfer follows the same side of the bridge line from
// Broadway to Centre Street. Both Lexington stairs have distinct landings.
const point=(axis,d,x,h=axis.h)=>{const {u,v}=position(axis,d,x);return [u,v,h]}
const q=(d,x,h)=>point(bridge(),d,x,h),r=(d,x,h)=>point(main(),d,x,h)
const j=(d,h)=>point(centre(),d,-6.822,h),l=(d,x,h)=>point(lex(),d,x,h)
const x=6.626
const broad=[r(-46.581,-10.836),r(-60.755,-10.836,0),r(-60.755,0,0),
   r(-36.618,0,0),[-147.115,27.831],q(93.86,0,0)]
const south=[q(90.156,-x,0),q(74.189,-x),q(74.189,-4.087),q(-31.095,-4.087),q(-31.095,-x),q(-45.885,-x,0)]
const jz=[[59.75,-20.228],j(-1.188,0),j(-15.488)]
const points={
  full:[...broad,...south,...jz],
  rw:[r(-45.79,-10.836),r(-60.766,-10.836,0),r(-60.766,10.836,0),r(-45.788,10.836)],
  lexW:[q(29.679,-x),q(43.363,-x,0),[-30.45,13.857],l(-27.152,-10.182,0),l(-14.666,-10.182)],
  lexE:[q(4,-x),q(-10.08,-x,0),[23.455,-14.151],l(-54.204,10.182,0),l(-68.574,10.182)],
  broad:[q(74.189,-x),q(88.012,-x,0),q(88.012,x,0),q(74.189,x)],
  north:[q(90.156,x,0),q(74.189,x),q(74.189,4.087),q(-31.095,4.087),q(-31.095,x),q(-45.885,x,0),
    [59.5,1.865],j(24.001,0),j(37.564)],
  exit:[j(51.028),j(67.122,centreGates)]
}

const links={
  full:['Q01','R23','to-M20','to-Q01'],rw:['Q01'],lexW:['639','R23'],
  lexE:['639','Q01'],broad:['R23'],north:['R23','to-M20','to-Q01'],exit:[]
}
for(const [id,route] of Object.entries(services))for(const dir of [1,-1]){
  test('Canal Street walk via both bridge platforms from '+id+' dir '+dir,t=>{
    const {nyc}=fixture(t,id,route,dir)
    const {lines}=nyc.times.state
    assert.deepEqual([...lines.keys()].sort(),Object.keys(services).sort())
    assert.equal(lines.get('Q01').flights.length,8)
    assert.equal(lines.get('639').flights.length,4)
    assert.equal(lines.get('M20').flights.length,3)
    assert.equal(lines.get('R23').flights.length,2)
    for(const [k,path] of Object.entries(points)){
      assert.deepEqual(follow(nyc,path),links[k],k)
      assert.deepEqual(follow(nyc,path.toReversed()),links[k].toReversed(),k+' return')
    }
    allFlights(nyc)
    for(const q of lines.values())assert.ok(q.drawn,q.id+' remained unbuilt')
  })
}
