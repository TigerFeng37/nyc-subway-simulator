import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {fixture,close} from './atlas-station.mjs'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {culver,culverLevel} from '../src/nyc-culver.ts'
import {trackSection} from '../src/scene/way.ts'

const down=new Vector3(0,-1,0)
test('9 Avenue has two gated flights to lower islands, with a clear boarding aisle to either side',t=>{
  for(const dir of [1,-1]){
    const {nyc,stop,batch,f,keys}=fixture(t,'B12','D',dir)
    const gates=nyc.openings.filter(o=>o.opening==='down')
    assert.equal(gates.length,2)
    assert.ok(keys.has('culver-no-entry'))
    for(const [i,g] of gates.entries()){
      const deck=nyc.decks[i],x=(g.l+g.r)/2
      assert.ok(g.l>deck.left+1.8&&g.r<deck.right-1.8)
      for(const q of nyc.openings)if(q!==g)
        assert.ok(g.a>q.z||g.z<q.a||g.l>q.r||g.r<q.l)
      for(const u of [2,6,9]){
        const d=(dir>0?g.a:g.z)+dir*u
        const from=batch.coord(d,x+.21,f+.11)
        const hits=new Raycaster(from,down,0,6.1).intersectObjects(batch.group.children)
        assert.equal(hits[0]?.object.material.name,'cement')
        assert.ok(Math.abs(hits[0].distance-.11+culver.floor*u/(g.z-g.a))<.18)
      }
      if(i)continue
      const start=stop.d-dir*24
      const stopAt=nyc.walk(start,x,dir*15,0)
      assert.ok(Math.abs(stopAt.d-(dir>0?g.a:g.z))>.24&&Math.abs(stopAt.d-start)<2.6)
      close(stopAt.height,0)
      for(const aisle of [deck.left+.46,deck.right-.46])
        close(nyc.walk(start,aisle,dir*15,0).d,start+dir*15,'walk beside lower level')
    }
  }
})
test('the yard side contains two lower approaches and the other side one, all below continuous West End tracks',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('D',dir),st=c.scenery.find(p=>p.nyc.id==='B12')
    const at=u=>st.d-dir*u
    const start=section(st).rails
    let previous=start
    for(let u=st.half;u<=culver.north+1;u+=.7){
      const d=at(u),row=trackOffsets(c,d)
      assert.equal(row.length,3)
      close(row[2],oppositeOffset(c,d));close(row[0],0)
      for(const [i,x] of row.entries())assert.ok(Math.abs(x-previous[i])<.101)
      previous=row
    }
    for(const u of [123.17,162.38,273.24,383.45]){
      const d=at(u),h=culverLevel(u)
      const b=trackSection(c,kit,d-6.31,d+6.31)
      b.group.updateMatrixWorld(true)
      const geometry=b.group.children.filter(m=>!m.isInstancedMesh)
      const rails=geometry.filter(isRailSurface)
      const row=trackOffsets(c,d)
      for(const rail of row){
        const origin=b.coord(d,rail+.75,.26)
        close(new Raycaster(origin,down,0,.4).intersectObjects(rails)[0].distance,.26)
        for(const dx of [-1.537,0,1.537]){
          const src=b.coord(d-4,rail+dx,1.03)
          const dest=b.coord(d+4,rail+dx,1.03)
          const beam=new Raycaster(src,dest.sub(src).normalize(),0,7.99)
          assert.equal(beam.intersectObjects(b.group.children).length,0)
        }
      }
      if(u>culver.mouth){
        const axes=dir>0?[-4.08,-8.16-12.22*.333,-8.16-12.22*.667]:
          [-12.22*.333,-12.22*.667,-16.3]
        for(const x of axes){
          const origin=b.coord(d,x+.75,.26)
          const hits=new Raycaster(origin,down,0,6.4).intersectObjects(geometry)
          assert.equal(hits[0]?.object.material.name,'rail-oxide')
          close(hits[0].distance,.26-h,'open ramp')
        }
      }
      b.dispose()
    }
  }
})
