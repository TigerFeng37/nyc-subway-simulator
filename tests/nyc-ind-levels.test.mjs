import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {serviceLevel} from '../src/nyc-stacks.ts'
import {section} from '../src/union.ts'
import {levelRuns} from '../src/nyc-passing.ts'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {Batch} from '../src/scene/geometry.ts'
import {tunnel} from '../src/scene/tunnels.ts'
import {Group,Vector3} from 'three'
import {archerPlace,archerStop} from '../src/nyc-archer-site.ts'
import {FloorTraffic} from '../src/scene/nyc-secondary.ts'

function walk(station,ray,a,z){
  const {batch,nyc,f}=station
  const pose=nyc.walk(a.d,a.x,z.d-a.d,z.x-a.x,a.height)
  const msg='at '+[a.d-station.stop.d,a.x,a.height].map(v=>v.toFixed(2))
  close(pose.d,z.d,'along '+msg)
  close(pose.x,z.x,'across '+msg)
  close(pose.height,z.height,'rise '+msg)
  const eye=p=>archerStop(station.stop.nyc.id)?
    new Vector3().copy(archerPlace(station.course,station.stop.d,p.d,p.x,f+p.height+1.668)):
    batch.coord(p.d,p.x,f+p.height+1.668)
  ray?.(eye(a),eye(z),msg)
  return pose
}

function wells(station,levels,ray){
  for(const {shafts} of levels.floors)for(const [i,a] of shafts.entries()){
    for(const b of shafts.slice(i+1)){
      const d=Math.min(a.z,b.z)-Math.max(a.a,b.a)
      const x=Math.min(a.r,b.r)-Math.max(a.l,b.l)
      assert.ok(d<.003||x<.003,'two wells occupy same floor area '+JSON.stringify([a,b]))
    }
  }
  for(const {from,to,dir,foot,o,heightAt,transverse} of levels.flights){
    const [l,r,a,z]=transverse?[o.a,o.z,o.l,o.r]:[o.l,o.r,o.a,o.z]
    const x=(l+r)/2+(r-l>2.85?.531:0)
    const pose=(u,height)=>transverse?{d:x,x:u,height}:{d:u,x,height}
    const start=foot-dir*.664,begin=pose(start,from),run=z-a+1.328
    let p=begin
    for(let i=1;i<=30;i++){
      const d=start+dir*run*i/30
      p=walk(station,ray,p,pose(d,i===30?to:heightAt(d)))
    }
    walk(station,undefined,p,begin)
    if(o.motor){
      const d=(a+z)/2,mid=pose(d,heightAt(d))
      const q=station.nyc.walk(mid.d,mid.x,0,0,mid.height,.4)
      close(transverse?q.x:q.d,d+.43*.4*o.ascent*o.motor,'tread')
    }
  }
}

function verify(station,ray){
  const {batch,stop,course,nyc}=station
  const {platform,track,edges}=serviceLevel(course,stop)
  for(const [st,y] of [[stop,0],[platform,track.y]]){
    if(!ray)break
    const {rails,a,z}=section(st)
    for(const r of rails)for(const x of [r-1.482,r,r+1.482]){
      const at=d=>batch.coord(d,x,y+4.299)
      for(let d=a-18;d<z+18;d+=5)ray(at(d),at(d+5),'train '+st.nyc.id+' '+r)
    }
  }
  const calls=levelRuns(course,stop)
  for(const edge of edges){
    const x=edge.x+edge.side*(edge.dir===course.dir?1:-1)*(stop.edge+.67)
    const run=calls.find(q=>q.level.x===edge.x)
    assert.equal(run.dir,edge.dir)
    assert.equal(run.marks[0].d,platform.d)
    assert.ok(edge.routes.includes(run.route),run.route)
    if(!run.marks[0].call)continue
    const choice=nyc.choice(platform.d+18,x,track.y)
    assert.equal(choice?.where,'track',JSON.stringify(edge))
    for(const route of edge.routes){
      const departure=edge.id==='G05'?1:edge.dir
      assert.ok(choice.trains.some(q=>q.route===route&&q.dir===departure),JSON.stringify([edge,choice]))
    }
  }
  return {platform,track}
}

