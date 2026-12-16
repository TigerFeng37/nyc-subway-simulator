import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stationPoints,emptySeaBeachRoad} from '../src/nyc-station-points.ts'
import {sidings,sidingOffsets} from '../src/nyc-sidings.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {junctionAt} from '../src/nyc-junctions.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackSection,proportions} from '../src/scene/way.ts'

const service=[['1',3],['2',4],['3',4],['4',2],['5',2],['6',1],['6X',1],['A',3],['A2',3],['C',3],['E',1],['G',1],['L',1]]
test('storage tracks stay between the right through roads and never carry the return train',()=>{
  for(const [route,count] of service)for(const dir of [1,-1]){
    const c=course(route,dir),list=sidings(c)
    assert.equal(list.length,count,route)
    for(const p of list){
      const mark=route+' '+dir+' '+p.from+' '+p.to
      assert.deepEqual(sidingOffsets(p,p.north),p.entry,mark)
      assert.deepEqual(sidingOffsets(p,p.south),p.exit,mark)
      assert.equal(dir===1?p.west:p.entry.length-1-p.west,
        p.from==='122'||p.from==='L17'||p.from==='G22'?0:p.from==='123'||p.from==='635'?2:1,mark)
      assert.equal(p.buffer!==undefined,p.from==='122'||p.from==='234',mark)
      assert.ok(p.start>p.a&&p.finish<p.z,mark)
      if(p.from==='635')assert.ok(Math.abs(p.finish-p.start-113.88)<.001,mark)
      else assert.ok(p.finish-p.start>150,mark)
      let prev=trackOffsets(c,p.a-.17)
      for(let d=p.a+.33;d<p.z+.5;d+=.5){
        const row=trackOffsets(c,d),other=oppositeOffset(c,d)
        assert.ok(row.includes(0)&&row.includes(other)&&other<0,mark)
        assert.ok(row.every((x,i)=>Math.abs(x-prev[i])<.068),mark+' jump at '+d)
        if(d>=p.start&&d<=p.finish)
          assert.ok(row[p.pair]-row[p.pair+1]>=7.7199,mark+' storage gap '+d)
        prev=row
      }
      for(const [i,s] of p.leads.entries()){
        assert.ok(s.a>=p.a&&s.z<=p.z,mark)
        if(p.from==='635')assert.ok(Math.abs(s.z-s.a-[45.2,18.62,18.62,31.1][i])<.001,mark)
        else assert.ok(s.z-s.a>=50,mark)
        assert.ok([p.east,p.west].includes(s.road),mark)
        const join=s.inward?s.z:s.a
        assert.ok(p.start<=join&&join<=p.finish,mark)
      }
    }
  }
})

const pairs={
  F:{F03:[0,2,1],F02:[0,2,1]},FX:{F03:[0,2,1],F02:[0,2,1]},
  '1':{'120':[0,2,1],'127':[0,2],'128':[0,2]},
  '2':{'120':[0,2,1],'127':[0,2],'128':[0,2]},
  '3':{'120':[0,2,1],'127':[0,2],'128':[0,2]},
  '4':{'415':[0,1]},D:{B16:[0,1]},A:{A28:[0,2]},C:{A28:[0,2]},E:{A28:[0,2]},
  N:{N02:[1,2],N08:[0,2,1,0,2,1]}
}
test('scissors and single switches have the same handedness from either cab',()=>{
  for(const [line,rows] of Object.entries(pairs))for(const dir of [1,-1]){
    const c=course(line,dir)
    for(const [id,expected] of Object.entries(rows)){
      const q=stationPoints(c).filter(q=>q.id===id)
      const label=line+' '+dir+' '+id
      assert.deepEqual(q.map(p=>p.pair).sort(),[...expected].sort(),label)
      for(const p of q){
        const st=c.nearestScenery((p.a+p.z)/2),plan=section(st)
        const nearStart=p.end*dir<0
        const first=dir>0?p.pair:plan.rails.length-2-p.pair
        assert.deepEqual([Math.min(p.i,p.j),Math.max(p.i,p.j)],[first,first+1],label)
        if(p.single){
          const target=nearStart?p.j:p.i
          assert.equal(dir>0?target:plan.rails.length-1-target,p.pair+(p.single==='east'?1:0),label)
        }
        for(const d of [p.a,(p.a+p.z)/2,p.z]){
          assert.equal(c.nearestScenery(d).nyc.id,id,label)
          assert.ok(d<plan.a||d>plan.z,label)
          assert.equal(junctionAt(c,d).length,0,label)
        }
      }
    }
  }
})

