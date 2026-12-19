import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {parallelPosition,parallelRuns} from '../src/nyc-passing.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {columbus,columbusLead,columbusX,divide,heel,toes} from '../src/nyc-columbus-fork.ts'

const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
const error=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

for(const dir of [1,-1])for(const route of ['A','A2','B','C','D']){
  test('Columbus Circle to '+(['B','D'].includes(route)?'Seventh':'Eighth')+' Avenue '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t),p=columbus(c),at=s=>p.d+s*dir
    assert.ok(!junctionPlan(c).arms.some(q=>q.key==='A24/D14'))
    const local=route==='B'||route==='C'
    const road=south=>local?south?'A1':'A2':south?'A3':'A4'
    const axis=(s,r)=>p.sixth?columbusLead(p,s,r):columbusX(p,s,r)
    const player=s=>axis(s,road(dir>0))
    const next=c.scenery.find(st=>st.nyc.id===(p.sixth?'D14':'A25'))
    const runs=parallelRuns(c).filter(q=>q.marks.some(m=>m.id==='A24'))
    assert.ok(runs.some(q=>q.route===(local?'A':'C')))
    for(let s=98;s<=p.end;s++){
      const d=at(s),other=oppositeOffset(c,d)
      close(other,axis(s,road(false))-axis(s,road(true)))
      assert.ok(counterVisible(c,d))
      assert.ok(Math.abs(c.grade(d))<.05&&Math.abs(c.frame(d).yaw-c.frame(d-1).yaw)<.015)
      assert.ok(Math.abs(other-oppositeOffset(c,d-1))<.18)
      const row=trackOffsets(c,d)
      const counter=counterPlace(c,d)
      if(s>heel&&s<divide){
        assert.equal(row.length,6)
        const j=p.sixth?4:local?5:3
        close(row[j],other)
        close(error(counter,c.place(d,other,railElevation(c,d,j))),0)
        for(const run of runs)if(d>run.start&&d<run.end){
          const i=run.route==='A'?2:run.route==='C'?0:1
          const expected=c.place(d,row[i],railElevation(c,d,i))
          close(error(expected,parallelPosition(c,run,d)),0)
        }
      }
      if(p.sixth&&s>=506)close(error(counter,c.place(d,0,-dir*5.7)),0)
    }
    if(p.sixth){
      const rails=trackOffsets(c,next.d)
      assert.equal(rails.length,2)
      close(rails[0]-rails[1],9.244)
      close(rails[dir>0?0:1],0)
      close(error(counterPlace(c,next.d),c.place(next.d,0,-dir*5.7)),0)
    }
    for(const s of [125,158,194,199,275,314,355,377,448,503,...(p.sixth?[602,665,679]:[])]){
      const d=at(s)
      inspect(c,kit,d,(contact,b)=>{
        const delta=u=>counterPlace(c,u).y-c.frame(u).y
        contact((u,x,h)=>b.coord(u,x,h),'player')
        contact((u,x,h)=>b.coord(u,x+oppositeOffset(c,u),h+delta(u)),'return')
        if(s<heel)for(const r of Object.keys(toes)){
          const lead=u=>(u-p.d)*dir
          contact((u,x,h)=>b.coord(u,x+dir*(columbusLead(p,lead(u),r)-player(lead(u))),h),r)
        }
        if(s>heel)for(const i of trackOffsets(c,d).keys()){
          contact((u,x,h)=>b.coord(u,trackOffsets(c,u,undefined,d)[i]+x,h+railElevation(c,u,i,d)),'road '+i)
        }
      })
    }
  })
}
