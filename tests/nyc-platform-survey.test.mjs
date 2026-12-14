import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {section} from '../src/union.ts'
import {atlasStops,atlasGround} from '../src/nyc-atlas.ts'
import {measurements,fittedStagger} from '../src/nyc-dimensions.ts'
import {cityDecks,citySites} from '../src/nyc-decks.ts'
import {landingOffsets,surveyDirection} from '../src/scene/atlas-access.ts'
import {Batch} from '../src/scene/geometry.ts'
import {accessBay,updateEscalator} from '../src/scene/union-stairs.ts'
import {Station} from '../src/scene/station.ts'

import {course,mockKit} from './nyc-render-helpers.mjs'

test('the platform survey covers all atlas levels, with explicit missing outlines',()=>{
  assert.deepEqual(Object.keys(measurements).sort(),Object.keys(atlasStops).sort())
  const entries=Object.values(measurements).flat(2)
  const data=entries.filter(Boolean)
  assert.ok(data.length>=931)
  const types={stairs:0,lift:0,motor:0}
  for(const [id,levels] of Object.entries(measurements)){
    const stop=atlasStops[id],limit=citySites[id].span/2-9.5
    assert.equal(levels.length,stop.decks.length,id)
    for(const [j,level] of levels.entries()){
      assert.equal(level.length,stop.decks[j].replace(/[^IS]/g,'').length,id)
      for(const m of level){
        if(!m){assert.equal(id,'G13');continue}
        assert.ok(m.ways.every(Number.isSafeInteger)&&m.length>0&&m.width>0)
        assert.ok(Number.isFinite(m.along+m.across),id)
        let last=Infinity
        for(const [d,type,ascent,source] of m.access??[]){
          assert.ok(d<=last&&Number.isSafeInteger(source)&&[-1,0,1].includes(ascent),id)
          assert.ok(type in types,id)
          types[type]++
          last=d
        }
        const stairs=m.access?.filter(p=>p[1]==='stairs'&&Math.abs(p[0])<limit+13)??[]
        const tall=stop.structure==='Elevated'||stop.structure==='Viaduct'
        const down=atlasGround(id)< -1
        const offsets=landingOffsets(stairs,limit,down,tall)
        for(const [i,v] of offsets.entries()){
          assert.ok(Math.abs(v)<=limit+1e-6,id)
          if(i===0)continue
          const facing=stairs[i-1][2]===(down?1:-1)&&stairs[i][2]===(down?-1:1)
          assert.ok(offsets[i-1]-v>=(tall&&down?13.9:11.07)+(facing?2.47:0),id)
        }
      }
    }
  }
  assert.ok(types.stairs>=221&&types.lift>=31&&types.motor>=9)
})

test('stagger, platform widths, access and shared route orientations are in physical order',()=>{
  for(const [route,id,shift] of [['A','A27',-166.5],['A','H03',64.5],['1','114',66],['C','A47',76],['D','B14',23.5]]){
    assert.equal(fittedStagger(id),shift)
    const ref=new Map()
    for(const dir of [1,-1]){
      const c=course(route,dir),st=c.stations.find(st=>st.nyc.id===id)
      const plan=section(st)
      assert.equal(plan.decks[1].d-plan.decks[0].d,shift)
      assert.ok(Math.abs(plan.z-plan.a-st.half*2-Math.abs(shift))<1e-6)
      for(const deck of plan.decks){
        const pos=dir>0?deck.d:c.length-deck.d
        if(dir>0)ref.set(deck.slot,{pos,width:deck.right-deck.left})
        else{
          assert.ok(Math.abs(ref.get(deck.slot).pos-pos)<1e-6,id)
          assert.ok(Math.abs(ref.get(deck.slot).width-(deck.right-deck.left))<1e-6,id)
        }
      }
    }
  }
  assert.equal(surveyDirection('M11','M'),-1)
  assert.equal(surveyDirection('M11','J'),1)
  assert.equal(surveyDirection('M18','M'),-1)
  assert.equal(surveyDirection('D14','E'),-1)
  assert.equal(surveyDirection('D14','D'),1)
  const a=cityDecks('M11','M',1,false),b=cityDecks('M11','J',-1,false)
  assert.deepEqual(a.decks.map(x=>x.slot),b.decks.map(x=>x.slot))
  const [first,second]=landingOffsets(measurements['112'][0][0].access.filter(v=>v[1]==='stairs'),68,false,false)
  assert.ok(Math.abs(first-second-13.55)<1e-6)
  assert.ok(Math.abs((first+second)/2-13.6)<1e-6)
})

test('each escalator keeps its own tread range even when an equipment label is reused',t=>{
  const kit=mockKit(t),c=course('A',1),d=c.stations.find(s=>s.nyc.id==='A27').d
  const b=new Batch(c,kit),bank=accessBay(b,d,5,1.134,4.59,-1,{},0x123456,false,false,false,true)
  bank.escalator(-36,1,'ES-test',3.86)
  bank.escalator(36,-1,'ES-test',4.52)
  b.finish()
  const mesh=b.group.children.find(o=>o.material.name==='union-ES-test-tread')
  updateEscalator(b,0)
  const start=mesh.instanceMatrix.array.slice()
  updateEscalator(b,.37)
  const after=mesh.instanceMatrix.array
  assert.equal(mesh.count,Math.ceil(3.86/.196)+Math.ceil(4.52/.196)+12)
  for(let i=0;i<mesh.count;i++){
    const j=i*16+12
    const moved=Math.hypot(after[j]-start[j],after[j+1]-start[j+1],after[j+2]-start[j+2])
    assert.ok(moved>.01&&moved<.5,'tread '+i+' moved '+moved)
  }
  b.dispose()
})

test('platform cameras can step forward and back at staggered, stacked and confined starts',t=>{
  const kit=mockKit(t),scene=new T.Scene()
  for(const [route,id] of [['A','A27'],['A','H03'],['1','110'],['1','112'],['M','M11'],['M','M18'],['D','D14'],['Q','Q04'],['7','718']]){
    for(const dir of [1,-1]){
      const c=course(route,dir),st=c.stations.find(q=>q.nyc.id===id)
      const station=new Station(c,kit,st,{[c.line.code]:c.line},scene,{initTexture(){}})
      station.prepare(true)
      station.update(1,0,.5)
      const m=station.nyc,{d,x}=m.spawn()
      for(const delta of [-.35,.35])assert.ok(Math.abs(m.walk(d,x,delta,0).d-d-delta)<1e-6,id+' / '+dir)
      assert.ok([...m.blocks,...m.openings].every(q=>d<q.a-.38||d>q.z+.38||x<q.l-.38||x>q.r+.38),id)
      station.dispose()
    }
  }
})
