import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {archerCover,archerCut,archerFar,archerGate,archerMove,archerPoints,archerRoad,
  briarwood,briarwoodY,insideD,outsideD,runningD} from '../src/nyc-briarwood.ts'
import {trackSection} from '../src/scene/way.ts'

function close(x,y,error=.00001){assert.ok(Math.abs(x-y)<error,x+' != '+y)}
const routes=['E','F','FX']
test('Van Wyck has four platform roads and the Archer pair starts at the local forks',()=>{
  for(const route of routes)for(const dir of [-1,1]){
    const c=course(route,dir),q=briarwood(c)
    const st=c.nearestScenery(q.d)
    assert.equal(st.nyc.id,'F05')
    assert.equal(!!st.nyc.passing,route==='E')
    assert.equal(section(st).pattern,'STTTTS')
    const end=c.scenery.find(st=>st.nyc.id===(q.archer?'G07':'F04'))
    const limit=(q.d-end.d)*dir
    close(c.frame(q.d).y,briarwoodY(0,q.archer))
    close(c.frame(end.d).y,briarwoodY(limit,q.archer))
    for(let s=0;s<limit;s++){
      const d=q.d-dir*s
      // The physical profile is stored on a 2 m grid.
      close(c.frame(d).y,briarwoodY(s,q.archer),.001)
      assert.ok(Math.abs(c.grade(d))<.036)
      if(s>archerFar)continue
      close(oppositeOffset(c,d),-runningD(q,s)-runningD(q,s,true))
      const row=trackOffsets(c,d)
      assert.equal(row.length,q.archer&&s>=archerGate?2:4)
      if(s>archerCut){
        assert.ok(archerRoad(s)-insideD(s)>3.504)
        assert.ok(outsideD(s)-archerRoad(s)>3.846)
      }
    }
  }
  close(outsideD(archerGate),archerRoad(archerGate))
  close(archerMove(198.89,true),2.119)
  close(archerMove(241.82,false),6.936)
  close(archerMove(242.38,true),6.936)
  assert.ok(briarwoodY(archerCover,false)-briarwoodY(archerCover,true)>5.95)
})

test('both rail heads and the full train envelope clear each fork, open cut and portal',t=>{
  const kit=mockKit(t)
  for(const route of routes)for(const dir of [-1,1]){
    const c=course(route,dir),q=briarwood(c)
    for(const s of [160,193,199,205,215,226,236,241,248,253,257,264,307,392,409,414,446,467,474,538,574,626]){
      const d=q.d-dir*s,b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        const meshes=b.group.children.filter(m=>!m.material.transparent)
        const tops=meshes.filter(m=>m.material.name==='chrome')
        const label=route+' '+dir+' at '+s
        const floor=(u,lower)=>briarwoodY(u,lower)-briarwoodY(u,q.archer)
        const testRoad=(path,lower,name,clear=true)=>{
          const at=(u,x,y)=>b.coord(q.d-dir*u,path(u)-runningD(q,u)+x,floor(u,lower)+y)
          for(const k of [-1,1]){
            const p=at(s,k*(c.line.train.gauge+.068)/2,.24)
            const ray=new Raycaster(p,new Vector3(0,-1,0),0,.31)
            assert.ok(ray.intersectObjects(tops).length,label+' missing rail '+name+' '+k)
            if(!clear)continue
            for(const y of [.27,2.782,4.193]){
              const start=at(s-3.72,k*1.514,y),delta=at(s+3.72,k*1.514,y).sub(start)
              const hit=new Raycaster(start,delta.clone().normalize(),0,delta.length()).intersectObjects(meshes)[0]
              assert.ok(!hit,label+' '+name+' '+k+' h '+y+' blocked by '+hit?.object.material.name)
            }
          }
        }
        for(const k of [-1,1]){
          if(s<archerFar||!q.archer){
            testRoad(u=>k*insideD(u),false,'express '+k,s<archerFar-4||!q.archer)
            testRoad(u=>k*outsideD(u),false,'local '+k,s<archerFar-4||!q.archer)
          }
          if(s>=archerGate&&(s<archerFar||q.archer))
            testRoad(u=>k*archerRoad(u),true,'lower '+k,s<archerFar-4||q.archer)
          const up=k*dir<0,p=archerPoints[up?1:0]
          if(s>p.a&&s<p.z)testRoad(u=>k*archerMove(u,up),true,'transfer '+k)
        }
      }finally{b.dispose()}
    }
  }
})
