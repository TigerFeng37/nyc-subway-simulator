import assert from 'node:assert/strict'
import {test} from 'node:test'
import {atlasRoutes,atlasStops} from '../src/nyc-atlas.ts'
import {interiorArt,displayFamily} from '../src/train/nyc-displays.ts'

function display(series,route,names){
  const stops=names.map((name,i)=>({name,en:name,code:route+i}))
  return {series,route,family:displayFamily(series),express:false,
    calls:stops,printed:stops,dest:names.at(-1),origin:names[0],next:names[0],
    cursor:0,page:0,at:false}
}
const labels=ops=>ops.filter(op=>op[0]==='label').map(op=>op[1])
const banks=d=>interiorArt(d,'aisle').filter(op=>op[0]==='diodes')
const diodes=d=>banks(d).filter(op=>op[2]===2.1).map(op=>op[1])

// A route and station share a lens, but occupy separate banks. Compare
// the actual lamp pattern and verify that the message ends in NEXT.
test('R160 aisle board keeps the route lit and appends NEXT to a moving call',()=>{
  const d=display('R160','E',['6 Av','23 St','World Trade Center'])
  const [route,moving]=diodes(d)
  const [fixed,stopped]=diodes({...d,at:true})
  assert.deepEqual(route,fixed)
  assert.ok(route.every((v,i)=>i%2||v<112))
  assert.ok(moving.every((v,i)=>i%2||v>112))
  assert.ok(moving.length>stopped.length)
  // Sample the trailing T. The two upper rows span seven emitters.
  // Every lower row carries the same three-column vertical stroke.
  const right=Math.max(...moving.filter((_,i)=>!(i%2)))
  const rows=Array(11).fill(0)
  for(let i=0;i<moving.length;i+=2){
    const col=Math.round((right-moving[i])/7)
    const row=Math.round((moving[i+1]-61.5)/9.2)+5
    if(col<7)rows[row]|=1<<col
  }
  assert.deepEqual(rows,[127,127,28,28,28,28,28,28,28,28,28])
  const [still,other]=diodes({...d,next:'23 St'})
  assert.deepEqual(still,route)
  assert.notDeepEqual(other,moving)
})

test('aisle legends retain their series colours and long IRT calls fit in lamps',()=>{
  for(const [code,line,name,routeColor,textColor] of [
    ['R142','2','Franklin Av–Medgar Evers College','#ff3053','#ff3053'],
    ['R142A','4','176 St','#67f257','#ff3053'],
    ['R143','L','8 Av','#ffc044','#ff522d'],
    ['R188','7','74 St–Broadway','#ffc044','#ff522d'],
    ['R179','C','High St','#ffc044','#ff522d'],
    ['R211A','A','125 St','#0062CF','#fcfcff']
  ]){
    const d=display(code,line,[name])
    const lights=banks(d)
    assert.ok(lights.some(op=>op[3]===routeColor),code)
    assert.ok(lights.some(op=>op[3]===textColor),code)
    assert.deepEqual(labels(interiorArt(d,'aisle')),[],code)
  }
})

test('R188 route mask selects its own round or diamond lamp independently of the strip',()=>{
  const d=display('R188','7',['74 St–Broadway','82 St–Jackson Hts','Junction Blvd'])
  for(const express of [false,true]){
    const ops=interiorArt({...d,express},'header')
    assert.deepEqual(ops.filter(op=>op[0]==='bullet').map(op=>op[1]),['7','7X'])
    assert.deepEqual(ops.filter(op=>op[0]==='lamp').map(op=>Boolean(op[4])),[!express,express])
  }
  const strip=interiorArt({...d,calls:[d.calls[0],d.calls[2]]},'strip')
  const lamps=strip.filter(op=>op[0]==='lamp')
  assert.equal(lamps.length,22,'full Flushing overlay including Hudson Yards')
  const lit=lamps.flatMap((op,i)=>op[4]?[i]:[])
  assert.equal(lit.length,2)
  assert.deepEqual(lit.map(i=>labels(strip)[i]),['74 St–Broadway','Junction Blvd'])
  assert.ok(labels(strip).includes('82 St–Jackson Hts'))
})

test('R211 pages three further stops after nine calls and pins the destination',()=>{
  const names=Array.from({length:23},(_,i)=>'Station '+i)
  const d=display('R211A','A',names)
  const list=labels(interiorArt(d,'strip'))
  assert.ok(list.includes('NEXT STOP'))
  assert.ok(list.includes('FURTHER STOPS'))
  assert.ok(list.includes('LAST STOP'))
  const stopsOnMap=lines=>lines.slice(lines.indexOf('NEXT STOP')).filter(s=>s.startsWith('Station '))
  assert.deepEqual(stopsOnMap(list),[...names.slice(0,12),names.at(-1)])
  assert.deepEqual(stopsOnMap(labels(interiorArt({...d,page:1},'strip'))),
    [...names.slice(0,9),...names.slice(12,15),names.at(-1)])
  assert.deepEqual(stopsOnMap(labels(interiorArt({...d,cursor:19},'strip'))),names.slice(19))
  const end=labels(interiorArt({...d,cursor:22,at:true,next:names.at(-1)},'strip'))
  assert.ok(!end.includes('NEXT STOP')&&!end.includes('FURTHER STOPS'))
  assert.deepEqual(end.filter(s=>s.startsWith('Station ')),[names.at(-1),names.at(-1)])
})

