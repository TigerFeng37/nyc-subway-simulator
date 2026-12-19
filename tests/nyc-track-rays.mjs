import {isRailSurface} from './nyc-render-helpers.mjs'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {trackSection} from '../src/scene/way.ts'

// Follow a short section of the actual streamed roadbed. Both running
// surfaces must carry the gauge and the car body needs a clear path.
export function inspect(c,kit,d,fn,halfWidth=1.516,roof=4.191){
  const b=trackSection(c,kit,d-4,d+4)
  try{
    b.group.updateMatrixWorld(true)
    const objects=b.group.children.filter(m=>!m.material.transparent)
    const surfaces=objects.filter(isRailSurface)
    const line=c.line.code+' '+c.dir+' at '+d+' '
    function contact(at,label,clear=true){
      for(const k of [-1,1]){
        const p=at(d,k*(c.line.train.gauge+.068)/2,.251)
        assert.ok(new Raycaster(p,new Vector3(0,-1,0),0,.323).intersectObjects(surfaces).length,
          line+label+' rail head '+k)
        if(!clear)continue
        for(const h of [.294,2.76,roof]){
          const u=at(d-3.702,k*halfWidth,h),step=at(d+3.702,k*halfWidth,h).sub(u)
          const hit=new Raycaster(u,step.clone().normalize(),0,step.length()).intersectObjects(objects)[0]
          assert.ok(!hit,line+label+' blocked by '+hit?.object.material.name+' at '+h+' / '+k)
        }
      }
    }
    fn(contact,b)
  }finally{b.dispose()}
}
