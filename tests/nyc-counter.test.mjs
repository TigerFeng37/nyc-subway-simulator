import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {routes} from '../src/nyc-services.ts'
import {course} from './nyc-render-helpers.mjs'
import {section,oppositeOffset} from '../src/union.ts'
import {counterService,counterStops,counterVisible,counterEdge,counterMark} from '../src/nyc-counter.ts'
import {alternateLevel} from '../src/nyc-stacks.ts'
import {Traffic} from '../src/scene/traffic.ts'

test('all counter-service doors face a real edge on the correct deck, including island staggers',()=>{
  let checked=0
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir)
    for(const st of counterStops(c)){
      const d=counterMark(c,st)
      if(!counterVisible(c,d))continue
      const other=alternateLevel(c,st)
      const plan=section(other?.platform??st)
      const axis=other?.track.x??oppositeOffset(c,d)
      const side=counterEdge(c,st)
      const edge=st.nyc.decks?st.edge:dir===1?(plan.site.upEdge??st.edge):plan.site.edge
      const deck=plan.decks.find(b=>Math.abs((side===1?b.right:b.left)-(axis-side*edge))<.01)
      const key=route+' '+dir+' '+st.nyc.id
      assert.ok(deck,key+' boarding side')
      // At the shuttle's Grand Central end the same island extends
      // beyond the short stop on track 1 to a staggered berth on 4.
      if(st.nyc.id==='901')assert.ok(plan.a<=d-c.halfTrain&&plan.z>=d+c.halfTrain,key+' tail')
      else assert.ok(Math.abs(deck.d-d)+c.halfTrain<=st.half+.05,key+' length')
      checked++
    }
  }
  assert.ok(checked>=1719,checked)
})

test('reverse traffic follows the outer local when a peak express uses the center road',()=>{
  for(const [route,local,id] of [['6X','6','618'],['7X','7','709'],['Z','J','J29']]){
    const c=course(route,1)
    assert.equal(counterService(c),local)
    const st=counterStops(c).find(s=>s.nyc.id===id)
    assert.ok(st.nyc.passing)
    assert.equal(counterEdge(c,st),1)
    assert.equal(oppositeOffset(c,st.d),section(st).rails.at(-1))
  }
  for(const dir of [1,-1]){
    const c=course('A',dir)
    const stops=counterStops(c)
    assert.equal(stops.some(st=>st.nyc.id==='H01'),dir===1)
  }
})

test('opposing consists on a walkable second level use the full vertical separation and return boarding side',()=>{
  for(const [route,id] of [['E','F12'],['E','D14'],['B','D14'],['M','B08'],['Q','B08'],['7','718'],['N','R09']]){
    for(const dir of [1,-1]){
      const c=course(route,dir),st=c.stations.find(s=>s.nyc.id===id)
      const {platform,track}=alternateLevel(c,st)
      const f=c.line.train,scene=new Scene(),model=new Group()
      for(const k of ['L','R']){
        const door=new Group()
        door.name='door_'+k+'1_a'
        model.add(door)
      }
      const stock={spec:f,cab:model,coach:model,distant:new Map()}
      const train={line:c.line.code,dir:-dir,from:st.i,to:null,destinationIndex:c.stations[0].i,id:'counter'}
      const traffic=new Traffic(scene,c,stock,st.d,[train])
      traffic.update(st.d,0)
      assert.equal(traffic.doorAt(st.index),1,id)
      assert.equal(counterEdge(c,st),-platform.side)
      const cars=traffic.cars
      for(const [i,car] of cars.entries()){
        const d=track.d+f.length*(i+.5-f.count/2)
        assert.ok(car.visible)
        const sample=c.place(d,track.x,track.y)
        assert.ok(car.position.distanceTo(new Vector3(sample.x,sample.y,sample.z))<.041,id+' car '+i)
      }
      traffic.dispose()
      assert.equal(scene.children.length,0)
    }
  }
})
