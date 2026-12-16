import {roomFrame} from '../src/scene/hub-plan.ts'
import {coord} from '../src/scene/geometry.ts'
import {hAngle,hFreight,hRise} from '../src/nyc-avenue-h.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crossLevel} from './cross-level.mjs'
import {floor,streetAndRail,oneWay} from './brighton-rays.mjs'
import {heights} from '../src/scene/brighton-kings-plan.ts'

for(const dir of [-1,1]){
  test('Avenue J '+dir+' – south crossover, separate north entrances and west rotors',t=>{
    const data=crossLevel(t,'D33','Q',dir)
    const {allFlights,both,at,nyc,main}=data
    const deck=(d,x)=>floor(d,x,heights.D33)
    assert.equal(allFlights(),4)
    const x=9.555,y=-9.126
    both('south street',[floor(17.765,0),floor(3.773,0)])
    both('south paid transfer',[deck(-9.26,y),floor(3.773,y),floor(3.773,0),
      floor(-7.943,0),floor(-7.943,x),deck(5.812,x)])
    both('north Coney Island',[floor(30.303,-7.776),floor(41.641,-7.776),floor(41.641,y),deck(54.72,y)])
    both('north Manhattan',[floor(29.691,21.487),floor(36.663,21.487),
      floor(36.663,7.776),floor(41.641,7.776),floor(41.641,x),deck(54.72,x)])
    oneWay(data,6.392,1)
    const p=at(floor(41.641,-7.776)),q=nyc.walk(p.d,p.x,0,main.c*12,p.height)
    assert.ok(Math.abs(p.x-q.x)<4,'separate fare controls north of Avenue J')
    streetAndRail(data,[23.689,-244.89])
  })
}

for(const dir of [-1,1]){
  test('Avenue H '+dir+' – ramps on both sides, street tunnel and platform crossover',t=>{
    const data=crossLevel(t,'D32','Q',dir)
    const {allFlights,both,trace,at,nyc,main}=data
    const deck=(d,x)=>floor(d,x,hRise)
    assert.equal(allFlights(),11)
    both('paid crossover',[deck(40.846,9.582),floor(54.329,9.582),floor(54.329,-9.582),deck(40.846,-9.582)])
    both('public tunnel',[floor(62.811,-24.436),floor(62.811,21.338)])
    both('public gate',[floor(62.811,0),floor(53.376,0)])
    both('north entrance',[floor(67.428,25.827),floor(56.721,25.827),floor(56.721,13.053)])
    both('Manhattan ramp',[floor(56.721,34.6),floor(56.721,14.445),floor(18.712,14.445,hRise/2),
      floor(18.712,12.19,hRise/2),deck(53.2975,12.19),deck(53.2975,9.48)])
    both('Coney Island ramp',[floor(62.14,-19.322),floor(119.162,-19.322,hRise*.75),
      floor(119.162,-15.44,hRise*.75),deck(90.315,-15.44),deck(90.315,-9.62)])
    both('Coney Island stairs',[floor(76.01,-15.44),deck(90.315,-15.44)])
    for(const side of [-1,1]){
      const x=9.615*side,exit=floor(62.14,x)
      trace('exit only',[floor(56.241,x),exit])
      const p=at(exit),q=nyc.walk(p.d,p.x,-main.c*5.123,0,p.height)
      assert.ok(Math.abs(q.d-p.d)<3.5,'high exit stays one way')
    }
    streetAndRail(data,[],4)
    const freight=roomFrame(0,hFreight,-6.08,Math.PI/2+hAngle)
    for(const x of [-1.666,1.666])for(const h of [1.662,5.216]){
      const at=d=>coord(data.state.frame(freight,d),x,h)
      data.ray?.(at(-77.346),at(79.156),'Bay Ridge Branch')
    }
  })
}
