import assert from 'node:assert/strict'
import test from 'node:test'
import {course} from './nyc-render-helpers.mjs'
import {section} from '../src/union.ts'
import {followCourse,curveGrid} from '../src/scene/hub-curve.ts'
import {position,local,roomFrame} from '../src/scene/hub-plan.ts'
import {hubWalk} from '../src/scene/hub-walk.ts'

for(const route of ['4','6'])for(const dir of [1,-1])test('Brooklyn Bridge platform arc follows '+route+' dir '+dir,t=>{
  const c=course(route,dir),st=c.stations.find(q=>q.nyc.id==='640')
  const {a,z,rails,site}=section(st)
  const axis=followCourse({...roomFrame(1.228,-27.355,0,dir>0?Math.PI-.046:-.046),
    d:(a+z)/2,x:(Math.min(...rails)+Math.max(...rails))/2},c,a,z)
  const main={axis,batch:{course:c},st}
  const {frame,view}=curveGrid(main)
  let widest=0,maxError=0
  for(let d=a+.31;d<z;d+=1.419){
    const at=frame(axis,d)
    const track=c.frame(d)
    assert.ok(Math.hypot(at.x-track.x,at.z-track.z)<.0001)
    for(const x of [-9.247,0,8.612,40.711,60.221]){
      const height=.735
      const pos=position(axis,d,x,height)
      const q=local(axis,pos)
      maxError=Math.max(maxError,Math.hypot(q.d-d,q.x-x,q.height-height))
      const eye=view(d,x,height),target=c.place(d,x,site.floor+height)
      widest=Math.max(widest,Math.abs(axis.curve.project(d,0).x))
      assert.ok(Math.hypot(eye.x-target.x,eye.y-target.y,eye.z-target.z)<.008)
      assert.ok(Math.hypot(eye.dx-target.dx,eye.dz-target.dz)<.0001)
    }
  }
  t.diagnostic('arc departure '+widest.toFixed(3)+'m. inverse error '+maxError.toFixed(7)+'m')
  assert.ok(widest>4)
  assert.ok(maxError<.00008)
  const state={main,lines:new Map(),rooms:[{axis,a,z,l:-21,r:21}],blocks:[]}
  const p=hubWalk(state,a+.7,8.414,0,z-a-1.4,-1.341,0)
  assert.ok(Math.hypot(p.d-(z-.7),p.x-7.073)<.0001)
})
