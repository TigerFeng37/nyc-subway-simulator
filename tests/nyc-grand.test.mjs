import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'
import {position,local} from '../src/scene/hub-plan.ts'
import {diagonal,lex,mid,seven,shuttleNorth,third,under,westMid} from '../src/scene/grand-plan.ts'

const compare=(x,y,label)=>assert.ok(Math.abs(x-y)<.001,label+' at '+x+' expected '+y)
const rail=(d,x=0,h=0)=>{
  const {u,v}=position(diagonal(h),d,x)
  return [u,v,h]
}
const w=shuttleNorth
// Start at the shuttle transfer signs, reach the downtown local/express
// island, continue below the tracks and descend the first bridge to the 7.
const through=[[-127,w+2.43],[-103,w+2.43],[-84,w],[-55,w],[-23,w],[-12,w],
  rail(0),rail(15.61),rail(15.61,-7.555),rail(27.57,-7.555,lex),
  rail(27.57,-9.44,lex),rail(12.45,-9.44,lex),rail(12.45,-7.555,lex),
  rail(2.88,-7.555,under),rail(0,-7.555,under),rail(0,0,under),
  rail(0,13.381,under),rail(0,22.89,mid),[19.37,-15.878,mid],
  [44.63,-15.878,mid],[44.63,.529,mid],[35.16,.529,seven],[35.16,2.3,seven]]
// The old Western machines double back. Each lane is one-way.
const west=[[-13.5,2.044,seven],[-34.248,2.044,westMid],[-34.248,.529,westMid],
  [-52.09,.529,westMid],[-52.09,2.708,westMid],[-37.518,2.708],
  [-37.518,w],[-106,w],[-106,w-2.43],[-127,w-2.43],[-106,w-2.43],
  [-106,w],[-37.518,w],[-37.518,-2.708],[-52.09,-2.708,westMid],[-52.09,.529,westMid],
  [-34.248,.529,westMid],[-34.248,-.986,westMid],[-13.5,-.986,seven]]
// Cross the passage opened in February 2025, climb to fare control,
// then return via the other escalator and second original bridge.
const extension=[[113.49,.529,seven],[103.961,.529,mid],[103.961,-12.82,mid],
  [44.624,-12.82,mid],[44.624,-11.10,mid],[17.99,-11.1],[17.99,-12.806],
  [44.624,-12.806,mid],[65.514,-12.806,mid],[65.514,.529,mid],[75.121,.529,seven]]
const thirdAv=[[157.96,1.673,seven],[167.503,1.673,mid],[167.503,-5.822,mid],
  [162.318,-5.822,mid],[162.318,-38.37,third],[160.106,-38.37,third],
  [160.106,-5.82,mid],[164.53,-5.82,mid],[164.53,-38.37,third]]

function follow(nyc,points){
  const {axis}=nyc.times.state.main
  const marks=[]
  let p
  for(const [u,v,h=0] of points){
    const target=local(axis,{u,v,h})
    if(!p){p=target;continue}
    const n=Math.ceil(Math.hypot(target.d-p.d,target.x-p.x)/.432)
    const a=(target.d-p.d)/n,b=(target.x-p.x)/n
    for(let i=0;i<n;i++){
      p=nyc.walk(p.d,p.x,a,b,p.height)
      const link=nyc.transfer(p.d,p.x,p.height)
      if(link&&marks.at(-1)!==link)marks.push(link)
    }
    const pos=position(axis,p.d,p.x,p.height)
    compare(pos.u,u,'easting')
    compare(pos.v,v,'northing')
    compare(pos.h,h,'level')
  }
  return marks
}

for(const [id,route] of [['631','6'],['631','4'],['723','7'],['901','S']])
  for(const dir of [1,-1])test('Grand Central continuous paid paths from '+route+' dir '+dir,t=>{
    const {nyc}=fixture(t,id,route,dir)
    const {lines}=nyc.times.state
    assert.deepEqual([...lines.keys()].sort(),['631','723','901'])
    const irt=lines.get('631'),flushing=lines.get('723')
    assert.deepEqual([false,true].map(up=>irt.flights.filter(q=>
      !q.lift&&q.ctx.deck.uptown===up&&q.to===0).length),[9,8])
    assert.equal(irt.flights.filter(q=>q.to===under).length,4)
    assert.equal(flushing.flights.filter(q=>q.o.motor).length,8)
    assert.equal(flushing.flights.filter(q=>q.to===mid).length,8)
    assert.deepEqual([...lines.values()].flatMap(l=>l.flights.map(q=>q.lift).filter(Boolean)).sort(),
      ['EL205','EL206','EL244'])
    assert.deepEqual(follow(nyc,through),['to-631','to-901','to-723','to-631'])
    assert.deepEqual(follow(nyc,through.toReversed()),['to-631','to-723','to-901','to-631'])
    assert.deepEqual(follow(nyc,west),['to-901','to-723','to-901'])
    assert.deepEqual(follow(nyc,extension),['to-631'])
    assert.deepEqual(follow(nyc,thirdAv),[])
    for(const l of lines.values())assert.ok(l.drawn,l.id+' remained unbuilt')
    assert.ok(flushing.batch.group.children.some(m=>m.material?.name==='grand-723-whitewash'))
    assert.ok(flushing.batch.group.children.some(m=>m.material?.name==='grand-wall-illuminated'))
    // Walk every full stair and all eight machines individually. Verify
    // motor travel in the correct direction on a stationary frame.
    for(const line of lines.values())for(const q of line.flights){
      if(q.lift)continue
      const o=q.o,k=o.ascent*(o.motor||1)
      const a=(k>0?o.a:o.z)-k*.42,z=(k>0?o.z:o.a)+k*.665,x=(o.l+o.r)/2
      const low=Math.min(q.from,q.to),high=Math.max(q.from,q.to)
      const axis=q.axis??line.axis
      const start=position(axis,a,x,(o.motor===-1?high:low)-axis.h)
      const end=position(axis,z,x,(o.motor===-1?low:high)-axis.h)
      follow(nyc,[[start.u,start.v,start.h],[end.u,end.v,end.h]])
      if(!o.motor)continue
      const point=position(axis,(o.a+o.z)/2,x,(low+high)/2-axis.h)
      const from=local(nyc.times.state.main.axis,point)
      const step=nyc.walk(from.d,from.x,0,0,from.height,.5)
      const moved=position(nyc.times.state.main.axis,step.d,step.x,step.height)
      compare(local(axis,moved).d,(o.a+o.z)/2+.215*k,'escalator')
      assert.equal(Math.sign(moved.h-point.h),o.motor)
    }
  })
