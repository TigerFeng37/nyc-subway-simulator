import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {crossing} from './paid-crossing.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {close} from './atlas-station.mjs'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {avenue,local,position} from '../src/scene/hub-plan.ts'
import {bmt,bridges,connection,court,expressWall,intermediate,joralemon,lower,montague,
  passage,plaza,upper} from '../src/scene/borough-plan.ts'
import {entry,westWall} from '../src/scene/borough-clark.ts'
import {hallEnd,turnX} from '../src/scene/borough-court.ts'

const on=axis=>(d,x)=>position(axis,d,x)
const lower23=on(avenue(lower)),upper23=on(upper),hall=on(court)
const irt=on(joralemon(0)),bridge=on(joralemon(bridges))
const island=on(montague(bmt)),landing=on(montague(intermediate)),link=on(montague(plaza))
const mouth=upper23(passage.d,passage.x),door=irt(connection,expressWall)
const corner=hall(entry,westWall)
const east=[lower23(-61.377,-2.098),lower23(-61.377,-7.15),upper23(-73.275,-7.15),upper23(passage.d,-7.15)]
const west=[lower23(32.323,-2.098),lower23(32.323,-7.15),upper23(20.425,-7.15),upper23(20.425,-2.098)]
const art=[upper23(-76.798,-2.098),upper23(-76.798,-7.15),east.at(-1),mouth,door,irt(connection,3.989)]
const escalator=[lower23(36.825,-2.098),lower23(36.825,-7.15),hall(56.675,-7.15),
  hall(58.7,-7.15),hall(58.7,-10.093)]
const plazaStair=[upper23(35.4,-2.098),upper23(35.4,-10.093),upper23(47.617,-10.093),
  hall(56.675,-10.093),escalator.at(-1)]
const toCourt=[hall(58.7,-14.925),hall(entry,-14.925),corner,link(hallEnd,turnX+3.225),
  link(-33.5,turnX+3.225),landing(-33.5,0),landing(-35.687,0),island(-45.075,0),island(-45.075,2.182)]
function crossover(base,head,d){
  return [irt(base,-4.09),irt(base,-6.166),bridge(head,-6.166),bridge(d,-6.166),
    bridge(d,7.105),bridge(head,7.105),irt(base,7.105),irt(base,3.989)]
}

function choices({state,data},key,p,services,dir){
  const line=state.lines.get(key),q=local(line.axis,p)
  const {deck}=line.ctx.find(c=>q.x>c.deck.left&&q.x<c.deck.right)
  const departures=platformDepartures(line.batch.course,line.st,deck,q.x)
  assert.equal(departures.trains.map(v=>v.route).sort().join(''),services)
  for(const option of departures.trains){
    assert.equal(option.dir,dir)
    assert.equal(option.link,'to-'+line.st.nyc.id)
  }
  const at=local(state.main.axis,p)
  const options=data.nyc.choice(at.d,at.x,at.height)
  if(line!==state.main||!deck.island&&deck.opposite){
    assert.equal(options.trains.map(q=>q.route).sort().join(''),services)
    assert.ok(options.trains.every(q=>q.dir===dir))
  }
  assert.equal(data.nyc.choice(at.d,at.x,at.height+.49),undefined)
}

