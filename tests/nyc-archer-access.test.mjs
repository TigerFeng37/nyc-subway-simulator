import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {archerPlace} from '../src/nyc-archer-site.ts'
import {position} from '../src/scene/hub-plan.ts'

const transfers=[['G05','EL413'],['G06','EL411']]
const railroad=['EL448X','EL449X','EL450X'].map(code=>['G06',code])
for(const [id,code] of [...transfers,...railroad]){
  const bridge=code.endsWith('X')
  for(const route of ['E','J','Z'])for(const dir of [1,-1])
    test(id+' '+code+' from '+route+' '+dir+(bridge?' to street and overpass':' to both lines and fare control'),t=>{
      const {batch,steps,nyc,f,stop}=fixture(t,id,route,dir)
      const site=stationLevels(batch).liftSite,cars=hubLifts(site)
      assert.equal(cars.length,id==='G05'?2:4)
      const car=cars.find(l=>l.spec.code===code),{axis,intermediate,rise,labels}=car.spec
      assert.equal(car.spec.code,code)
      if(bridge)assert.deepEqual(labels,['Subway mezzanine','Sutphin Blvd','LIRR & AirTrain JFK'])
      else assert.deepEqual(labels.slice(0,2),['J Z platform','E platform'])
      const cage='Elevator / '+code
      const cabin=batch.group.getObjectByName(cage)??steps.group.getObjectByName(cage)
      assert.ok(cabin)
      const heights=[0,intermediate[0].height,rise]
      const at=(floor,d,x=0)=>{
        const q=position(axis,d,x,heights[floor])
        return {d:q.v,x:q.u,height:q.h}
      }
      const eye=p=>new Vector3().copy(archerPlace(batch.course,stop.d,p.d,p.x,f+p.height+1.614))
      const cast=(a,z)=>{
        if(!process.env.ATLAS_RAYS)return
        const start=eye(a),to=eye(z).sub(start)
        const ray=new Raycaster(start,to.clone().normalize(),0,to.length())
        const hit=ray.intersectObjects([batch.group,steps.group])[0]
        assert.ok(!hit,code+' hit '+hit?.object.material.name+' '+JSON.stringify(a))
      }
      const first=bridge?0:route==='E'?1:0
      let p=at(first,-1.21),from=first
      close(p.height,bridge?3.964+(route==='E'?0:5.274):0)
      const step=(v=0,u=0)=>{p=nyc.walk(p.d,p.x,v*axis.c-u*axis.s,v*axis.s+u*axis.c,p.height,.084)}
      function wait(stage){
        for(let j=0;j<191&&car.stage!==stage;j++)step()
        assert.equal(car.stage,stage)
        cabin.updateWorldMatrix(true,true)
      }
      for(const floor of [2,1-first,first]){
        wait('boarding')
        cast(p,at(from,1.171))
        for(let i=0;i<19;i++)step(.124)
        const panel=liftPanel(site)
        assert.equal(panel.floor,labels[from])
        assert.deepEqual(panel.options.map(o=>o.label),labels.filter((_,i)=>i!==from).reverse())
        panel.options.find(o=>o.label===labels[floor]).choose()
        wait('travelling')
        for(let j=0;j<11;j++){
          step(.11);close(p.height,car.floor)
          assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
        }
        cabin.updateWorldMatrix(true,true)
        const ray=new Raycaster(eye(p),new Vector3(0,-1,0),0,1.8)
        const hit=ray.intersectObject(cabin)[0]
        assert.ok(hit);close(hit.distance,1.614)
        if(process.env.ATLAS_RAYS)close(ray.intersectObjects([batch.group,steps.group])[0].distance,1.614)
        wait('leaving')
        close(p.height,axis.h+heights[floor])
        const outside=at(floor,-1.21)
        cast(p,outside)
        for(let i=0;i<19;i++)step(-.124)
        assert.equal(car.stage,'boarding');close(p.d,outside.d);close(p.x,outside.x)
        // Both aisles must reach the car, including the paid mezzanine.
        for(const side of [-1,1]){
          const to=at(floor,-1.21,side*1.859)
          cast(p,to)
          step(0,side*1.859)
          close(p.d,to.d);close(p.x,to.x)
          step(0,-side*1.859)
          close(p.d,outside.d);close(p.x,outside.x)
        }
        from=floor
      }
    })
}

for(const dir of [1,-1]){
  test('G07 '+dir+' one island, three flights to the balcony and two distinct street heights',t=>{
    const {batch,stop,plan,nyc,f,course}=fixture(t,'G07','E',dir)
    assert.equal(plan.decks.length,1)
    assert.equal(plan.decks[0].island,true)
    assert.equal(plan.rails.length,2)
    const state=stationLevels(batch)
    const lifts=hubLifts(state.liftSite)
    assert.deepEqual(lifts.map(l=>l.spec.code),['EL408','EL409'])
    assert.equal(state.flights.length,8)
    assert.equal(state.flights.filter(v=>v.o.motor).length,5)
    for(const [h,count] of [[3.9624,3],[11.8872,2],[12.4968,3]]){
      assert.equal(state.flights.filter(v=>Math.abs(v.to-h)<.0001).length,count)
    }
    const eye=p=>new Vector3().copy(archerPlace(course,stop.d,p.v,p.u,f+p.h+1.627))
    for(const lift of lifts){
      const {axis,code,rise}=lift.spec
      close(axis.h,code==='EL408'?0:3.9624)
      close(axis.h+rise,code==='EL408'?3.9624:12.4968)
      let p=position(axis,-1.22,0)
      function step(d=0){
        const next=nyc.walk(p.v,p.u,d*axis.c,d*axis.s,p.h,.084)
        p={u:next.x,v:next.d,h:next.height}
      }
      function wait(stage){
        for(let n=0;n<330&&lift.stage!==stage;n++)step()
        assert.equal(lift.stage,stage,code)
      }
      for(const h of [rise,0]){
        wait('boarding')
        if(process.env.ATLAS_RAYS){
          batch.group.updateMatrixWorld(true)
          const a=eye(p),to=eye(position(axis,1.111,0,rise-h)).sub(a)
          const hit=new Raycaster(a,to.clone().normalize(),0,to.length()).intersectObject(batch.group)[0]
          assert.ok(!hit,code+' door through '+hit?.object.material.name)
        }
        for(let n=0;n<25&&lift.stage==='boarding';n++)step(.118)
        wait('travelling')
        close(p.h,lift.floor)
        wait('leaving')
        close(p.h,axis.h+h)
        for(let n=0;n<28&&lift.stage==='leaving';n++)step(-.118)
        assert.equal(lift.stage,'boarding')
        const landing=position(axis,-1.22,0,h)
        step((landing.v-p.v)*axis.c+(landing.u-p.u)*axis.s)
        close(p.v,landing.v)
        close(p.u,landing.u)
        close(p.h,landing.h)
      }
    }
  })
}

