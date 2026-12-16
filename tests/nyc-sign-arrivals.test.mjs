import assert from 'node:assert/strict'
import {test} from 'node:test'
import {section} from '../src/union.ts'
import {alternateLevel,serviceLevel} from '../src/nyc-stacks.ts'
import {routeLabel} from '../src/nyc-atlas.ts'
import {Batch} from '../src/scene/geometry.ts'
import {unionSigns,updateClock} from '../src/scene/union-signs.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {fixture} from './atlas-station.mjs'

// Both floors use the same train course. The train actually at the far
// platform, if any, can be a completely different line or stopping pattern.
const cases=[
  ['718','7'],['R09','W'],['626','4'],['626','6X'],['629','5'],['629','6'],
  ['A32','C'],['D20','D']
]
const signed=(id,level)=>id==='718'||id==='R09'?['NYC7X','W']:
  id==='A32'?['E','NYCA2']:id==='D20'?['FX','B']:level==='upper'?['6X']:['5']
const onPlatform=(rows)=>rows.filter(row=>row.minutes===0).map(row=>row.route)

for(const [id,service] of cases)test(id+' on '+service+' uses the trains present on each floor and track',t=>{
  const kit=mockKit(t)
  // Read the actual text and route geometry sent to each clock face.
  globalThis.document={createElement:()=>{
    const labels=[],marks=[],arrows=[]
    const ctx=new Proxy({fillText:value=>labels.push(value),moveTo:(x,y)=>marks.push([x,y]),
      scale:(x,y)=>{if(Math.abs(x)===1&&y===1)arrows.push(x)}},
      {get:(p,k)=>p[k]??(()=>ctx)})
    return {labels,marks,arrows,getContext:()=>ctx}
  }}
  for(const dir of [-1,1]){
    const c=course(service,dir)
    const start=c.stations.find(st=>st.nyc.id===id)
    const other=alternateLevel(c,start)??serviceLevel(c,start)
    for(const st of [start,other.platform]){
      const b=new Batch(c,kit)
      const {level,id:site}=st.nyc
      for(const q of section(st).decks){
        const north=q.direction?q.direction<0:q.opposite!==st.nyc.uptown
        const {clock,clockReverse,plan}=unionSigns(b,site,north,undefined,level,
          q.boards,q.platform,q.firstRight??(q.platform?undefined:!q.opposite))
        const trains=signed(site,level)
        const rows=arrivals=>clockRows(site,north,123,service,service,level,plan,arrivals)
        const live=rows(trains)
        assert.deepEqual(onPlatform(live),trains.map(routeLabel))
        assert.ok(live.every(row=>row.uptown===north))
        assert.deepEqual(onPlatform(rows([])),[])
        assert.deepEqual(onPlatform(rows(['L'])),[])
        if(site==='718'||site==='R09'){
          const [seven,w]=live
          assert.notEqual(seven.terminalEdge,w.terminalEdge)
          assert.equal(seven.end,north?'Flushing–Main St':'34 St–Hudson Yards')
          assert.equal(w.end,north?'Astoria–Ditmars Blvd':'Whitehall St')
        }else if(site==='A32'){
          assert.notEqual(live[0].terminalEdge,live[1].terminalEdge)
          if(!north)assert.match(live[1].end,/Lefferts/)
        }else if(site==='D20'){
          assert.notEqual(live[0].terminalEdge,live[1].terminalEdge)
          assert.match(live[0].end,north?/179 St/:/Coney Island/)
        }else{
          assert.equal(onPlatform(rows([level==='upper'?'4':'6'])).length,0,'another level must stay off this clock')
          if(level==='upper')assert.deepEqual(onPlatform(rows(['6'])),['6'])
        }
        const displays=[...new Set([clock,clockReverse])].map(key=>kit.material(key).map)
        const update=trains=>updateClock(b,site,north,clock,true,true,123.25,true,trains)
        update([])
        const snapshot=displays.map(tex=>tex.version)
        for(const {image} of displays)image.labels.length=image.marks.length=image.arrows.length=0
        update(trains)
        for(const [i,tex] of displays.entries()){
          assert.equal(tex.version,snapshot[i]+1)
          assert.equal(tex.image.labels.filter(word=>word==='Now').length,trains.length)
          if(trains.some(r=>r.endsWith('X'))){
            // A Division draws the diamond at display coordinates, LCDs
            // place a normalized route symbol at the current row.
            const peak=tex.image.marks.some(([,y])=>y===-50||y===tex.image.height/4-51)
            assert.ok(peak,'peak train symbol must be a diamond')
          }
          if(displays.length===2){
            const first=(plan.firstRight?1:-1)*(i?-1:1)
            assert.deepEqual(tex.image.arrows,live.map(row=>first*row.terminalEdge))
          }
        }
        update([...trains])
        for(const [i,tex] of displays.entries()){
          assert.equal(tex.version,snapshot[i]+1,'identical service list should not redraw')
          tex.image.labels.length=0
        }
        trains.splice(0)
        update(trains)
        for(const [i,tex] of displays.entries()){
          assert.equal(tex.version,snapshot[i]+2)
          assert.ok(!tex.image.labels.includes('Now'),'train disposition can change within the second')
        }
      }
      b.dispose()
    }
  }
})

