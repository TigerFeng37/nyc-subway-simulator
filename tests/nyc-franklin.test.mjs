import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Raycaster,Scene,Vector3} from 'three'
import {Course} from '../src/course.ts'
import {section,unionJourney,unionTracks} from '../src/union.ts'
import {Station} from '../src/scene/station.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {hubRuns} from '../src/scene/hub-traffic.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {bridge,entryStreet,gallery,gate,ground,high,landing,low,lower,lowerD,over,
  returnLeg,shortD,street,upper} from '../src/scene/franklin-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

const xy=axis=>(d,x)=>position(axis,d,x)
const S=xy(gallery),T=xy(gate),G=xy(ground),U=xy(upper),B=xy(bridge)
const L=xy(lower),A=xy({...lower,h:landing})
const N=xy(returnLeg(over)),D=xy(returnLeg(low)),R=xy(returnLeg(street))
const shuttle=[S(-7,3.579),S(-7,2.25),S(2.224,2.25)]
const euclid=[G(-10.033,-3.828),G(lowerD,-3.828),A(lowerD,12.057),A(-4.466,12.057),
  L(-.418,12.057),L(-.418,-5.445),L(3.957,-5.445)]
const north=[B(-2.986,.564),B(27.666,.564),B(28.832,1.415),N(.993,1.48),
  R(17.245,1.48),R(17.245,-1.415),D(.988,-1.415),L(29.127,-.863),L(25.031,-.863),
  L(25.031,-6.127),L(21.214,-6.127)]

for(const [id,service] of [['S01','SF'],['A45','C']])for(const dir of [1,-1]){
  test('Franklin Av, paid walk from '+id+' in direction '+dir,t=>{
    const data=crossLevel(t,id,service,dir)
    const {state,at,nyc,both,trace,allFlights,course}=data
    assert.equal(state.lines.size,2)
    const elevated=state.lines.get('S01'),subway=state.lines.get('A45')
    const end=terminalPlan(elevated.batch.course).ends.find(q=>q.id==='S01')
    assert.equal(end.buffers.length,1)
    assert.equal(end.k,elevated.ctx[0].north)
    const sf=elevated.ctx[0].deck
    assert.ok((sf.left+sf.right-2*elevated.axis.x)*end.k<0,'west side of one track')
    const {rails,decks}=section(subway.st)
    assert.equal(rails.length,4)
    assert.equal(decks.filter(q=>q.left>Math.max(...rails)).length,1)
    assert.equal(decks.filter(q=>q.right<Math.min(...rails)).length,1)
    const west=subway.ctx.find(q=>q.deck.uptown),east=subway.ctx.find(q=>!q.deck.uptown)
    assert.ok(Math.abs((west.deck.d-east.deck.d)*west.north-10.92)<.11,'westward offset')
    assert.equal(districtOrigins(course).filter(q=>q.site.site==='627').length,1)
    assert.equal(state.daylight(S(-4,1.43)).sky,1)
    assert.equal(state.daylight(euclid.at(-1)).sky,0)
    assert.equal(allFlights(),7)
    const motors=state.lines.get('S01').flights.filter(f=>f.o.motor)
    assert.equal(motors.length,1)
    close(motors[0].to-motors[0].from,9.144)
    assert.equal(motors[0].o.motor,1)
    both('Euclid Av via main stair',[...shuttle,S(2.224,-1.252),T(23.758,-1.252),...euclid])
    trace('ES352 from C',[...euclid.toReversed(),T(23.768,-3.375),S(2.224,-3.375),...shuttle.toReversed()])
    both('Manhattan via overpass',[...shuttle,S(22.348,2.25),U(shortD,7.576),B(shortD,-2.27),
      B(-2.986,-2.27),...north])
    both('Crossover and lift lobby',[B(shortD,-2.27),B(-3.11,-2.27),B(-3.11,4.613)])
    both('NE exit',[L(21.214,-6.127),L(25.031,-6.127),L(25.031,-.863),L(26.403,-.863),L(26.403,8.329)])
    both(entryStreet,[G(-10.033,-3.828),G(-6.355,-3.828)])
    both('Street lift',[G(-10.033,-3.828),G(-6.378,-3.828),G(-6.378,.116),G(-3.11,.116),G(-3.11,4.613)])
    both('Euclid lift',[L(3.957,-5.445),L(-3.11,-5.445),L(-3.11,4.613)])
    both('Shuttle lift',[U(shortD,7.576),U(shortD,9.332),U(-3.11,9.332)])
    both('Manhattan lift',[L(21.214,-6.127),L(25.031,-6.127),L(25.031,-.863),L(27.45,-.863)])
    both('North bridge lift',[B(27.45,.564),B(27.45,-.863)])
    function transfer(p){
      const q=at(p)
      return nyc.times.transfer(q.d,q.x,q.height)
    }
    assert.equal(transfer(S(.149,2.25)),'to-A45')
    for(const p of [L(.826,-5.445),L(24.479,-6.127)])assert.equal(transfer(p),'to-S01')
    for(const [p,route,d] of [[shuttle[0],'SF',1],[euclid.at(-1),'C',1],[north.at(-1),'C',-1]]){
      if(route===service)continue
      const q=at(p),choice=nyc.times.choice(q.d,q.x,q.height)
      assert.deepEqual(choice.trains.map(v=>[v.route,v.dir]),[[route,d]])
    }
    assert.deepEqual(hubRuns(state.lines.get('A45')).map(r=>[r.route,r.marks[0].call]),
      [['C',true],['A',false],['A',false],['C',true]])
    rideLifts(data)
    if(service==='C')passing(data,dir)
  })
}

