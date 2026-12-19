import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {trackSection} from '../src/scene/way.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {junctionAt} from '../src/nyc-junctions.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {flatbushSite,flatbushX,flatbushY,brightonJoin,brightonExit,easternJoin} from '../src/nyc-flatbush.ts'

const near=(a,b,label,tol=.004)=>assert.ok(Math.abs(a-b)<tol,label+' '+a+' vs '+b)
const down=new Vector3(0,-1,0)
const stop=(c,id)=>c.scenery.find(s=>s.nyc.id===id)
const lines=['2','3','4','5']
test('4 and 5 run through Hoyt on the middle pair without making a new stop',()=>{
  for(const service of lines)for(const k of [1,-1]){
    const c=course(service,k),h=stop(c,'233'),n=stop(c,'234')
    const express=service==='4'||service==='5'
    assert.equal(h.nyc.passing,express)
    assert.equal(c.stations.includes(h),!express)
    near(k*(n.d-h.d),472,service+' to Nevins')
    const plan=section(h)
    assert.equal(plan.decks.length,2)
    assert.equal(plan.rails.indexOf(0),express?1:0)
    assert.equal(plan.rails.indexOf(plan.other),express?2:3)
    for(let d=h.d-77;d<h.d+78;d+=2){
      const x=trackOffsets(c,d)
      assert.equal(x.length,4)
      for(let i=1;i<4;i++)near(x[i-1]-x[i],3.86,service+' four tracks')
    }
  }
})

test('all six services place the Brighton pair on one curve and grade through Bergen St',()=>{
  const traces=[]
  for(const service of [...lines,'B','Q'])for(const k of [1,-1]){
    const c=course(service,k),q=flatbushSite(c),base=q?q.d:stop(c,'D25').d-k*927
    const i=q?2:0
    const pair=s=>{
      const d=base+k*s,row=trackOffsets(c,d),pitch=row[i]-row[i+1]
      const y=railElevation(c,d,i)
      near(railElevation(c,d,i+1),y,service+' cross level')
      return {...c.place(d,(row[i]+row[i+1])/2,y),pitch}
    }
    const zero=pair(448)
    traces.push(s=>{
      const f=pair(s),x=f.x-zero.x,z=f.z-zero.z
      return [f.pitch,f.y,k*(z*zero.dx-x*zero.dz),k*(x*zero.dx+z*zero.dz)]
    })
  }
  for(let s=brightonJoin;s<brightonExit;s+=.5){
    const pairs=traces.map(trace=>trace(s))
    // Measure width, elevation and lateral shift in the station frame.
    // The normal from a flaring outer local meets the centre pair a few
    // centimetres farther along than the normal from the Brighton train.
    const tolerances=[.001,.001,.004,.07]
    for(const [i,tol] of tolerances.entries()){
      const v=pairs.map(row=>row[i])
      near(Math.max(...v),Math.min(...v),'Bergen at '+s+' coordinate '+i,tol)
    }
  }
})

test('the six-track box divides into independent Brighton and IRT levels under Flatbush Avenue',()=>{
  for(const k of [1,-1]){
    const seventh=stop(course('B',k),'D25')
    for(const service of lines){
      const c=course(service,k),q=flatbushSite(c),d=s=>q.d+s*k
      assert.deepEqual([brightonJoin-30,brightonJoin+10,q.bergen,brightonExit-10,brightonExit+10,
        q.plaza,q.museum,easternJoin-5,easternJoin+5].map(s=>trackOffsets(c,d(s)).length),[4,6,6,6,2,2,2,2,4])
      for(let s=q.a+.01;s<q.z;s+=.95){
        const u=d(s),label=service+' '+k+' at '+s
        const roads=trackOffsets(c,u),player=roads.findIndex(x=>Math.abs(x)<.001)
        const y=c.frame(u).y
        assert.ok(player>=0&&roads.every((v,i)=>!i||roads[i-1]-v>=3.75),label)
        near(railElevation(c,u,player),0,label)
        near(y,flatbushY(q,s,q.express),label,.009)
        near(oppositeOffset(c,u),-2*flatbushX(q,s,q.express),label)
        assert.equal(junctionAt(c,u).length,0,label)
        assert.ok(Math.abs(c.grade(u))<=.05,label)
      }
      const center=section(stop(c,'236')).rails
      near(center[0]-center[5],20.846,'Bergen outer roads')
      near(center[2]-center[3],4.15,'Brighton pair')
      for(const s of [q.a+.0001,q.z-.0001]){
        const st=c.nearestScenery(d(s)),row=trackOffsets(c,d(s)),stock=section(st).rails
        stock.forEach((x,i)=>near(x,row[i],st.nyc.id+' join'))
      }
      for(const s of [q.plaza,q.museum]){
        near(flatbushY(q,s,false)-flatbushY(q,s,true),5.7,'level clearance')
        near(flatbushX(q,s,false),flatbushX(q,s,true),'stacked track centre')
      }
      if(q.express){
        assert.ok(c.frame(d(927)).y+5.5<seventh.railZ)
        assert.ok(!stationPoints(c).some(p=>p.id==='238'))
      }else{
        near(-section(stop(c,'237')).other,13.89,'Grand Army island')
        assert.ok(stationPoints(c).some(p=>p.id==='238'))
      }
    }
  }
})

