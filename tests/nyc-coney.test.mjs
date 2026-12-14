import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {Course} from '../src/course.ts'
import {unionTracks,trackOffsets,section} from '../src/union.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {coneySite,coneyDistance,coneyT,coneyRail,coneySurvey,coneyAnchor,oceanSwitch} from '../src/nyc-coney.ts'
import {stockOptions} from '../src/rolling-stock.ts'
import {getTrainSpec} from '../src/train/fleet.ts'
import {coneyYard} from '../src/scene/outdoor-coney.ts'
import {coneyStabling} from '../src/scene/outdoor-coney-stock.ts'
import {wheelCar} from '../src/scene/outdoor-coney-wheel.ts'
import {belt} from '../src/scene/outdoor-coney-road.ts'
import {coastData,coneyData,creekRing,yardAlignments,inConeyPark} from '../src/scene/outdoor-coney-data.ts'

const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' expected '+b)
const services=['D','N','F','FX','Q']

test('the four Coney Island pairs share one survey and maintain boarding and return clearances',()=>{
  for(const route of services)for(const dir of [1,-1]){
    const base=course(route,dir)
    for(const stock of stockOptions(base.line)){
      const line={...base.line,train:stock}
      const c=new Course(line,dir,unionTracks(line))
      const p=coneySite(c),{st,east}=p,plan=section(st)
      assert.equal(plan.decks.length,4)
      assert.equal(plan.rails.length,8)
      close(c.halfTrain,stock.count*stock.length/2)
      assert.ok(st.half-c.halfTrain>4)
      const anchor=coneyAnchor(c,p)
      for(const r of ['D','F','Q','N'])for(const side of [false,true]){
        const a=coneySurvey(r,side,0)
        const found=plan.rails.some(x=>{
          const q=c.place(st.d,x)
          return Math.hypot(q.x-anchor.x-a.x,q.z-anchor.z-a.z)<.003
        })
        assert.ok(found,[route,dir,r,side])
      }
      const limit=p.ocean?Math.abs(st.d-p.ocean.d)-p.ocean.half:p.end
      for(let u=0;u<limit;u+=3.185){
        const d=st.d-dir*u
        const t=coneyT(p.line,east,u)
        close(coneyDistance(p.line,east,t),u,.006)
        assert.ok(Math.abs(c.grade(d))<.05)
        const a=coneyRail(c,p,d,p.line,east)
        const opposite=counterPlace(c,d)
        const f=coneyRail(c,p,d,p.line,!east)
        close(f.x,opposite.x)
        close(f.z,opposite.z)
        close(a.y,opposite.y)
        const gap=Math.hypot(a.x-opposite.x,a.z-opposite.z)
        assert.ok(gap>stock.thresholdWidth+.755)
        if(u<99)close(gap,11.244)
        if(p.ocean&&u>Math.abs(st.d-p.aquarium.d)+95&&u<Math.abs(st.d-p.aquarium.d)+oceanSwitch)
          close(gap,3.86)
        if(u>102)assert.ok(trackOffsets(c,d).some(x=>Math.abs(x+gap)<.003))
      }
      for(const s of [st,c.scenery.find(q=>q.nyc?.id==='B23'||q.nyc?.id==='N10'||q.nyc?.id==='D42')]){
        if(!s)continue
        const lip=section(s).decks.find(q=>Math.abs((s.side===1?q.left:q.right)-s.side*s.edge)<.02)
        assert.ok(lip,'boarding side '+route+' '+dir+' '+s.nyc.id)
        for(let u=-s.half-stock.length/2;u<=s.half+stock.length/2;u+=.8){
          const d=s.d+u,q=c.coach(d)
          for(const z of [-.5,0,.5].map(k=>k*stock.length)){
            if(Math.abs(u-z)>s.half)continue
            assert.ok(c.bodyEdge(d,z,s.side,q)<s.edge,
              route+' '+stock.series+' clips '+s.nyc.id+' at '+u)
          }
        }
      }
    }
  }
})