// Board, choose, ride, and leave the other side at shuttle level.
// Exercise the common walker, including its level changes and interlocks.
function rideLifts({state,nyc,main,at,batch,steps}){
  const cars=hubLifts(state)
  assert.deepEqual(cars.map(car=>car.spec.code),['EL339','EL340'])
  for(const car of cars){
    const south=car.spec.code==='EL339'
    const {axis,depth,labels}=car.spec,stops=south?[low,street,over,high]:[low,over]
    assert.equal(labels.length,stops.length)
    function vestibule(i){
      const far=south&&i===3
      return at(position(axis,far?depth+1.073:-1.073,0,stops[i]-low))
    }
    const inside=(d,h)=>at(position(axis,d,0,h-low))
    // Static stair tests cannot see leaves sliding or the top of a cab
    // passing through an intermediate floor. Cast against the live meshes.
    function clear(a,z,where){
      if(!process.env.ATLAS_RAYS)return
      const world=p=>{
        const {x,y,z}=nyc.times.point(p.d,p.x,p.height)
        return new Vector3(x,y,z)
      }
      steps.group.updateMatrixWorld(true)
      batch.group.updateMatrixWorld(true)
      const from=world(a),to=world(z)
      const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
      const hit=ray.intersectObjects([batch.group,steps.group])[0]
      assert.ok(!hit,car.spec.code+' '+where+' through '+hit?.object.parent.name+' '+hit?.object.material.name)
    }
    const door=i=>clear({...vestibule(i),height:stops[i]-main.h+1.628},
      inside(depth/2,stops[i]+1.628),'door '+i)
    let index=0,p=vestibule(0)
    const step=(dd=0)=>{
      const goal=local(main,position(axis,dd,0)),origin=local(main,position(axis,0,0))
      p=nyc.times.walk(p.d,p.x,p.height,goal.d-origin.d,goal.x-origin.x,.0833)
    }
    for(const target of south?[3,2,1,0]:[1,0]){
      for(let j=0;j<300;j++){
        if(car.stage==='boarding'&&car.clear>.994&&Math.abs(car.floor-stops[index])<.001)break
        step()
      }
      assert.equal(car.stage,'boarding')
      door(index)
      for(let j=0;j<20;j++)step(south&&index===3?-.108:.108)
      if(south){
        const menu=liftPanel(state)
        assert.equal(menu?.floor,labels[index])
        assert.deepEqual(menu.options.map(o=>o.label),labels.toReversed().filter(l=>l!==labels[index]))
        menu.options.find(o=>o.label===labels[target]).choose()
        assert.equal(liftPanel(state),undefined)
      }
      for(let j=0;j<236&&car.stage!=='leaving';j++)step()
      assert.equal(car.stage,'leaving')
      close(p.height,stops[target]-main.h)
      door(target)
      if(target===stops.length-1)
        clear(inside(depth/2,low+1.628),inside(depth/2,stops[target]-.213),'shaft')
      const end=vestibule(target),dd=(end.d-p.d)/24,dx=(end.x-p.x)/24
      for(let j=0;j<24;j++)p=nyc.times.walk(p.d,p.x,p.height,dd,dx,.0833)
      close(p.d,end.d,car.spec.code+' exits at '+target)
      close(p.x,end.x)
      index=target
    }
  }
}

function passing({batch},dir){
  const {line}=unionJourney('A',dir,false,true)
  const course=new Course(line,dir,unionTracks(line))
  const st=course.scenery.find(s=>s.nyc?.id==='A45')
  assert.ok(st.nyc.passing)
  assert.equal(course.stations.includes(st),false)
  const station=new Station(course,batch.kit,st,{[line.code]:line},new Scene())
  try{
    const {rails,a,z}=section(st)
    assert.equal(rails[1],0)
    const {main,lines}=station.nyc.times.state
    assert.equal(lines.size,2)
    assert.equal(main.ctx.length,2)
    close(main.axis.d,(a+z)/2)
    const fit=districtOrigins(course).find(q=>q.site.site==='627')
    const center=course.place(main.axis.d,main.axis.x)
    close(center.x,fit.x+fit.site.x+main.axis.u,'passing A x')
    close(center.z,fit.z+fit.site.z-main.axis.v,'passing A z')
    for(const q of main.ctx)close(Math.abs(q.deck.d-main.axis.d),5.5,'passing A platform offset')
  }finally{station.dispose()}
}
