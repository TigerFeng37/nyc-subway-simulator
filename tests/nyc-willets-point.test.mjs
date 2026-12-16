import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster,Vector3} from 'three'
import {position} from '../src/scene/hub-plan.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackOffsets} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'
import {track,bridge,mezz,hall,pavement,plaza,lowerWalk,entry,walkCenter,rampX,
  rampWidth,east,west} from '../src/scene/willets-point-plan.ts'
import {crossLevel} from './cross-level.mjs'
import {headroom} from './hub-rays.mjs'
import {close} from './atlas-station.mjs'

const T=(d,x)=>position(track,d,x)
const M=(d,x)=>position(mezz,d,x)
const H=(d,x)=>position(hall,d,x)
const P=(d,x)=>position(pavement,d,x)
const S=(d,x)=>position(plaza,d,x)
const B=(d,x)=>position(bridge,d,x)
const L=(d,x)=>position(lowerWalk,d,x)
const options=entry=>entry?.trains.map(q=>[q.route,q.dir,q.destination])

function tracks({course:c,batch,stop,steps}){
  const turns=stationPoints(c).filter(q=>q.id==='702')
    .sort((p,q)=>c.dir*(q.a-p.a))
  assert.deepEqual(turns.map(q=>[q.end,q.pair,q.single??'both']),[
    [-1,0,'both'],[-1,1,'west'],[-1,0,'both'],[-1,1,'east'],[1,1,'east'],[1,0,'east']
  ])
  for(const p of turns){
    for(const d of [p.a,p.z,(p.a+p.z)/2]){
      assert.equal(c.nearestScenery(d),stop)
      assert.ok(Math.abs(d-stop.d)>stop.half)
      assert.equal(trackOffsets(c,d).length,3)
      assert.deepEqual(trackOffsets(c,d),trackOffsets(c,d,stop,(p.a+p.z)/2))
    }
    if(!process.env.ATLAS_RAYS)continue
    const d=p.a+(p.z-p.a)*.417,f=pointProgress(p,d)
    const row=trackOffsets(c,d)
    const frame=trackSection(c,batch.kit,d-4,d+4)
    try{
      frame.group.updateMatrixWorld(true)
      const chrome=frame.group.children.filter(m=>m.material.name==='chrome')
      const sample=[...row,row[p.i]*(1-f)+row[p.j]*f]
      if(!p.single)sample.push(row[p.j]*(1-f)+row[p.i]*f)
      for(const x of sample)for(const k of [-1,1]){
        const point=frame.coord(d,x+k*(c.line.train.gauge+.068)/2,.313)
        const ray=new Raycaster(point,new Vector3(0,-1,0),0,.358)
        assert.ok(ray.intersectObjects(chrome)[0],'missing running or switch rail at '+d+' x '+x)
      }
    }finally{frame.dispose()}
  }
  if(!process.env.ATLAS_RAYS)return
  // Sweep all three approaches alongside the closed platform and the
  // timber buildings. Include the nearest diagonals at the west end.
  const ray=headroom({batch,steps})
  for(let s=-153;s<=181;s+=2)for(const k of [-1,1])for(const h of [.916,3.517]){
    const d=stop.d-c.dir*s
    const point=(u,i,j=i,f=0)=>{
      const row=trackOffsets(c,u)
      return batch.coord(u,row[i]*(1-f)+row[j]*f+k*1.322,h)
    }
    for(let i=0;i<3;i++)ray(point(d,i),point(d+2,i),'road '+i+' at '+s)
    for(const p of turns)if(d>=p.a&&d+2<=p.z){
      const at=v=>point(v,p.i,p.j,pointProgress(p,v))
      ray(at(d),at(d+2),'switch at '+s)
    }
  }
}

for(const route of ['7','7X'])for(const dir of [1,-1])
  test('Mets–Willets Point '+route+' '+dir+' • regular and event approaches',t=>{
    const data=crossLevel(t,'702',route,dir)
    const {state,both,at,allFlights,course,stop,nyc}=data
    const {ctx}=state.main
    const slot=route==='7'&&dir===1?0:1
    assert.equal(ctx[0].deck.slot,slot,'normal operation never opens onto the event side')
    assert.deepEqual(ctx.map(({deck})=>deck.slot).sort(),[0,1,2])
    assert.equal(ctx[0].openings.filter(o=>o.rise).length,6)
    const doors=passengerDoors(course,stop)
    assert.equal(doors.length,33)
    for(const door of doors){
      const {deck}=ctx[0]
      close(door.edge,door.side>0?deck.left:deck.right)
      assert.ok(door.d>deck.a+.75&&door.d<deck.z-.75)
    }

    for(const [x,index,name,direction] of [[-9.469,0,'7',1],[-1.02,1,'7X',dir],
      [4.91,1,'7',-1],[9.45,2,'7',-1]]){
      const p=at(T(-67,x))
      const deck=ctx.find(q=>q.deck.slot===index).deck
      const expected=[[name,direction,direction===1?west:east]]
      assert.deepEqual(options(platformDepartures(course,stop,deck,p.x)),expected)
      assert.deepEqual(options(nyc.choice(p.d,p.x,0)),
        name===route&&direction===dir?undefined:expected)
      both('platform '+index+' x '+x,[T(-95,x),T(95,x)])
    }

    assert.equal(allFlights(),25)
    both('Citi Field through to Passerelle',[
      S(-41,entry),H(-18.011,entry),H(17.215,entry),H(17.215,walkCenter),L(61.9,walkCenter)])
    both('Passerelle to Flushing local',[
      L(61.9,walkCenter),L(61.9,10.5),B(28.8,10.5),B(27.106,walkCenter),
      B(12.407,walkCenter),B(9.53,walkCenter)])
    both('S2',[P(-20.101,-13.271),M(-8.64,-13.271)])
    both('Roosevelt Av',[S(26.419,16.08),H(13.49,16.08)])
    for(const k of [-1,1]){
      const pitch=(rampWidth(k)-.252)/(k>0?7:6)
      const x=rampX(k)+(k>0?2:1.5)*pitch
      both('Manhattan ramp '+k,[T(k*50.681,-9.78),T(k*50.681,x),M(k*7.94,x),
        M(k*7.94,-17.083),M(-entry,-17.083)])
      const u=k===1?6.507*2/7:6.507*1.5/6
      both('island access '+k,[M(0,9.93),M(k*5.73,9.93),M(k*5.73,9.93-u),
        M(k*34.29,9.93-u),M(k*34.29,2.493),T(k*50.5,2.493)])
      both('event access '+k,[M(k*7.83,9.93+u),T(k*30.169,9.93+u)])
    }
    tracks(data)
  })