test('mapped storage roads, the overhaul sheds and parked train lengths match their berths',()=>{
  assert.equal(yardAlignments.length,220)
  assert.equal(coneyData.nodes.length,308)
  assert.equal(coneyData.buildings.length,39)
  assert.equal(coneyData.berths.length,96)
  assert.ok(creekRing.length>100)
  assert.equal(belt.length,2)
  const unique=new Set(),rows=coneyStabling()
  const fleet=['R46','Z','R68A','R160B'].map(getTrainSpec)
  assert.equal(rows.length,68)
  assert.equal(rows.reduce((sum,q)=>sum+q.count,0),504)
  for(const {track,start,type,count} of rows){
    assert.ok(!unique.has(track))
    unique.add(track)
    const {line,group}=yardAlignments[track]
    assert.ok(group<=1)
    const [,d,w]=coneyData.berths.find(([i])=>i===track)
    const stock=fleet[type]
    assert.ok(start>d+1.99)
    assert.ok(start+count*stock.length<d+w-1.99)
    assert.ok(d+w<line.length+.4)
    for(let i=0;i<count;i++){
      const q=start+(i+.5)*stock.length
      const middle=line.point(q)
      const end=line.point(q-stock.length/2).lerp(line.point(q+stock.length/2),.5)
      assert.ok(middle.distanceTo(end)<.426)
      for(const road of belt)if(road.distance(middle.x,middle.z)<6.5){
        const h=road.grade(middle.x,middle.z)
        assert.ok(h-middle.y-stock.height>1.74)
      }
    }
  }
})

test('only the sixteen inner cabins slide and all twenty-four clear each other throughout a revolution',()=>{
  const radius=140*.3048/2
  for(let n=0;n<256;n++){
    const points=Array.from({length:24},(_,i)=>wheelCar(i,n*Math.PI/128))
    for(const [i,p] of points.entries()){
      if(i>=16)close(p.length(),radius)
      else assert.ok(p.length()<radius-1.21)
      for(let j=0;j<i;j++){
        const q=points[j]
        assert.ok(Math.abs(q.x-p.x)>1.862||Math.abs(q.y-p.y)>2.17)
      }
    }
  }
  for(let i=0;i<16;i++){
    const angle=(i+.5)*Math.PI/8
    assert.ok(wheelCar(i,-angle+Math.PI/2).length()<12)
    assert.ok(wheelCar(i,-angle-Math.PI/2).length()>19.6)
  }
  assert.ok(inConeyPark(...coastData.jump)&&inConeyPark(...coastData.wheel))
})

test('Coney district draws finite batched geometry, updates lighting and releases all map textures',t=>{
  const kit=mockKit(t),c=course('F',-1)
  const yard=coneyYard(c,kit),{group}=yard
  assert.ok(group.getObjectByName('Wonder Wheel • twenty-four cabins'))
  const cars=group.getObjectByName('Wonder Wheel • twenty-four cabins')
  const matrix=new T.Matrix4(),before=new T.Vector3(),after=new T.Vector3()
  const check=()=>{
    cars.getMatrixAt(0,matrix)
    return matrix
  }
  before.setFromMatrixPosition(check())
  yard.update(24,1)
  after.setFromMatrixPosition(check())
  assert.ok(before.distanceTo(after)>8)
  const lit=kit.material('coney-marquee-bulbs',true).color.r
  yard.update(35,0)
  assert.ok(lit>5*kit.material('coney-marquee-bulbs',true).color.r)
  let bodies=0,calls=0,faces=0
  group.traverse(q=>{
    if(!q.isMesh)return
    calls++
    const count=q.isInstancedMesh?q.count:1
    if(q.material.name==='coney-stabled')bodies+=count
    const g=q.geometry,points=g.attributes.position
    faces+=count*(g.index?.count??points.count)/3
    assert.ok(points.array.every(Number.isFinite),q.material.name+' geometry')
    if(q.isInstancedMesh)assert.ok(q.instanceMatrix.array.every(Number.isFinite),q.material.name+' instances')
  })
  assert.equal(bodies,504)
  assert.ok(calls<95,calls+' district draw calls')
  assert.ok(faces<950000,faces+' district triangles')
  yard.dispose()
  assert.equal(group.children.length,0)
  for(const key of ['coney-boardwalk','coney-stabled','coney-overhaul','coney-marquee-bulbs','coney-lights-WONDER WHEEL'])
    assert.ok(!kit.has(key),'released '+key)
})
