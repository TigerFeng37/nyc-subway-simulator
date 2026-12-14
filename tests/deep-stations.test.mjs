import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Raycaster} from 'three'
import {doorCentres} from '../src/train/fleet.ts'
import {fixture,close,traverse} from './atlas-station.mjs'

const stops={
  '110':['1',4,[103,104,105,106]],
  '111':['1',4,[107,108,109,110]],
  '112':['1',4,[111,112,113,114]],
  A05:['A',4,[115,116,120]],
  A06:['A',8,[117,118,119]],
  '231':['2',2,[310,311,312]]
}

function clearPath({batch,f},from,to){
  const a=batch.coord(from.d,from.x,f+from.height+1.611)
  const b=batch.coord(to.d,to.x,f+to.height+1.611)
  const span=b.sub(a)
  const length=span.length()
  const ray=new Raycaster(a,span.normalize(),0,length)
  const hit=ray.intersectObject(batch.group)[0]
  assert.ok(!hit,'blocked by '+hit?.object.material.name+' after '+hit?.distance)
}

for(const [id,[route,count,cars]] of Object.entries(stops)){
  test(id+' stair shafts, rails and walking clearance in both directions',t=>{
    for(const dir of [1,-1]){
      const data=fixture(t,id,route,dir)
      const {layout,keys,nyc,plan,stop}=data
      const {flights,rise}=layout
      assert.equal(flights.length,count)
      for(const car of cars)assert.ok(keys.has('atlas-deep-car-'+id+'-'+car),'missing EL'+car)
      for(const stair of flights)traverse(data,stair,rise)
      const first=flights[0]
      const p=traverse(data,first,rise)
      const stair=flights.find(o=>o!==first&&o.side!==first.side&&o.ascent===first.ascent&&o.head===first.head)
      if(stair){
        const x=(stair.l+stair.r)/2
        const other=nyc.walk(p.d,p.x,0,x-p.x,p.height)
        close(other.x,x)
        close(other.height,rise)
        clearPath(data,p,other)
        const ground=nyc.walk(other.d,x,stair.foot-other.d-stair.ascent*.482,0,rise)
        close(ground.height,0)
      }
      if(id==='111'||id==='112'||id==='A05'){
        const {lobby}=layout,d=(lobby.a+lobby.z)/2
        const x=lobby.x-lobby.side*.836
        const end=nyc.walk(d,x,0,lobby.side*(lobby.depth+.252))
        close(end.height,lobby.height,'lateral stair or ramp')
        clearPath(data,{d,x,height:0},end)
        assert.equal(nyc.transfer(d,x,0),undefined)
        assert.equal(nyc.transfer(d,end.x,rise),undefined)
        assert.equal(nyc.transfer(d,end.x,end.height),id==='112'?'to-A09':undefined)
        const back=nyc.walk(end.d,end.x,0,x-end.x,end.height)
        close(back.height,0)
      }
      if(['110','111','A05','A06'].includes(id)){
        const landing=layout.landings.find(o=>o.l<plan.left-.01||o.r>plan.right+.01)
        const k=landing.l<plan.left?-1:1
        const edge=k>0?plan.right:plan.left
        const crossing=layout.landings.find(o=>o.l===plan.left&&o.r===plan.right&&o.z>landing.a&&o.a<landing.z)
        const d=(Math.max(landing.a,crossing.a)+Math.min(landing.z,crossing.z))/2
        const x=edge-k*.946
        const end=nyc.walk(d,x,0,k*1.992,rise)
        close(end.x,x+k*1.992,'entrance to elevator lobby')
        clearPath(data,{d,x,height:rise},end)
      }
      if(id==='A06'){
        assert.ok(keys.has('union-ES117-tread')&&keys.has('union-ES118-tread')&&keys.has('union-ES119-tread'))
        assert.equal(layout.risers.length,2)
        const x=(plan.left+plan.right)/2
        const end=nyc.walk(stop.d-73,x,146,0,rise)
        close(end.d,stop.d+73)
        clearPath(data,{d:stop.d-73,x,height:rise},end)
      }
      if(id==='231'){
        const x=(plan.left+plan.right)/2
        const end=nyc.walk(stop.d,x,0,-dir*22,rise)
        close(end.x,x-dir*22,'passage to hotel')
        clearPath(data,{d:stop.d,x,height:rise},end)
      }
    }
  })
}

test('yellow screen rows at Clark Street and 191 Street leave all railcar doors clear',t=>{
  for(const [route,id] of [['1','110'],['2','231'],['3','231']])for(const dir of [1,-1]){
    const {batch,nyc,course,stop,f}=fixture(t,id,route,dir)
    const {train}=course.line
    for(const deck of nyc.decks){
      for(const s of deck.island?[-1,1]:[deck.inward]){
        const edge=s>0?deck.left:deck.right
        const fences=nyc.blocks.filter(q=>Math.abs((q.l+q.r)/2-(edge+s*.709))<.003)
        assert.ok(fences.length>=18)
      }
    }
    for(let i=0;i<train.count;i++){
      const mid=stop.d+train.length*((train.count-1)*.5-i)
      for(const offset of doorCentres(train,i,stop.side,dir)){
        const d=mid-offset,x=stop.side*(stop.edge+.046)
        const eye=batch.coord(d,x,f+.941),to=batch.coord(d,x+.91*stop.side,f+.941)
        const ray=new Raycaster(eye,to.sub(eye).normalize(),0,.794)
        assert.equal(ray.intersectObject(batch.group).length,0,'door blocked at '+d)
      }
    }
  }
})
