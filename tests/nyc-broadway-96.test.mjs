import assert from 'node:assert/strict'
import {test} from 'node:test'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {closedSections} from '../src/scene/nyc-remnants.ts'
import {corner,gateX,mezz,middle,pass,platformX,plaza,rail,streetFoot,underD,underTop} from '../src/scene/broadway-96-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const xy=axis=>(d,x)=>position(axis,d,x)
const P=xy(rail),G=xy(plaza),M=xy(mezz),U=xy(pass)

for(const service of ['1','2','3'])for(const dir of [1,-1]){
  test('96 St • Broadway '+service+' direction '+dir,t=>{
    const data=crossLevel(t,'120',service,dir)
    const {state,allFlights,both,course,nyc,at,plan}=data
    assert.equal(state.lines.size,1)
    assert.equal(districtOrigins(course).filter(o=>o.site.site==='310').length,1)
    assert.equal(state.main.ctx.length,2)
    const old=closedSections(state.main.ctx[0])
    assert.equal(old.length,2)
    assert.equal(plan.rails.length,4)
    for(const [j,x] of plan.rails.entries()){
      close(Math.abs(x-state.main.axis.x),j===0||j===3?9.958:1.93)
    }
    for(const {deck} of state.main.ctx)for(const edge of [deck.left+.676,deck.right-.676]){
      const express=Math.abs(edge-state.main.axis.x)<platformX
      const options=platformDepartures(course,state.main.st,deck,edge)
      assert.deepEqual(options.trains.map(t=>t.route),express?['2','3']:['1'])
      assert.ok(options.trains.every(t=>t.dir===(deck.uptown?-1:1)))
    }
    for(const q of old){
      close(q.z-q.a,60.96)
      close(dir>0?q.a:q.z,dir>0?plan.a:plan.z,'north-end side platforms')
    }
    assert.equal(state.daylight(G(middle,0)).sky,1)
    assert.equal(state.daylight(P(0,0)).sky,0)
    assert.equal(state.main.flights.length,16)
    assert.equal(allFlights(),14)
    const lift=hubLifts(state)
    assert.deepEqual(lift.map(c=>c.spec.code),['EL145','EL146'])
    for(const k of [-1,1]){
      const x=k*platformX
      both('Median stair through vault',[
        P(middle+k*(streetFoot+.913),x),G(middle+k*2.034,x),G(middle+k*2.034,0),
        G(middle+k*13.411,0),G(k>0?69.443:3.71,0)])
      both('Original underpass',[
        P(underD+k*(underTop+1.014),x),U(underD+k*.81,x),U(underD,x),
        U(underD,-x),U(underD-k*.81,-x),P(underD-k*(underTop+1.014),-x)])
      both('South crossover',[
        P(-64.974,x),M(-76.074,x),M(-76.074,-x),P(-64.974,-x)])
      both('94 St passage & '+(k>0?'SE':'SW')+' stair',[
        M(-76.074,x),M(-76.074,0),M(corner,0),M(corner,k*gateX),
        G(corner+k*10.289,k*gateX)])
    }
    for(const cab of lift){
      const visit={state,data,transfer:p=>{
        const q=at(p)
        return nyc.times.transfer(q.d,q.x,q.height)
      }}
      for(const top of [false,true])ride(visit,cab,top,true)
    }
    both('Accessible crossover',[liftMouth(lift[0],true),liftMouth(lift[1],true)])
  })
}