for(const [id,routes] of [['A12',['A','C']],['D13',['B','D']]]){
  test(id+' 145 St, seven roads, bypass escalators and separated public mezzanines',t=>{
    for(const route of routes)for(const dir of [1,-1]){
      const st=fixture(t,id,route,dir)
      const {batch,plan,stop,nyc}=st
      const levels=stationLevels(batch)
      const ray=headroom(st)
      const {track,platform}=verify(st,ray)
      assert.equal(plan.rails.length+section(platform).rails.length,7)
      assert.equal(levels.floors.length,4)
      assert.equal(levels.flights.length,18)
      const upper=Math.max(0,track.y),lower=Math.min(0,track.y)
      const escalators=levels.flights.filter(q=>q.o.motor)
      assert.equal(escalators.length,2)
      const mid=(plan.rails[0]+plan.rails.at(-1))/2
      for(const q of escalators){
        close(q.from,lower)
        assert.ok(q.to>upper+3.9)
        const k=q.dir
        assert.ok(((q.o.l+q.o.r)/2-mid)*dir<0,'wrong island')
        const hall={height:q.to,x:mid-7.152,d:stop.d+74.439*k}
        walk(st,ray,hall,{...hall,x:mid+7.152})
        const beyond=nyc.walk(hall.d,mid,-k*84,0,hall.height)
        assert.ok((beyond.d-stop.d)*k>31,'entered closed middle mezzanine')
      }
      wells(st,levels,ray)
    }
  })
}

for(const [id,routes] of [['A46',['A','C']],['A25',['C','E']]]){
  test(id+' permits same-direction transfers at paired side platforms',t=>{
    for(const route of routes)for(const dir of [1,-1]){
      const st=fixture(t,id,route,dir)
      const {batch,plan,stop,nyc}=st
      const levels=stationLevels(batch)
      if(id==='A46'&&process.env.ATLAS_RAYS){
        const section=new Batch(st.course,batch.kit,'Bedford Ave track')
        for(let u=stop.half;u<254;u+=43){
          const d=stop.d-dir*u
          tunnel(section,d-Math.max(0,43*dir),d+Math.max(0,-43*dir),false)
        }
        section.finish()
        batch.group.add(section.group)
        t.after(()=>section.dispose())
      }
      const ray=headroom(st)
      const {track,platform}=verify(st,ray)
      const alternative=section(platform)
      for(const [i,p] of plan.decks.entries()){
        const q=alternative.decks[i]
        close(p.inward===1?p.right:p.left,q.inward===1?q.right:q.left,'aligned rear wall')
      }
      const upper=Math.max(0,track.y),lower=Math.min(0,track.y)
      if(id==='A25'){
        close(Math.abs(stop.d-platform.d),33.135)
        assert.equal(levels.floors.length,2)
        assert.equal(levels.flights.filter(q=>q.o.motor).length,1)
        const calls=levelRuns(st.course,stop)
        assert.equal(calls.filter(q=>!q.marks[0].call).length,route==='E'?2:0)
        for(const h of [lower,upper]){
          const deck=(h?alternative:plan).decks[0]
          const p=nyc.walk(deck.d+13,deck.left+1.21,0,-34,h)
          assert.ok(p.x>deck.left+.396,'must not cross 8th Avenue')
        }
      }else{
        const ramps=levels.flights.filter(s=>s.o.ramp)
        assert.equal(ramps.length,2)
        const landing=[]
        for(const q of ramps){
          const x=(q.o.l+q.o.r)/2
          const foot={x,d:q.foot+dir*1.73,height:upper}
          const exit={x,d:stop.d-dir*231.54,height:q.to}
          walk(st,undefined,foot,exit)
          walk(st,undefined,exit,foot)
          const end=q.foot-dir*(q.o.z-q.o.a)
          for(let i=0;i<20;i++){
            const d=end+(exit.d-end)*i/20
            walk(st,ray,{...exit,d},{...exit,d:d+(exit.d-end)/20})
          }
          landing.push(exit)
        }
        walk(st,ray,landing[0],landing[1])
        const express=stop.nyc.level==='upper'?plan:alternative
        const local=stop.nyc.level==='upper'?alternative:plan
        close(local.rails[0]-local.rails[1],11.58,'room for two unused tracks')
        for(let i=0;i<2;i++){
          const a=express.decks[i],b=local.decks[i]
          close(a.right-a.left-b.right+b.left,3.86,'wider upper platform')
        }
      }
      wells(st,levels,ray)
    }
  })
}

