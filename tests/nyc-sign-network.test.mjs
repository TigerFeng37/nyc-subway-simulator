import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshStandardMaterial} from 'three'
import {atlasComplexes,atlasRoutes,atlasStops,routeLabel} from '../src/nyc-atlas.ts'
import {cityDecks} from '../src/nyc-decks.ts'
import {bespoke,signData,stepFree} from '../src/scene/nyc-sign-content.ts'
import {exitGuide,exitStreets,streetAt} from '../src/scene/nyc-sign-exits.ts'
import {connections,displayedRoutes,edgeBoard,exitLinks,destination,platformPlan,bulletsOf,isMatrix,regularRoutes} from '../src/scene/nyc-sign-atlas.ts'
import {clockRows} from '../src/scene/nyc-sign-clocks.ts'
import {lampWidth,lampHeight} from '../src/scene/nyc-sign-led.ts'
import {getR160Glyph} from '../src/train/r160-led.ts'
import {Batch} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {stairPanel,unionSigns,updateClock} from '../src/scene/union-signs.ts'

test('NYCT and SIR signs have station IDs, streets, connections and directional access',()=>{
  assert.equal(Object.keys(signData).length,496)
  for(const [id,stop] of Object.entries(atlasStops)){
    const record=signData[id]
    assert.ok(record.wall&&record.column&&record.street,id)
    assert.equal(stepFree(id,true),stop.ada.north,id)
    assert.equal(stepFree(id,false),stop.ada.south,id)
    assert.equal(isMatrix(id),stop.clockReference==='Legacy dot matrix',id)
    if(bespoke(id))continue
    assert.ok(exitStreets[id],id)
    const adjacent=new Set(atlasComplexes[stop.complexId].stops.flatMap(k=>atlasStops[k].routes))
    for(const r of stop.routes){
      adjacent.delete(r)
    }
    assert.deepEqual(new Set(connections(id)),adjacent,id)
  }
  assert.equal(signData['D25'].street,'Park Pl &|Flatbush Av')
  assert.equal(signData['D14'].street,'7 Av &|W 53 St')
  assert.equal(signData['M04'].street,'Fresh Pond Rd &|67 Av')
  assert.equal(signData.S31.street,'St George Ferry')
  for(const [id,word] of Object.entries({
    '101':'242|Street','201':'241|Street','501':'Dyre|Avenue','701':'Main|Street',
    A02:'207|Street',A27:'42|Street',A65:'Lefferts|Blvd',D01:'205|Street',
    F01:'179|Street',F06:"Union|T'pke",M18:'Essex|Street',F15:'Delancey|Street'
  }))assert.equal(signData[id].column,word,id)
})

test('every boarding sign identifies its own services and the active train gets priority on its deck',()=>{
  const seen=new Set()
  for(const [route,path] of Object.entries(atlasRoutes))for(const id of path)for(const dir of [1,-1]){
    if(bespoke(id)||id==='H01'&&dir>0)continue
    seen.add(id)
    const {decks}=cityDecks(id,route,dir,false)
    for(const [i,deck] of decks.entries()){
      const up=deck.direction<0
      const plan=platformPlan(id,up,route,dir,deck.boards,deck.platform,deck.firstRight)
      const services=displayedRoutes(plan)
      const at=route+' '+id+' '+dir+' deck '+i
      for(const group of plan.edges){
        if(!group)continue
        assert.ok(group.routes.length&&group.via&&group.heading,at)
        assert.doesNotMatch(group.heading,/^(?:Inbound|Outbound|Northbound|Southbound)$/,at)
        assert.ok(group.ends.every(s=>typeof s==='string'&&s.length>0),at)
        const board=edgeBoard(group)
        assert.deepEqual(bulletsOf(board.routes),group.routes,at)
        assert.ok(board.lines&&board.via,at)
        if(group.routes.length>1)assert.equal(board.lines.split('|').length,group.routes.length,at)
      }
      for(const time of [0,155,799]){
        const pair=clockRows(id,up,time,undefined,undefined,undefined,plan)
        assert.equal(pair.length,2,at)
        assert.ok(pair.every(row=>services.includes(row.route)&&row.end&&row.title&&row.minutes>0),at)
        assert.ok(pair[1].minutes>=pair[0].minutes,at)
      }
      if(i===0){
        // The service must be next to the active rail, even if the
        // other face of the island also advertises a related service.
        const edge=plan.edges[!deck.island||plan.firstRight===(deck.right<0)?0:1]
        assert.ok(regularRoutes(plan,edge).includes(routeLabel(route)),at+' adjacent edge')
        const [train]=clockRows(id,up,156,route,undefined,undefined,plan)
        assert.equal(train.minutes,0,at)
        assert.equal(train.route,routeLabel(route),at)
      }
    }
  }
  assert.equal(seen.size,Object.keys(atlasStops).filter(id=>!bespoke(id)).length)
})