function checkScene(c,kit,d,check){
  const b=trackSection(c,kit,d-4,d+4)
  try{
    b.group.updateMatrixWorld(true)
    const meshes=b.group.children.filter(m=>!m.material.transparent)
    const chrome=meshes.filter(m=>m.material.name==='chrome')
    const contact=(x,yes=true)=>{
      for(const s of [-1,1]){
        const p=b.coord(d,x+s*(c.line.train.gauge+.068)/2,.31)
        const ray=new Raycaster(p,new Vector3(0,-1,0),0,.362)
        assert.equal(ray.intersectObjects(chrome).length>0,yes,'rail at '+c.line.code+' '+d+' '+x+' '+s)
      }
    }
    const clear=at=>{
      for(const k of [-1,1]){
        const pose=d=>b.coord(d,at(d)+k*1.315,2.49)
        const origin=pose(d-3.8),step=pose(d+3.8).sub(origin)
        const hit=new Raycaster(origin,step.clone().normalize(),0,step.length()).intersectObjects(meshes)[0]
        assert.ok(!hit,c.line.code+' '+d+' blocked by '+hit?.object.material.name)
      }
    }
    check(contact,clear)
  }finally{b.dispose()}
}

test('both heads of a storage track, its turnout blades and the running roads are present in the mesh',t=>{
  const kit=mockKit(t)
  for(const [line,dir] of [['1',1],['A',-1],['L',1],['5',-1],['G',1],['G',-1]]){
    const c=course(line,dir)
    for(const q of sidings(c)){
      const center=d=>{
        const row=trackOffsets(c,d)
        return (row[q.pair]+row[q.pair+1])/2
      }
      const run=(d,contact,clear)=>{
        for(const i of [q.pair,q.pair+1]){
          contact(trackOffsets(c,d)[i])
          clear(u=>trackOffsets(c,u)[i])
        }
      }
      const d=q.start+(q.finish-q.start)*.484
      checkScene(c,kit,d,(contact,clear)=>{
        run(d,contact,clear)
        contact(center(d))
        if(!q.leads.some(p=>p.a<d&&d<p.z))clear(center)
      })
      for(const p of q.leads){
        const u=p.a+(p.z-p.a)*.438
        checkScene(c,kit,u,(contact,clear)=>{
          run(u,contact,clear)
          const f=pointProgress(p,u),x=trackOffsets(c,u)[p.road]
          contact(x+(center(u)-x)*(p.inward?f:1-f))
        })
      }
    }
  }
})

test('only the three usable Sea Beach roads have running rails between 8 Av and Kings Hwy',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('N',dir)
    for(const id of ['N02','N03','N04','N05','N06','N07','N08','N09']){
      const st=c.scenery.find(q=>q.nyc.id===id)
      const missing=emptySeaBeachRoad(id,-st.half,dir)
      assert.equal(missing,id<'N08'?(dir>0?1:2):-1)
      if(['N02','N04','N08'].includes(id))checkScene(c,kit,st.d,contact=>{
        trackOffsets(c,st.d).forEach((x,i)=>contact(x,i!==missing))
      })
    }
  }
})

test('Franklin crosses to track 2 before the portal and both services follow their actual diagonals',t=>{
  const kit=mockKit(t)
  for(const line of ['SF','Q','B'])for(const dir of [1,-1]){
    const c=course(line,dir),st=c.scenery.find(s=>s.nyc.id==='D26')
    const at=n=>st.d-dir*n
    const q=stationPoints(c).filter(p=>p.id==='D26')
    const label=line+' '+dir
    assert.deepEqual(q.map(p=>p.pair),line==='Q'?[0,2,1]:[0,2,1,0,2],label)
    assert.equal(c.tunnel(at(98)),false,label)
    assert.equal(c.tunnel(at(110)),true,label)
    assert.equal(c.tunnel(at(188)),line!=='SF',label)
    if(line==='SF'){
      assert.equal(c.tunnel(at(650)),true)
      assert.equal(c.tunnel(at(749)),false)
      assert.equal(trackOffsets(c,at(293))[0],0)
      assert.equal(trackOffsets(c,at(190))[dir>0?1:0],0)
      assert.equal(trackOffsets(c,at(0))[dir>0?3:0],0)
      const bend=c.frame(at(232.5)).yaw-c.frame(at(279)).yaw
      assert.ok(dir>0?bend>.058:Math.abs(bend)<.035,label+' shuttle tangent '+bend)
    }
    if(line==='Q'){
      const bend=c.frame(at(-419.5)).yaw-c.frame(at(-373)).yaw
      assert.ok(dir*bend<-.046,label+' local tangent '+bend)
    }
    for(let n=-467;n<=321;n+=2){
      const d=at(n)
      assert.ok(Math.abs(c.grade(d))<.04,label+' grade '+n)
      const row=trackOffsets(c,d)
      if(Math.abs(n-103.7)>1){
        const next=trackOffsets(c,at(n+.25))
        assert.ok(row.every((x,i)=>Math.abs(x-next[i])<.115),label+' through rail '+n)
      }
    }
    for(const n of [102,105,135,170,184.2,211,238,261,-133,-189,-250,-324,-418,-456]){
      const d=at(n),row=trackOffsets(c,d)
      checkScene(c,kit,d,(contact,clear)=>{
        contact(0)
        clear(()=>0)
        if(n>104&&n<136){
          // The adjacent route is in the other two bores, immediately
          // behind the station throat, and disappears around the bend.
          const through=section(st).rails
          const other=line==='SF'?through.slice(1,3):[through[0],through[3]]
          for(const x of [...row,...other])contact(x)
        }
        if(n===238||n===211||n===170)for(const x of row)contact(x)
        if(n===-250||n===-324||n===-456){
          row.forEach((x,i)=>contact(x,n===-456||i!==(dir>0?0:3)))
        }
      })
    }
    for(const p of q){
      const d=p.a+(p.z-p.a)*.461
      const row=trackOffsets(c,d),f=pointProgress(p,d)
      checkScene(c,kit,d,contact=>{
        contact(row[p.i]*(1-f)+row[p.j]*f)
        if(!p.single)contact(row[p.j]*(1-f)+row[p.i]*f)
      })
    }
  }
})

