import assert from 'node:assert/strict'
import {test} from 'node:test'
import {crossing,pair} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {position,local} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {landings,longRise} from '../src/scene/ind-ridge-plan.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {coord} from '../src/scene/geometry.ts'
import {trackSection} from '../src/scene/way.ts'
import {Raycaster,Vector3} from 'three'

function approach(t,id,route,dir){
  const f=crossing(t,id,route,dir),{state,services,tracks,flights,path}=f,{main}=state
  const site=landings(id),{park,bank,mezz,house,center,lower,span,tube}=site
  assert.equal(services.get(id),'AA2')
  tracks()
  assert.equal(flights()[id],park?8:16)
  const cars=hubLifts(state),car=n=>cars.find(c=>c.spec.code==='EL'+n)
  assert.deepEqual(cars.map(c=>c.spec.code).sort(),[...bank,...park?[]:[517,518]].map(n=>'EL'+n))
  const lift=car(bank[1])
  const m=(d,x)=>position(mezz,d,x),h=(d,x)=>position(house,d,x),l=(d,x)=>position(lower,d,x)
  const tubeStair=main.flights.find(q=>q.axis?.u===tube.u&&q.o.ramp)
  const [lip,base]=pair(main,tubeStair),x=park?0:1.579
  path('public passage to valley sidewalk',[lip,base,l(span-2.413,x),l(span+4.493,x)],true)
  const fare=center-2.4055
  path('wide gate to north elevators',[m(fare,park?7.056:9.042),m(fare,18.438),m(center,18.438),liftMouth(lift)],true)
  for(const n of bank){
    // Let adjacent doors close after crossing the previous landing.
    const idle=local(main.axis,m(center,0))
    for(let i=0;i<51;i++)f.data.nyc.walk(idle.d,idle.x,0,0,idle.height,.128)
    const back=ride(f,car(n),false,true)
    if(!park)path('Fort Washington Avenue',[back,h(center,16.296),h(center,6.836)],true)
    else{
      const stair=main.flights.find(q=>q.from===house.h)
      path('Corbin Circle stair',[back,h(center,17.968),...pair(main,stair)],true)
    }
  }
  return {f,site,main,path,lip,car,m}
}

for(const route of ['A','A2'])for(const dir of [1,-1]){
  test('190 St Fort Tryon and the Bennett Ave exit '+route+' '+dir,t=>{
    const {f,site,main,path,lip,car,m}=approach(t,'A05',route,dir)
    const {ramp,mezz}=site
    const steps=main.flights.find(q=>q.from===ramp.h&&q.to===mezz.h)
    const r=(d,x)=>position(ramp,d,x)
    const [low,high]=pair(main,steps)
    const under=[r(31.36,27.794),r(40.989,27.794),low]
    path('Bennett Ave to Fort Washington Av',[lip,...under,high,m(39.556,17.666),m(31.745,17.666),liftMouth(car(116))],true)
    const bypass=main.flights.find(q=>q.o.ramp&&q.to===ramp.h)
    path('uptown exit only',[...pair(main,bypass),r(31.36,27.794),lip])
    let at=local(main.axis,r(31.36,20.344))
    for(let i=0;i<15;i++)at=f.data.nyc.walk(at.d,at.x,0,.072*dir,at.height)
    assert.ok(local(ramp,position(main.axis,at.d,at.x,at.height)).x>=20.331)
  })
  test('181 St ADA, Overlook Terrace and three escalators '+route+' '+dir,t=>{
    const {f,site,main,path,lip,car,m}=approach(t,'A06',route,dir)
    const {south}=site,s=(d,x)=>position(south,d,x)
    const {course,kit}=main.batch
    const scissors=stationPoints(course).filter(q=>q.id==='A06')
    assert.equal(scissors.length,1)
    const [{a,z}]=scissors
    assert.ok(Math.abs((a+z)/2-main.st.d-147.8*dir)<.001)
    const rail=trackSection(course,kit,a-1,z+1)
    try{
      rail.group.updateMatrixWorld(true)
      const chrome=rail.group.children.filter(q=>q.material.name==='chrome')
      for(const k of [-1,1]){
        const p=coord(course.frame((a+z)/2),-1.93+k*.7515,.153)
        assert.ok(new Raycaster(p,new Vector3(0,-1,0),0,.211).intersectObjects(chrome).length)
      }
    }finally{rail.dispose()}
    path('Overlook Terrace to Fort Washington Av',[lip,m(81.532,23.019),m(81.532,18.419),m(71.745,18.419),liftMouth(car(118))],true)
    for(const code of [517,518]){
      const landing=ride(f,car(code),false,true)
      path('platform lift to north controls',[landing,m(66.215,3.631),m(72.12,3.631),m(72.12,9.042),m(69.3395,9.042)],true)
    }
    const belts=main.flights.filter(q=>q.o.motor)
    assert.deepEqual(belts.map(q=>q.o.motor),[-1,1,1])
    for(const q of belts)assert.equal(q.o.rise,longRise)
    const [entry,top]=pair(main,belts[1])
    path('suspended gallery and escalator',[m(71.112,0),entry,top,s(-139.557,3.1885),s(-146.134,3.1885)])
    const stairs=main.flights.filter(q=>q.from===south.h)
    assert.equal(stairs.length,4)
    for(const [i,q] of stairs.entries()){
      const [low,high]=pair(main,q),p=local(south,low),d=p.d+(i===0||i===2?-1:1)
      const x=i===0?-17.514:i===1?-10.585:i===2?15.892:8.583
      path('181 St south exit '+i,[s(-146.134,3.1885),s(-159.077,3.1885),s(-159.077,x),s(d,x),low,high],true)
    }
  })
}
