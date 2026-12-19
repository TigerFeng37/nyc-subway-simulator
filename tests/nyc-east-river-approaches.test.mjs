import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {citySpans} from '../src/nyc-land.ts'
import {trackOffsets,section} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {suspension} from '../src/scene/nyc-bridge-suspension.ts'
import {approachFrame,approachLength,eastRiverApproaches} from '../src/scene/nyc-bridge-approach.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const down=new Vector3(0,-1,0)
for(const route of 'BDNQJMZ')for(const dir of [-1,1]){
  test(route+' '+dir+' highway approaches join the deck, clear the tracks and carry the traffic',t=>{
    const c=course(route,dir),[p]=citySpans(c),q=suspension(c,p)
    const b=new Batch(c,mockKit(t))
    t.after(()=>b.dispose())
    eastRiverApproaches(b,p)
    b.finish()
    b.group.updateMatrixWorld(true)
    const roads=b.group.children.filter(o=>o.material.name==='base')
    for(const sign of [-1,1]){
      const end=sign<0?p.from:p.to,st=c.nearestScenery(end)
      const mark=st.nyc.id
      for(const side of q.man?[-1,0,1]:[-1,1]){
        const offset=q.x+side*(q.man?10.92:11.235)
        const h=q.man?side?5.931:.07:-.112,w=q.man?side?8.472:11.59:13.41
        const at=u=>approachFrame(c,p,end+sign*u,offset,h)
        const join=at(0),survey=c.place(end,offset,h)
        for(const key of ['x','y','z','yaw','pitch'])assert.ok(Math.abs(join[key]-survey[key])<1e-6,mark+' '+key)
        for(const u of [.17,38,161,281,approachLength]){
          for(const x of [-.33,.33]){
            const f=approachFrame(c,p,end+sign*u,offset+w*x,h)
            const ray=new Raycaster(new Vector3(f.x,f.y+.2,f.z),down,0,.25)
            const hit=ray.intersectObjects(roads)[0]
            assert.ok(hit&&Math.abs(hit.distance-.2)<.015,[mark,u,side,x,hit?.distance].join(' '))
          }
        }
        // Check the horizontal separation from each outer rail whenever
        // a roadway is too low to pass above the entire tunnel lining.
        for(let u=0;u<=approachLength;u+=3){
          const f=at(u)
          let d=end+sign*u
          for(let j=0;j<3;j++){
            const r=c.frame(d)
            d+=(f.x-r.x)*r.dx+(f.z-r.z)*r.dz
          }
          const r=c.frame(d),x=(f.z-r.z)*r.dx-(f.x-r.x)*r.dz
          const rails=trackOffsets(c,d)
          const clear=Math.max(x-rails[0],rails.at(-1)-x)-w/2
          assert.ok(clear>=2.45||f.y-r.y>5.45,[mark,u,side,clear,f.y-r.y].join(' '))
          if(mark==='M16'&&Math.abs(d-st.d)<=st.half){
            const {left,right}=section(st)
            assert.ok(x-w/2>right||x+w/2<left,'Marcy platform')
          }
        }
      }
    }
  })
}
