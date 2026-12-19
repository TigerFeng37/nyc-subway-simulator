import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {rise} from '../src/scene/atlas-sas-layout.ts'
import {stationing} from '../src/scene/union-fillers.ts'
import {doorCentres,getTrainSpec} from '../src/train/fleet.ts'
import {trackOffsets} from '../src/union.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {trackSection} from '../src/scene/way.ts'

import {fixture,close,traverse} from './atlas-station.mjs'

function clearElevator({nyc},o){
  for(const h of [0,rise]){
    const d=(o.a+o.z)*.5,x=o.l-.531
    const end=nyc.walk(d,x,0,2,h)
    assert.ok(end.x<=o.l-.246,'entered a closed elevator')
    close(end.height,h)
  }
}

const halls={
  Q03:['EL259','ES285','ES286','ES287'],
  Q04:['EL249','ES273','ES274','ES275'],
  Q05:['EL247','ES200','ES202','ES220']
}
for(const [id,equipment] of Object.entries(halls)){
  test(id+' has four traversable openings and one protected elevator in either direction',t=>{
    for(const dir of [-1,1]){
      const data=fixture(t,id,'Q',dir)
      const {nyc,layout,keys,plan}=data
      const {wells,lifts}=layout
      close(plan.site.span,187.452)
      close(plan.site.width,8.475)
      assert.equal(wells.length,4)
      assert.equal(lifts.length,1)
      clearElevator(data,lifts[0])
      for(const item of equipment)assert.ok([...keys].some(k=>k.includes(item)),item)
      const flights=wells.flatMap(o=>o.flights)
      assert.equal(flights.length,7)
      assert.equal(flights.filter(o=>o.motor===-1).length,1)
      assert.equal(flights.filter(o=>o.motor===1).length,2)
      for(const q of flights)traverse(data,q)
      for(const w of wells){
        const x=w.l-.85,d=(w.a+w.z)*.5
        const step=nyc.walk(d,x,0,3,rise)
        assert.ok(step.x<=w.l-.249,'fell into an upper opening')
        close(step.height,rise)
      }
      // A continuous circulation lane outside the four wells, including
      // the projecting artwork, guard rails and closed lift enclosure.
      const x=wells[0].l-2.318
      const d=nyc.decks[0].d
      const end=nyc.walk(d-82,x,164,0,rise)
      close(end.d,d+82)
      close(end.height,rise)
      assert.ok(keys.has('atlas-sas-excelsior')||[...keys].some(q=>q.endsWith('sas-excelsior')))
      assert.ok([...keys].some(k=>k.includes('sas-art-'+id)))
      const seats=nyc.blocks.filter(r=>Math.abs(r.z-r.a-3.948)<.003)
      assert.equal(seats.length,4)
      for(const s of seats){
        assert.ok(!nyc.blocks.some(q=>q!==s&&q.l<s.r&&q.r>s.l&&q.a<s.z&&q.z>s.a),'furniture overlap')
      }
    }
  })
}

test('96 St has two continuous diagonals in the open approach with the station loaded',t=>{
  for(const dir of [1,-1]){
    // The station owns the diagonals. Streaming track batches own the
    // through rails and walls, so the two groups must be checked together.
    const {course:c,batch:b,stop}=fixture(t,'Q05','Q',dir)
    const {k,crossings}=terminalPlan(c).ends.find(p=>p.st===stop)
    const {a,z,i,j}=crossings.find(p=>(p.a-stop.d)*k<0)
    const way=trackSection(c,b.kit,a-3,z+3)
    try{
      way.group.updateMatrixWorld(true)
      const steel=b.group.children.filter(m=>m.material.name==='chrome'&&!m.isInstancedMesh)
      const solids=[...b.group.children,...way.group.children].filter(m=>!m.material.transparent)
      // Each end curve occupies 24.7% of the lead. Probe both rails
      // through the curved switches as well as the central diamond.
      const count=Math.ceil((z-a)/.25)
      const samples=process.env.ATLAS_RAYS?Array.from({length:count},(_,i)=>(i+.5)/count):
        [.03,.18,.28,.39,.5,.61,.72,.82,.97]
      const heights=process.env.ATLAS_RAYS?[.45,2.45,3.87,4.19]:[2.45]
      for(const ratio of samples){
        const d=a+ratio*(z-a),xs=trackOffsets(c,d),u=Math.min(ratio,1-ratio),r=.247
        const w=u<r?.5*u*u/(r*(1-r)):(u-.5*r)/(1-r)
        for(const t of [w,1-w]){
          const x=xs[i]+t*(xs[j]-xs[i])
          for(const side of [1,-1]){
            const pos=b.coord(d,x+side*(c.line.train.gauge+.068)/2,.5)
            const contact=new T.Raycaster(pos,new T.Vector3(0,-1,0),0,.535).intersectObjects(steel)[0]
            assert.ok(contact,'missing crossover rail at '+d+' / '+x)
            close(contact.distance,.4979)
          }
          for(const h of heights){
            const eye=b.coord(d,x-1.55,h),width=b.coord(d,x+1.55,h).sub(eye)
            const ray=new T.Raycaster(eye,width.normalize(),0,3.1)
            const hit=ray.intersectObjects(solids)[0]
            assert.ok(!hit,'diagonal blocked at '+d+' height '+h+' by '+hit?.object.material.name)
          }
        }
      }
    }finally{way.dispose()}
  }
})

