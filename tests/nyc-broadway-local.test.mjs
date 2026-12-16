import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Scene} from 'three'
import {Course} from '../src/course.ts'
import {section,unionJourney,unionTracks} from '../src/union.ts'
import {Station} from '../src/scene/station.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position,local} from '../src/scene/hub-plan.ts'
import {localSites} from '../src/scene/broadway-local-sites.ts'
import {broadwayLocal} from '../src/scene/broadway-local.ts'
import {campus,campusD,cathedralD,columbiaX,exit115} from '../src/scene/broadway-local-north.ts'
import {medianDaylight} from '../src/scene/broadway-local-sky.ts'
import {solarPosition} from '../src/scene/solar.ts'
import {curb103,end103,main79,mezz,mouth103,number,rotor79} from '../src/scene/broadway-local-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

function checkOneWay({at,nyc},p,next){
  const q=at(p),r=at(next)
  const moved=nyc.walk(q.d,q.x,r.d-q.d,r.x-q.x,q.height)
  assert.ok(Math.hypot(moved.x-r.x,moved.d-r.d)>.66,'walked back through an exit-only rotor')
}

function checkSky({batch:{kit},state}){
  const pane='broadway-median-light',wash='broadway-track-light'+state.main.ctx[0].north
  assert.ok(kit.has(pane)&&kit.has(wash))
  const mat=kit.material(pane),light=kit.material(wash)
  const at=h=>medianDaylight(kit,solarPosition(Date.UTC(2026,5,19,h)))
  at(14)
  const x=light.map.offset.x
  at(19)
  assert.ok(mat.color.r>1.4&&light.opacity>.32)
  assert.ok(Math.abs(light.map.offset.x-x)>.04)
  at(4)
  assert.ok(mat.color.r<.055&&light.opacity<.02)
}

function walk116(data,P,G,rail){
  const M=(d,x)=>position(campus(rail),d,x)
  for(const s of [-1,1]){
    const passages=[]
    for(const k of [-1,1]){
      const d=campusD+s*13.636,x=k*10.24
      const turn=columbiaX(k)
      const climb=[P(campusD+s*1.761,x),M(d,x),M(d,k*6.781)]
      passages.push(climb)
      data.both('116 St corner '+k+' '+s,[...climb,M(campusD,k*6.781),M(campusD,turn),
        G(campusD+s*10.535,turn)])
    }
    data.both('116 St paid crossover '+s,[...passages[0],...passages[1].toReversed()])
  }
  data.trace('115 St exit',[P(exit115,9.242),P(exit115,14.85),P(exit115,16.98),G(-25.173,16.98)])
  checkOneWay(data,P(exit115,14.85),P(exit115,9.242))
}

function walk110(data,P,G){
  for(const [head,x] of [[12.202,-17.476],[-24.987,16.791],[13.856,16.653]]){
    const k=Math.sign(x)
    data.both('Cathedral Parkway stair '+head,[P(cathedralD,k*9.427),P(cathedralD,k*15.418),
      P(cathedralD,x),G(head+Math.sign(head)*1.028,x)])
  }
}

function walk103(data,G){
  const {state,trace,both}=data,{axis,ctx,flights}=state.main
  const M=(d,x)=>position(mezz,d,x)
  const rail={...mezz,h:axis.h}
  const P=(d,x)=>position(rail,d,x)
  assert.ok(axis.curve)
  // A full paid crossover, joined to the curved stair openings.
  const platforms=[]
  for(const k of [-1,1]){
    const f=flights.find(q=>!q.axis&&q.ctx.deck.uptown===(k>0))
    const d=f.o.ascent>0?f.o.a:f.o.z,x=(f.o.l+f.o.r)/2
    platforms.push([position(axis,d-.834*f.o.ascent,x),position(axis,d+8.91*f.o.ascent,x,f.to-f.from),
      M(-58,k*8.834)])
    const v=mouth103(k),side=curb103(k)
    for(const s of [-1,1])both('103 St corner '+k+' '+s,[
      M(-58,k*10.322),M(v,k*10.322),M(v,side),G(v+9.847*s,side)])
  }
  both('103 St paid crossover',[...platforms[0],...platforms[1].toReversed()])
  const {north,deck}=ctx.find(q=>q.deck.uptown)
  const base=position(axis,axis.d+end103*north,deck.inward>0?deck.right:deck.left)
  const d=local(rail,base).d
  trace('104 St exit',[P(d,6.763),P(d,10.963),P(d,15.21),G(-19.162,15.21)])
  checkOneWay(data,P(d,12.593),P(d,6.763))
}

