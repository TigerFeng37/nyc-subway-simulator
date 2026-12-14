import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {plazaRail,plazaSite,oppositeDivision,plazaPitch} from '../src/nyc-plaza.ts'
import {counterEdge,counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {section} from '../src/union.ts'
import {parallelRuns,parallelPosition,plazaReturn} from '../src/nyc-passing.ts'
import {AdjacentTrack,AdjacentSchedule} from '../src/nyc-timetable.ts'
import {trackSection} from '../src/scene/way.ts'
import {exterior} from '../src/scene/exterior.ts'
import {coord} from '../src/scene/geometry.ts'
import {getTrainSpec} from '../src/train/fleet.ts'
import {truckChord} from '../src/course.ts'

const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
const near=(a,b,tolerance=.001)=>assert.ok(Math.abs(a-b)<tolerance,a+' / '+b)
for(const route of ['7','7X','N','W'])for(const dir of [-1,1]){
  test('Queensboro Plaza '+route+(dir<0?' upper':' lower')+' has one island per direction and independent approaches',()=>{
    const c=course(route,dir),p=plazaSite(c)
    const {st}=p,center=c.frame(st.d),plan=section(st)
    const flushing=route[0]==='7'
    const at=(line,upper,u=0)=>plazaRail(c,p,st.d-dir*u,line,upper)
    assert.equal(p.line,flushing?'718':'R09')
    assert.equal(p.upper,dir<0)
    assert.equal(plan.decks.length,1)
    const deck=plan.decks[0]
    near(deck.right-deck.left,5.32)
    assert.equal(st.side,flushing?dir:-dir)
    assert.equal(counterEdge(c,st),-st.side)
    for(const upper of [true,false]){
      const train7=at('718',upper),astoria=at('R09',upper)
      near(horizontal(train7,astoria),plazaPitch)
      near(astoria.y,train7.y)
      near(train7.y-st.ground,upper?13.6:8.6)
      // In survey coordinates the 7 stays on the south side on BOTH
      // levels. Comparing absolute x offsets alone misses a mirrored deck.
      assert.ok(train7.z>astoria.z)
      for(const line of ['718','R09']){
        near(horizontal(at(line,false),at(line,true)),0)
        near(at(line,true).y-at(line,false).y,5)
      }
      assert.ok(horizontal(at('718',upper,-260),at('R09',upper,-260))>129)
      assert.ok(horizontal(at('718',upper,428),at('R09',upper,428))>190)
    }
    near(distance(center,at(p.line,p.upper)),0)
    // The lower 7 must turn south underneath its return road. The
    // northern BMT tracks are already spread wide here.
    near(horizontal(at('718',true,-169),at('718',false,-169)),0)
    near(at('718',true,-169).y-at('718',false,-169).y,5)
    assert.ok(horizontal(at('R09',true,-169),at('R09',false,-169))>7)
    for(const u of [-421,-383,-231,-170,-95,-82,0,91,102,137,276,325,457,566,652]){
      const d=st.d-dir*u
      assert.equal(counterVisible(c,d),true)
      near(distance(counterPlace(c,d),at(p.line,!p.upper,u)),0)
    }
    // Check the joins with the ordinary two- and three-track approaches
    // and the active and opposing grade profiles at every half metre.
    let prev
    for(let u=p.start-4;u<=p.end+4;u+=.5){
      const d=st.d-dir*u,there=counterPlace(c,d),here=c.frame(d)
      if(prev){
        assert.ok(distance(prev,there)<.61,route+' '+dir+' jump at '+u)
        assert.ok(Math.abs(there.y-prev.y)<.026,route+' grade at '+u)
      }
      assert.ok(horizontal(there,here)>3.4||Math.abs(there.y-here.y)>4.85)
      prev=there
    }
    const line=oppositeDivision(p)
    const run=parallelRuns(c).find(r=>r.marks.some(m=>m.st===st))
    assert.ok(run)
    for(const q of [run,plazaReturn(run)]){
      assert.equal(q.marks[0].id,line)
      assert.equal(q.dir,q.returning?-dir:dir)
      const t=new AdjacentTrack(c,q),clock=new AdjacentSchedule(t)
      const s=t.distance(st.d),time=clock.timeAt(s),stopped=clock.state(time+5)
      assert.equal(stopped.standing,true)
      assert.equal(stopped.side,line==='718'?q.dir:-q.dir)
      assert.equal(stopped.doors,1)
      near(stopped.s,s)
      assert.ok((clock.state(time-8).s-s)*q.dir*dir<0)
      assert.ok((clock.state(time+30).s-s)*q.dir*dir>0)
      for(const u of [-318,-173,-6,55,174,301]){
        const d=st.d-dir*u
        near(distance(parallelPosition(c,q,d),at(line,q.dir<0,u)),0)
        near(distance(t.position(t.distance(d)),at(line,q.dir<0,u)),0)
      }
    }
  })
}

test('the exterior view keeps sight of the 7 leaving the lower island toward Court Sq',t=>{
  const kit=mockKit(t),c=course('7',1),{st}=plazaSite(c)
  // Check the first support beyond the platform and the descending return road.
  for(const offset of [112,324,327]){
    const front=st.d+offset-4.68
    const {x,d,height}=exterior(c,front,st.side,0,0,0)
    const b=trackSection(c,kit,front-2,d+2)
    try{
      b.group.updateMatrixWorld(true)
      const lens=coord(c.frame(d),x,height),nose=coord(c.frame(front),x*.24,1.8)
      const ray=new Raycaster(lens,nose.clone().sub(lens).normalize(),0,lens.distanceTo(nose))
      const hit=ray.intersectObjects(b.group.children.filter(o=>!o.material.transparent))[0]
      assert.ok(!hit,'camera blocked by '+hit?.object.material.name+' at '+offset+' m')
    }finally{b.dispose()}
  }
})

test('four real running roads carry railheads without supports intruding into the moving cars',t=>{
  const kit=mockKit(t)
  // Repeat from both divisions, looking in opposite directions. Use
  // actual three.js triangles after the streamed batches are finalized.
  for(const [route,dir] of [['7',1],['N',-1]]){
    const c=course(route,dir),p=plazaSite(c),d=u=>p.st.d-dir*u
    for(const u of [-385,-212,-170,-96.45,105,136,173.8,295.2,311.4,325.2,469,557]){
      const b=trackSection(c,kit,d(u+3*dir),d(u-3*dir))
      b.group.updateMatrixWorld(true)
      const pieces=b.group.children.filter(o=>!o.material.transparent)
      const heads=pieces.filter(o=>o.material.name==='chrome')
      for(const line of ['718','R09'])for(const upper of [true,false]){
        const axis=v=>plazaRail(c,p,d(v),line,upper)
        const f=axis(u),spec=getTrainSpec(line==='718'?'T':'R46'),half=spec.truckSpacing/2
        const name=route+' / '+line+(upper?' upper':' lower')+' at '+u
        const clear=(origin,height)=>{
          const hits=new Raycaster(origin,new Vector3(0,1,0),0,height).intersectObjects(pieces)
          assert.ok(!hits.length,name+' intersects '+hits[0]?.object.material.name)
        }
        for(const sign of [-1,1]){
          const rail=coord(f,sign*(spec.gauge+.068)*.5,.145)
          const hit=new Raycaster(rail,new Vector3(0,-1,0),0,.238).intersectObjects(heads)
          assert.ok(hit.length,name+' missing rail '+sign)
          clear(coord(f,sign*.95,2.25),spec.height+.1-2.25)
          for(const z of [-spec.length/2,0,spec.length/2]){
            const body=truckChord(axis(u-z+p.k*-half),axis(u-z+p.k*half))
            const edge=coord(body,sign*(spec.width*.5-.01),.4)
            edge.x+=z*body.dx*p.k;edge.z+=z*body.dz*p.k;edge.y=f.y+.4
            clear(edge,3.02)
          }
        }
      }
      b.dispose()
    }
  }
})
