import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Vector3} from 'three'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {wyckoffSite} from '../src/nyc-wyckoff.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {bank,beltX,elevated,front,gallery,hall,high,low,lower,rear,side,stairX,street,subway,upper} from '../src/scene/wyckoff-plan.ts'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const xy=axis=>(d,x)=>position(axis,d,x)
const L=xy(subway.grid),M=xy(elevated.grid),l=xy(lower),m=xy(upper)
const basement=xy(bank),ground=xy(hall),terrace=xy(gallery)
const landing=[basement(10.425,54.36),basement(18.844,54.36)]
const y=[low,street,high]

test('Wyckoff pavement hides the three shafts without cutting the plaza',()=>{
  for(const [u,v,w,h] of wyckoffSite.voids)for(const i of [-1,1])for(const j of [-1,1]){
    const q=local(hall,{u:u+i*w,v:v+j*h,h:street})
    assert.ok(q.d>front&&q.d<rear(q.x)&&q.x<side)
  }
  for(const [a,z,l,r] of [[12.15,19.558,57.51,61.754],[13.015,22.96,62.736,66.52],[20.218,22.8,53.036,55.684]]){
    for(let i=0;i<=45;i++)for(let j=0;j<=22;j++){
      const p=ground(a+i*(z-a)/45,l+j*(r-l)/22)
      assert.ok(wyckoffSite.voids.some(([u,v,w,h])=>Math.abs(p.u-u)<w&&Math.abs(p.v-v)<h))
    }
  }
})

// Unlike EL397 and EL398 this car has two stops on the Wyckoff side
// and one facing the bridge. Board, choose and leave using the walker.
function rideHouse(data,lift,from,to){
  const {nyc,state,main,at,steps,batch}=data
  const {axis,depth,labels}=lift.spec
  const mouth=i=>position(axis,i===2?depth+1.374:-1.374,0,y[i]-low)
  let p=at(mouth(from))
  const here=()=>position(main,p.d,p.x,p.height)
  function move(stride=0){
    const q=local(axis,here())
    const dest=at(position(axis,q.d+stride,0,q.height))
    p=nyc.walk(p.d,p.x,dest.d-p.d,dest.x-p.x,p.height,.084)
  }
  function wait(stage){
    for(let j=0;j<296&&lift.stage!==stage;j++)move()
    assert.equal(lift.stage,stage)
    close(here().h,lift.floor,'rider on EL396')
  }
  // The doors move after the initial scene traversal. Cast the sight
  // line at the current pose instead of using the static stair index.
  function doorway(i){
    if(!process.env.ATLAS_RAYS)return
    batch.group.updateMatrixWorld(true)
    steps.group.updateMatrixWorld(true)
    const eye=point=>{
      const q=at(point)
      const {x,y,z}=nyc.times.point(q.d,q.x,q.height+1.66)
      return new Vector3(x,y,z)
    }
    const a=eye(mouth(i)),z=eye(position(axis,depth/2,0,y[i]-low))
    const ray=new Raycaster(a,z.clone().sub(a).normalize(),0,a.distanceTo(z))
    const hit=ray.intersectObjects([steps.group,batch.group])[0]
    assert.ok(!hit,'EL396 blocked on '+labels[i]+' by '+hit?.object.material.name)
  }
  wait('boarding');doorway(from)
  for(let j=0;j<24;j++)move(from===2?-.108:.108)
  const panel=liftPanel(state)
  assert.equal(panel.floor,labels[from])
  assert.deepEqual(panel.options.map(o=>o.label),labels.filter((_,i)=>i!==from).reverse())
  assert.equal(lift.select(from),false)
  panel.options.find(o=>o.label===labels[to]).choose()
  assert.equal(liftPanel(state),undefined)
  wait('travelling');wait('leaving')
  close(lift.floor,y[to]);doorway(to)
  for(let j=0;j<21;j++)move(to===2?.103:-.103)
  const goal=at(mouth(to))
  p=nyc.walk(p.d,p.x,goal.d-p.d,goal.x-p.x,p.height,.16)
  close(p.d,goal.d);close(p.x,goal.x);close(p.height,goal.height)
  return here()
}