test('Nevins has four running tracks, an empty center bay, then the Atlantic spur and scissors',t=>{
  const kit=mockKit(t)
  for(const route of ['2','4'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='234'),row=section(st).rails
    const label=route+' '+dir
    assert.equal(row.length,4)
    assert.ok(Math.abs(row[1]-row[2]-7.72)<.001)
    checkScene(c,kit,st.d,contact=>{
      for(const x of row)contact(x)
      contact((row[1]+row[2])*.5,false)
    })
    const spur=sidings(c).find(q=>q.from==='234')
    assert.equal(spur.buffer,st.d+dir*(st.half+12))
    const list=stationPoints(c).filter(p=>p.id==='234')
    assert.deepEqual(list.map(p=>p.pair),[2,0,1,0,2],label)
    for(const p of list){
      const d=p.a+(p.z-p.a)*.42,rails=trackOffsets(c,d),f=pointProgress(p,d)
      checkScene(c,kit,d,(contact,clear)=>{
        for(const [i,x] of rails.entries()){
          contact(x)
          clear(u=>trackOffsets(c,u)[i])
        }
        contact(rails[p.i]*(1-f)+rails[p.j]*f)
        if(!p.single)contact(rails[p.j]*(1-f)+rails[p.i]*f)
        if(p.pair===1)contact((rails[1]+rails[2])*.5)
      })
    }
  }
})

test('the two unused Nevins ramps descend outside the Brooklyn local with no phantom running rails',t=>{
  const kit=mockKit(t)
  for(const route of ['2','4'])for(const dir of [1,-1])for(const id of ['233','235']){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id===id)
    const k=dir*(id==='233'?1:-1),origin=st.d+k*(st.half+(id==='235'?41:0))
    const run=id==='233'?152:111
    let first
    for(const u of [67,104]){
      const d=origin+k*run*u/152,b=trackSection(c,kit,d-2,d+2)
      try{
        b.group.updateMatrixWorld(true)
        const outer=trackOffsets(c,d).at(dir<0?-1:0),wall=proportions(c).side
        const point=b.coord(d,outer+dir*(wall+1.86),.25)
        const hits=new Raycaster(point,new Vector3(0,-1,0),0,6).intersectObjects(b.group.children)
        const floor=hits.find(hit=>hit.object.material.name==='bed')
        const label=route+' '+dir+' '+id+' '+u
        assert.ok(floor,label+' missing ramp floor')
        assert.ok(!hits.some(hit=>hit.object.material.name==='chrome'),label+' unexpected running rail')
        if(first===undefined)first=floor.distance
        else assert.ok(floor.distance>first+1.7,label+' level floor')
      }finally{b.dispose()}
    }
  }
})

test('the Broadway platforms at 103 St curve continuously past the center road',()=>{
  for(const dir of [1,-1]){
    const c=course('1',dir),st=c.scenery.find(s=>s.nyc.id==='119')
    assert.equal(section(st).rails.length,3)
    const yaw=n=>c.frame(st.d-dir*n).yaw
    const change=yaw(75)-yaw(-75)
    assert.ok(change>.216&&change<.231,dir+' central angle '+change)
    for(let n=-75;n<=75;n++){
      const radius=2/(yaw(n+1)-yaw(n-1))
      assert.ok(radius>650&&radius<702,dir+' radius '+radius+' at '+n)
    }
  }
})
