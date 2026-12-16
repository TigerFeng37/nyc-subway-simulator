import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {junctionAt} from '../src/nyc-junctions.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'

test('Chambers to Franklin, the V1/V2 and V3/V4 scissors sit between two eastward leads',t=>{
  const kit=mockKit(t)
  for(const route of ['1','2','3'])for(const dir of [1,-1]){
    const c=course(route,dir)
    const st=c.scenery.find(s=>s.nyc.id==='137')
    const points=stationPoints(c).filter(p=>p.id==='137')
    const label=route+' '+dir
    assert.deepEqual(points.map(p=>[p.pair,p.single]),[[1,'east'],[0,undefined],[2,undefined],[1,'east']])
    const at=n=>st.d-dir*n
    const plan=section(st)
    for(let n=-79.5;n<=79.5;n+=1.5)assert.deepEqual(trackOffsets(c,at(n)),plan.rails,label)
    for(let n=79.5;n<=245;n+=.5){
      const d=at(n),rails=trackOffsets(c,d)
      assert.ok(Math.abs(oppositeOffset(c,d+1)-oppositeOffset(c,d))<.18,label+' at '+n)
      assert.equal(rails.length,4)
      for(let i=0;i<3;i++){
        const pitch=rails[i]-rails[i+1]
        assert.ok(pitch>=3.85999,label)
        if(i===1||n>=142.11)assert.ok(pitch<3.86001,label)
      }
    }
    for(const p of points){
      const {a,z,i,j,pair,single}=p
      const index=road=>dir<0?3-road:road
      if(single){
        assert.equal(index(dir<0?i:j),1)
        assert.equal(index(dir<0?j:i),2)
      }
      assert.equal(Math.min(index(i),index(j)),pair)
      for(const d of [a,(a+z)/2,z]){
        assert.equal(c.nearestScenery(d),st,label)
        assert.equal(junctionAt(c,d).length,0,label)
      }
      const d=a+(z-a)*.39
      const rails=trackOffsets(c,d),v=pointProgress(p,d)
      const branch=(u,w)=>rails[u]*(1-v)+rails[w]*v
      const b=trackSection(c,kit,d-3,d+3)
      try{
        b.group.updateMatrixWorld(true)
        const meshes=b.group.children.filter(m=>!m.material.transparent)
        const heads=meshes.filter(m=>m.material.name==='chrome')
        for(const s of [-1,1]){
          for(const x of [...rails,branch(i,j),...single?[]:[branch(j,i)]]){
            const eye=b.coord(d,x+s*(c.line.train.gauge+.068)/2,.31)
            const ray=new Raycaster(eye,new Vector3(0,-1,0),0,.362)
            assert.ok(ray.intersectObjects(heads).length,label+' missing rail '+x)
          }
          for(let k=0;k<4;k++){
            const end=q=>b.coord(q,trackOffsets(c,q)[k]+s*1.32,2.45)
            const start=end(d-2.9),vec=end(d+2.9).sub(start)
            const hit=new Raycaster(start,vec.clone().normalize(),0,vec.length()).intersectObjects(meshes)[0]
            assert.ok(!hit,label+' road '+k+' hits '+hit?.object.material.name)
          }
        }
      }finally{b.dispose()}
    }
  }
})