test('Roosevelt Island paid bridge connects both sides and the seven visible motors run',t=>{
  for(const dir of [-1,1]){
    const data=fixture(t,'B06','M',dir)
    const {nyc,layout:{lifts,wells,upper},keys}=data
    assert.equal(wells.length,4)
    assert.equal(upper.length,4)
    assert.equal(lifts.length,2)
    for(const o of lifts)clearElevator(data,o)
    for(let i=414;i<=420;i++)assert.ok(keys.has('union-ES'+i+'-tread'),'ES'+i)
    for(const q of wells.flatMap(w=>w.flights))traverse(data,q)
    const bank=wells.filter(w=>w.dir===wells[0].dir)
    const first=bank[0].flights[0],second=bank[1].flights[1]
    let p=traverse(data,first)
    const target=(second.l+second.r)/2
    p=nyc.walk(p.d,p.x,0,target-p.x,p.height)
    close(p.x,target)
    close(p.height,rise)
    p=nyc.walk(p.d,p.x,-second.ascent*(second.z-second.a+1.131),0,p.height)
    close(p.height,0)
  }
})

test('Roosevelt Island steel barriers clear an eight-car M and a ten-car F on both tracks',t=>{
  for(const dir of [-1,1]){
    const {batch,nyc,plan,course,keys,f}=fixture(t,'B06','M',dir)
    assert.ok(keys.has('atlas-roosevelt-mesh'))
    for(const deck of nyc.decks){
      const sign=deck.inward,travel=deck.opposite?-1:1
      const edge=sign>0?deck.left:deck.right
      const rail=sign<0?plan.rails.at(-1):plan.rails[0]
      const at=stationing(course,deck.d,rail)
      const row=nyc.blocks.filter(o=>Math.abs((o.l+o.r)/2-edge-.709*sign)<.005)
      assert.ok(row.length>=30)
      const aisle=nyc.walk(deck.d-80,edge+1.323*sign,160,0)
      close(aisle.d,deck.d+80,'continuous walking lane')
      for(const train of ['M','F'].map(getTrainSpec)){
        for(let car=0;car<train.count;car++){
          const offset=train.length*((train.count-1)*.5-car)
          for(const door of doorCentres(train,car,1,travel*dir)){
            const m=travel*(offset-door)
            const tail=at(m-train.doorWidth*.5-.384),nose=at(m+train.doorWidth*.5+.384)
            assert.ok(!row.some(q=>q.z>tail&&q.a<nose),'fence inside door clearance')
            const d=at(m)
            const p=batch.coord(d,edge+sign*.011,f+.91)
            const to=batch.coord(d,edge+sign*.905,f+.91)
            const ray=new T.Raycaster(p,to.sub(p).normalize(),0,.847)
            const hit=ray.intersectObject(batch.group)[0]
            assert.ok(!hit,'door blocked by '+hit?.object.material.name+' at '+d)
          }
        }
      }
    }
  }
})

test('each Lexington level keeps the three protected stair connections and the full eastern lift bank',t=>{
  for(const route of ['Q','M'])for(const dir of [-1,1]){
    const {nyc,plan,keys,batch,f}=fixture(t,'B08',route,dir)
    assert.equal(nyc.decks[0].level,dir>0?0:1)
    close(plan.site.width,9.32)
    const stairs=nyc.openings.filter(q=>q.rise===5.7)
    assert.equal(stairs.length,3)
    for(const q of stairs)assert.equal(q.opening,dir>0?'down':'up')
    const bank=nyc.openings.filter(q=>q.opening==='both')
    assert.equal(bank.length,1)
    for(const code of [402,440,441,442,443]){
      assert.ok([...keys].some(k=>k.includes('EL'+code)),'EL'+code)
    }
    for(const code of dir>0?[407,408]:[409,410])assert.ok(keys.has('union-ES'+code+'-tread'))
    const o=bank[0]
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const d=o.a+(i+.5)*(o.z-o.a)/4
      const start=s<0?o.r+.5:o.l-.5
      const eye=batch.coord(d,start,f+1.148),end=batch.coord(d,start+s*.812,f+1.148)
      const ray=new T.Raycaster(eye,end.sub(eye).normalize(),0,.806)
      assert.ok(ray.intersectObject(batch.group).length,'missing elevator door or glass panel')
    }
  }
})
