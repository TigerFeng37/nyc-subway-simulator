import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {routes} from '../src/nyc-services.ts'
import {trackOffsets,section,oppositeOffset} from '../src/union.ts'
import {crossovers,crossingOffset,crossingReturn} from '../src/nyc-crossovers.ts'
import {junctionPlan,branchLevel,branchOffset} from '../src/nyc-junctions.ts'
import {trackSection} from '../src/scene/way.ts'
import {physicalNorth} from '../src/nyc-decks.ts'
import {closedSections} from '../src/scene/nyc-remnants.ts'

test('switch rails resolve to the correct stock rails at both ends, in both directions',()=>{
  const pairs=new Set(),storage=new Set(),join=new Set()
  for(const route of routes)for(const dir of [1,-1]){
    const c=course(route,dir)
    const mark=route+' '+dir
    for(const q of crossovers(c)){
      const {a,z,first,last,returnIn,returnOut}=q
      for(const [d,i,j] of [[a,first,returnIn],[z,last,returnOut]]){
        assert.equal(crossingOffset(q,d,i),0,mark)
        assert.equal(crossingOffset(q,d,j),crossingReturn(q,d),mark)
        assert.equal(oppositeOffset(c,d),crossingReturn(q,d),mark)
        const from=trackOffsets(c,d-.001),to=trackOffsets(c,d+.001)
        assert.ok(to.every((x,i)=>Math.abs(x-from[i])<.001),mark)
      }
      for(let d=a;d<z;d+=.7)assert.ok(crossingReturn(q,d)<=-3.8599,mark)
      pairs.add(route)
    }
    const plan=junctionPlan(c)
    for(const p of plan.arms){
      const {index,key,stop,cut,into,a,z}=p
      const description=mark+' '+key+' '+p.kind
      const stock=trackOffsets(c,cut,stop,cut+into*.0001)
      const upstream=trackOffsets(c,cut,c.nearestScenery(cut-into*.0001),cut-into*.0001)
      if(p.kind==='merge'){
        const toe=branchOffset(p,cut,stock)
        assert.ok(upstream.some(x=>Math.abs(x-toe)<.01),description)
        assert.equal(Math.abs(index-p.target),1,description)
      }
      if(p.kind==='siding')storage.add(key)
      assert.ok(Math.abs(branchLevel(p,cut+into*p.run))<.001)
      assert.ok(Number.isFinite(branchLevel(p,cut)))
      for(let d=a+.01;d<z;d+=.71){
        const x=trackOffsets(c,d)
        assert.ok(Number.isFinite(branchOffset(p,d,x)),description)
        assert.notEqual(x[index],0,description)
        assert.ok(Math.abs(branchLevel(p,d+1)-branchLevel(p,d))<.055,description)
      }
      join.add(p.kind)
    }
  }
  for(const r of ['Q','F','FX','6X','7X','Z','N'])assert.ok(pairs.has(r),r)
  assert.ok(storage.has('A12/A14')&&storage.has('G32/G33'))
  assert.deepEqual(join,new Set(['merge','siding','upper','lower','branch']))
})

test('tunnel splits and elevated switches have finite geometry and both railheads in contact',t=>{
  const kit=mockKit(t)
  // The 622/623 dive has its own full four-road sweep in nyc-lex125.
  for(const [route,key] of [['6','624/625'],['4','624/626'],['C','A12/A14'],['D','R36/B12'],
    ['R','R27/R28'],['7','705/706'],['SIR','S31/S30'],['F'],['Q']]){
    const c=course(route,1)
    const p=key?junctionPlan(c).arms.find(q=>q.key===key):crossovers(c)[0]
    assert.ok(p,route+' '+key)
    for(const d of [p.a+.17,(p.a+p.z)/2,p.z-.17]){
      const b=trackSection(c,kit,d-3,d+3)
      b.group.updateMatrixWorld(true)
      const bodies=b.group.children.filter(q=>!q.material.transparent)
      for(const m of bodies){
        for(const attr of [m.instanceMatrix,m.instanceColor,...Object.values(m.geometry.attributes)])
          if(attr)assert.ok(attr.array.every(Number.isFinite),route+' '+d+' '+m.material.name)
      }
      for(const k of [-1,1]){
        const x=k*(c.line.train.gauge+.068)/2
        const source=b.coord(d+.032,x,.44)
        const hits=new Raycaster(source,new Vector3(0,-1,0),0,.496).intersectObjects(bodies)
        assert.ok(hits.some(hit=>hit.object.material.name==='chrome'),route+' rail '+d)
        const eye=b.coord(d-2.56,x*1.44,2.41),v=b.coord(d+2.56,x*1.44,2.41).sub(eye).normalize()
        const blocked=new Raycaster(eye,v,0,5.1).intersectObjects(bodies)
        assert.equal(blocked.length,0,route+' '+d+' '+blocked[0]?.object.material.name)
      }
      b.dispose()
    }
  }
})

test('disused platform outlines occupy separate space and never receive a boarding face',()=>{
  for(const [r,id,count] of [
    ['1','101',2],['1','120',2],['2','201',2],['4','401',2],['4','420',1],
    ['6','601',2],['A','A24',1],['G','A42',2],['J','M19',1],['Z','M20',1],['J','M21',2]
  ])for(const dir of [1,-1]){
    const c=course(r,dir)
    const st=c.stations.find(s=>s.nyc.id===id)
    const plan=section(st)
    const old=closedSections({id,plan,north:physicalNorth(c,id)})
    assert.equal(old.length,count,id)
    for(const {a,z,l,r} of old){
      assert.ok(plan.a<=a+.001&&z<=plan.z+.001&&a<z,id)
      assert.ok(plan.left<=l&&r<=plan.right&&l<r,id)
      assert.ok(plan.decks.every(b=>b.right<=l||r<=b.left),id)
      assert.ok(plan.rails.every(x=>x<=l-st.edge+.001||x>=r+st.edge-.001),id)
    }
  }
})
