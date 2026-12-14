import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {course} from './nyc-render-helpers.mjs'
import {coneySite,partner} from '../src/nyc-coney.ts'
import {coneyPattern,coneyLines} from '../src/nyc-coney-traffic.ts'
import {ConeyTraffic} from '../src/scene/nyc-coney-traffic.ts'
import {section} from '../src/union.ts'
import {serviceLevel} from '../src/nyc-stacks.ts'
import {carCentres} from '../src/course.ts'
import {unionJourney} from '../src/union.ts'

const xyz=p=>new Vector3(p.x,p.y,p.z)
const at=(pattern,t)=>{
  const seen=[]
  pattern.sample(t,w=>seen.push(w))
  return seen
}
function fake(spec,dispose=()=>{}){
  const car=new Group()
  return {spec,cab:car,coach:car,dispose,distant:new Map()}
}

test('at Stillwell Avenue every route remains on its own tracks while changing ends',()=>{
  for(const line of [...coneyLines,'FX'])for(const dir of [-1,1]){
    const c=course(line,dir),site=coneySite(c),{st}=site
    const plan=section(st),occupied=new Set([0,plan.other])
    for(const route of coneyLines){
      if(route===site.line)continue
      const tag=line+' '+dir+' with '+route
      const pattern=coneyPattern(c,site,route,st.d,0)
      pattern.setPhase(0,0)
      for(const k of [0,1]){
        const t=pattern.interval*k
        const samples=[7,23.99,24,pattern.dwell-5].map(sec=>at(pattern,sec+t))
        let berth
        for(const row of samples){
          const standing=row.filter(m=>m.state.stop?.id==='D43'&&m.state.standing)
          assert.equal(standing.length,1,tag)
          const [{trip:{schedule:q},state}]=standing
          assert.equal(state.doors,1)
          const p=q.track.position(state.s)
          const rail=plan.rails.find(x=>xyz(c.place(st.d,x)).distanceTo(xyz(p))<.06)
          assert.notEqual(rail,undefined,tag+' station datum')
          const sign=Math.sign(p.dx*c.frame(st.d).dx+p.dz*c.frame(st.d).dz)
          const side=sign*state.side*(q.reverse?-1:1)
          const platform=plan.decks.find(d=>Math.abs((side>0?d.left:d.right)-rail-side*st.edge)<.01)
          assert.ok(platform?.boards.includes(route),tag+' train faces the platform')
          if(berth===undefined){
            assert.ok(!occupied.has(rail),tag+' shared berth')
            occupied.add(rail)
            berth=rail
          }else assert.equal(berth,rail,tag+' moved during layover')
        }
        const leave=at(pattern,t+pattern.dwell+3).find(({trip})=>trip.schedule.track.run.dir<0)
        assert.ok(leave.state.speed>1&&!leave.state.standing&&leave.state.doors===0)
      }
      // The two distinct crossings of a pair must not be occupied at
      // once. Include the complete length of a moving consist on each.
      for(let t=0;t<pattern.interval*2;t+=.71){
        const active=at(pattern,t)
        const inThroat=active.filter(({trip,state})=>{
          const u=trip.schedule.track.chain(state.s)
          return u>140&&u<438
        })
        assert.ok(inThroat.length<=1,tag+' double movement at '+t)
      }
    }
    assert.equal(occupied.size,8)
  }
})

test('both West 8 levels have continuous moving trains before, during and after the stop',async()=>{
  for(const line of ['Q','F','FX'])for(const dir of [-1,1]){
    const c=course(line,dir),site=coneySite(c),st=site.aquarium
    const route=partner(site.line),alt=serviceLevel(c,st)
    const pattern=coneyPattern(c,site,route,st.d,0)
    const spec=unionJourney(route,1,false,true).line.train
    let calls=0
    for(const visit of pattern.visits){
      const {schedule:q}=visit,{track}=q
      const at=track.run.marks.find(m=>m.id==='D42')
      const s=track.distance(at.d),t=q.timeAt(s)
      const state=q.state(t+5)
      assert.equal(state.stop.id,'D42')
      assert.equal(state.doors,1)
      assert.equal(state.side,1)
      const rail=track.run.dir===dir?0:-3.86
      const center=xyz(c.place(st.d,rail,alt.track.y))
      assert.ok(center.distanceTo(xyz(track.position(state.s)))<.02)
      const cars=carCentres(spec,state.s,u=>track.coach(u,spec))
      for(const u of cars){
        const p=track.coach(u,spec)
        const d=site.st.d-c.dir*track.chain(u)
        assert.ok(xyz(p).distanceTo(xyz(c.place(d,rail,alt.track.y)))<.09,'station alignment')
      }
      for(let u=track.distance(0),prev=track.position(u);u+2<track.length;){
        u+=2
        const pos=track.position(u)
        const step=xyz(pos).distanceTo(xyz(prev))
        assert.ok(step>1.97&&step<2.03,line+' '+dir+' '+u+' step '+step)
        const x=site.st.d-dir*track.chain(u)
        const clearance=xyz(pos).distanceTo(xyz(c.frame(x)))
        assert.ok(clearance>3.4,line+' '+dir+' clearance '+clearance+' at '+u)
        prev=pos
      }
      calls++
    }
    assert.equal(calls,4)
    const scene=new Scene()
    let loads=0,released=0
    const traffic=new ConeyTraffic(scene,c,site,fake(c.line.train,()=>assert.fail('released player')),st.d,0,
      async spec=>{loads++;return fake(spec,()=>released++)})
    await traffic.ready
    traffic.update(st.d,0)
    const active=[...traffic.trains.values()].find(train=>train.stoppedAt(st.index))
    assert.equal(active?.run.route,route)
    assert.equal(active.doorAt(st.index),1)
    assert.ok(active.cars.every(c=>c.visible))
    traffic.update(st.d,25)
    assert.equal(active.doorAt(st.index),0)
    const reload=new Set(scene.children)
    traffic.update(st.d,25)
    assert.deepEqual(new Set(scene.children),reload,'no reload when paused')
    traffic.dispose()
    assert.equal(loads,2)
    assert.equal(loads,released)
    assert.equal(scene.children.length,0)
  }
})