function walk86({both},P,G){
  for(const [k,gate,corners] of [[-1,-48.251,[-58.462,-38.039]],[1,-42.89,[-55.349,-30.388]]]){
    for(const d of corners)both('86 St stair '+d,[
      P(gate,k*9.775),P(gate,k*14.986),P(d,k*14.986),G(d,k*33.778)])
  }
  both('The Boulevard vestibule',[P(29.04,-10.35),G(29.04,-29.947),G(32.44,-29.947)])
}

function walk79(data,P,G){
  for(const k of [-1,1]){
    const d=main79(k),x=k>0?16.607:-16.917,r=rotor79(k)
    const same=G(k>0?-27.339:14.891,x),other=G(k>0?22.673:-29.197,x)
    const a=[P(d,k*9.845),P(d,k*15.682)]
    data.both('79 St primary stair '+k,[...a,P(d,x),same])
    const foot=P(k>0?6.417:-13.268,x)
    data.both('79 St fenced passage '+k,[...a,P(k>0?6.417:-13.268,k*15.682),foot,other])
    const side=[P(r,k*9.819),P(r,k*14.886),P(k>0?6.417:-13.268,k*14.886),foot,other]
    if(k<0)data.both('79 St downtown full-height gate',side)
    else{
      data.trace('79 St uptown exit only',side)
      checkOneWay(data,side[1],side[0])
    }
  }
}

for(const id of ['117','118','119','121','122'])for(const dir of [1,-1]){
  test('Broadway local • '+number[id]+' St • 1 direction '+dir,t=>{
    const data=crossLevel(t,id,'1',dir)
    const {course,state,allFlights,plan}=data
    const site=localSites[id]
    const rail=broadwayLocal.find(q=>q.tracks[id]).tracks[id].grid
    const P=(d,x)=>position(rail,d,x)
    const G=(d,x)=>position({...id==='119'?mezz:rail,h:site.street},d,x)
    assert.equal(districtOrigins(course).filter(p=>p.site===site).length,1)
    assert.equal(state.lines.size,1)
    assert.equal(state.main.ctx.length,2)
    assert.equal(plan.rails.length,id<'120'?3:4)
    assert.equal(hubLifts(state).length,0)
    assert.equal(state.daylight(P(0,0)).sky,0)
    assert.equal(state.daylight(G(0,0)).sky,1)
    for(const {deck} of state.main.ctx){
      assert.equal(deck.island,false)
      assert.ok(deck.left>Math.max(...plan.rails)||deck.right<Math.min(...plan.rails))
      const options=platformDepartures(course,state.main.st,deck,deck.inward>0?deck.left+.738:deck.right-.738)
      assert.deepEqual(options.trains.map(t=>[t.route,t.dir]),[['1',deck.uptown?-1:1]])
    }
    assert.equal(allFlights(),{'117':9,'118':3,'119':9,'121':5,'122':4}[id])
    if(id==='117'||id==='118')checkSky(data)
    if(id==='117')walk116(data,P,G,rail)
    else if(id==='118')walk110(data,P,G)
    else if(id==='119')walk103(data,G)
    else if(id==='121')walk86(data,P,G)
    else walk79(data,P,G)
  })
}

for(const service of ['2','3'])for(const dir of [1,-1]){
  test('Broadway express • '+service+' direction '+dir+' bypasses the local platforms',t=>{
    const {line}=unionJourney(service,dir,false,true)
    const course=new Course(line,dir,unionTracks(line))
    const {batch}=crossLevel(t,'122','1',dir)
    assert.ok(!course.scenery.some(s=>s.nyc?.id==='119'))
    for(const id of ['121','122']){
      const st=course.scenery.find(s=>s.nyc?.id===id)
      assert.ok(st.nyc.passing)
      assert.ok(!course.stations.includes(st))
      const station=new Station(course,batch.kit,st,{[line.code]:line},new Scene())
      try{
        const {main}=station.nyc.times.state
        assert.equal(section(st).rails[1],0)
        assert.equal(main.flights.length,id==='121'?5:4)
        const fit=districtOrigins(course).find(o=>o.site===localSites[id])
        const center=course.place(main.axis.d,main.axis.x)
        close(center.x,fit.x+fit.site.x+main.axis.u)
        close(center.z,fit.z+fit.site.z-main.axis.v)
      }finally{station.dispose()}
    }
  })
}