for(const [id,route] of [['M08','M'],['L17','L']])for(const dir of [-1,1]){
  test('Myrtle–Wyckoff from '+id+' direction '+dir+' through both mezzanines',t=>{
    const data=crossLevel(t,id,route,dir)
    const {course,state,at,nyc,both,trace,batch,steps,allFlights}=data
    assert.equal(districtOrigins(course).filter(o=>o.site.site==='630').length,1)
    assert.deepEqual([...state.lines.keys()].sort(),['L17','M08'])
    assert.equal(state.daylight(M(0,0)).sky,1)
    assert.equal(state.daylight(L(0,0)).sky,0)
    for(const line of state.lines.values()){
      assert.equal(line.ctx.length,1)
      assert.ok(line.ctx[0].deck.island)
    }
    assert.equal(state.lines.get('M08').ctx[0].openings.filter(o=>o.opening==='both').length,3)
    for(const d of [-17.134,63.393])both('M island crosswalk',[M(d,-3.355),M(d,3.355)])
    for(const d of [-64.811,16.35,79.435]){
      const start=at(M(d,2.979)),goal=at(M(d,-2.979))
      const q=nyc.walk(start.d,start.x,goal.d-start.d,goal.x-start.x,start.height)
      const end=local(elevated.grid,position(state.main.axis,q.d,q.x,q.height))
      assert.ok(end.x>1.46&&end.x<1.93,'stopped by the trackway railing at '+d)
    }
    assert.equal(allFlights(),9)
    assert.deepEqual(state.lines.get('L17').flights.filter(q=>q.o.motor).map(q=>q.o.motor),[1,-1])
    const approach=[L(13.184,0),l(23.327,0),l(23.327,-2.319),l(59.103,-2.319)]
    const bridge=[terrace(32.448,62.917),m(-39.273,11.881),m(-39.273,3.204)]
    for(const k of [-1,1]){
      const lane=stairX+k*.529
      const finish=k<0?-41.767:-36.806
      both('full M/L via street '+k,[...approach,basement(3.376,lane),basement(11.394,lane),
        ground(20.891,lane),terrace(31.923,lane),...bridge,m(finish,3.204),m(finish,0),
        M(k<0?-54.221:-24.157,0)])
      const other=at(route==='L'?M(-7.981,k*4.271):L(8.663,k*2.215))
      const choice=nyc.choice(other.d,other.x,other.height)
      assert.equal(choice.where,'track')
      assert.equal(choice.returnTo,route)
      assert.equal(choice.trains[0].route,route==='L'?'M':'L')
      assert.equal(choice.trains[0].dir,-k)
    }
    for(const k of [-1,1]){
      const x=beltX+k*.86
      const escalator=[l(59.103,-2.319),l(x,-2.319),basement(12.274,x),terrace(30.224,x),...bridge]
      trace('direct escalator '+k,k>0?escalator.toReversed():escalator)
    }
    const cars=Object.fromEntries(hubLifts(state).map(q=>[q.spec.code,q]))
    assert.deepEqual(Object.keys(cars).sort(),['EL396','EL397','EL398'])
    const transfer=p=>{
      const q=at(p)
      return nyc.transfer(q.d,q.x,q.height)
    }
    const closeDoors=()=>{
      const q=at(terrace(32.246,60.751))
      for(let i=0;i<123;i++)nyc.walk(q.d,q.x,0,0,q.height,.084)
    }
    const rider={data,state,transfer}
    const bottom=liftMouth(cars.EL397),middle=liftMouth(cars.EL397,true)
    both('L to EL397',[L(-5.679,-2.124),bottom])
    closeDoors()
    ride(rider,cars.EL397,false,true)
    both('EL397 to EL396',[middle,l(-.561,-2.318),l(54.36,-2.318),...landing])
    closeDoors()
    const top=rideHouse(data,cars.EL396,0,2)
    both('EL396 to EL398',[top,terrace(26.014,54.36),terrace(31.264,55.695),terrace(32.53,56.24),
      terrace(32.529,58.786),...bridge,m(-36.801,3.204),liftMouth(cars.EL398)])
    closeDoors()
    ride(rider,cars.EL398,false,true)
    both('EL398 to M',[liftMouth(cars.EL398,true),M(-41.919,3.421)])
    closeDoors();ride(rider,cars.EL398,true,true)
    closeDoors()
    const mid=rideHouse(data,cars.EL396,2,1)
    both('street entrance landing',[mid,ground(17.135,54.36),ground(17.135,52.14)])
    for(const [from,to] of [[1,0],[0,1],[1,2],[2,0]]){
      closeDoors();rideHouse(data,cars.EL396,from,to)
    }
    closeDoors();ride(rider,cars.EL397,true,true)
    for(const key of ['bmt-wyckoff-frieze','bmt-wyckoff-light','wyckoff-house','wyckoff-service'])
      assert.ok(batch.kit.has(key),key+' present')
    for(const group of [batch.group,steps.group])group.traverse(o=>{
      if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),'finite '+o.material.name)
    })
  })
}