test('regular and limited service share the correct physical track groups',()=>{
  const plans=(id,route,dir)=>cityDecks(id,route,dir,false).decks.map(d=>
    platformPlan(id,d.direction<0,route,dir,d.boards,d.platform,d.firstRight))
  for(const [id,route] of [
    ['208','2'],['409','4'],['415','4'],['504','5'],['R03','N'],['B12','D'],['B16','D'],
    ['B21','D'],['D41','Q'],['F03','F'],['F14','F'],['F30','F'],['F35','F'],['G33','G'],
    ['J27','Z'],['M21','J']
  ])for(const dir of [1,-1]){
    const layout=plans(id,route,dir)
    assert.deepEqual(layout.map(plan=>plan.kind),['single','single'],id)
    assert.deepEqual(layout.map(plan=>plan.firstRight),[true,false],id+' outer tracks')
    assert.ok(layout.every(plan=>!plan.edges[1]),id)
  }
  for(const [id,route,first,second] of [
    ['621','6','45','6'],['R27','W','R','W'],['R30','R','BQ','R'],['A09','C','A','C'],
    ['D03','B','D','B'],['F06','E','F','E'],['M11','Z','JM','JZ'],['M18','M','M','JZ']
  ]){
    const p=plans(id,route,1)[0]
    assert.deepEqual(p.edges.map(e=>e.routes.join('')),[first,second],id)
  }
  for(const dir of [1,-1]){
    const q=plans('D26','SF',dir)
    assert.deepEqual(q[0].edges.map(e=>e.north),[true,true])
    assert.equal(q[1].edges[0].north,false)
    assert.equal(q[1].kind,'single')
    for(const plan of plans('702','7X',dir)){
      if(plan.kind==='side')assert.deepEqual(displayedRoutes(plan),['7'])
      else assert.deepEqual(displayedRoutes(plan),['7X','7'])
    }
  }
  const p=plans('R27','W',1)[0]
  assert.ok(p.edges[1].unloading)
  assert.equal(clockRows('R27',false,3,'W',undefined,undefined,p)[0].title,'Last stop')
  assert.ok(clockRows('R27',false,8,undefined,undefined,undefined,p).every(row=>row.route==='R'))
  const peak=plans('D04','D',1)[0]
  assert.match(edgeBoard(peak.edges[1]).via,/Concourse Express/)
  assert.ok(clockRows('D04',false,1,undefined,undefined,undefined,peak).every(row=>row.terminalEdge===1))
})

test('Port Authority has distinct controls for each island and a shared Times Square passage',t=>{
  const kit=testKit(t),b=new Batch({dir:1,line:{code:'NYCE'}},kit)
  for(const north of [true,false]){
    const panels=unionSigns(b,'A27',north,undefined,undefined,['CE','A'],'paired',true)
    const rows=key=>kit.material(key).map.image.calls.filter(([op])=>op==='fillText').map(([,word])=>word)
    assert.deepEqual(rows(panels.pole),['42','Street'])
    assert.deepEqual(rows(panels.name),['42 Street','Port Authority','Bus Terminal'])
    assert.ok(rows(panels.local).includes('via 8 Av Local'))
    assert.ok(rows(panels.express).includes('via 8 Av Express'))
    const stairs=[-64,0,64].map(at=>stairPanel(b,panels,at,false,'123'))
    const names=stairs.map(key=>rows(key).find(text=>/W \d+ St/.test(text)))
    assert.deepEqual(names.map(text=>+text.match(/\d+/)[0]),north?[42,43,44]:[40,41,42])
    const terminal=stairs.map(key=>rows(key).join(' ').includes('Port Authority Bus Terminal'))
    assert.deepEqual(terminal,north?[true,false,false]:[false,true,true])
  }
  assert.deepEqual(exitGuide('H03',0),['AirTrain JFK','air'])
  assert.equal(exitGuide('G14',-53)[1],'bus')
  assert.equal(exitGuide('G14',63),undefined)
  assert.equal(exitGuide('235',51)[1],'rail')
  assert.equal(exitGuide('235',-53)[0],'Barclays Center')
  assert.equal(exitGuide('142',-42)[1],'ferry')
  b.dispose()
})

