import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Raycaster,Vector3} from 'three'
import {headroom} from './hub-rays.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {churchAt,churchLevel,churchSouth,ditmasJoin,storageEnd} from '../src/nyc-church-yard.ts'
import {trackSection} from '../src/scene/way.ts'

const at=c=>c.stations.find(s=>s.nyc.id==='F27').d
const near=(u,v,d=.001)=>assert.ok(Math.abs(u-v)<d,u+' vs '+v)
const down=new Vector3(0,-1,0)
const lines=['F','FX','G']

function positions(ways,row,d){
  const branches=[...row]
  for(const q of ways)if(d>q.a&&d<q.z){
    const t=pointProgress(q,d)
    const join=(i,j)=>branches.push(row[i]+t*(row[j]-row[i]))
    join(q.i,q.j)
    if(!q.single)join(q.j,q.i)
  }
  return branches
}

for(const dir of [1,-1]){
  test('Church Av relay, revenue switches, portal and Ditmas merge, direction '+dir,()=>{
    const local=course('F',dir)
    for(const route of lines){
      const c=course(route,dir),origin=at(c),q=churchAt(c,origin+dir*139)
      const pts=stationPoints(c).filter(p=>p.id==='F27')
      assert.deepEqual(pts.map(p=>[p.pair,p.single]),[[1,undefined],[0,'east'],[0,'west'],[2,undefined]])
      assert.ok(!junctionPlan(c).arms.some(p=>p.key==='F27/F29'))
      assert.equal(c.stations.some(s=>s.nyc.id==='F29'),route!=='G')
      assert.ok(c.track.zones.some(([d])=>Math.abs((d-origin)*dir-451.31)<.01))
      if(route==='G')near(origin,dir>0?c.length:0)
      else for(const p of parallelRuns(c).filter(r=>r.marks.some(m=>m.id==='F27'))){
        near((dir>0?p.end-origin:origin-p.start),dir>0?344.92:277.91)
      }
      for(let s=93;s<=(route==='G'?474:890);s++){
        const d=origin+s*dir
        const row=trackOffsets(c,d),other=oppositeOffset(c,d)
        assert.equal(row.length,s<728.43?4:3)
        for(let i=1;i<row.length;i++)assert.ok(row[i-1]-row[i]>3.85)
        near(c.frame(d).y,local.frame(at(local)+s*dir).y)
        // Course.tunnel rounds to the nearest two-metre sample.
        if(Math.abs(s-451.31)>1)assert.equal(c.tunnel(d),s<451.31)
        assert.ok(Math.abs(c.grade(d))<.021)
        if(s<storageEnd){
          const y=v=>c.frame(v).y+churchLevel(q,v)
          assert.ok(Math.abs(y(d)-y(d-1))<.032)
        }
        assert.ok(Math.abs(c.frame(d).yaw-c.frame(d-1).yaw)<.014)
        assert.ok(Math.abs(oppositeOffset(c,d-1)-other)<.18)
        const rails=positions(pts,row,d)
        for(const x of [0,other])assert.ok(rails.some(p=>Math.abs(p-x)<.0001),route+' '+dir+' at '+s)
        if(s===100)near(other,route==='FX'?-3.86:-20.648)
        if(s===455)near(other,-11.58)
        if(s===801)near(other,-7.72)
      }
    }
  })

  test('Church Av cab clearance, moving car ends and running heads, direction '+dir,t=>{
    const kit=mockKit(t),full=process.env.ATLAS_RAYS
    for(const route of lines){
      const c=course(route,dir),origin=at(c),r=c.lengthOfCar/2
      const q=churchAt(c,origin+dir*130),gauge=(c.line.train.gauge+.068)/2
      const limit=route==='G'?470:891
      for(let s=80;s<limit;s+=81){
        const u=origin+s*dir,v=origin+dir*Math.min(s+81,limit)
        const a=Math.min(u,v),z=Math.max(u,v),b=trackSection(c,kit,a,z)
        try{
          b.group.updateMatrixWorld(true)
          const rail=b.group.children.filter(m=>m.material.name==='chrome')
          const solid=new Group()
          solid.children=b.group.children.filter(m=>!m.material.transparent)
          const check=headroom({batch:{group:solid},steps:{group:new Group()}})
          for(let d=a+1.08;d<z;d+=full?3.25:11.07){
            const x=churchSouth(q,d),road=trackOffsets(c,d)
            const label=route+' '+dir+' at '+x.toFixed(1)
            const contact=(offset,h=0)=>{
              for(const side of [-1,1]){
                const p=b.coord(d,offset+side*gauge,h+.32)
                const hit=new Raycaster(p,down,0,.378).intersectObjects(rail)[0]
                assert.ok(hit,label+' missing '+offset+' / '+h)
              }
            }
            contact(0)
            contact(oppositeOffset(c,d))
            if(x>164&&x<278)for(const i of [0,2])contact((road[i]+road[i+1])/2,churchLevel(q,d))
            if(x>350&&x<560)for(const k of [-3,-1,1,3])
              contact((road[1]+road[2])/2+k*1.93,churchLevel(q,d))
            if(x>ditmasJoin.a&&x<ditmasJoin.z)contact(road[1]+dir*3.86*(1-pointProgress(ditmasJoin,x)))
          }
          if(check)for(const k of [-1,1])for(const h of [.65,2.45,4.011]){
            const side=(d,z)=>b.coord(d,k*c.bodyEdge(d+z,z,k),h)
            const other=d=>b.coord(d,oppositeOffset(c,d)+k*1.487,h)
            for(let d=a;d<z;d+=2.7){
              const e=Math.min(z,d+2.7),label=route+' '+dir+' at '+churchSouth(q,d)
              check(other(d),other(e),label+' return')
              for(const u of [-r,0,r])check(side(d,u),side(e,u),label+' car end '+u)
            }
          }
        }finally{b.dispose()}
      }
    }
  })
}
