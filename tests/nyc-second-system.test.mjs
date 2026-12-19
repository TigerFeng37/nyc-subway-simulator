import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {physicalNorth} from '../src/nyc-decks.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {bedford,houstonScreen,tailPosition} from '../src/nyc-ind-tails.ts'
import {railElevation,trackCuts} from '../src/nyc-trackwork.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pitkin,pitkinLevel} from '../src/nyc-pitkin.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {trackSection} from '../src/scene/way.ts'
import {vaultHeight} from '../src/scene/atlas-vault.ts'

const up=new Vector3(0,1,0),down=new Vector3(0,-1,0)
test('two side platforms at East Broadway and two islands at Utica leave different skewed ceiling profiles',t=>{
  for(const [id,route,skew,profile] of [
    ['F16','F',.377,[[28,.826],[33,.464],[37.7,0],[41.3,0],[45.6,.464],[51,.826]]],
    ['A48','C',-.238,[[-15,1.71],[-11.2,0],[-6.6,1.084],[-1.6,0],[1.8,0],[6.3,1.084],[11.3,0],[15,1.71]]],
    ['F14','FX',0,[[4,0],[20,3.489],[38,3.489],[55,0]]]
  ])for(const dir of [1,-1]){
    const view=fixture(t,id,route,dir)
    const {course:c,plan,nyc,batch}=view,k=physicalNorth(c,id)
    const slabs=batch.group.children.filter(m=>!m.isInstancedMesh&&m.material.name==='cement')
    for(const rail of plan.rails)for(const [u,h] of profile){
      const x=rail+.131
      const d=(plan.a+plan.z)/2+k*u+skew*(x-(plan.left+plan.right)/2)
      close(vaultHeight(id,plan,d,x,k),h,id+' '+u)
      const hit=new Raycaster(batch.coord(d,x,nyc.y-.43),up,0,5).intersectObjects(slabs)
      assert.ok(hit.length,id+' ceiling at '+u)
      close(hit[0].distance-.43,h,id+' slab at '+u)
    }
    // The new soffits share the normal stair cut-outs. These ordinary
    // station exits are architectural, with no mezzanine walk mode.
    const openings=nyc.openings.filter(o=>o.opening!=='down')
    assert.ok(openings.length)
    for(const q of openings){
      const d=(q.a+q.z)/2,x=(q.l+q.r)/2
      const y=nyc.y+vaultHeight(id,plan,d,x,k)
      const hit=new Raycaster(batch.coord(d,x,y-.12),up,0,.24).intersectObjects(slabs)
      assert.equal(hit.length,0,id+' covered stair')
    }
  }
})

test('the abandoned stair scars at Broadway are flush and separate from the real stairs',t=>{
  for(const dir of [1,-1]){
    const {course:c,nyc,batch}=fixture(t,'G30','G',dir)
    const k=physicalNorth(c,'G30')
    for(const deck of nyc.decks){
      const d=deck.d+k*81.92
      const x=(deck.inward>0?deck.right:deck.left)-deck.inward*1.13
      assert.ok(!nyc.openings.some(q=>q.a<d&&q.z>d&&q.l<x&&q.r>x))
      const slabs=batch.group.children.filter(m=>!m.isInstancedMesh&&m.material.name==='cement')
      const hits=new Raycaster(batch.coord(d,x,nyc.f+.4),down,0,.43).intersectObjects(slabs)
      assert.ok(hits.length)
      close(hits[0].distance,.393)
    }
  }
})

test('the outside running pair stays continuous through both express dead ends and the Bedford split',()=>{
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),g=route==='G',id=g?'G33':'F14'
    const st=c.scenery.find(p=>p.nyc.id===id)
    const at=u=>st.d+dir*(g?-1:1)*(u+st.half)
    const end=g?bedford.end:houstonScreen
    const arms=junctionPlan(c).arms.filter(q=>q.stop===st&&tailPosition(c,st,q.cut)>0)
    assert.equal(arms.length,2,route+dir)
    assert.deepEqual(arms.map(q=>q.index),[1,2])
    for(const q of arms){
      assert.equal(q.kind,'siding')
      close(q.cut,at(end))
      close(q.cut+3.4*q.into,at(end-3.4))
    }
    for(const u of g?Object.values(bedford):[houstonScreen,191])
      assert.ok(trackCuts(c).some(d=>Math.abs(d-at(u))<.001))
    let prev
    for(let u=-1;u<342;u+=.51){
      const d=at(u),axes=trackOffsets(c,d)
      assert.equal(axes.length,u>=end?2:g&&u<bedford.toe?3:4)
      close(axes[0],0);close(axes.at(-1),oppositeOffset(c,d))
      if(prev)assert.ok(Math.abs(axes.at(-1)-prev)<.074)
      prev=axes.at(-1)
      for(const i of [0,axes.length-1])close(railElevation(c,d,i),0)
      if(axes.length<4)continue
      for(const i of [1,2]){
        const h=railElevation(c,d,i)
        close(h,railElevation(c,d,3-i))
        if(!g||u<=bedford.ramp)close(h,0)
        else if(u>=bedford.deep)close(h,-5.41)
        else assert.ok(Math.abs(h-railElevation(c,at(u-.5),i))<.0223)
      }
      if(g&&u<bedford.frog)close((axes[1]+axes[2])/2,prev/2)
      else close(axes[1]-axes[2],3.86)
    }
  }
})

