import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3,Raycaster} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {railElevation} from '../src/nyc-trackwork.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {junctionPlan,junctionAt,branchOffset} from '../src/nyc-junctions.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {jackson} from '../src/nyc-white-plains.ts'
import {wakefield,wtHeight,wtWidth,wtX,yardB,leadA} from '../src/nyc-wakefield.ts'
import {chain,dyre,flyRise,level,referenceX,testBuffer,testFork,northTests,unionCuts,wm,w3,y1,y2} from '../src/nyc-dyre.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {wakefieldGrid} from '../src/scene/wakefield-fan.ts'
import {close} from './atlas-station.mjs'

function sample(c,kit,d,check){
  const b=trackSection(c,kit,d-3.987,d+3.987)
  try{
    b.group.updateMatrixWorld(true)
    const solid=b.group.children.filter(m=>!m.material.transparent)
    const surfaces=solid.filter(isRailSurface)
    const clear=(x,y,label)=>{
      const start=b.coord(d-2.31,x(d-2.31),y(d-2.31))
      const end=b.coord(d+2.31,x(d+2.31),y(d+2.31)).sub(start)
      const hit=new Raycaster(start,end.clone().normalize(),0,end.length()).intersectObjects(solid)[0]
      assert.ok(!hit,[c.line.code,c.dir,d,label,hit?.object.material.name,hit?.point.toArray()].join(' '))
    }
    const rail=(x,h=0)=>{
      for(const s of [-1,1]){
        const start=b.coord(d,x+s*(c.line.train.gauge+.068)*.5,h+.23)
        const hit=new Raycaster(start,new Vector3(0,-1,0),.175,.285).intersectObjects(surfaces)[0]
        assert.ok(hit,[c.line.code,c.dir,d,x,h,s].join(' '))
      }
    }
    const rows=trackOffsets(c,d)
    for(const [i,x] of rows.entries()){
      const arm=junctionAt(c,d).find(a=>a.index===i)
      rail(arm?branchOffset(arm,d,rows):x,railElevation(c,d,i))
      if(i&&i<trackOffsets(c,d).length-1)continue
      for(const s of [-1,1])for(const y of [1.36,4.283])
        clear(v=>trackOffsets(c,v)[i]+1.321*s,v=>railElevation(c,v,i)+y,[i,s,y])
    }
    check({b,clear,rail,solid})
  }finally{b.dispose()}
}

