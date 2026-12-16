import assert from 'node:assert/strict'
import {test} from 'node:test'
import {crossLevel} from './cross-level.mjs'
import {position} from '../src/scene/hub-plan.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {flush,lower,upper,pass,e,g,slope,esStart,railEnd} from '../src/scene/court-square.ts'

function complex(name,site,routes,check){
  for(const [id,first,...extra] of routes)for(const dir of [-1,1])
    for(const r of process.env.ATLAS_ALL?[first,...extra]:[first])
      test(name+' walk from '+id+' '+r+' direction '+dir,t=>{
        const data=crossLevel(t,id,r,dir)
        const {course,state}=data
        assert.equal(state.lines.size,routes.length)
        assert.equal(districtOrigins(course).filter(o=>o.site.site===site).length,1)
        check(data)
      })
}
const xy=axis=>(d,x)=>position(axis,d,x)
complex('Court Sq','606',[['G22','G'],['F09','E','F'],['719','7','7X']],({state,both,allFlights})=>{
  const G=xy(g),E=xy(e),P=xy(pass),H=xy(flush()),R=xy(flush(lower))
  const A=xy(slope),Z=xy({...slope,h:upper})
  assert.equal(state.daylight(H(-84,0)).sky,1)
  assert.equal(state.daylight(P(0,0)).sky,0)
  assert.equal(allFlights(),32)
  both('23 St to 44 Dr',[E(80,.36),E(101.4,.36),E(101.4,8.912),P(30,-6.29),P(0,-6.29),P(-35,-6.29),
    G(-24.83,-6.718),G(-24.83,-4.725)])
  both('Crosstown to 7',[G(1,-4.725),G(-102.62,-4.725),G(-102.62,-7.558),
    R(-94.6,33.19),A(esStart-.652,1.831),Z(railEnd+.652,1.831),H(-92.769,.721),H(-68,.721)])
  for(const k of [-1,1])both('7 to stairs '+k,[H(-68,.721),H(-68,k*6)])
  assert.deepEqual(state.lines.get('G22').flights.filter(q=>q.o.motor).map(q=>q.o.motor),[1,-1,-1,1])
})

import * as jh from '../src/scene/jackson-heights.ts'
complex('Roosevelt Av','616',[['G14','E','F','M','R'],['710','7','7X']],({state,trace,both,allFlights})=>{
  const G=xy(jh.q),R=xy(jh.r),A=xy({...jh.q,h:jh.high})
  const West=xy(jh.west),Top=xy({...jh.west,h:jh.high}),East=xy(jh.east),End=xy({...jh.east,h:jh.high})
  assert.equal(state.daylight(R(0,0)).sky,1)
  assert.equal(state.daylight(G(0,0)).sky,0)
  assert.equal(allFlights(),29)
  assert.deepEqual(state.lines.get('G14').flights.filter(q=>q.o.motor).map(q=>q.o.motor),[-1,1,1,1,-1])
  both('Broadway through mezzanine',[G(-90,.31),G(90,.31)])
  both('73 St to west bank',[G(-83.611,.31),G(-83.611,10.928),West(78.961,0)])
  trace('ES450',[West(78.961,0),Top(jh.westEnd+1.392,0)])
  trace('ES449',[Top(jh.westEnd+1.392,-1.698),West(78.961,-1.698)])
  both('western underpass',[Top(jh.westEnd+1.392,0),R(-98.411,-13.891),R(-98.411,8.942)])
  both('74 St transfer',[G(-7.632,.31),G(-7.632,-8.926),G(-3.631,-9.791),G(-3.631,-13.358),
    East(1.692,1.782),End(jh.eastEnd+.753,1.782),A(20.69,-13.358),A(20.69,-20.602),
    A(16.683,-20.602),R(22.51,11.838),R(18.275,10.031),R(18.275,-9.316)])
})

import {concourse,jerome,river} from '../src/scene/river-avenue.ts'
complex('161 St','604',[['D11','D','B'],['414','4']],({state,trace,both,allFlights})=>{
  const Q=xy(concourse),J=xy(jerome),R=xy(river)
  assert.equal(allFlights(),20)
  assert.equal(state.daylight(J(-16,0)).outside,1)
  assert.equal(state.daylight(Q(-35,0)).outside,0)
  both('River Ave IND',[Q(-68,0),Q(7,0)])
  both('Walton Ave',[Q(58,0),Q(87,0)])
  both('through to 4',[Q(-27.74,.12),Q(-27.74,-12.37),R(-3.231,4.934),R(13.641,4.934),
    R(13.641,10.687),R(11.95,10.687)])
  trace('ES113 to 4',[R(11.95,10.687),J(-5.66,10.687)])
  trace('ES114 to B/D',[J(-5.66,12.379),R(11.95,12.379)])
  both('both IRT stairs',[J(-6.76,12.379),J(-6.76,0),J(-22.458,0),J(-22.458,8.369)])
  both('event stairs',[J(-72.12,8.347),J(-72.12,2),J(-62.717,2),J(-62.717,-8.837)])
})

import * as slope4 from '../src/scene/fourth-avenue.ts'
complex('4 Avenue','608',[['F23','F','G'],['R33','R']],({both,allFlights})=>{
  const F=xy(slope4.fourth),U=xy(slope4.upper),B=xy(slope4.ninth),P=xy(slope4.passage)
  assert.equal(allFlights(),12)
  for(const east of [false,true]){
    const k=east?1:-1,d=east?-100.013:-36.78,t=east?-94.793:-48.466
    both('9 Street '+k,[B(-82.657,k*9.316),B(-82.657,k*13.904),P(-107.211,k*13.904),F(t,13.721),
      F(t,.13),F(d,.13)])
    for(const s of [-1,1])both('IND connection '+k+' '+s,[F(d,.13),F(d,s*1.413),
      U(d,s*11.896),U(d,s*13.342),U(east?-97.772:-10.342,s*13.342)])
  }
})
