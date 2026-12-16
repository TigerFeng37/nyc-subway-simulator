import test from 'node:test'
import assert from 'node:assert/strict'
import {crossLevel} from './cross-level.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {ride,liftMouth,multistop} from './paid-lift.mjs'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets} from '../src/union.ts'
import {stationFront} from '../src/nyc-land.ts'
import {rail,hall,lirr,islands,exit,up,step,fan,landing,mid,curb,tracks,railway} from '../src/scene/woodside-plan.ts'

const P=(d,x)=>position(rail,d,x)
const H=(d,x)=>position(hall,d,x)
const L=(d,x)=>position(lirr,d,x)
const G=(d,x)=>position(curb,d,x)
const M=(d,x)=>position(landing,d,x)

for(const service of ['7','7X'])for(const dir of [-1,1]){
  test('61 St–Woodside • six LIRR tracks and public interchange • '+service+' '+dir,t=>{
    const data=crossLevel(t,'712',service,dir)
    const {course:c,stop,nyc,state,allFlights,both,at,ray}=data
    assert.equal(allFlights(),16)
    assert.equal(passengerDoors(c,stop).length,33)
    assert.equal(stationPoints(c).some(q=>['711','712','713','714'].includes(q.id)),false)
    const center=d=>c.place(d,trackOffsets(c,d)[1]),ref=center(stop.d)
    const delta=u=>{
      const p=center(stop.d-dir*u)
      return dir*((p.z-ref.z)*ref.dx-(p.x-ref.x)*ref.dz)
    }
    for(let u=-126;u<310;u++)assert.ok(Math.abs(delta(u))<.27,'M remains straight '+u)
    assert.ok(Math.abs(delta(-316)-14.16)<.09)
    for(const {deck} of state.main.ctx)for(const [k,x] of [[1,deck.left+.712],[-1,deck.right-.712]]){
      const direction=deck.slot===0?1:-1
      const choices=platformDepartures(c,stop,deck,x)?.trains
      assert.deepEqual(choices?.map(q=>[q.route,q.dir]),dir*k!==direction?
        [['7',direction],['7X',direction]]:undefined)
    }
    for(const k of [-1,1])for(const x of [2.266,5.804])
      both('7 boarding aisle',[P(-83,x*k),P(83,x*k)])
    both('paid crossunder',[P(.241,-4.014),H(11.143,-4.014),H(11.143,4.014),P(.241,4.014)])
    for(const k of [-1,1]){
      const first=k<0?exit.a-step-.801:exit.z+step+.811,side=fan.x+k*.968
      const turn=position(mid,fan.z+.601,side)
      const next=local(landing,turn)
      const head=position(mid,fan.a-.779,side,hall.h-landing.h)
      both('north curb to subway',[G(first,exit.x),M(-13.272,exit.x),M(-13.272,-11.497),
        M(next.d,-11.497),turn,head,H(-24.876,-26.546),H(-24.876,-3.551),
        H(-13.633,-3.551),H(-13.633,3.703),H(.015,3.703)])
    }
    data.trace('up-only escalator to accessible gate',[
      G(-28.623,7.284),H(-5.219,7.284),H(-5.219,3.703),H(.016,3.703)])
    both('gate to platform',[H(-5.55,3.703),H(.015,3.703),H(.015,5.822),H(11.475,5.822),
      H(11.475,4.014),P(.141,4.014)])
    for(const t of railway){
      const x=t.name==='A'?19.248:t.name==='B'?-1.568:-10.93
      const low=t.stair-up-1.558
      both('LIRR platform '+t.name,[L(-155,x),L(141,x)])
      both('LIRR stair '+t.name,[L(low,x),L(low,t.x),
        position(lirr,t.stair+.674,t.x,hall.h-lirr.h)])
    }
    if(ray)for(const x of tracks){
      for(const h of [-.687,1.667,2.978]){
        const p=d=>at(position(lirr,d,x,h-1.673))
        ray(p(-104.319),p(104.319),'LIRR clearance '+x)
      }
      for(const d of [-127,-76,-38,0,22,88,130]){
        const u=local(hall,L(d,x))
        assert.ok(stationFront('712',u.d,u.x,1,1))
      }
    }
    const cars=Object.fromEntries(hubLifts(state).map(c=>[c.spec.code,c]))
    assert.equal(Object.keys(cars).length,5)
    const options={data,state,transfer:p=>{
      const q=at(p)
      return nyc.transfer(q.d,q.x,q.height)
    }}
    const street=multistop(data,cars.EL415X,[curb.h,lirr.h,hall.h],[1,2],[2,1,0])
    both('street elevator to Roosevelt Av',[street[0],G(-11.186,-14.777)])
    both('track 4',[street[1],L(-26.387,21.414),L(-26.387,19.248)])
    const lobby=H(11.4785,-10.693),paid=H(11.4785,0)
    both('street elevator to north gate',[street[2],H(-6.618,-10.693),lobby,paid])
    for(const t of islands){
      const car=cars[t.code]
      ride(options,car,false,true)
      ride(options,car,true,true)
      const f=liftMouth(car),p=liftMouth(car,true)
      both(t.code+' to 7',[paid,H(f.v,0),f])
      both(t.code+' to edge',[p,P(p.v,Math.sign(t.x)*5.812)])
    }
    for(const [code,x] of [['EL418X',-1.568],['EL419X',-10.93]]){
      const car=cars[code]
      ride(options,car,false,true)
      ride(options,car,true,true)
      const f=liftMouth(car),p=liftMouth(car,true)
      both(code+' to transfer',[lobby,H(p.v,-10.693),p])
      both(code+' to LIRR',[f,L(local(lirr,f).d,x)])
    }
  })
}
