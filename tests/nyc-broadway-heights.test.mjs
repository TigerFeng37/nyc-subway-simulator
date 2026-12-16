import assert from 'node:assert/strict'
import {test} from 'node:test'
import {section} from '../src/union.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {localSites} from '../src/scene/broadway-local-sites.ts'
import {broadwayLocal} from '../src/scene/broadway-local.ts'
import {number} from '../src/scene/broadway-local-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const details={
  113:['broadway-157-stepped','broadway-pier-157','audubon-warblers'],
  114:['broadway-145-stepped','broadway-pier-145','3534-broadway'],
  115:['broadway-137-college-name','137-city-wrap',...[0,1,2,3].map(i=>'city-college-cast-'+i)]
}

function walk137(data,P,G,cabs){
  const west=[P(-3.452,-9.214),P(-3.452,-16.742)]
  const east=[P(5.391,9.247),P(5.391,15.836)]
  data.both('SW entrance',[...west,G(-21,-16.742)])
  data.both('NW entrance',[...west,G(13.883,-16.742)])
  data.both('Wide NE entrance',[...east,P(5.391,19.751),G(19.236,19.751)])
  assert.deepEqual(cabs.map(q=>q.spec.code),['EL520','EL519'])
  const {state,nyc,at}=data
  const visit={state,data,transfer:p=>{
    const q=at(p)
    return nyc.times.transfer(q.d,q.x,q.height)
  }}
  for(const q of cabs){
    const up=q.spec.code==='EL519'
    assert.ok(Math.abs(q.spec.rise/.0254-(up?202:201))<.51)
    const lobby=up?[...east,P(2.217,15.836)]:[...west,P(-3.452,-20.188),P(-18.564,-20.188)]
    data.both(q.spec.code+' fare to cab',[...lobby,liftMouth(q)])
    for(const top of [false,true])ride(visit,q,top,true)
    data.both(q.spec.code+' sidewalk',[liftMouth(q,true),up?G(-3.711,21.148):G(-9.146,-28.148)])
  }
}

function walk145(data,P,G){
  data.both('NW 145 St',[P(-1.016,-8.236),P(-1.016,-15.881),G(19.043,-15.881)])
  for(const [d,x] of [[18.75,21.01],[-21.75,20.7]])
    data.both(d>0?'NE 145 St':'SE 145 St',[P(-1.715,8.324),P(-1.715,x),G(d+Math.sign(d)*1.123,x)])
}

function walk157(data,P,G){
  for(const k of [-1,1]){
    const at=1.936*k,branch=k>0?-8.81:11.68
    const inHall=[P(at,7.431*k),P(at,17.513*k)]
    data.both('Broadway stair '+k,[...inHall,G(-16.41*k,17.513*k)])
    data.both('157 St return '+k,[...inHall,P(at,19.705*k),P(branch,19.705*k),G(branch,37.316*k)])
  }
}
for(const id of ['113','114','115'])for(const dir of [1,-1]){
  test('Broadway 1 • '+number[id]+' Street • '+dir+' platform, control and sidewalk',t=>{
    const data=crossLevel(t,id,'1',dir),{state,course,allFlights}=data
    const plan=section(state.main.st),site=localSites[id]
    const axis=broadwayLocal.find(p=>p.tracks[id]).tracks[id].grid
    const P=(d,x)=>position(axis,d,x)
    const G=(d,x)=>position({...axis,h:site.street},d,x)
    assert.equal(districtOrigins(course).filter(p=>p.site===site).length,1)
    assert.equal(plan.rails.length,id==='113'?2:3)
    assert.equal(plan.stagger,id==='114'?66:0)
    assert.equal(state.lines.size,1)
    assert.equal(state.main.ctx.length,2)
    for(const key of details[id])assert.ok(data.batch.kit.has(key),key)
    const cabs=hubLifts(state)
    assert.equal(cabs.length,id==='115'?2:0)
    for(const {deck} of state.main.ctx){
      assert.equal(deck.island,false)
      const options=platformDepartures(course,state.main.st,deck,deck.inward>0?deck.left+.711:deck.right-.711)
      assert.deepEqual(options.trains.map(t=>[t.route,t.dir]),[['1',deck.uptown?-1:1]])
    }
    assert.equal(allFlights(),id==='113'?4:3)
    if(id==='115')walk137(data,P,G,cabs)
    if(id==='114')walk145(data,P,G)
    if(id==='113')walk157(data,P,G)
  })
}
