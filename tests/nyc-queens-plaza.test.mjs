import assert from 'node:assert/strict'
import test from 'node:test'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {parallelRuns,parallelPosition} from '../src/nyc-passing.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {tubeSections} from '../src/nyc-tubes.ts'
import {queensPlaza,plazaHeight,plazaOffset,gd1,gd2,s273} from '../src/nyc-queens-plaza.ts'

const routes=['E','R','F','FX']
const close=(x,y,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

test('both directions share the Queens Plaza approach up to the separate 60th and 53rd Street passages',()=>{
  const runs=routes.flatMap(route=>[1,-1].map(dir=>{
    const c=course(route,dir),p=queensPlaza(c)
    const base=c.place(p.d,plazaOffset(p,0,'D3'))
    return {c,p,base}
  }))
  for(let s=95;s<298;s+=.5){
    let expected
    const f=runs[0].c.frame(runs[0].p.d+s)
    for(const {c,p,base} of runs){
      const d=p.d+s*c.dir,x=trackOffsets(c,d)
      assert.equal(x.length,s<163?4:s<286?5:6)
      const row=x.map((u,i)=>{
        const v=c.place(d,u,railElevation(c,d,i))
        const axis=(v.z-base.z)*f.dx-(v.x-base.x)*f.dz
        return [axis,v.y,c.dir*(u-x.at(c.dir>0?0:-1))]
      })
      if(c.dir<0)row.reverse()
      expected??=row
      row.forEach(([axis,y,offset],i)=>{
        // Match exact spacings and the world alignment across the full
        // box using the Manhattan-bound express tangent at each sample.
        close(offset,expected[i][2])
        close(axis,expected[i][0],.12)
        close(y,expected[i][1],.001)
      })
    }
  }
})

for(const route of routes)for(const dir of [1,-1])test('Queens Plaza switchwork, trains and tunnel handoff '+route+' '+dir,t=>{
  const c=course(route,dir),p=queensPlaza(c),kit=mockKit(t)
  const at=s=>p.d+dir*s
  const local=route==='R'
  const arms=junctionPlan(c).arms
  assert.ok(!arms.some(q=>q.key==='G21/F09'||q.key==='G21/R11'))
  if(!local)assert.ok(arms.some(q=>q.key==='F11/F12'))
  const tube=tubeSections(c).find(q=>q.key===(local?'G21/R11':'F09/F11'))
  const mouth=dir>0?tube.from:tube.to
  if(local)close((mouth-p.d)*dir,1523)
  close(oppositeOffset(c,mouth),local?-9.34:-9.16)
  const runs=parallelRuns(c).filter(q=>q.marks.some(m=>m.id==='G21'))
  assert.deepEqual(runs.map(q=>q.route).sort(),local?['E','F']:['R'])
  const other=local?dir>0?'GD2':'GD1':dir>0?'D4':'D3'
  const beside=local?dir>0?'D3':'D4':dir>0?'GD1':'GD2'
  for(let s=95;s<=(local?1523:690);s++){
    const d=at(s),x=trackOffsets(c,d)
    assert.ok(Math.abs(c.grade(d))<.05&&Math.abs(c.frame(d).yaw-c.frame(d-1).yaw)<.015)
    assert.ok(Math.abs(oppositeOffset(c,d)-oppositeOffset(c,d-dir))<.18)
    assert.ok(x.every((v,i)=>!i||x[i-1]-v>3.1))
    if(s>=298)assert.equal(x.length,local||s>=484?2:4)
    if(s>=534)continue
    const position=r=>c.place(d,plazaOffset(p,s,r),plazaHeight(p,s,r))
    close(distance(counterPlace(c,d),position(other)),0)
    for(const q of runs)if(d>q.start&&d<q.end)close(distance(parallelPosition(c,q,d),position(beside)),0)
  }
  close(gd2.a,101.86)
  close(gd1.a,213.64)
  close(plazaHeight(p,316,'D2')-plazaHeight(p,316,'GD2'),5.7)
  close(plazaHeight(p,480,'D1')-plazaHeight(p,480,'D3'),5.9)
  for(const s of [110,134,152,176,202,224,248,275,291,305,396,479,527,537]){
    inspect(c,kit,at(s),(contact,b)=>{
      const axis=(r,u)=>plazaOffset(p,u,r)
      for(const r of ['D1','D3','D4','D2','GD1','GD2']){
        const gd=r.startsWith('G')
        if(gd&&s<(r==='GD1'?gd1.a:gd2.a)||s>298&&gd!==local||s>484&&(r==='D1'||r==='D2'))continue
        contact((d,x,h)=>{
          const u=(d-p.d)*dir
          return b.coord(d,x+axis(r,u),h+plazaHeight(p,u,r))
        },r)
      }
      for(const [i,q] of s273.entries())if(q.a<s&&s<q.z)contact((d,x,h)=>{
        const u=(d-p.d)*dir,v=pointProgress(q,u)
        return b.coord(d,x+(1-v)*axis(i?'D1':'D3',u)+v*axis(i?'D3':'D1',u),h+plazaHeight(p,u,'D1'))
      },'S273')
    })
  }
})
