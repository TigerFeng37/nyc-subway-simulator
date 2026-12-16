import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {headroom} from './hub-rays.mjs'
import {Station} from '../src/scene/station.ts'
import {trackSection} from '../src/scene/way.ts'
import {trackOffsets} from '../src/union.ts'
import {parallelRuns,parallelPosition} from '../src/nyc-passing.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {bergenLevel} from '../src/nyc-disused.ts'
import {branchLevel,junctionAt} from '../src/nyc-junctions.ts'

const close=(a,b,label)=>assert.ok(Math.abs(a-b)<.004,label+' '+a+' expected '+b)
const down=new Vector3(0,-1,0)

for(const dir of [1,-1])test('Center tracks climb through Carroll, direction '+dir,t=>{
  const kit=mockKit(t)
  for(const route of ['F','G','FX']){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='F21')
    const express=route==='FX'
    assert.equal(c.stations.includes(st),!express)
    const neighbors=parallelRuns(c).filter(p=>p.marks.some(q=>q.st===st))
    assert.ok(neighbors.length)
    const station=new Station(c,kit,st,{[c.line.code]:c.line},new Scene())
    try{
      const eye=headroom(station),height=station.batch.frame(st.d).y
      for(let u=-369;u<=94;u+=.75){
        const d=st.d+dir*u,drop=bergenLevel(u),axes=trackOffsets(c,d)
        const label=route+' '+dir+' north offset '+(-u)
        assert.equal(axes.length,4,label)
        assert.equal(railElevation(c,d,axes.indexOf(0)),0,label)
        assert.ok(Math.abs(c.grade(d))<.05,label)
        const y=i=>c.frame(d).y+railElevation(c,d,i)
        close(y(0),y(3),label)
        close(y(1),y(2),label)
        close(y(1)-y(0),drop,label)
        if(u<0){
          const ramps=junctionAt(c,d)
          assert.equal(ramps.length,2,label)
          for(const q of ramps)close(branchLevel(q,d),railElevation(c,d,q.index),label)
        }
        if(Math.abs(u)>st.half)continue
        close(y(0),height,label)
        close(station.batch.frame(d).y,height,label)
        for(const p of neighbors)close(parallelPosition(c,p,d).y,express?height:height+drop,label)
        if(eye&&u%3===0)for(const [i,rail] of axes.entries())for(const w of [-1.485,0,1.485]){
          for(const h of [1.196,2.568,4.299]){
            const point=d=>{
              const p=c.place(d,rail+w,h+railElevation(c,d,i))
              return new Vector3(p.x,p.y,p.z)
            }
            eye(point(d),point(d+3*dir),label+' road '+i)
          }
        }
      }
      close(bergenLevel(-94.65),-2.64,route)
      assert.equal(bergenLevel(0),0)
      for(const u of [-331,-196,-137,-95.4,-93.8,-71,-45,-14,12,82]){
        const d=st.d+dir*u,b=trackSection(c,kit,d-1.55,d+1.55)
        try{
          b.group.updateMatrixWorld(true)
          const solids=b.group.children.filter(q=>!q.material.transparent)
          const chrome=solids.filter(q=>q.material.name==='chrome')
          for(const [i,x] of trackOffsets(c,d).entries())for(const s of [-1,1]){
            const y=railElevation(c,d,i),label=route+' '+dir+' rail '+i+' at '+u
            const top=b.coord(d,x+s*(c.line.train.gauge+.068)/2,y+.38)
            const rail=new Raycaster(top,down,0,.452).intersectObjects(chrome)[0]
            assert.ok(rail,label+' missing')
            assert.ok(Math.abs(rail.distance-.38)<.027,label+' off grade')
            const roof=t=>b.coord(t,x+s*1.38,4.126+railElevation(c,t,i))
            const from=roof(d-1.34),vec=roof(d+1.34).sub(from)
            const hit=new Raycaster(from,vec.clone().normalize(),0,vec.length()).intersectObjects(solids)[0]
            assert.ok(!hit,label+' obstructed by '+hit?.object.material.name)
          }
        }finally{b.dispose()}
      }
    }finally{station.dispose()}
  }
})
