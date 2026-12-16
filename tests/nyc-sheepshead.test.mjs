import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hubChoice} from '../src/scene/hub-walk.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {coord} from '../src/scene/geometry.ts'
import {crossLevel} from './cross-level.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {close} from './atlas-station.mjs'
import {trackOffsets} from '../src/union.ts'
import {ground,rise,neckRise,rotors} from '../src/scene/sheepshead-plan.ts'
import {beltPath,sidewalkHeight,walkFoot} from '../src/scene/sheepshead-crosswalk.ts'

const bay=(v,u,h=0)=>({u,v,h}),deck=(d,x)=>bay(d,x,rise),neck=(d,x)=>bay(d,x,neckRise)
function tracks({ray,stop,course:c,nyc,state}){
  const isBay=stop.nyc.id==='D39',start=isBay?-245:-128,end=isBay?145:131
  const views=lookouts(c,stop)
  assert.equal(views.length,isBay?5:4)
  for(const v of views){
    const at=stop.d+v.offset
    const step=.173
    for(const k of [-1,1]){
      const next=nyc.walk(at,v.x,k*step,0,v.height)
      close(next.d,at+k*step,v.name+' walking surface')
      close(next.height,v.height,v.name+' floor')
      ray?.({d:at,x:v.x,height:v.height},next,v.name)
    }
  }
  assert.equal(views.at(-1).height,0)
  if(!ray)return
  const at=(d,x,y)=>coord(state.frame(ground,d),x,y)
  for(const d of isBay?[49.421,53.517,119.87,126.419,-132.541,-136.24,-199.771,-205.841,-226.177]:[-30.235,-34.195])
    ray(at(d,-39,2.873),at(d,39,2.873),'road headroom '+d)
  for(const h of [1.546,3.816])for(const k of [-1,1])for(const i of [0,1,2,3]){
    let prior
    for(let d=start;d<=end;d+=2){
      const pos=stop.d-c.dir*d,offsets=trackOffsets(c,pos)
      assert.equal(offsets.length,4)
      const p=c.place(pos,offsets[i]+k*1.519,h)
      const to=new Vector3(p.x,p.y,p.z)
      if(prior)ray(prior,to,'Brighton '+d+' on track '+i)
      prior=to
    }
  }
}

for(const dir of [-1,1]){
  test('Neck Road '+dir+' – common hall and one-way west rotors',t=>{
    const data=crossLevel(t,'D38','Q',dir)
    const {both,trace,at,allFlights,nyc}=data
    assert.equal(allFlights(),2)
    const x=9.126
    both('central crossing',[neck(-2.877,-x),bay(-16.843,-x),bay(-16.843,x),neck(-2.877,x)])
    both('main gate',[bay(-26.67,0),bay(-16.843,0)])
    both('east gates',[bay(-26.67,rotors),bay(-16.843,rotors)])
    trace('west exit',[bay(-16.843,-rotors),bay(-26.67,-rotors)])
    const p=at(bay(-21.982,-rotors)),q=nyc.walk(p.d,p.x,-dir*5,0,p.height)
    assert.ok(Math.abs(q.d-p.d)<2.51,'west gates must remain exit-only')
    tracks(data)
  })
  for(const service of ['B','Q'])test('Sheepshead Bay '+service+' '+dir+' – three houses and both lifts',t=>{
    const data=crossLevel(t,'D39',service,dir)
    const {state,nyc,both,at,allFlights}=data
    assert.equal(allFlights(),8)
    const path=beltPath(data.course,data.stop),first=path[0],last=path.at(-1)
    const head=walkFoot(first)+1.21
    both('public overpass',[bay(-127.119,0),bay(-127.119,head),bay(first.v,head),
      ...path.map(({v,u})=>bay(v,u,sidewalkHeight)),bay(last.v,walkFoot(last)+1.22)])
    for(const k of [-1,1]){
      const x=6.127*k
      both('station house',[deck(3.851,x),bay(18.037,x),bay(18.037,0),
        bay(18.037,-x),deck(3.851,-x)])
      both('Sheepshead Bay Rd south',[bay(46.36,0),bay(18.037,0)])
      both('former concession',[deck(84.17,x),bay(68.772,x),bay(68.772,0),bay(56.725,0)])
      both('Voorhies Av',[deck(-75.121,x),bay(-90.812,x),bay(-90.812,0),bay(-129.138,0)])
      const q=at(deck(-47.843,k*(service==='B'?7.747:4.507)))
      const choices=hubChoice(state,q.d,q.x,q.height)
      assert.ok(choices.trains.some(s=>s.route!==service&&s.dir===-k))
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(l=>l.spec.code).sort(),['EL793','EL794'])
    for(const lift of cars){
      const x=lift.spec.code==='EL793'?6.127:-6.127
      close(lift.spec.rise,232*.0254,'19 ft 4 in rise')
      both('platform to lift',[liftMouth(lift,true),deck(26.123,Math.sign(x)*7.747)])
      both('street to lift',[bay(46.36,0),bay(33.211,0),bay(33.211,x),liftMouth(lift)])
      const far=at(bay(41.2,0))
      for(let j=0;j<149;j++)nyc.walk(far.d,far.x,0,0,far.height,.084)
      const rider={state,data,transfer:p=>{
        const q=at(p)
        return nyc.transfer(q.d,q.x,q.height)
      }}
      ride(rider,lift,true,true)
      ride(rider,lift,false,true)
    }
    tracks(data)
  })
}
