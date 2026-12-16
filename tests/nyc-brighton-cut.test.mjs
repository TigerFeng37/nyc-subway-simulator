import test from 'node:test'
import assert from 'node:assert/strict'
import {position} from '../src/scene/hub-plan.ts'
import {gardens,sideDoor} from '../src/scene/brighton-gardens-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {floor,streetAndRail} from './brighton-rays.mjs'
import {split,mid,entry,rise,turn} from '../src/scene/newkirk-plan.ts'

for(const dir of [-1,1])for(const route of ['Q','B']){
  test('Newkirk Plaza '+route+dir+' – paired stairs and both sides of the shopping plaza',t=>{
    const data=crossLevel(t,'D31',route,dir),{both,allFlights}=data
    const street=(d,x)=>floor(d,x,rise)
    assert.equal(allFlights(),6)
    const arms=[]
    for(const s of [-1,1]){
      const x=mid*s
      const island=[floor(split-9,x),floor(split,x,turn),floor(split+9,x)]
      both('island crossover '+s,island)
      arms.push([island[0],island[1],street(split,0)])
      both('entrance '+s,[street(-54.372,9.922*s),street(entry,9.922*s),street(entry,0),street(split,0),
        island[1],island[2]])
      both('mall walk '+s,[street(-65.24,9.922*s),street(49.774,9.922*s)])
    }
    both('paid transfer',[...arms[0],...arms[1].toReversed().slice(1)])
    both('north plaza',[street(1.415,-10.223),street(1.415,10.223)])
    both('south plaza',[street(-27.344,-10.223),street(-27.344,10.223)])
    streetAndRail(data,[],4)
  })
}

for(const id of ['D29','D30'])for(const dir of [-1,1]){
  test(gardens[id].name+' '+dir+' – across the bridge and down both platform stairs',t=>{
    const data=crossLevel(t,id,'Q',dir)
    const {both,allFlights}=data
    const {top,kFrame,turn}=gardens[id]
    const street=(d,x)=>position(top,d,x)
    assert.equal(allFlights(),4)
    both('station door',[street(3.615,-9.184),street(3.615,0),street(sideDoor,0)])
    const paths=[]
    for(const k of [-1,1]){
      const {d,centre}=kFrame(k)
      const p=[street(sideDoor,0),centre,floor(centre.v,k*9.527,turn),floor(d-5.007,k*9.527)]
      both('bridge stair '+k,p)
      paths.push(p)
    }
    both('paid crossing',[...paths[0].toReversed(),...paths[1].slice(1)])
    streetAndRail(data,[])
  })
}

import {hubLifts} from '../src/scene/hub-lift.ts'
import {hubChoice} from '../src/scene/hub-walk.ts'
import {ride,liftMouth} from './paid-lift.mjs'
import {front,center,catonX,lobby,rise as level} from '../src/scene/brighton-church-plan.ts'
for(const dir of [-1,1])for(const service of ['Q','B']){
  test('Church Avenue '+service+dir+' – all three entrances and both elevator rides',t=>{
    const data=crossLevel(t,'D28',service,dir),{state,both,allFlights,nyc,at}=data
    const high=(d,x)=>floor(d,x,level)
    const middle=(x)=>high(lobby,x)
    const a=position(front,-3.615,0)
    assert.equal(allFlights(),6)
    for(const k of [-1,1]){
      const x=center(k)
      both('Church Avenue',[a,position(front,1.513,0),high(-112.134,front.u),high(-99.415,front.u),high(-99.415,x),floor(-84.274,x)])
      both('Caton Avenue',[high(111.342,catonX),high(96.764,catonX),high(96.764,x),floor(79.116,x)])
      both('East 18 Street',[middle(-17.167),middle(x),floor(-22.718,x)])
      both('paid bridge',[floor(-23.334,x),middle(x),middle(-x-.165),floor(-23.334,-x-.165)])
      const q=at(floor(-25.438,k*(service==='B'?7.727:4.493)))
      assert.ok(hubChoice(state,q.d,q.x,q.height).trains.some(v=>v.route!==service&&v.dir===-k))
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(l=>l.spec.code).sort(),['EL791','EL792'])
    for(const lift of cars){
      const k=lift.spec.code==='EL791'?1:-1,x=center(k)
      both('ground to lift',[middle(-17.137),middle(x),liftMouth(lift,true)])
      both('island to lift',[floor(4.317,x),liftMouth(lift)])
      const far=at(middle(-12.483))
      for(let j=0;j<149;j++)nyc.walk(far.d,far.x,0,0,far.height,.084)
      const rider={state,data,transfer:p=>{
        const q=at(p)
        return nyc.transfer(q.d,q.x,q.height)
      }}
      ride(rider,lift,true,true)
      ride(rider,lift,false,true)
    }
    streetAndRail(data,[],5)
  })
}

import * as park from '../src/scene/parkside-plan.ts'

for(const dir of [-1,1]){
  test('Parkside Avenue '+dir+' – both doors, both sides and the Woodruff exit',t=>{
    const data=crossLevel(t,'D27','Q',dir),{both,allFlights,trace,at,main,nyc}=data
    const {rise,split,center,main:gate,doors,mouth,pass,head}=park
    const high=(d,x)=>floor(d,x,rise)
    assert.equal(allFlights(),5)
    for(const k of [-1,1]){
      const x=center(k)
      for(const s of [-1,1]){
        const door=doors[s<0?0:1]
        both('entrance '+s+k,[high(-14.251,door),high(-5.763,door),high(-5.763,gate),high(split,gate),high(split,x),
          floor(split+12.327*s,x)])
      }
    }
    both('crossover',[floor(-14.107,center(-1)),high(split,center(-1)),high(split,center(1)),floor(15.418,center(1))])
    trace('Woodruff gate',[floor(mouth,-9.447),floor(mouth,pass),floor(-109.733,pass),
      high(head-1.701,pass),high(head-3.835,pass)])
    const p=at(floor(mouth,pass)),q=nyc.walk(p.d,p.x,0,main.c*4.183,0)
    assert.ok(Math.abs(q.x-p.x)<2.063,'no return through Woodruff')
    streetAndRail(data,[],4)
  })
}