test('each S shuttle, the Staten Island Railway and the two A branches keep their own destinations',()=>{
  for(const [id,route,name] of [['902','S','Grand Central'],['901','S','Times Square'],
    ['S01','SF','Prospect Park'],['D26','SF','Franklin Av'],['H15','SR','Broad Channel'],
    ['H04','SR','Rockaway Park–Beach 116 St'],['S31','SIR','Tottenville'],['S09','SIR','St George Ferry']]){
    const label=routeLabel(route)
    const plan=platformPlan(id,false,route,1,[label,label],'shared')
    for(const edge of plan.edges)assert.deepEqual(edge.ends,[name],id)
  }
  const shuttle=clockRows('S03',true,25)
  assert.deepEqual(new Set(shuttle.map(row=>row.end)),new Set(['Franklin Av','Prospect Park']))
  assert.equal(destination('H14','S',true),'Broad Channel')
  assert.equal(destination('A64','A',false),'Lefferts Blvd')
  assert.equal(destination('H06','A',false),'Far Rockaway–Mott Av')
  const plan=platformPlan('A32',false,'A2',1,['CE','A'],'paired',true)
  const [train]=clockRows('A32',false,35,'A2',undefined,undefined,plan)
  assert.equal(train.route,'A')
  assert.equal(train.end,'Lefferts Blvd')
  assert.equal(train.terminalEdge,-1)
})

test('cross-platform and interchange signs distinguish levels and direction changes',()=>{
  const q=platformPlan('718',true,'7',-1,['7','NW'],'paired')
  assert.deepEqual(q.edges.map(edge=>edge.via),['Flushing Local','Astoria'])
  assert.equal(exitLinks(q),'')
  const m=platformPlan('M18',false,'M',1,['MJZ'],'side')
  assert.deepEqual(m.edges[0].ends,['Forest Hills–71 Av','Broad St','Broad St'])
  assert.equal(exitLinks(m),'F')
  const j=platformPlan('M18',true,'J',-1,['MJZ'],'side')
  assert.deepEqual(j.edges[0].ends,['Middle Village–Metropolitan Av','Jamaica Center','Jamaica Center'])
  const local=platformPlan('626',true,'6',-1,['6'],'side')
  const express=platformPlan('626',true,'5',-1,['45'],'side')
  assert.equal(exitLinks(local),'45')
  assert.equal(exitLinks(express),'6')
  for(const route of ['6','7','F']){
    const id=route==='6'?'613':route==='7'?'707':'F24'
    const regular=route==='F'?'FG':route
    const express=route+'X'
    const pair=platformPlan(id,true,express,-1,[regular,express],'paired')
    assert.equal(pair.edges[0].routes.join(''),regular)
    assert.deepEqual(pair.edges[1].routes,[express])
  }
})

