import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {counterEdge,counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {parallelRuns,parallelPosition,plazaReturn} from '../src/nyc-passing.ts'
import {lex63Site,westEnd,eastEnd} from '../src/nyc-lex63.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {coord} from '../src/scene/geometry.ts'
import {Raycaster} from 'three'
import {trackSection} from '../src/scene/way.ts'
import {exterior} from '../src/scene/exterior.ts'

const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps,a+' / '+b)
const span=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function adjacent(c){
  const run=parallelRuns(c).find(p=>p.marks[0]?.id==='B08')
  assert.ok(run)
  const back=plazaReturn(run)
  assert.equal(back.dir,-c.dir)
  assert.equal(run.dir,c.dir)
  assert.equal(back.route,run.route)
  assert.equal(back.marks[0].side,-run.marks[0].side)
  return [run,back]
}

for(const line of ['Q','M'])for(const dir of [-1,1]){
  test(line+' '+dir+' carries both directions on separate levels at Lexington Av/63 St',()=>{
    const c=course(line,dir),r=course(line,-dir)
    const {st,west,east}=lex63Site(c),other=lex63Site(r).st
    assert.equal(st.nyc.level,dir>0?'upper':'lower')
    assert.equal(st.side,line==='Q'?-dir:dir)
    assert.equal(counterEdge(c,st),-st.side)
    const [run,back]=adjacent(c)
    assert.equal(run.route,line==='Q'?'M':'Q')
    assert.equal(run.marks[0].side,-st.side)
    const at=u=>st.d-u*dir
    for(const u of [-465,-350,-204,-120,-94,0,94,120]){
      const d=at(u),p=c.frame(d),q=counterPlace(c,d)
      const m=parallelPosition(c,run,d),n=parallelPosition(c,back,d)
      near(span(p,q),0)
      near(span(m,n),0)
      near(p.y-q.y,5.7*dir)
      near(m.y,p.y)
      near(n.y,q.y)
      if(u===-350||Math.abs(u)<=94)near(span(m,p),u===-350?4.43:12.604)
      assert.equal(p.z<m.z,line==='Q','Q is north of M on each island')
    }
    // Verify the transition into a side-by-side pair, including the
    // scenery boundary. A train cannot be assigned its partner's track
    // until the vertical clearance has been replaced by lateral clearance.
    let prev
    for(let u=west-3;u<east+3;u+=.5){
      const d=at(u),p=c.frame(d),q=counterPlace(c,d)
      assert.ok(counterVisible(c,d))
      near(q.y,r.frame(other.d+u*dir).y,.002)
      near(span(p,q),Math.abs(oppositeOffset(c,d)))
      assert.ok(span(p,q)>3.8||Math.abs(p.y-q.y)>5.6,'clearance at '+u)
      if(prev){
        assert.ok(span(prev,q)>.42&&span(prev,q)<.56,'jump at '+u)
        assert.ok(Math.abs(prev.y-q.y)<.025,'grade at '+u)
      }
      prev=q
    }
    if(line==='Q'){
      assert.ok(span(c.frame(at(451)),counterPlace(c,at(451)))>21)
      assert.deepEqual(junctionPlan(c).arms.filter(p=>p.key==='B08/R14').map(p=>p.index),[0,3])
      const roads=trackOffsets(c,at(-821))
      assert.equal(roads[1],0)
      assert.equal(roads[2],oppositeOffset(c,at(-821)))
    }else{
      assert.ok(!junctionPlan(c).arms.some(p=>p.key.includes('B08')))
    }
  })
}

test('the track across the island follows the same path as a ride on that service',()=>{
  for(const dir of [1,-1])for(const line of ['Q','M']){
    const c=course(line,dir),{st}=lex63Site(c)
    for(const run of adjacent(c)){
      const other=course(run.route,run.dir),mark=lex63Site(other).st.d
      // Align the two route origins at the same platform edge. Compare
      // the adjacent train against the other cab in that common frame.
      const a=parallelPosition(c,run,st.d),b=other.frame(mark),k=dir*run.dir
      for(let u=westEnd;u<=eastEnd;u++){
        const p=parallelPosition(c,run,st.d-dir*u),q=other.frame(mark-run.dir*u)
        const x=p.x-a.x-(q.x-b.x),z=p.z-a.z-(q.z-b.z)
        near(p.y,q.y)
        near(p.dx*q.dx+p.dz*q.dz,k,.0001)
        near(z*a.dx-x*a.dz,0,.015)
        // West of the platform a normal across the flaring tracks is
        // slightly oblique to the station, shifting its along-track mark.
        const flare=u< -134&&u> -293
        near(x*a.dx+z*a.dz,0,flare ? .42 : .015)
      }
    }
  }
})

test('both 63 St diamonds and the south 72 St crossover have continuous rail and clear walls',t=>{
  const kit=mockKit(t)
  for(const [line,dir] of [['Q',1],['Q',-1],['M',1],['M',-1]]){
    const c=course(line,dir),{st,west,east}=lex63Site(c),[run,back]=adjacent(c)
    const points=stationPoints(c).filter(p=>p.id==='B08'||p.id==='Q03')
    assert.equal(points.length,line==='Q'?2:1)
    const samples=line==='Q'?[-1000,-819.6,-636,218,396,774,806,817,847,878,887]:
      [-924.8,-644,315,390,436,526,539.9]
    if(process.env.ATLAS_RAYS)for(let u=west-3+.125;u<east+4;u++)samples.push(u)
    for(const u of [-460,-403,-367,-350,-332,-192,-116,0,112,186,258,...samples]){
      const d=st.d-dir*u
      inspect(c,kit,d,(contact,b)=>{
        contact((v,x,y)=>b.coord(v,x,y),'player')
        contact((v,x,y)=>coord(counterPlace(c,v),x,y),'return')
        // Keep the whole 7.4 m probe in front of each blind end.
        if(u>=westEnd+5&&u<=eastEnd-5)for(const p of [run,back])
          contact((v,x,y)=>coord(parallelPosition(c,p,v),x,y),p.route+' '+p.dir)
        const p=points.find(p=>p.a<d&&p.z>d)
        if(!p)return
        for(const lower of p.id==='B08'?[false,true]:[false])for(const reverse of [true,false]){
          contact((v,x,y)=>{
            const axis=lower?counterPlace(c,v):c.frame(v)
            const t=pointProgress(p,v)
            const gap=p.id==='B08'?(line==='Q'?-dir:dir)*4.43:-11.759
            return coord(axis,x+gap*(reverse?1-t:t),y)
          },p.id+' diagonal')
        }
      })
    }
  }
})

test('the exterior camera fits inside the narrow 63 St approaches',t=>{
  const kit=mockKit(t)
  for(const [line,u] of [['Q',-782],['M',-890],['M',435]])for(const dir of [1,-1]){
    const c=course(line,dir),{st}=lex63Site(c),front=st.d-dir*u-4
    const b=trackSection(c,kit,front-1,front+9)
    try{
      b.group.updateMatrixWorld(true)
      for(const side of [-1,1]){
        const {d,x,height}=exterior(c,front,side,0,-.26,1)
        const lens=b.coord(d,x,height),nose=b.coord(front,x*.24,1.8)
        const ray=new Raycaster(lens,nose.clone().sub(lens).normalize(),0,lens.distanceTo(nose))
        const hit=ray.intersectObjects(b.group.children.filter(o=>!o.material.transparent))[0]
        assert.ok(!hit,line+' '+dir+' camera blocked by '+hit?.object.material.name)
      }
    }finally{b.dispose()}
  }
})