for(const [station,route] of [['232','2'],['232','3'],['423','4'],['423','5'],['R28','R']]){
  for(const dir of [-1,1])test('Borough Hall and Court St from '+route+' '+dir,t=>{
    const scene=crossing(t,station,route,dir)
    const {path,transfer,state}=scene
    assert.equal(state.main.id,station==='232'&&dir>0?'232-lower':station)
    assert.deepEqual(Object.fromEntries(scene.services),{'232':'23','232-lower':'23','423':'45',R28:'R'})
    for(const [id,n] of [['232',1],['232-lower',1],['423',2],['R28',2]])
      assert.equal(state.lines.get(id).ctx[0].plan.rails.length,n)
    scene.tracks()
    assert.deepEqual(scene.flights(),{'232':1,'232-lower':3,'423':7,R28:6})
    const motors=[...state.lines.values()].flatMap(line=>line.flights)
      .filter(q=>q.o.motor).map(({from,to,o})=>[Math.round((to-from)/.3048),o.motor]).sort()
    assert.deepEqual(motors,[[22,-1],[22,1],[29,1]])

    // Walk from the Brooklyn 4/5, over the tracks and through the
    // 2/3 station and Court St mezzanine, all the way down to the R.
    const first=crossover(3.816,13.442,14.219)
    path('4/5 through Borough Hall to R',[...first,...art.toReversed(),...plazaStair,...toCourt],true)
    path('second paid bridge',crossover(51.26,40.974,39.324),true)
    path('west paid bridge',crossover(63.326,73.94,76.458),true)
    path('east 2/3 to 4/5',[...east,mouth,door,art.at(-1)],true)
    path('west 2/3',west,true)
    path('ES303 bypass to Court Street',[...escalator,...toCourt.slice(0,3)])
    path('Clinton Street',[island(55.607,-2.182),island(55.607,0),landing(65.233,0),
      landing(68.175,0),landing(68.175,-1.69),landing(70.651,-1.69)],true)
    assert.equal(transfer(mouth),'to-423')
    assert.equal(transfer(door),'to-232')
    assert.equal(transfer(corner),'to-R28')
    for(const p of [mouth,door,corner])assert.equal(transfer({...p,h:lower}),undefined)
    assert.equal(transfer(irt(connection,-7.469)),undefined)
    choices(scene,'232',west.at(-1),'23',-1)
    choices(scene,'232-lower',east[0],'23',1)
    choices(scene,'423',first[0],'45',1)
    choices(scene,'423',art.at(-1),'45',-1)
    choices(scene,'R28',toCourt.at(-1),'R',-1)
    choices(scene,'R28',island(55.607,-2.182),'R',1)
  })
}

// EL318 has two platform doors on the same side. Only the mezzanine
// opens through the rear. Walk the actual openings at all three stops.
function threeStops(scene,lift,from,to){
  const {state,data:{nyc,batch,steps},transfer}=scene
  const {axis,depth,labels}=lift.spec
  const main=state.main.axis,heights=[lower,0,plaza]
  const outside=i=>i===2?depth+1.374:-1.374
  const at=(i,d)=>position(axis,d,0,heights[i]-lower)
  let p=local(main,at(from,outside(from)))
  const now=()=>position(main,p.d,p.x,p.height)
  function step(d=local(axis,now()).d){
    const q=local(main,position(axis,d,0,now().h-lower))
    p=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height,.084)
  }
  function wait(stage){
    for(let i=0;i<199&&lift.stage!==stage;i++){
      step()
      if(lift.stage==='travelling'){
        close(now().h,lift.floor,'EL318 floor')
        assert.equal(transfer(now()),undefined)
        assert.equal(liftPanel(state),undefined)
      }
    }
    assert.equal(lift.stage,stage)
  }
  function threshold(i){
    const eye=d=>{
      const q=local(main,at(i,d))
      const {x,y,z}=nyc.times.point(q.d,q.x,q.height+1.61)
      return new Vector3(x,y,z)
    }
    steps.group.updateMatrixWorld(true)
    const start=eye(outside(i)),end=eye(depth/2)
    const ray=new Raycaster(start,end.clone().sub(start).normalize(),0,end.distanceTo(start))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,'EL318 at '+labels[i]+' blocked by '+hit?.object.material.name)
  }
  wait('boarding')
  threshold(from)
  step(depth/2)
  close(local(axis,now()).d,depth/2,'enter EL318')
  const panel=liftPanel(state)
  assert.equal(panel.floor,labels[from])
  assert.deepEqual(panel.options.map(q=>q.label),labels.filter((_,i)=>i!==from).toReversed())
  assert.equal(lift.select(from),false)
  panel.options.find(q=>q.label===labels[to]).choose()
  wait('travelling')
  wait('leaving')
  threshold(to)
  step(outside(to))
  close(local(axis,now()).d,outside(to),'leave EL318')
  close(now().h,heights[to])
}

test('Borough Hall elevators use the correct side and floor at each stop',t=>{
  const scene=crossing(t,'232','2',1)
  const cars=hubLifts(scene.state)
  assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL308','EL309','EL318','EL774','EL775'])
  for(const car of cars){
    if(car.spec.code==='EL318'){
      for(const [from,to] of [[0,1],[1,2],[2,0],[0,2],[2,1],[1,0]])threeStops(scene,car,from,to)
    }else{
      ride(scene,car,false,true)
      ride(scene,car,true,true)
    }
  }
  const byCode=code=>cars.find(q=>q.spec.code===code)
  scene.path('between EL774 and EL775',[
    liftMouth(byCode('EL774'),true),liftMouth(byCode('EL775'),true)
  ],true)
})