function testKit(t){
  globalThis.Path2D=class{}
  globalThis.document={createElement(){
    const calls=[]
    const ctx=new Proxy({},{get:(c,k)=>(...v)=>{
      if(k==='scale'||k==='fillText'||k==='drawImage')calls.push([k,...v])
      if(k==='arc'&&v[2]<2)calls.push(['lamp',v[0],v[1],c.fillStyle])
      return ctx
    }})
    return {calls,getContext:()=>ctx}
  }}
  const kit=new Surfaces()
  kit.set('column',new MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}

test('stair headers follow each exit and the physical rise of the flight',t=>{
  const kit=testKit(t)
  const b=new Batch({dir:1,line:{code:'NYCA'}},kit)
  const panels=unionSigns(b,'A28',false,undefined,undefined,['CE','A'],'paired')
  const north=stairPanel(b,panels,61,false),south=stairPanel(b,panels,-61,false)
  assert.notEqual(north,south)
  assert.notEqual(north,stairPanel(b,panels,61,true))
  assert.equal(south,stairPanel(b,panels,-48,false),'reuse identical plates')
  assert.equal(panels.stairExit,stairPanel(b,panels,2,false))
  assert.equal(streetAt('A28',61),'W 35 St & 8 Av')
  assert.equal(streetAt('A28',-61),'W 33 St & 8 Av')
  assert.equal(streetAt('R45',57),'93 St & 4 Av')
  assert.equal(streetAt('R45',-57),'95 St & 4 Av')
  assert.equal(streetAt('D43',74),'Stillwell Av & Mermaid Av')
  assert.equal(streetAt('D43',-40),'Stillwell Av & Surf Av')
  assert.equal(streetAt('N09',60),'Av T & W 7 St')
  assert.equal(streetAt('N09',-60),'Av U & W 7 St')
  const words=key=>kit.material(key).map.image.calls.filter(([op])=>op==='fillText').map(([,s])=>s)
  assert.ok(words(north).some(text=>text.includes('35 St')))
  assert.ok(words(south).some(text=>text.includes('33 St')))
  b.dispose()
  assert.ok(!kit.has(north)&&!kit.has(south))
})

test('stacked platforms keep distinct edge signs and clocks without generating strip maps',t=>{
  const kit=testKit(t)
  const get=key=>kit.material(key).map
  for(const [route,id,up,boards,platform,left] of [
    ['2','127',false,['1','23'],'paired',true],['NYC7X','718',true,['7','NW'],'paired',false],
    ['F','D43',true,['F','F'],'shared',true],['SF','D26',true,['S','BQ'],'paired',false],
    ['SIR','S30',false,['SIR','SIR'],'shared',false],['A2','A32',true,['CE','A'],'paired',true]
  ]){
    const code=route.startsWith('NYC')?route:'NYC'+route
    const b=new Batch({dir:up?-1:1,line:{code}},kit)
    const work=[]
    const panels=unionSigns(b,id,up,work,undefined,boards,platform,true)
    for(const draw of work)draw()
    assert.ok(!Object.hasOwn(panels,'map'))
    const words=[panels.name,panels.local,panels.express,panels.exit]
      .flatMap(key=>get(key).image.calls.filter(([op])=>op==='fillText').map(([,s])=>s))
    assert.ok(words.includes('Exit'))
    assert.ok(!words.includes('You are here'))
    assert.ok(words.every(v=>typeof v==='string'&&!/undefined|NaN/.test(v)),id)
    const faces=[get(panels.clock),get(panels.clockReverse)]
    assert.notEqual(...faces)
    for(const tex of faces)tex.image.calls.length=0
    updateClock(b,id,up,panels.clock,true,false,72)
    const arrows=faces.map(tex=>tex.image.calls.find(([k,x,y])=>k==='scale'&&Math.abs(x)===1&&y===1)[1])
    assert.deepEqual(arrows,left?[-1,1]:[1,-1],id)
    b.dispose()
    assert.ok(!kit.has(panels.local)&&!kit.has(panels.clock))
  }
  const b=new Batch({dir:1,line:{code:'NYCE'}},kit)
  const upper=unionSigns(b,'G05',false,undefined,undefined,['E','E'],'shared')
  const lower=unionSigns(b,'G05',false,undefined,undefined,['JZ','JZ'],'shared')
  assert.equal(upper.name,lower.name)
  for(const item of ['clock','local','exit'])assert.notEqual(upper[item],lower[item])
  b.dispose()
})

test('on the two-level islands, a change of heading preserves the geographic track assignments',()=>{
  for(const [id,northRail,southRail] of [
    ['D14','E','BD'],['B08','Q','M'],['718','NW','7'],['R09','NW','7']
  ])for(const route of atlasStops[id].routes)for(const dir of [-1,1]){
    const {decks:[deck],index}=cityDecks(id,route,dir,false)
    const eastbound=id==='D14'&&route!=='E'?dir>0:dir<0
    const northRight=!eastbound
    const plan=platformPlan(id,deck.direction<0,route,dir,deck.boards,deck.platform,deck.firstRight)
    const [north,south]=northRight===plan.firstRight?plan.edges:[...plan.edges].reverse()
    assert.equal(north.routes.join(''),northRail)
    assert.equal(south.routes.join(''),southRail)
    assert.equal(index,Number((id==='718'||id==='R09')===(dir>0)))
    const train=clockRows(id,deck.direction<0,0,route,undefined,undefined,plan)[0]
    const right=train.terminalEdge===1?plan.firstRight:!plan.firstRight
    assert.equal(right,northRail.includes(route)===northRight)
    assert.equal(right,deck.right<0,'active edge closest to the train')
  }
})

test('street names follow actual cross streets, direction of the course and separate controls',()=>{
  for(const [id,north,south] of [
    ['613','E 163 St & Bruckner Blvd','Hunts Point Av & Southern Blvd'],
    ['A43','Fulton St & S Portland Av','Fulton St & Hanson Pl'],
    ['D01','E 205 St & Perry Av','E 206 St & Bainbridge Av'],
    ['G13','45 Av & Broadway','82 St & Broadway'],
    ['D14','7 Av & W 53 St','Broadway & W 53 St'],
    ['M12','Fayette St & Broadway','Flushing Av & Broadway'],
    ['M18','Delancey St & Norfolk St','Delancey St & Essex St']
  ]){
    const reference=id==='D14'?'E':'J'
    assert.equal(streetAt(id,69,reference),north)
    assert.equal(streetAt(id,-69,reference),south)
    if(id==='D14'||id.startsWith('M'))for(const route of id==='D14'?['B','D']:['M']){
      assert.equal(streetAt(id,69,route),south)
      assert.equal(streetAt(id,-69,route),north)
    }
  }
  assert.equal(streetAt('A47',-20,'C',true),'Fulton St & Throop Av')
  assert.equal(streetAt('A47',-20,'C',false),'Fulton St & Kingston Av')
  assert.equal(streetAt('G16',60,'R',true,true),'Broadway & 54 St')
  assert.equal(streetAt('G16',60,'R',false,true),'Broadway & 56 St')
  for(const offset of [-65,0,65]){
    assert.equal(streetAt('J30',offset),'Quincy St & Broadway')
    assert.equal(streetAt('A60',offset),'88 St & Liberty Av')
  }
})

// Read the lit centres back out of the actual canvas paths. This checks
// integral points, character order, and the lack of a smooth text layer.
function lamps(tex){
  const {width,height,calls}=tex.image
  assert.deepEqual([width,height],[lampWidth,lampHeight])
  const grid=new Map()
  for(const [type,x,y,color] of calls){
    assert.notEqual(type,'fillText')
    if(type!=='lamp')continue
    assert.ok(x%6===3&&y%6===3&&x>0&&y>0&&x<width&&y<height)
    grid.set([x/6-.5,y/6-.5].join(','),color)
  }
  return grid
}

function readLetters(grid,text,x,y){
  const color=new Set()
  for(const ch of text){
    const bits=getR160Glyph(ch)
    for(const [row,mask] of bits.entries())for(let col=0;col<(ch===' '?5:7);col++){
      const lamp=grid.get([x+col,y+row].join(','))
      assert.equal(!!lamp,!!(mask&(64>>col)),text+' '+ch+' at '+[x+col,y+row])
      if(lamp)color.add(lamp)
    }
    x+=ch===' '?5:9
  }
  assert.equal(color.size,1)
  return [...color][0]
}

test('Second Avenue LED headers reuse the active train, reverse the pointer and alternate messages',t=>{
  const kit=testKit(t)
  for(const [id,dir] of [['Q03',-1],['Q04',1],['Q05',1]]){
    const b=new Batch({dir,line:{code:'NYCQ'}},kit)
    const panels=unionSigns(b,id,dir<0,undefined,undefined,['Q','Q'],'shared',dir>0)
    const faces=[panels.clock,panels.clockReverse].map(k=>kit.material(k+'-led').map)
    for(const face of faces)face.image.calls.length=0
    updateClock(b,id,dir<0,panels.clock,true,false,2)
    const [front,back]=faces.map(lamps)
    assert.ok(front.has('184,12')&&!front.has('7,12'))
    assert.ok(back.has('7,12')&&!back.has('184,12'))
    const red=readLetters(front,'NEXT TRAIN',82,7)
    assert.equal(readLetters(back,'NEXT TRAIN',26,7),red)
    const version=faces[0].version
    updateClock(b,id,dir<0,panels.clock,true,false,3)
    assert.equal(version,faces[0].version)
    for(const face of faces)face.image.calls.length=0
    updateClock(b,id,dir<0,panels.clock,true,false,6)
    for(const grid of faces.map(lamps)){
      assert.equal(readLetters(grid,dir<0?'96 ST-2 AV':'CONEY ISLAND',dir<0?56:45,7),red)
      assert.notEqual(readLetters(grid,'NOW',83,29),red)
    }
    b.dispose()
    assert.ok(!kit.has(panels.clock+'-led')&&!kit.has(panels.clockReverse+'-led'))
  }
})
