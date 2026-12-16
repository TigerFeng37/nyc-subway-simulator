import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect} from './nyc-track-rays.mjs'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {section,trackOffsets} from '../src/union.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {mix} from '../src/lines.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {coord} from '../src/scene/geometry.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {hillsideRelay,relayCenter,relayEnd,relayExit,relayFrame,relayInner,relayLocal,relayLower,
  relayLowerEnd,relayLowX,relayMark,relayNew,relayOuter,relayPortal,relaySide,relayTopX,
  relayUpper,relayUpperEnd,relayY} from '../src/nyc-hillside.ts'

const zoom=['F','FX'],signs=[-1,1]
function close(x,y){assert.ok(Math.abs(x-y)<.00001,x+' != '+y)}
test('the five scissors and the single D3 to D4 diagonal at Parsons and 169 Street',t=>{
  const kit=mockKit(t)
  for(const route of zoom)for(const dir of signs){
    const c=course(route,dir)
    const points=stationPoints(c).filter(p=>p.id==='F02'||p.id==='F03')
    assert.equal(points.length,6)
    for(const p of points){
      for(const t of [.18,.5,.86]){
        const d=mix(p.a,p.z,t)
        inspect(c,kit,d,(contact,b)=>{
          const row=u=>trackOffsets(c,u)
          const route=(i,j)=>(u,x,h)=>b.coord(u,mix(row(u)[i],row(u)[j],pointProgress(p,u))+x,h)
          contact(route(p.i,p.j),p.id+' diagonal')
          if(!p.single)contact(route(p.j,p.i),p.id+' reverse diagonal')
          for(let i=0;i<4;i++)contact(route(i,i),p.id+' straight '+i)
        })
      }
    }
  }
})

test('upper D3/D4 and lower D1/D2 leave the station without a seam and serve four storage roads each',()=>{
  for(const route of zoom)for(const dir of signs){
    const c=course(route,dir),q=hillsideRelay(c),p=terminalPlan(c)
    const first=q.st.half,d=relayMark(q,first),f=relayFrame(c,q,d)
    close(f.x,c.frame(d).x);close(f.z,c.frame(d).z)
    const plan=section(q.st)
    close(plan.rails[0],relayCenter(q,first)+relayLocal(first))
    close(plan.rails[1],relayCenter(q,first)+relayInner(first))
    close(plan.rails[2],relayCenter(q,first)-relayInner(first))
    close(plan.rails[3],relayCenter(q,first)-relayLocal(first))
    close(dir===1?p.limits.start:p.limits.end,relayMark(q,relayEnd))
    assert.deepEqual(p.ends.find(x=>x.id==='F01').crossings,[])
    for(let s=first;s<relayEnd;s+=.5){
      assert.ok(Math.abs(relayY(s,false)-relayY(s+.5,false))<=.01781)
      close(relayY(s,false),-relayY(s,true))
      if(s>=relayPortal)assert.ok(relayY(s,false)-relayY(s,true)>5.99)
      if(s>=264.29){
        close(relayLocal(s),relayOuter(s))
        for(const j of [0,1])close(relayNew(s,j),relayInner(s))
      }
    }
  }
})

test('the two levels at 179 St have clear leads, separate switch fans and ten stop beams',t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['F',1],['FX',-1]]){
    const c=course(route,dir),q=hillsideRelay(c)
    let markers=0
    for(const s of [96,105,122,135,149,167,174,184,188,194,201,215,231,247,264,281,293,315,334,348,368,442,512,587,592]){
      inspect(c,kit,relayMark(q,s),(contact,b)=>{
        const at=(lower,position)=>(d,x,y)=>{
          const w=(q.st.d-d)*dir
          return coord(relayFrame(c,q,d),relayCenter(q,w)+position(w)+x,relayY(w,lower)+y)
        }
        if([174,592].includes(s))for(const m of b.group.children)if(m.material?.name==='red')markers+=m.count
        const valid=p=>s>p.a&&s<p.z
        for(const k of signs){
          const j=relaySide(q,k),top=relayUpper[j],low=relayLower[j],ret=relayExit[j]
          if(s<relayUpperEnd){
            contact(at(false,u=>k*relayInner(u)),'upper express '+s,s<584)
            if(s>top.stub)contact(at(false,u=>k*relayOuter(u)),'upper storage '+s,s>179&&s<584)
          }
          if(s<relayLowerEnd)contact(at(true,u=>k*relayLocal(u)),'lower local '+s,s<586)
          if(s>low.a)contact(at(true,u=>k*relayNew(u,j)),'lower storage '+s,s<586)
          for(const p of [relayTopX,relayLowX])if(valid(p))
            contact(at(p===relayLowX,u=>k*relayInner(u)*(1-2*pointProgress(p,u))),'scissors '+s)
          for(const p of [top,ret])if(valid(p))
            contact(at(p===ret,u=>k*mix(relayInner(u),relayOuter(u),pointProgress(p,u))),'turnout '+s)
        }
      })
    }
    assert.equal(markers,20)
  }
})
