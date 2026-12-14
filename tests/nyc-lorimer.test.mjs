import assert from 'node:assert/strict'
import test from 'node:test'
import {fixture} from './atlas-station.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {position,local} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {westOfLorimer} from '../src/scene/lorimer-link.ts'
import {ride} from './paid-lift.mjs'

for(const [id,route,dir] of [['L10','L',1],['G29','G',-1],['L10','L',-1],['G29','G',1]]){
  test('Lorimer Street L/G '+id+' '+dir+' walk both branches and the full mezzanine',t=>{
    const data=fixture(t,id,route,dir)
    const {state,path,ends,check}=inspectCrossing(data)
    const l=state.lines.get('L10'),g=state.lines.get('G29')
    assert.equal(check(),24)
    const high=westOfLorimer(l,-3.37),under=westOfLorimer(l,-4.439),ramp=westOfLorimer(l,-1.414)
    const mark=(d,x)=>position(ramp,d,x)
    const [,one]=ends(l,l.flights.find(q=>q.to===-3.37))
    const [,two]=ends(l,l.flights.find(q=>q.o.ramp))
    const [a,z]=l.flights.filter(q=>q.axis)
    const [p1,p2]=ends(l,a),[p3,p4]=ends(l,z)
    const meeting=mark(98.076,-9.882)
    const fromQueens=ends(g,g.flights.find(q=>q.link&&q.ctx.deck.uptown))[1]
    const door=mark(104.723,-9.884)
    const courses=[
      [one,position(high,82.704,9.741),p2,p1,position(under,82.704,-6.557),p3,p4,meeting],
      [two,mark(89.152,-9.741),mark(89.152,-13.112),mark(95.07,-13.112),meeting],
      [meeting,door,{u:10.956,v:door.v,h:door.h},{...fromQueens,v:door.v},fromQueens]
    ]
    for(const [i,points] of courses.entries()){
      path(points,'Metropolitan '+i)
      path(points.toReversed(),'Lorimer '+i)
    }
    assert.ok(g.flights.some(q=>!q.lift&&!q.link),'Powers and Hope exits')
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL777','EL778','EL780','EL781'])
    const transfer=p=>{
      const q=local(state.main.axis,p)
      return data.nyc.transfer(q.d,q.x,q.height)
    }
    for(const elevator of cars)for(const down of [false,true])
      ride({state,data,transfer},elevator,down,true)
  })
}
