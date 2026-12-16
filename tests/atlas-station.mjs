import assert from 'node:assert/strict'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks,section} from '../src/union.ts'
import {Station} from '../src/scene/station.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {sharedPlan} from '../src/scene/atlas-sas-layout.ts'
import {deepPlan} from '../src/scene/atlas-deep-layout.ts'

export function fixture(t,id,route,dir){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const key of ['ad0','ad1','ad2','ad3','column','bed','cement','liner','sleeper','tile','grime','granite','stone','porcelain']){
    kit.set(key,new T.MeshStandardMaterial())
  }
  const {line}=unionJourney(route,dir,false,true)
  const course=new Course(line,dir,unionTracks(line))
  const stop=course.stations.find(st=>st.nyc?.id===id)
  const station=new Station(course,kit,stop,{[line.code]:line},new T.Scene())
  const {nyc,batch,steps}=station,plan=section(stop)
  batch.group.updateMatrixWorld(true)
  steps.group.updateMatrixWorld(true)
  const keys=new Set()
  batch.group.traverse(m=>{if(m.material)keys.add(m.material.name)})
  t.after(()=>{
    station.dispose()
    for(const k of keys)if(/^atlas-(roosevelt|sas|lexington|deep)/.test(k))assert.ok(!kit.has(k),'leak '+k)
    kit.dispose()
    delete globalThis.document
    delete globalThis.Path2D
  })
  return {course,stop,batch,steps,nyc,plan,keys,f:plan.site.floor,layout:deepPlan(batch)??sharedPlan(batch)}
}

export const close=(a,b,why)=>assert.ok(Math.abs(a-b)<.003,(why??'distance')+' '+a+' expected '+b)
export function traverse({batch,nyc,f},q,rise=q.rise){
  const dir=q.ascent,foot=dir>0?q.a:q.z,head=dir>0?q.z:q.a
  const x=(q.l+q.r)/2+(q.r-q.l>2.85?.508:0)
  const run=q.z-q.a
  const platform=foot-.361*dir,landing=head+.839*dir
  const delta=(landing-platform)/29
  let p={d:platform,x,height:0}
  // Sweep a passenger-height ray along the entire ascent. The ceiling
  // cut, the header and any name panels must remain above the eye.
  for(let j=1;j<=29;j++){
    const old=p
    p=nyc.walk(old.d,old.x,delta,0,old.height)
    close(p.d,old.d+delta,'blocked step '+j+' at '+foot)
    const eye=batch.coord(old.d,x,f+old.height+1.612)
    const target=batch.coord(p.d,x,f+p.height+1.612)
    const to=target.sub(eye),length=to.length()
    const hit=new T.Raycaster(eye,to.normalize(),0,length).intersectObject(batch.group)[0]
    assert.ok(!hit,'obstructed view '+hit?.object.material.name+' at '+j+' on '+foot)
  }
  close(p.height,rise)
  const back=nyc.walk(p.d,p.x,platform-landing,0,p.height)
  close(back.d,platform,'blocked return to platform')
  close(back.height,0)
  const middle=nyc.walk(platform,x,dir*(run*.5+.361),0)
  close(middle.height,rise*.5)
  const side=nyc.walk(middle.d,x,0,3,middle.height)
  assert.ok(side.x<=q.r-.309,'walked through side handrail')
  if(q.motor){
    const moved=nyc.walk(middle.d,x,0,0,middle.height,.4)
    close(moved.d-middle.d,.43*.4*dir*q.motor)
    assert.equal(Math.sign(moved.height-middle.height),q.motor)
  }
  return p
}

