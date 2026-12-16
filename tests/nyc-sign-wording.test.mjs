import assert from 'node:assert/strict'
import {test} from 'node:test'
import {atlasRoutes,atlasStops} from '../src/nyc-atlas.ts'
import {cityDecks} from '../src/nyc-decks.ts'
import {bulletsOf,edgeBoard,lineHeading,nameFields,platformPlan} from '../src/scene/nyc-sign-atlas.ts'
import {bespoke,serviceInfo,signData} from '../src/scene/nyc-sign-content.ts'

function boards(id,north,...groups){
  const plan=platformPlan(id,north,'',north?-1:1,groups,groups.length===1?'side':'paired')
  return plan.edges.filter(Boolean).map(edgeBoard)
}

test('each physical edge fits a direction and one short service description per bullet',()=>{
  const seen=new Set()
  function check(id,board){
    const {via,routes,lines,notes}=board
    const at=id+' '+routes
    seen.add(id)
    const bullets=bulletsOf(routes)
    assert.ok(bullets.length>0&&bullets.length<=3,at)
    const direction=via.split('|')
    assert.ok(direction.length<=3&&direction.every(Boolean),at)
    assert.doesNotMatch(via,/Inbound|Outbound|Northbound|Southbound|Peak direction|undefined/,at)
    if(notes)assert.equal(notes.length,bullets.length,at)
    const destinations=bullets.length===1?[lines]:lines.split('|')
    assert.equal(destinations.length,bullets.length,at)
    for(const [i,title] of destinations.entries()){
      const rows=title.split('|')
      if(notes?.[i])rows.push(...notes[i].split('|'))
      // The long Second Avenue sign has room for the full Stillwell Avenue terminal.
      const max=atlasStops[id].line==='Second Av'&&board.routes==='Q'?32:23
      assert.ok(rows.length<=3&&rows.every(row=>row.trim()&&row.length<=max),at+' '+rows)
    }
  }
  for(const [route,path] of Object.entries(atlasRoutes))for(const id of path)for(const dir of [1,-1]){
    if(id==='H01'&&dir>0)continue
    if(bespoke(id)){
      for(const board of serviceInfo(id,dir<0))check(id,board)
      continue
    }
    for(const deck of cityDecks(id,route,dir,false).decks){
      const plan=platformPlan(id,deck.direction<0,route,dir,deck.boards,deck.platform,deck.firstRight)
      for(const edge of plan.edges)if(edge)check(id,edgeBoard(edge))
    }
  }
  assert.equal(seen.size,Object.keys(atlasStops).length)
})

test('station name panels pair a main street with a caption and use short legends on posts',()=>{
  for(const id of ['635','L03','R20'])assert.deepEqual(nameFields[id],['14 Street','Union|Square'])
  for(const id of ['R17','D17'])assert.deepEqual(nameFields[id],['34 Street','Herald|Square'])
  assert.equal(signData.F09.column,'Court Sq|23 St')
  for(const id of ['M08','L17']){
    assert.equal(signData[id].column,'Myrtle–|Wyckoff|Avs')
    assert.equal(signData[id].alternate,undefined)
  }
  for(const id of Object.keys(nameFields))assert.ok(atlasStops[id],id)
})

test('the Lexington Av local and express faces describe different overnight service',()=>{
  const [local,express]=serviceInfo('635',false)
  assert.equal(local.lines,'To Brooklyn Bridge|Late nights ④ to|Brooklyn stops here')
  assert.equal(express.lines,'To Utica Av|To Flatbush Av')
  assert.match(express.notes[0],/New Lots Av/)
  assert.match(express.notes[1],/Bowling Green/)
  assert.match(serviceInfo('635',true)[1].notes[1],/Nereid Av/)
  assert.match(serviceInfo('629',true,'lower')[0].notes[0],/upstairs/)
  assert.match(boards('626',false,'45')[0].notes[0],/upstairs/)
  assert.equal(lineHeading('416','5',true),'Eastchester')
  assert.equal(lineHeading('416','4',true),'Woodlawn')
  assert.doesNotMatch(boards('420',false,'45')[0].notes[1],/Bowling Green/)
})

test('through services on the same island follow their own Brooklyn branches',()=>{
  const [brighton,fourth]=boards('R30',false,'BQ','R')
  assert.match(brighton.via,/Brighton/)
  assert.equal(fourth.via,'Bay Ridge|via 4 Av Local')
  const [culver,fulton]=boards('A41',false,'F','AC')
  assert.equal(culver.via,'Coney Island|via Culver')
  assert.match(fulton.via,/Fulton St/)
  assert.equal(fulton.lines,'To Far Rockaway|To Euclid Av')
  assert.deepEqual(fulton.notes,['or Lefferts Blvd','except late nights'])
  assert.deepEqual(boards('R31',false,'DN')[0].notes,['via West End','via Sea Beach'])
})

test('local, rush-hour and part-time labels stay attached to the corresponding bullet',()=>{
  const [local,express]=boards('707',true,'7','7X')
  assert.equal(local.via,'Flushing|Local')
  assert.equal(express.via,'Flushing|Express')
  assert.match(express.notes[0],/weekday afternoons/)
  assert.match(boards('D04',false,'BD','D')[1].notes[0],/AM rush/)
  assert.match(boards('F24',false,'FG','FX')[1].notes[0],/PM rush/)
  const [sixth]=boards('D15',true,'FM')
  assert.match(sixth.notes[0],/53 St weekdays/)
  assert.match(sixth.notes[1],/63 St/)
  const [essex]=boards('M18',false,'MJZ')
  assert.equal(essex.lines,'To Forest Hills|To Broad St|To Broad St')
  assert.match(essex.notes[2],/AM rush/)
  assert.match(boards('H12',true,'AS')[0].notes[0],/AM rush/)
})

test('the single track at Park Place always advertises both shuttle directions',()=>{
  const [first]=boards('S03',false,'S')
  assert.deepEqual(first,boards('S03',true,'S')[0])
  assert.equal(first.via,'Franklin Av|Shuttle')
  assert.match(first.lines,/Franklin Av\|or Prospect Park/)
})