for(const k of [1,-1]){
  for(const route of ['2','5'])test('Unionport · southbound flyover clears three roads and converges on the shop leads · '+route+' '+k,t=>{
    const c=course(route,k),kit=mockKit(t),q=dyre(c),d=u=>q.mark-k*u
    const rows=[()=>0,wm,w3,y1,y2]
    for(let u=280;u<=969;u++){
      const v=d(u),tracks=trackOffsets(c,v)
      const low=level(q,u,false),high=level(q,u,true)
      assert.ok(low-streetHeight(c,v)>6)
      assert.ok(y2(u)-y1(u)>4.1)
      if(y1(u)>-3.24&&y1(u)<w3(u)+3.24&&u>400)assert.ok(high-low>6.33)
      close(high-low,flyRise(u))
      close(oppositeOffset(c,v),tracks.at(-1))
      close(counterPlace(c,v).y,c.frame(v).y+railElevation(c,v,tracks.length-1))
      for(const upper of [false,true]){
        const slope=c.frame(v).y+level(q,u,upper)-c.frame(d(u-1)).y-level(q,u-1,upper)
        assert.ok(Math.abs(slope)<.055,[route,k,u,slope].join(' '))
      }
    }
    for(const u of [246,258,295,309,334,376,421,463,481,498.5,513,532,549,566,587,612,635.5,652,681,702,737,772,798,844,917,963]){
      sample(c,kit,d(u),({rail,clear})=>{
        for(let i=0;i<rows.length;i++){
          if(i===4&&u<286.49)continue
          const x=v=>referenceX(q,chain(q,v),rows[i](chain(q,v)))
          const h=v=>level(q,chain(q,v),i===3)
          rail(x(d(u)),h(d(u)))
          for(const s of [-1,1])for(const y of [1.137,4.228])
            clear(v=>x(v)+s*1.293,v=>h(v)+y,[u,i,s,y])
        }
        for(const [a,z,from,to] of unionCuts)if(u===(a+z)/2)
          rail(referenceX(q,u,(rows[from](u)+rows[to](u))/2),level(q,u,false))
      })
    }
  })
  test('Dyre · Y3 and Y4 test tracks, north block and terminal layup · '+k,t=>{
    const c=course('5',k),kit=mockKit(t),q=dyre(c),d=u=>q.mark-k*u
    const count=(u,n)=>assert.equal(trackOffsets(c,d(u)).length,n)
    for(const id of ['501','502','503','504','505']){
      const p=c.scenery.find(p=>p.nyc.id===id),rows=trackOffsets(c,p.d)
      close(rows.at(-1),id==='504'?-19.916:id==='501'?-8.028:-11.58)
      if(id==='502'||id==='503')close(rows[1],k>0?-3.86:-7.72)
    }
    count(q.morris-501,3);count(q.morris-430,4)
    count(q.pelham+testBuffer-1,4);count(q.pelham+testBuffer+1,3)
    count(q.dyre-418,3);count(q.dyre-352,2)
    assert.equal(c.tunnel(d(q.morris+19)),false)
    assert.equal(c.tunnel(d(q.morris+26)),true)
    assert.equal(c.tunnel(d(q.pelham+548)),true)
    assert.equal(c.tunnel(d(q.pelham+553)),false)
    for(const u of [21,26,120,376,505,872,1164,1224,1231])
      sample(c,kit,d(q.morris+u),()=>{})
    assert.ok(!junctionPlan(c).arms.some(b=>b.cut<q.mark&&k>0||b.cut>q.mark&&k<0))
    const term=terminalPlan(c).ends.find(p=>p.id==='501')
    close(Math.abs(term.end-q.mark)-q.dyre,303.94)
    const [pair]=term.crossings
    close(Math.abs(pair.z-pair.a),62.25)
    const x=e=>k>0?-e:e-11.58
    const mid=(v,i)=>(v[i]+v[i+1])/2
    sample(c,kit,d(q.morris+mid(testFork,0)),({rail})=>{rail(x(1.93));rail(x(7.72))})
    sample(c,kit,d(q.morris+mid(testFork,1)),({rail})=>rail(x(5.79)))
    sample(c,kit,d(q.dyre+mid(northTests,1)),({rail})=>rail(x(1.93)))
    sample(c,kit,d(q.dyre+(northTests[0]+northTests[2])/2),({rail})=>rail(x(7.72)))
  })
  for(const route of ['2','5'])test('West Farms · portal, Bergen Avenue and both ends of Jackson · '+route+' '+k,t=>{
    const c=course(route,k),kit=mockKit(t),mark=c.scenery.find(p=>p.nyc.id==='220').d
    const d=u=>mark+k*u
    const points=stationPoints(c)
    assert.equal(c.tunnel(d(jackson.mouth+2)),true)
    assert.equal(c.tunnel(d(jackson.mouth-2)),false)
    close(streetHeight(c,d(jackson.steel)),-.764)
    assert.equal(junctionPlan(c).arms.find(p=>p.key==='220/221').target,k>0?0:2)
    for(const u of [359,415,469,517,618,731,745])sample(c,kit,d(u),()=>{})
    for(const [id,n] of [['222',2],['220',3],['213',4]]){
      const group=points.filter(p=>p.id===id)
      assert.equal(group.length,n)
      for(const p of group){
        const at=(p.a+p.z)*.5,rails=trackOffsets(c,at),t=pointProgress(p,at)
        sample(c,kit,at,({rail})=>rail((1-t)*rails[p.i]+t*rails[p.j]))
      }
    }
  })
  test('Wakefield · W3 climbs above 239 Street Yard and rejoins at 985 · '+k,t=>{
    const c=course('2',k),kit=mockKit(t),site=wakefield(c)
    const d=u=>site.mark-k*u
    for(let u=82;u<543;u++){
      const at=d(u),rows=trackOffsets(c,at)
      close(rows[0],0)
      close(rows.at(-1),-wtWidth(u))
      close(oppositeOffset(c,at),-wtWidth(u))
      close(counterPlace(c,at).y,c.frame(at).y+railElevation(c,at,rows.length-1))
      assert.equal(rows.length,u<499?3:2)
      for(const i of rows.keys()){
        const h=railElevation(c,at,i)
        const road=k>0&&i===2||k<0&&i===0?-1:1
        close(h,wtHeight(u,road)-wtHeight(u,k))
        const slope=c.frame(at).y+h-c.frame(d(u-1)).y-railElevation(c,d(u-1),i)
        assert.ok(Math.abs(slope)<.05,[u,i,slope].join(' '))
        assert.ok(h-streetHeight(c,at)>4.89)
      }
    }
    assert.ok(wtHeight(273,-1)-wtHeight(273,1)>6)
    const points=stationPoints(c)
    assert.equal(points.filter(p=>p.id==='207').length,4)
    for(const u of [102,117,146,164,193,222,231,241,249,256,266,275,292,321,352,373,389,427,449,472,503]){
      const at=d(u)
      sample(c,kit,at,({b,clear,rail,solid})=>{
        if(u>105&&u<235)rail(wtX(k,u,yardB),railElevation(c,at,1))
        if(u>=239&&u<257)rail(wtX(k,u,leadA(u)),railElevation(c,at,1))
        if(u>121&&u<229)clear(v=>wtX(k,(site.mark-v)*k,yardB),v=>railElevation(c,v,1)+3.84,'4B')
        if(u===256){
          const {point}=wakefieldGrid(b,site)
          const stock=solid.filter(m=>m.material.name==='east180-r142-layup')
          const origin=point([521,306])
          origin.y+=1.921
          const direction=point([521,318]).sub(point([521,306])).normalize()
          assert.ok(new Raycaster(origin,direction,0,11.99).intersectObjects(stock).length>=2)
        }
      })
    }
  })
}
