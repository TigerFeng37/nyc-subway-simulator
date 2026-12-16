import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {mezz,tunnel,mall} from '../src/scene/ind-bus-hall.ts'

for(const route of ['A','A2'])for(const dir of [1,-1]){
  test('175 Street north and south exits and GWB Bus Station '+route+' '+dir,t=>{
    const f=crossing(t,'A07',route,dir),{state,path,services,tracks,flights}=f,{main}=state
    tracks()
    assert.equal(services.get('A07'),'AA2')
    assert.equal(flights().A07,13)
    const m=(d,x)=>position(mezz,d,x),b=(d,x)=>position(tunnel,d,x)
    const [platform,street]=hubLifts(state)
    assert.deepEqual([platform.spec.code,street.spec.code],['EL124','EL123'])
    assert.ok(Math.abs(street.spec.rise-6.7056)<.001)
    const start=ride(f,platform,false,true),north=m(62.098,3.1885)
    path('177 Street gate',[start,m(51.836,3.1885),north,m(67.451,3.1885),liftMouth(street)],true)
    ride(f,street,false,true)
    const stairs=main.flights.filter(q=>q.axis&&q.from===mezz.h&&q.to===mall.h)
    assert.equal(stairs.length,6)
    const south=m(-96.339,3.1885)
    path('full length mezzanine',[north,m(49.311,3.1885),m(-90.238,3.1885),south],true)
    const west=[north,m(79.64,3.1885),m(79.64,-13.575)]
    const approaches=[
      [...west,m(57.055,-13.575)],
      [...west,m(79.64,-17.63)],
      [...west,m(79.64,-21.95)],
      [north,m(78.74,3.1885),m(78.74,17.85)],
      [south,m(-104.71,3.1885),m(-104.71,-14.86)],
      [south,m(-96.339,12.955),m(-119.857,12.955)]
    ]
    for(const [i,q] of stairs.entries())path('stone stair '+i,[...approaches[i],...pair(main,q)],true)
    const step=main.flights.find(q=>q.axis&&q.from===mezz.h&&q.to===tunnel.h)
    const belts=main.flights.filter(q=>q.o.motor)
    assert.deepEqual(belts.map(q=>q.o.motor),[-1,1])
    const end=b(186.045,31.752)
    path('walk to GWB',[north,...pair(main,step),end],true)
    path('bus station arcade',[end,...pair(main,belts[1]),position(mall,201.171,31.731),...pair(main,belts[0]).toReversed(),end])
  })
}