// Exercise the full Station model as well. Building a canvas is insufficient
// when stairs leave no mounting bay, or a projected platform never receives
// its own arrivals. A blank measured list must also clear an open-door train.
for(const [i,[id,service]] of cases.entries())test(id+' on '+service+' feeds only the clocks mounted on the actual platform',t=>{
  const dir=i%2?-1:1
  const {batch,steps,stop,nyc,course:c}=fixture(t,id,service,dir)
  const other=alternateLevel(c,stop)??serviceLevel(c,stop)
  const screens=[]
  function floor(st,model){
    const {level,id:site}=st.nyc
    const trains=signed(site,level)
    const calls={uptown:[],downtown:[]}
    for(const q of section(st).decks){
      const north=q.direction?q.direction<0:q.opposite!==st.nyc.uptown
      const {clock,clockReverse}=unionSigns(model,site,north,undefined,level,q.boards,q.platform,
        q.firstRight??(q.platform?undefined:!q.opposite))
      const incoming=north?'uptown':'downtown'
      // Directional stacks have only one deck per floor. Elsewhere only
      // the uptown side receives a train, even with both doors open.
      if(north||site==='718'||site==='R09')calls[incoming]=trains
      for(const key of new Set([clock,clockReverse])){
        const panel=model.group.children.find(m=>m.material?.name===key)
        assert.ok(panel?.count>0,key+' has no mounted face')
        if(site==='629')assert.equal(panel.count,4,'two double-sided cabinets on '+key)
        const image=panel.material.map.image,labels=[]
        const ctx=new Proxy({fillText:s=>labels.push(s)},{get:(p,k)=>p[k]??(()=>ctx)})
        image.getContext=()=>ctx
        screens.push({key,labels,count:calls[incoming].length})
      }
    }
    return calls
  }
  const alt=id==='629'?[...nyc.times.state.lines.values()].find(l=>l!==nyc.times.state.main&&l.st.nyc.id===id):undefined
  if(alt)nyc.times.view(stop.d,0,other.track.y)
  const live={...floor(stop,batch),alternate:floor(alt?.st??other.platform,alt?.batch??steps)}
  if(alt)alt.calls={near:true,far:true,trains:live.alternate}
  const blank={uptown:[],downtown:[]}
  nyc.update(1,1,125,true,1,1,live)
  for(const {key,labels,count} of screens){
    assert.equal(labels.filter(s=>s==='Now').length,count,key)
    labels.length=0
  }
  if(alt)alt.calls.trains=blank
  nyc.update(1,1,125,true,1,1,{...blank,alternate:blank})
  for(const {key,labels,count} of screens){
    if(count)assert.ok(labels.length>0,'no update on '+key)
    assert.ok(!labels.includes('Now'),key)
  }
})

test('one clock can follow different routes and the same route on opposite sides of a shared island',t=>{
  const kit=mockKit(t)
  for(const [site,service,up,down] of [['A38','A','NYCC','NYCA2'],['L03','L','L','L']]){
    for(const dir of [-1,1]){
      const c=course(service,dir),b=new Batch(c,kit)
      const st=c.stations.find(q=>q.nyc.id===site)
      const q=section(st).decks[0],north=dir<0
      const {plan,clock,clockReverse}=unionSigns(b,site,north,undefined,undefined,q.boards,q.platform,q.firstRight)
      const live={uptown:[up],downtown:[down]}
      const rows=()=>clockRows(site,north,84,service,undefined,undefined,plan,live).filter(q=>q.minutes===0)
      const both=rows()
      assert.deepEqual(both.map(q=>q.uptown),[north,!north])
      if(site==='A38'){
        assert.equal(both.find(q=>q.uptown).route,'C')
        assert.match(both.find(q=>!q.uptown).end,/Lefferts/)
        assert.deepEqual(both.map(q=>q.terminalEdge),north?[-1,1]:[1,-1])
      }
      const screens=[...new Set([clock,clockReverse])].map(key=>kit.material(key).map)
      const update=()=>updateClock(b,site,north,clock,true,true,84.25,true,live)
      update()
      const previous=screens.map(q=>q.version)
      update()
      assert.deepEqual(screens.map(q=>q.version),previous)
      live.uptown.length=0
      assert.deepEqual(rows().map(q=>q.uptown),[false])
      update()
      live.downtown.length=0
      live.uptown.push(up)
      update()
      assert.deepEqual(rows().map(q=>q.uptown),[true])
      assert.deepEqual(screens.map(q=>q.version),previous.map(x=>x+2))
      live.uptown.length=0
      assert.deepEqual(rows(),[])
      b.dispose()
    }
  }
})
