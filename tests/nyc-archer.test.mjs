import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {ArcherEnd} from '../src/nyc-archer.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {serviceLevel} from '../src/nyc-stacks.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {mix} from '../src/lines.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {coord} from '../src/scene/geometry.ts'

const lines=['E','J','Z'],directions=[1,-1]
const close=(x,y,tolerance=.0001)=>assert.ok(Math.abs(x-y)<tolerance,x+' != '+y)
const station=(c,id)=>c.stations.find(st=>st.nyc.id===id)

test('D931/933 above J331/333, one scissors per deck east of Sutphin',t=>{
  const kit=mockKit(t)
  for(const line of lines)for(const dir of directions){
    const c=course(line,dir),sutphin=station(c,'G06'),center=station(c,'G05')
    const points=stationPoints(c).filter(p=>p.id==='G05'||p.id==='G06')
    assert.equal(points.length,1)
    const [point]=points
    assert.equal(point.id,'G06')
    assert.equal(point.single,undefined)
    close((sutphin.d-(dir>0?point.z:point.a))*dir,226.75)
    close((sutphin.d-(dir>0?point.a:point.z))*dir,260.7)
    assert.equal(terminalPlan(c).ends.find(q=>q.st===center).crossings.length,0)
    let prev
    for(let u=sutphin.half;u<Math.abs(center.d-sutphin.d);u+=.5){
      const d=sutphin.d-dir*u,[x,y]=trackOffsets(c,d)
      close(x,0);close(y,oppositeOffset(c,d))
      if(prev!==undefined)assert.ok(Math.abs(y-prev)<.07)
      prev=y
      if(d>=point.a&&d<=point.z)close(-y,3.86)
    }
    for(const t of [.18,.5,.82])inspect(c,kit,mix(point.a,point.z,t),(contact,b)=>{
      const diagonal=(i,j)=>(d,x,h)=>{
        const row=trackOffsets(c,d)
        return b.coord(d,mix(row[i],row[j],pointProgress(point,d))+x,h)
      }
      contact(diagonal(0,1),'0 → 1')
      contact(diagonal(1,0),'1 → 0')
    })
  }
})

test('paired Archer frames turn south on the E and stay under 160 Street on the J/Z',()=>{
  for(const line of lines)for(const dir of directions){
    const c=course(line,dir),st=station(c,'G05'),end=c.archer
    const {platform}=serviceLevel(c,st)
    const second=new ArcherEnd(c,platform)
    const {edge,k}=end,top=line==='E'?end:second,lower=line==='E'?second:end
    close(top.length,709.82);close(lower.length,158.46)
    const f=c.frame(edge)
    const center=(route,s)=>{
      const d=edge+k*s,[x,y]=route.tracks(d)
      return coord(route.frame(d),(x+y)/2,0)
    }
    const start=center(end,0)
    close(start.distanceTo(center(second,0)),0)
    for(const route of [top,lower]){
      let prev=center(route,0)
      for(let s=1;s<=route.length;s++){
        const p=center(route,s)
        close(p.distanceTo(prev),1,.038)
        prev=p
        const d=edge+k*s,frame=route.frame(d)
        const [a,b]=route.tracks(d)
        assert.ok(a-b>=4.2)
        if(end===route){
          close(c.frame(d).yaw,frame.yaw)
          close(oppositeOffset(c,d),b)
          close(trackOffsets(c,d)[1],b)
        }
      }
      const p=center(route,route.length).sub(start)
      close(k*(p.x*f.dx+p.z*f.dz),route===top?124.59:158.43)
      close(k*(p.z*f.dx-p.x*f.dz),route===top?549.88:-2.79)
    }
    for(const s of [38,42,47])for(const u of [-6.945,-8.39]){
      const sill=r=>{
        const d=edge+k*r.station(s,u)
        return coord(r.frame(d),r.relative(d,u),1.085)
      }
      close(sill(top).distanceTo(sill(lower)),0)
    }
  }
})

test('both tail tracks carry the car envelope past the catwalk and around York College',t=>{
  const kit=mockKit(t)
  for(const line of ['E','J'])for(const dir of directions){
    const c=course(line,dir),{edge,k,length}=c.archer
    for(const s of [6,21,40,45,64,105,137,186,225,248,279,340,500,length-7]){
      if(s>length-4)continue
      inspect(c,kit,edge+k*s,(contact,b)=>{
        for(const i of [0,1])contact((d,x,h)=>b.coord(d,trackOffsets(c,d)[i]+x,h),line+' rail '+i)
      })
    }
  }
})
