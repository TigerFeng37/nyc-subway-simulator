import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {parallelRuns} from '../src/nyc-passing.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {c3,c4,c6,join,lowerGap,lowerHeight} from '../src/nyc-bedford-park.ts'

const mark=(c,id='D03')=>c.scenery.find(st=>st.nyc.id===id).d
for(const dir of [1,-1]){
  test('Bedford Park · B turns off C6 and D follows the same outside local · '+dir,()=>{
    const b=course('B',dir),d=course('D',dir)
    const a=mark(b),z=mark(d)
    const near=parallelRuns(d).find(q=>q.route==='B'&&q.marks.some(m=>m.id==='D03'))
    assert.ok(Math.abs(((dir>0?near.end:near.start)-z)*dir-c6.a)<.001)
    const mid=(c6.a+c6.z)/2
    assert.ok(dir*(d.frame(z+dir*mid).yaw-b.frame(a+dir*mid).yaw)>.12)
    for(let s=0;s<=(mark(b,'D04')-a)*dir;s+=.5){
      const p=a+s*dir,q=z+s*dir,x=trackOffsets(b,p),y=trackOffsets(d,q)
      assert.equal(x.length,s>c6.z&&s<join?2:3)
      assert.equal(x.length,y.length)
      assert.equal(y[0],0)
      assert.ok(Math.abs(x[0]+y[1]*(1-pointProgress(c6,s)))<1e-6)
      for(let i=0;i<x.length;i++){
        assert.ok(Math.abs(x[i]-x[0]-y[i])<1e-6)
        assert.equal(railElevation(b,p,i),railElevation(d,q,i))
      }
      assert.equal(oppositeOffset(b,p),x.at(-1))
      assert.equal(oppositeOffset(d,q),y.at(-1))
      if(s>join)assert.equal(railElevation(d,q,1),lowerHeight(s))
    }
    for(const west of [true,false]){
      for(let s=341;s<join;s+=.5)if(Math.abs(lowerGap(s,west))<1)
        assert.ok(lowerHeight(s)<-5.5)
    }
  })

  for(const route of ['B','D'])test('Bedford Park · gauge and clearance on all four leads and below the locals · '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t),origin=mark(c),s=d=>(d-origin)*dir
    const points=stationPoints(c).filter(p=>p.id==='D03')
    assert.equal(points.length,2)
    assert.ok(!crossovers(c).some(q=>q.before.nyc.id==='D03'||q.after.nyc.id==='D03'))
    const samples=process.env.ATLAS_RAYS?[95,109,115,124,132,136,140,148,153,160,166,170,181,192,
      195,200,222,255,281,320,341,346,350,360,365,370,374,379,390,398,403,408,444,450,470,510,562,584,588,613,764]:
      [124,147,163,193,255,347,365,391,403,510,588]
    for(const u of samples){
      const d=origin+dir*u
      const row=v=>trackOffsets(c,v,c.nearestScenery(d),d)
      inspect(c,kit,d,(contact,b)=>{
        const path=(label,shift,height=()=>0)=>contact((v,x,y)=>b.coord(v,x+shift(v),y+height(s(v))),label)
        path('player',()=>0)
        path('local',v=>row(v)[0])
        path('opposing local',v=>oppositeOffset(c,v))
        if(u<c6.a||u>join)path('middle',v=>row(v)[1],lowerHeight)
        if(u>c6.a&&u<c6.z)for(const p of points)
          path('C6 '+p.pair,v=>row(v)[p.i]+(row(v)[p.j]-row(v)[p.i])*pointProgress(p,v))
        for(const side of [-1,1]){
          const west=dir===side
          if(u>(west?c3:c4)&&u<join)
            path(west?'C3':'C4',v=>row(v).at(side>0?0:-1)+side*lowerGap(s(v),west),lowerHeight)
        }
      })
    }
  })
}
