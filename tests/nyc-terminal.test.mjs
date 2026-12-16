import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {atlasRoutes} from '../src/nyc-atlas.ts'
import {Course} from '../src/course.ts'
import {section,trackOffsets,unionJourney,unionTracks} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {terminalDetails,terminalRail,terminalPowerGap,terminalCuts,terminalLimits,terminalConcourse} from '../src/scene/nyc-terminal.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {trackSection} from '../src/scene/way.ts'

function mockKit(t){
  const context=new Proxy({},{get:()=>()=>context})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  globalThis.Path2D=class{}
  const kit=new Surfaces()
  for(const key of ['name','tile','column','bed','cement','liner','sleeper','grime','stone'])
    kit.set(key,new T.MeshStandardMaterial())
  t.after(()=>{kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return kit
}

function courseOf(service,dir){
  const {line}=unionJourney(service,dir,false,true)
  return new Course(line,dir,unionTracks(line))
}

test('rail limits distinguish true buffers from route endpoints on every full journey',t=>{
  const kit=mockKit(t),ids=new Set()
  for(const service of Object.keys(atlasRoutes)){
    const {line}=unionJourney(service,1,false,true)
    const tracks=unionTracks(line)
    for(const dir of [1,-1]){
      const c=new Course(line,dir,tracks),limits=terminalLimits(c)
      assert.ok(limits.start<=-c.halfTrain&&limits.end>=c.length+c.halfTrain)
      const cuts=terminalCuts(c)
      assert.ok(cuts.every((d,i)=>Number.isFinite(d)&&(!i||d>cuts[i-1])))
      for(const q of terminalPlan(c).ends){
        const {id,st,k,edge,buffers,crossings}=q
        ids.add(id)
        const plan=section(st),f=plan.site.floor
        const deck={...plan.decks[0],a:plan.a,z:plan.z,panels:{name:'name'}}
        const b=new Batch(c,kit)
        terminalDetails({station:{st},id,deck,b,f,y:f+3.61,plan,north:-dir})
        b.finish()
        b.group.updateMatrixWorld(true)
        assert.equal(terminalConcourse(c,edge),['247','301','701'].includes(id))
        for(const m of b.group.children){
          const coordinates=m.instanceMatrix??m.geometry.getAttribute('position')
          assert.ok(coordinates.array.every(Number.isFinite),service+' '+id+' '+m.material.name)
        }
        if(buffers.length){
          const markers=b.group.children.find(m=>m.material.name==='red')
          assert.ok(markers?.count>=2*buffers.length,id+' marker pair')
        }
        for(const {index,d} of buffers){
          assert.ok(cuts.includes(d))
          assert.equal(terminalRail(c,d-k*.067,index),true,id+' missing last rail segment')
          assert.equal(terminalRail(c,d+k*.067,index),false,id+' rail beyond stop')
          assert.ok(terminalPowerGap(c,d-k*.793,index))
          assert.ok((d-st.d)*k>c.halfTrain+1.364,id+' stopped train overlaps block')
          // A cab-height beam must be attached to the same rail as the way.
          const x=trackOffsets(c,d,st)[index]
          const eye=b.coord(d-k*1.69,x,.978)
          const dir=b.coord(d,x,.978).sub(eye).normalize()
          const ray=new T.Raycaster(eye,dir,0,1.1)
          assert.ok(ray.intersectObject(b.group).length,id+' beam misplaced')
        }
        for(const {a,z,i,j} of crossings){
          const mid=(a+z)/2
          for(const d of [a,mid,z]){
            assert.equal(c.nearestScenery(d),st)
            for(const index of [i,j]){
              assert.ok(Number.isFinite(trackOffsets(c,d,st,mid)[index]))
              assert.ok(terminalPowerGap(c,d,index))
            }
          }
        }
        if(id==='640'){
          assert.equal(buffers.length,0)
          assert.ok(q.loop)
          const count=key=>b.group.children.filter(m=>m.material.name===key).reduce((n,m)=>n+m.count,0)
          assert.equal(count('loop-640-vault'),12)
          assert.equal(count('loop-640-glass'),3)
          assert.equal(count('loop-640-name'),3)
        }
        if(['A09','A55','G22','G08','257','D40','R27','726','M23','F27','F01'].includes(id)){
          assert.equal(buffers.length,0,id+' through rails cut')
          assert.ok(terminalRail(c,edge+k*36,plan.rails.indexOf(0)))
        }
        if(id==='D43'){
          assert.equal(buffers.length,2)
          assert.ok(crossings.length)
          const current=plan.rails.indexOf(0)
          assert.equal(terminalRail(c,edge+k*7,current),service!=='D')
        }
        if(id==='S31'){
          assert.equal(buffers.length,10)
          const possible=plan.rails.filter((_,i)=>terminalRail(c,st.d,i))
          assert.equal(possible.length,10)
          assert.equal(plan.rails.filter((_,i)=>terminalRail(c,edge-k*(2*st.half+35),i)).length,10)
        }
        if(id==='901'||id==='902')assert.equal(buffers.length,1)
        if(id==='L29')assert.ok((buffers[dir>0?0:1].d-buffers[dir>0?1:0].d)*k>2.8)
        if(id==='G05'){
          assert.equal(buffers.length,2)
          assert.equal(crossings.length,0,'the stacked switches belong to Sutphin')
          for(const h of buffers)assert.ok(Math.abs((h.d-edge)*k-(service==='E'?709.82:158.46))<.01)
        }
        if(id==='501')assert.ok((q.end-edge)*k>=2*c.halfTrain)
        if(id==='L01')assert.equal(buffers.length,0,'existing Eighth Avenue geometry duplicated')
        b.dispose()
        assert.ok(!kit.has('loop-640-name'))
      }
    }
  }
  assert.equal(ids.size,44)
})

test('streaming cuts the roadbed and rails against the underground stop line in either direction',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=courseOf('A',dir)
    const q=terminalPlan(c).ends.find(q=>q.id==='A02')
    const k=q.k,at=u=>q.end+k*u
    const piece=(a,z)=>trackSection(c,kit,Math.min(at(a),at(z)),Math.max(at(a),at(z)))
    const empty=piece(.03,21)
    assert.equal(empty.group.children.length,0)
    empty.dispose()
    const last=piece(-9,21)
    const rail=last.group.children.find(g=>g.material.name==='chrome')
    assert.ok(rail)
    const v=rail.geometry.getAttribute('position'),f=c.frame(q.end)
    let limit=-Infinity
    for(let i=0;i<v.count;i++){
      const d=(v.getX(i)-f.x)*f.dx+(v.getZ(i)-f.z)*f.dz
      limit=Math.max(limit,d*k)
    }
    assert.ok(Math.abs(limit)<.023,'rail ended '+limit+' m past the stop')
    last.dispose()
  }
})
