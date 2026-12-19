import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {close} from './atlas-station.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {trackOffsets} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'

for(const route of ['7','7X'])for(const dir of [1,-1])
  test('74 Street turnout directions and Junction Boulevard centerline • '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t)
    const jackson=c.scenery.find(st=>st.nyc.id==='710')
    const branches=stationPoints(c).filter(q=>q.id==='710')
    const [running]=crossovers(c).filter(q=>q.after===jackson||q.before===jackson)
    assert.equal(branches.length,route==='7'?4:3)
    assert.equal(!!running,route==='7X')
    const records=branches.map(p=>[p,p.i,p.j])
    if(running){
      assert.deepEqual([running.first,running.last],dir>0?[1,0]:[0,1])
      records.push([running,running.first,running.last])
    }
    assert.deepEqual(records.map(([p,i,j])=>{
      const left=Math.round(dir*(jackson.d-(dir>0?p.z:p.a)))
      const right=Math.round(dir*(jackson.d-(dir>0?p.a:p.z)))
      return [left,right,...(dir>0?[j,i]:[2-i,2-j])]
    }).sort((a,b)=>a[0]-b[0]),[
      [-237,-175,1,2],[-170,-115,1,0],[103,169,2,1],[175,240,0,1]
    ])
    for(const id of ['706','707','708','709','710']){
      assert.equal(c.stations.some(q=>q.nyc.id===id),route==='7'||id==='707'||id==='710')
      const st=c.scenery.find(q=>q.nyc.id===id)
      assert.equal(trackOffsets(c,st.d).length,3)
      if(id!=='707'&&id!=='710')continue
      const center=d=>c.place(d,trackOffsets(c,d)[1])
      const ref=center(st.d)
      // Through M stays parallel to the avenue even while a local bends
      // out around the two islands, or the active train changes roads.
      for(let i=-265;i<=265;i++){
        const p=center(st.d+i)
        assert.ok(Math.abs((p.z-ref.z)*ref.dx-(p.x-ref.x)*ref.dz)<.31,id+' at '+i)
      }
    }
    if(!process.env.ATLAS_RAYS)return
    for(const [p,i,j] of records){
      for(const t of [.11,.498,.89]){
        const d=p.a+(p.z-p.a)*t,frame=trackSection(c,kit,d-3,d+3)
        try{
          frame.group.updateMatrixWorld(true)
          const surfaces=frame.group.children.filter(isRailSurface)
          const row=trackOffsets(c,d),f=pointProgress(p,d),x=row[i]+f*(row[j]-row[i])
          if(p===running)close(x,0)
          for(const center of [...row,x])for(const k of [-1,1]){
            const origin=frame.coord(d,center+k*(c.line.train.gauge+.068)/2,.312)
            const ray=new Raycaster(origin,new Vector3(0,-1,0),0,.357)
            assert.ok(ray.intersectObjects(surfaces)[0],'rail '+d+' / '+center)
          }
        }finally{frame.dispose()}
      }
    }
  })