test('contact and cab clearance across the Atlantic throat, Bergen grades, plaza and local scissors',t=>{
  const kit=mockKit(t)
  // The short scenic Brighton pair ends behind the IRT walls. On a B
  // or Q the actual running tracks have to continue through both cuts.
  for(const route of ['B','Q'])for(const k of [1,-1]){
    const c=course(route,k),seventh=stop(c,'D25')
    const samples=process.env.ATLAS_RAYS?Array.from({length:369},(_,i)=>105.125+2*i):
      [123,167,193,225,244,246.375,249,320,448,545,620,768,817.625,819]
    for(const s of samples)inspect(c,kit,seventh.d+k*(s-927),(contact,b)=>{
      contact((d,x,h)=>b.coord(d,x,h),'Brighton')
      contact((d,x,h)=>b.coord(d,x+oppositeOffset(c,d),h),'return')
    })
  }
  for(const service of lines)for(const k of [1,-1]){
    const c=course(service,k),q=flatbushSite(c)
    const probes=[95,142,223,245,246.375,248,296,365,412,504,547,615,712,796,817.625,855,918,1025,1078,1196,1275,
      1379,1432,1560,1810,1910,2055,2064,2077,2110,2189,2233,2290,2328].map(s=>q.d+s*k)
    if(stop(c,'241'))for(const s of [142,160,169,179])probes.push(stop(c,'241').d+s*k)
    for(const d of probes){
      const b=trackSection(c,kit,d-1.91,d+1.91)
      try{
        b.group.updateMatrixWorld(true)
        const solid=b.group.children.filter(p=>!p.material.transparent)
        const chrome=solid.filter(p=>p.material.name==='chrome')
        for(const [i,rail] of trackOffsets(c,d).entries())for(const side of [-1,1]){
          const y=railElevation(c,d,i)
          const top=b.coord(d,rail+side*(c.line.train.gauge+.068)/2,y+.31)
          const label=service+' '+k+' '+Math.round((d-q.d)*k)+' road '+i+' side '+side
          const hit=new Raycaster(top,down,0,.346).intersectObjects(chrome)[0]
          near(hit?.distance,.31,label+' railhead',.016)
          for(const h of [.58,2.38,3.708]){
            const at=u=>b.coord(u,trackOffsets(c,u,c.nearestScenery(d),d)[i]+side*1.33,h+railElevation(c,u,i,d))
            const p=at(d-1.76),delta=at(d+1.76).sub(p)
            const block=new Raycaster(p,delta.clone().normalize(),0,delta.length()).intersectObjects(solid)[0]
            const s=(d-q.d)*k
            const cap=s>=brightonJoin&&s<brightonExit&&Math.min(s-brightonJoin,brightonExit-s)<1.76
            if(cap&&(i===2||i===3))assert.equal(block?.object.material.name,'rubber',label+' scenic end')
            else assert.ok(!block,label+' at '+h+' hits '+block?.object.material.name)
          }
        }
      }finally{b.dispose()}
    }
  }
})
