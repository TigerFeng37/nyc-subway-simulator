import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {counterEdge} from '../src/nyc-counter.ts'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const arms=(c,key)=>junctionPlan(c).arms.filter(p=>p.key===key).map(p=>p.index)
const at=(c,id)=>c.scenery.find(p=>p.nyc.id===id)

test('Canal St changes the C to and from the A after its stop in each direction',()=>{
  for(const dir of [1,-1])for(const route of ['A','A2','C','E']){
    const c=course(route,dir),st=at(c,'A34'),plan=section(st)
    for(const deck of plan.decks)assert.deepEqual(deck.boards,deck.direction>0?['CE','A']:['E','AC'])
    assert.deepEqual(arms(c,route==='E'?'A34/E01':'A34/A36'),route==='E'?[1,2]:[0,3])
    if(route!=='C')continue
    assert.equal(st.side,-dir)
    assert.equal(counterEdge(c,st),dir)
    const points=stationPoints(c).filter(p=>p.id==='A34')
    assert.equal(points.length,2)
    for(const p of points){
      const player=p.a>st.d
      for(let d=p.a;d<=p.z;d+=.25){
        const row=trackOffsets(c,d),t=pointProgress(p,d)
        const x=player?0:oppositeOffset(c,d)
        const step=player?dir:-dir
        const i=step>0?Math.min(p.i,p.j):Math.max(p.i,p.j)
        near(x,row[i]*(1-t)+row[i+step]*t)
      }
    }
  }
})

test('Hoyt east scissors put the C on the local and leave the middle tracks to the G',()=>{
  for(const dir of [1,-1])for(const route of ['A','A2','C']){
    const c=course(route,dir),st=at(c,'A42')
    assert.deepEqual(arms(c,'A42/A43'),[2,3])
    const point=stationPoints(c).find(p=>p.id==='A42')
    for(let d=point.a;d<=point.z;d+=.25){
      const row=trackOffsets(c,d),t=route!=='C'?0:dir>0?pointProgress(point,d):1-pointProgress(point,d)
      near(0,row[1]*(1-t)+row[0]*t)
      near(oppositeOffset(c,d),row[4]*(1-t)+row[5]*t)
    }
    const end=st.d+dir*310
    near(oppositeOffset(c,end),route==='C'?-19.30:-11.58)
  }
})

test('Canal and Hoyt switches carry the cab and returning train on continuous rails',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('C',dir)
    for(const p of stationPoints(c).filter(p=>p.id==='A34'||p.id==='A42'&&p.pair===0)){
      const steps=process.env.ATLAS_RAYS?19:5
      for(let i=0;i<steps;i++){
        const d=p.a+(p.z-p.a)*(i+.5)/steps
        inspect(c,kit,d,(check,b)=>{
          check((d,x,h)=>b.coord(d,x,h),'C')
          check((d,x,h)=>b.coord(d,oppositeOffset(c,d)+x,h),'return C')
        })
      }
    }
  }
})