test('only recognised FIND trips get a New York service legend',()=>{
  const e=display('R160','E',['42 St–Port Authority','World Trade Center'])
  assert.ok(labels(interiorArt(e,'header')).includes('8 Av Local'))
  const foreign=display('R160','E',['Nishi-Shinjuku','Shinjuku'])
  assert.deepEqual(labels(interiorArt(foreign,'header')),['Local','Shinjuku'])
})


function stripJourney(series,route,reverse=false){
  const ids=reverse?atlasRoutes[route].toReversed():atlasRoutes[route]
  const d=display(series,route,ids.map(id=>atlasStops[id].name.replaceAll('-','–')))
  d.calls.forEach((s,i)=>s.code=ids[i])
  d.express=route.endsWith('X')||route==='Z'
  return d
}
const lamps=d=>interiorArt(d,'strip').filter(op=>op[0]==='lamp')
const litSlots=d=>lamps(d).flatMap((lamp,i)=>lamp[4]?[i]:[])
const printed=d=>interiorArt(d,'strip').filter(op=>op[0]!=='lamp'&&op[0]!=='diodes')

test('R143 keeps both halves of a fixed L/J/Z legend, with independent transfer lamps and skipped Z stops',()=>{
  const l=stripJourney('R143','L'),j=stripJourney('R143','J',true),z=stripJourney('R143','Z')
  const jmask=atlasRoutes.J.toReversed()
  const names=labels(printed(l))
  assert.equal(names.filter(name=>name==='Broadway Junction').length,2)
  assert.deepEqual(names.slice(0,54),[...atlasRoutes.L,...jmask].map(id=>atlasStops[id].name.replaceAll('-','–')))
  for(const d of [l,j,z]){
    assert.equal(lamps(d).length,54)
    assert.deepEqual(printed(d),printed(l))
    const ids=d.route==='L'?atlasRoutes.L:jmask
    const slots=d.calls.map(stop=>ids.indexOf(stop.code)+(d.route==='L'?0:24))
    assert.equal(slots.length,{L:24,J:30,Z:21}[d.route])
    for(const cursor of [0,1,Math.floor(slots.length/2),slots.length-1]){
      const moving={...d,cursor}
      const pending=slots.slice(cursor).sort((a,b)=>a-b)
      assert.deepEqual(litSlots(moving),pending)
      assert.deepEqual(litSlots({...moving,page:1}),pending.filter(n=>n!==slots[cursor]))
      assert.deepEqual(litSlots({...moving,page:1,at:true}),pending)
      assert.deepEqual(printed(moving),printed(l))
    }
    const active=names.flatMap((name,i)=>name==='Broadway Junction'&&slots.includes(i)?[i]:[])
    assert.equal(active.length,1)
  }
})

test('R142 two-route mask joins Borough Hall and separates the two Wall St platforms',()=>{
  const two=stripJourney('R142','2'),five=stripJourney('R142','5')
  const legend=labels(printed(two))
  assert.deepEqual(printed(two),printed(five))
  assert.equal(legend.filter(s=>s==='Borough Hall').length,1)
  const wall=legend.flatMap((name,i)=>name==='Wall St'?[i]:[])
  assert.equal(wall.length,2)
  const joint=legend.indexOf('Borough Hall')
  for(const d of [two,five]){
    assert.equal(lamps(d).length,64)
    assert.equal(litSlots(d).length,d.route==='2'?49:36)
    assert.ok(litSlots(d).includes(joint))
    assert.ok(litSlots(d).includes(wall[d.route==='2'?1:0]))
    assert.ok(!litSlots(d).includes(wall[d.route==='2'?0:1]))
    assert.deepEqual(litSlots({...d,cursor:d.calls.length-1}),[63])
  }
})

test('R62 HVAC panels and early IRT boards keep their print and reverse the arrow when the trip reverses',()=>{
  for(const [series,route,holes] of [
    ['R62','3',34],['R62A','1',38],['R62A','6X',38],['R62A','S',2],
    ['R142A','4',28],['R188','7X',22]
  ]){
    const a=stripJourney(series,route),b=stripJourney(series,route,true)
    assert.equal(lamps(a).length,holes)
    assert.deepEqual(printed(a),printed(b))
    assert.equal(litSlots(a).length,a.calls.length)
    assert.deepEqual(litSlots(a),litSlots(b))
    assert.notDeepEqual(litSlots({...a,cursor:1}),litSlots({...b,cursor:1}))
    const direction=d=>interiorArt(d,'strip').find(op=>op[0]==='diodes')[1]
    assert.notDeepEqual(direction(a),direction(b))
    if(series==='R142A')assert.equal(interiorArt(a,'header').filter(op=>op[0]==='line').length,0)
  }
})

test('optional R142 trips use the full case for the selected 1, 6 or 6 express service',()=>{
  for(const route of ['1','6','6X']){
    const d=stripJourney('R142',route),ids=atlasRoutes[route[0]]
    assert.equal(lamps(d).length,ids.length)
    assert.equal(litSlots(d).length,d.calls.length)
    assert.ok(lamps(d).every(op=>op[1]>384&&op[1]<1536))
    assert.ok(labels(printed(d)).includes(route==='1'?'Broadway–7 Av':'Lexington Av'))
    assert.deepEqual(printed(d),printed(stripJourney('R142',route,true)))
    assert.equal(litSlots({...d,cursor:5}).length,d.calls.length-5)
  }
})
