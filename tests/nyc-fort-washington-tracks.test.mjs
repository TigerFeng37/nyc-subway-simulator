import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {fortSections,overpass,washington,fortLevels,southOf168,northRelay} from '../src/nyc-fort-washington.ts'
import {junctionPlan,branchLevel} from '../src/nyc-junctions.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {trackSection} from '../src/scene/way.ts'

const down=new Vector3(0,-1,0)
function section(c,kit,d,verify){
  const b=trackSection(c,kit,d-3.62,d+3.62)
  try{
    b.group.updateMatrixWorld(true)
    const bodies=b.group.children.filter(m=>!m.material.transparent)
    const surfaces=bodies.filter(isRailSurface)
    const label=c.line.code+' '+c.dir+' d '+d
    function contact(x,h){
      for(const k of [-1,1]){
        const p=b.coord(d+.037,x+k*(c.line.train.gauge+.068)/2,h+.341)
        const hit=new Raycaster(p,down,0,.395).intersectObjects(surfaces)
        assert.ok(hit.length,label+' missing rail near '+[x,h,k])
      }
    }
    function clear(position){
      for(const k of [-1,1])for(const y of [1.931,4.209]){
        const at=d=>{
          const [x,h]=position(d)
          return b.coord(d,x+1.491*k,h+y)
        }
        const eye=at(d-3.42),run=at(d+3.42).sub(eye)
        const ray=new Raycaster(eye,run.clone().normalize(),0,run.length())
        const hit=ray.intersectObjects(bodies)[0]
        assert.ok(!hit,label+' blocked at '+[k,y]+' by '+hit?.object.material.name)
      }
    }
    verify(contact,clear)
  }finally{b.dispose()}
}
for(const route of ['A','A2','C'])for(const dir of [-1,1]){
  test('168 Street scissors and grade separation '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t),q=washington(c)
    const d=u=>q.st.d-u*dir
    const points=stationPoints(c).filter(p=>p.id==='A09')
    assert.deepEqual(points.map(p=>[p.end,p.pair]),q.local?[[-1,0],[1,2],[1,1]]:[[-1,0],[1,1],[1,2],[1,1]])
    if(q.local){
      const end=terminalPlan(c).ends.find(t=>t.id==='A09')
      assert.equal(end.buffers.length,0)
      assert.deepEqual(end.crossings.map(p=>({i:p.i,j:p.j,a:p.a,z:p.z})),
        [{i:1,j:2,a:Math.min(d(northRelay.near),d(northRelay.far)),z:Math.max(d(northRelay.near),d(northRelay.far))}])
    }
    const arms=junctionPlan(c).arms.filter(p=>p.stop===q.st)
    assert.equal(arms.length,2)
    for(const p of arms){
      assert.equal(p.kind,q.local?'lower':'upper')
      assert.equal(branchLevel(p,p.cut),q.local?-5.4:5.4)
    }
    for(const p of points){
      const m=(p.a+p.z)/2
      const rise=x=>p.near>300&&!q.local?branchLevel(arms[0],x):0
      const row=trackOffsets(c,m),x=(row[p.i]+row[p.j])/2
      section(c,kit,m,(contact,clear)=>{
        contact(x,rise(m))
        for(const i of [p.i,p.j]){
          contact(row[i],rise(m))
          clear(u=>[trackOffsets(c,u)[i],rise(u)])
        }
      })
    }
    const samples=q.local?[221.6,289.2,319,390,427]:[-157.6,-216.4,-296.1,-320,-340.5,-371,-389.7,-558,-1239,-1477]
    for(const u of samples){
      const m=d(u)
      assert.ok(fortLevels(q,southOf168(q,m)))
      const road=(d,i)=>[fortSections(q,d,trackOffsets(c,d))[i],q.local!==(i===1||i===2)?overpass(q,d):0]
      section(c,kit,m,(contact,clear)=>{
        for(let i=0;i<4;i++){
          contact(...road(m,i))
          clear(t=>road(t,i))
        }
      })
    }
    if(q.local)return
    let last
    for(let s=148;s<q.extent;s+=.7){
      const x=d(-s),row=fortSections(q,x,trackOffsets(c,x))
      assert.equal(row[0],0)
      assert.equal(row[3],oppositeOffset(c,x))
      if(s>=404&&s<1162){
        assert.equal(row[0],row[1])
        assert.equal(row[2],row[3])
      }
      if(last)assert.ok(row.every((v,i)=>Math.abs(v-last[i])<.097))
      last=row
      for(const a of [0,3])for(const i of [1,2])if(Math.abs(row[a]-row[i])<3.45)
        assert.ok(overpass(q,x)>5.35)
    }
  })
}
