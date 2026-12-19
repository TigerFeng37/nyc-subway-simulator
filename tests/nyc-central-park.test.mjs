import assert from 'node:assert/strict'
import test from 'node:test'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {parkEnds,parkRoads,parkChain,parkX,parkY,parkOffset,parkLevel} from '../src/nyc-central-park.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'

const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

test('Central Park West swaps the northbound pair by height, with both local tracks on the west',()=>{
  for(const route of ['A','A2','B','C','D'])for(const dir of [1,-1]){
    const c=course(route,dir),ends=parkEnds(c)
    assert.equal(ends.length,2)
    assert.ok(!junctionPlan(c).arms.some(x=>x.key==='A17/A18'||x.key==='A22/A24'))
    const [north,south]=ends
    const from=north.d+north.k*north.end,to=south.d+south.k*south.end
    // Express runs omit these platforms from their stop list, but the
    // oncoming traffic still needs the opposite floor between the ramps.
    for(let d=from;dir*(to-d)>0;d+=dir*2){
      const p=c.frame(d),q=counterPlace(c,d)
      near(q.y-p.y,5.7*dir)
      near(Math.hypot(q.x-p.x,q.z-p.z),0)
      assert.equal(oppositeOffset(c,d),0)
    }
    for(const p of ends){
      const d=u=>p.d+u*p.k
      const {over,clear}=p.span
      assert.ok(parkX(p,p.start,'A2')<parkX(p,p.start,'A4'))
      near(parkX(p,(over+clear)/2,'A2'),parkX(p,(over+clear)/2,'A4'))
      assert.ok(parkX(p,p.end,'A2')>parkX(p,p.end,'A4'))
      for(const [a,b] of [['A1','A2'],['A3','A4']]){
        near(parkX(p,p.end,a),parkX(p,p.end,b))
        near(parkY(p,p.end,b)-parkY(p,p.end,a),5.7)
      }
      let previous=counterPlace(c,d(p.start))
      for(let u=p.start+.5;u<p.end;u+=.5){
        const at=d(u),tag=route+' '+dir+' at '+at
        assert.ok(counterVisible(c,at),tag)
        const other=counterPlace(c,at)
        near(c.frame(at).y,parkY(p,u,p.own),.003)
        near(other.y,parkY(p,u,p.opposite),.003)
        near(oppositeOffset(c,at),parkOffset(p,u,p.opposite))
        assert.ok(distance(previous,other)>.42&&distance(previous,other)<.58,tag)
        previous=other
        assert.ok(trackOffsets(c,at).includes(0),tag)
        for(const [i,a] of parkRoads.entries())for(const b of parkRoads.slice(i+1)){
          const x=Math.abs(parkX(p,u,a)-parkX(p,u,b))
          const y=Math.abs(parkY(p,u,a)-parkY(p,u,b))
          assert.ok(x>3.85||y>5.6,tag+' '+a+' / '+b+' '+x+' '+y)
        }
      }
    }
  }
})

test('all four roads are clear and carry both railheads through each Central Park flyover',t=>{
  const kit=mockKit(t)
  for(const route of ['A','C'])for(const dir of [1,-1]){
    const c=course(route,dir)
    for(const p of parkEnds(c)){
      const {split,over,clear,under,stack,join}=p.span
      const sample=[split+.39,over,(over+clear)/2,clear,under,(under+stack)/2,stack,join-.42]
      if(process.env.ATLAS_RAYS)for(let u=split+4.2;u<p.end-4;u+=10)sample.push(u)
      for(const u of sample)inspect(c,kit,p.d+p.k*u,(check,b)=>{
        for(const r of parkRoads)check((d,x,h)=>{
          const s=parkChain(p,d)
          return b.coord(d,parkOffset(p,s,r)+x,h+parkLevel(p,s,r))
        },r)
      })
    }
  }
})