test('the Grant leads separate on the inside of the four surviving Pitkin trackways',()=>{
  for(const route of ['A','A2'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='A55')
    const at=v=>st.d+dir*v
    // At the Grant end the separate express scissors finish before
    // the two outward switches. The other bank is west of the islands.
    const east=stationPoints(c).filter(p=>p.id==='A55'&&p.end<0)
    const changes=east.filter(p=>p.pair!==1)
    assert.equal(changes.length,2)
    for(const p of east.filter(q=>q.pair===1))for(const q of changes)
      assert.ok(dir===1?p.z<q.a:p.a>q.z)
    assert.deepEqual(changes.map(p=>dir>0?[p.i,p.j]:[3-p.j,3-p.i]),[[0,1],[3,2]])
    assert.ok(!junctionPlan(c).arms.some(b=>b.key==='A55/A57'))
    for(const u of Object.values(pitkin))assert.ok(trackCuts(c).includes(at(u)))
    for(const u of [93.5,116,pitkin.points,pitkin.heel,319,pitkin.wall,544]){
      const d=at(u)
      close(oppositeOffset(c,d-.001),oppositeOffset(c,d+.001))
    }
    for(let u=94;u<=544;u+=.25){
      const d=at(u),row=trackOffsets(c,d)
      assert.equal(row.length,u<pitkin.points?4:u<pitkin.wall?6:2)
      const i=row.indexOf(0),j=row.length-1-i
      close(oppositeOffset(c,d),row[j])
      for(const n of [i,j])close(railElevation(c,d,n),0)
      if(u>=pitkin.heel&&u<pitkin.wall){
        for(const n of [0,2,3,5])close(railElevation(c,d,n),pitkinLevel(u))
        for(let n=1;n<row.length;n++)close(row[n-1]-row[n],3.86)
      }
      assert.ok(Math.abs(pitkinLevel(u)-pitkinLevel(u-.25))<=.009)
    }
  }
  for(const dir of [1,-1]){
    const c=course('C',dir)
    assert.ok(!stationPoints(c).some(p=>p.id==='A55'&&p.end<0))
  }
})

test('both Grant roads clear the old bumpers and four lower rails reach the bulkhead',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('A',dir),st=c.scenery.find(s=>s.nyc.id==='A55')
    const at=u=>st.d+u*dir
    for(const u of [212,267,319,376,pitkin.wall-6]){
      const d=at(u),axes=trackOffsets(c,d)
      const b=trackSection(c,kit,d-10,d+10)
      b.group.updateMatrixWorld(true)
      const rails=b.group.children.filter(o=>isRailSurface(o)&&!o.isInstancedMesh)
      for(const [i,x] of axes.entries()){
        const y=railElevation(c,d,i)
        const origin=b.coord(d,x+.75,y+.2)
        const hits=new Raycaster(origin,down,0,.29).intersectObjects(rails)
        assert.ok(hits.length,[dir,u,i].join(' '))
        assert.equal(hits[0].object.material.name,i===1||i===4?'chrome':'rail-oxide')
        close(hits[0].distance,.2)
      }
      for(const i of [1,4])for(const x of [-1.48,0,1.48]){
        const start=b.coord(d,axes[i]+x,.49)
        const hit=new Raycaster(start,up,0,3.4).intersectObjects(b.group.children)
        assert.ok(!hit.length,[dir,u,i,x,hit[0]?.object.material.name].join(' '))
      }
      if(u===pitkin.wall-6){
        const lights=b.group.children.filter(o=>o.material.name==='red')
        assert.ok(lights.reduce((n,m)=>n+m.count,0)>=8)
        for(const [i,x] of axes.entries()){
          const y=railElevation(c,d,i)+.92
          const origin=b.coord(d,x,y),to=b.coord(at(pitkin.wall),x,y)
          const hit=new Raycaster(origin,to.sub(origin).normalize(),0,7.65).intersectObjects(b.group.children)
          if(i===1||i===4)assert.equal(hit.length,0)
          else assert.ok(hit.some(h=>h.object.material.name==='paint'))
        }
      }
      b.dispose()
    }
  }
})

test('running rails, descending track, end screens and bumpers are present in streamed batches',t=>{
  const kit=mockKit(t)
  for(const route of ['F','FX','G'])for(const dir of [1,-1]){
    const c=course(route,dir),g=route==='G'
    const st=c.scenery.find(p=>p.nyc.id===(g?'G33':'F14'))
    const at=u=>st.d+dir*(g?-1:1)*(u+st.half)
    const end=g?bedford.end:houstonScreen
    for(const u of g?[73,144,213,274,end-6]:[end-6]){
      const d=at(u),axes=trackOffsets(c,d)
      const b=trackSection(c,kit,d-9,d+9)
      b.group.updateMatrixWorld(true)
      const rails=b.group.children.filter(o=>isRailSurface(o)&&!o.isInstancedMesh)
      for(const [i,x] of axes.entries()){
        const y=railElevation(c,d,i)
        const origin=b.coord(d,x+.75,y+.2)
        const hits=new Raycaster(origin,down,0,.29).intersectObjects(rails)
        assert.ok(hits.length,[route,dir,u,i].join(' '))
        assert.equal(hits[0].object.material.name,i===0||i===axes.length-1?'chrome':'rail-oxide')
        close(hits[0].distance,.2)
      }
      if(u===end-6){
        const lights=b.group.children.filter(o=>o.material.name==='red')
        assert.ok(lights.reduce((n,m)=>n+m.count,0)>=4)
        for(const i of [1,2]){
          const origin=b.coord(d,axes[i],railElevation(c,d,i)+.91)
          const to=b.coord(at(end-.02),axes[i],railElevation(c,d,i)+.91)
          const hits=new Raycaster(origin,to.sub(origin).normalize(),0,3.8).intersectObjects(b.group.children)
          assert.ok(hits.some(h=>h.object.material.name==='paint'),route+' buffer '+i)
        }
      }
      b.dispose()
    }
  }
})