for(const id of ['G05','G06'])test(id+' stacked Archer Avenue islands and fare landings',t=>{
  const terminal=id==='G05'
  for(const route of ['E','J','Z'])for(const dir of [-1,1]){
    const st=fixture(t,id,route,dir)
    const {stop,plan,batch}=st
    const levels=stationLevels(batch),ray=headroom(st)
    const {platform,track}=verify(st,ray)
    const upper=Math.max(track.y,0),lower=Math.min(track.y,0)
    const alt=section(platform)
    close((plan.left+plan.right)/2,(alt.left+alt.right)/2,'stack center')
    assert.equal(plan.decks.length+alt.decks.length,2)
    assert.equal(levels.floors.length,terminal?9:6)
    const inside=levels.flights.filter(q=>q.from<=upper+.005)
    const street=levels.flights.filter(q=>q.from>upper+.005)
    assert.equal(inside.length,terminal?12:9)
    assert.equal(street.length,terminal?10:12)
    assert.equal(street.filter(q=>q.o.motor).length,terminal?3:2)
    const motors=inside.filter(q=>q.o.motor)
    assert.equal(motors.length,terminal?7:4)
    const direct=motors.filter(q=>Math.abs(q.from-lower)<.002&&q.to>upper+.005)
    assert.equal(direct.length,terminal?4:0)
    assert.equal(motors.filter(q=>q.o.motor<0).length,terminal?3:2)
    for(const q of direct){
      const d=(q.o.a+q.o.z)/2
      const x=q.o.l-.46
      const pos=st.nyc.walk(d,x,0,1.2,upper)
      assert.ok(pos.x<=q.o.l,'walked through an express escalator')
    }
    if(terminal){
      const b=(route==='E'?alt:plan).decks[0]
      for(const k of [-1,1]){
        const p=st.nyc.walk(stop.d+76*k,b.left+.92,12*k,0,lower)
        assert.ok(Math.abs(p.d-stop.d)<80,'entered closed end')
      }
    }
    wells(st,levels,ray)
  }
})

test('Jamaica Center trains leave from the same physical berth after reversing',async t=>{
  const stock=spec=>{
    const cab=new Group()
    return {cab,coach:cab,distant:new Map(),spec,dispose(){}}
  }
  for(const from of ['E','J'])for(const dir of [1,-1]){
    const {course:c,stop:st}=fixture(t,'G05',from,dir)
    const {platform,track}=serviceLevel(c,st)
    const scene=new Group(),{rails}=section(platform)
    const traffic=new FloorTraffic(scene,c,st,stock(c.line.train),async s=>stock(s))
    await traffic.ready
    const {interval}=traffic.berths.cycle
    let first
    traffic.update(st.d,0,track.y)
    for(const index of [0,1]){
      let position
      for(const p of [7,23,24,36,54]){
        traffic.update(st.d,interval*(1+index)-32+p,track.y)
        const q=traffic.trains.filter(t=>t.stoppedAt(st.index))
        assert.equal(q.length,1)
        const train=q[0]
        assert.equal(train.run.dir,p<24?-1:1)
        assert.equal(train.doors,1)
        const m=train.run.marks[0]
        const x=rails[m.index],side=m.side*train.run.dir*dir
        assert.equal(side,m.index===0?-1:1)
        const berth=c.place(st.d,x,track.y)
        if(first===undefined)first=x
        assert.equal(x===first,index===0)
        assert.ok(train.cars.every(q=>q.visible))
        const center=train.cars[0].position.clone().lerp(train.cars.at(-1).position,.5)
        assert.ok(Math.hypot(center.x-berth.x,center.z-berth.z)<.74)
        if(position)assert.ok(position.distanceTo(center)<.008,'car jumped while turning')
        position=center
      }
    }
    traffic.dispose()
    assert.equal(scene.children.length,0)
  }
})
