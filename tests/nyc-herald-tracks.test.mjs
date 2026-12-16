import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackSection} from '../src/scene/way.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {close} from './atlas-station.mjs'

for(const service of ['B','D','F','FX','M','N','Q','R','W'])for(const dir of [-1,1]){
  test(service+'/'+dir+' • switchwork from 34 St toward 42 St',t=>{
    const c=course(service,dir),bmt='NQRW'.includes(service)
    const id=bmt?'R17':'D17'
    const station=c.scenery.find(st=>st.nyc?.id===id),{a,z}=section(station)
    const next=section(c.scenery.find(st=>st.nyc?.id===(bmt?'R16':'D16')))
    const center=(a+z)/2,north=d=>(center-d)*dir,chain=u=>center-u*dir
    const points=stationPoints(c).filter(q=>q.id===id)
    const target=bmt?[[0,'both',199.24],[2,'both',199.24],[1,'east',256.17]]:
      [[1,'both',159.695],[0,'east',228.86],[2,'west',228.82],[1,'both',297.59],
        [0,'west',380.815],[2,'east',380.975]]
    assert.equal(points.length,target.length)
    const start=north(dir>0?a:z),end=north(dir>0?next.z:next.a)
    for(const [i,p] of points.entries()){
      const [pair,hand,offset]=target[i]
      assert.equal(p.pair,pair)
      assert.equal(p.single??'both',hand)
      close(north((p.a+p.z)/2),offset)
      if(p.single){
        const dest=dir<0?3-p.j:p.i
        assert.equal(dest,pair+(hand==='east'?1:0))
      }
      assert.ok(north(p.a)>start&&north(p.a)<end&&north(p.z)>start&&north(p.z)<end)
    }
    const kit=process.env.ATLAS_RAYS?mockKit(t):undefined
    let prev
    const running=(d,row)=>{
      const at=points.filter(p=>p.a<=d&&p.z>=d)
      const roads=[...row]
      for(const p of at){
        const f=pointProgress(p,d),a=row[p.i],b=row[p.j]
        roads.push(a+(b-a)*f)
        if(!p.single)roads.push(b+(a-b)*f)
      }
      return roads
    }
    for(let u=start+.014;u<end;u+=.41){
      const d=chain(u),row=trackOffsets(c,d)
      assert.equal(row.length,4)
      const other=oppositeOffset(c,d)
      assert.ok(Math.abs(other-oppositeOffset(c,d-1))<.18,'return track at '+u)
      const all=running(d,row)
      for(const x of [0,other])assert.ok(all.some(v=>Math.abs(v-x)<.002),service+' off rail at '+u)
      if(prev){
        for(const [i,x] of [...row,other].entries())assert.ok(Math.abs(prev[i]-x)<.119,'jump at '+u)
      }
      prev=[...row,other]
    }
    if(!kit)return
    const first=Math.min(...points.map(q=>q.a)),last=Math.max(...points.map(q=>q.z))
    const rail=trackSection(c,kit,first-1,last+1)
    try{
      rail.group.updateMatrixWorld(true)
      const chrome=rail.group.children.filter(m=>m.material.name==='chrome')
      for(const p of points)for(const t of [.08,.32,.51,.72,.946]){
        const d=p.a+t*(p.z-p.a)
        const row=trackOffsets(c,d),f=pointProgress(p,d)
        const x=row[p.i],z=row[p.j]
        const terms=p.single?[x+(z-x)*f]:[x+(z-x)*f,z+(x-z)*f]
        for(const center of terms)for(const k of [-1,1]){
          const from=rail.coord(d,center+k*(c.line.train.gauge+.068)/2,.304)
          const ray=new Raycaster(from,new Vector3(0,-1,0),0,.347)
          assert.ok(ray.intersectObjects(chrome)[0],id+' pair '+p.pair+' rail at '+north(d))
        }
      }
    }finally{rail.dispose()}
  })
}
