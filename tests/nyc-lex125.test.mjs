import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {lex125,lexChain,lexOffset,lexLevel,lexRoads,lexX,lexY,
  lexFork,lexScissors,lexFly,lexMouth,southFork,southLink,upperLink,spur,
  localJoin,eastHarlem} from '../src/nyc-lex125.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {tubeSections} from '../src/nyc-tubes.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {parallelPosition,parallelRuns,plazaReturn} from '../src/nyc-passing.ts'

const routes=['4','5','6','6X']
const close=(x,y,label,tol=.005)=>assert.ok(Math.abs(x-y)<tol,label+' '+x+' vs '+y)
function ride(route,dir){
  const c=course(route,dir),p=lex125(c)
  return {c,p,at:u=>p.d-dir*u}
}
test('125 St · both directional islands feed J1/J4/P2/P3 in one river casing',()=>{
  const traces=[]
  for(const dir of [1,-1])for(const route of routes){
    const {c,p,at}=ride(route,dir),zero=c.frame(at(0)),label=route+' / '+dir
    const local=route.startsWith('6')
    const river=tubeSections(c).find(t=>t.tracks===4)
    assert.equal(dir>0?river.to:river.from,at(490))
    assert.equal(dir>0?river.from:river.to,at(888))
    assert.ok(!junctionPlan(c).arms.some(q=>q.stop.nyc.id==='621'&&lexChain(p,q.cut)>0))
    const slots=lexRoads.map(r=>lexOffset(p,490,r))
    assert.equal(slots.indexOf(0),local?dir>0?2:3:dir>0?0:1)
    for(const u of [490,500,550,650,880]){
      const x=trackOffsets(c,at(u))
      assert.equal(x.length,4)
      x.forEach((v,i)=>close(v,slots[dir>0?i:3-i],label))
      close(oppositeOffset(c,at(u)),-5.19,label)
    }
    const runs=parallelRuns(c).filter(q=>q.marks.some(m=>m.id==='621'))
    assert.deepEqual(runs.map(q=>q.route),local?['4','5']:['6'])
    const other=local?dir>0?'J1':'J4':dir>0?'P2':'P3'
    const trace=[]
    for(let u=0;u<=lexMouth;u+=.5){
      const d=at(u),f=c.frame(d)
      const west=dir*((f.z-zero.z)*zero.dx-(f.x-zero.x)*zero.dz)
      trace.push(west+lexX(p,0,p.own)-lexX(p,u,p.own))
      close(f.y,lexY(p,u,p.own),label+' grade at '+u)
      const check=(q,r)=>{
        close((q.z-f.z)*f.dx-(q.x-f.x)*f.dz,lexOffset(p,u,r),label+' lateral at '+u)
        close(q.y,lexY(p,u,r),label+' level at '+u)
      }
      check(counterPlace(c,d),p.opposite)
      assert.ok(counterVisible(c,d))
      close(oppositeOffset(c,d),lexOffset(p,u,p.opposite),label+' return at '+u)
      if(u<=lexMouth-15)for(const run of runs){
        assert.ok(d>=run.start&&d<=run.end)
        check(parallelPosition(c,run,d),other)
      }
    }
    traces.push(trace)
  }
  // Project the actual cab paths on the station cross section. Allow
  // for rounding of the GTFS marks and smoothing on the 2 m physics grid.
  for(const [i] of traces[0].entries()){
    const row=traces.map(t=>t[i])
    assert.ok(Math.max(...row)-Math.min(...row)<.025,'paths disagree at '+i/2)
  }
})

test('125 St · each wide chamber has a wall between its separate tunnel openings',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const {c,p,at}=ride('6',dir)
    for(const [u,a,z] of [[150,'J1','P2'],[292,'P3','L3'],[-254.5,'P3','L4B'],[-430.45,'L1S','P2']]){
      const d=at(u),x=(lexOffset(p,u,a)+lexOffset(p,u,z))*.5,y=lexLevel(p,u,a)+2.12
      inspect(c,kit,d,(_,b)=>{
        const start=b.coord(d-1,x,y),step=b.coord(d+1,x,y).sub(start)
        const ray=new Raycaster(start,step.clone().normalize(),0,step.length())
        const wall=b.group.children.filter(m=>m.material.name==='cement')
        const hit=ray.intersectObjects(wall)[0]
        assert.ok(hit&&Math.abs(hit.distance-1)<.2,dir+' at '+u+' between '+a+' and '+z)
      })
    }
  }
})

test('125 St · the northbound local clears both lower roads before descending',()=>{
  const {p}=ride('6',-1)
  const x=(u,r)=>lexX(p,u,r),y=(u,r)=>lexY(p,u,r)
  for(const [r,u] of [['J4',320],['P2',340]]){
    assert.ok(x(u,'P3')>x(u,r)&&x(380,'P3')<x(380,r))
    for(let s=u;s<lexMouth;s+=.25)
      if(Math.abs(x(s,'P3')-x(s,r))<3.8)assert.ok(y(s,'P3')-y(s,r)>5.1,r+' at '+s)
  }
  for(let u=lexScissors.a;u<=lexScissors.z;u+=.25)close(y(u,'J1'),y(u,'J4'),'scissors')
  close(x(386,'P3'),x(386,'L3'),'merge')
  close(x(150,'J4'),0,'upper fork')
})

test('Harlem River · all eight rides share the full dip and the 4/5 chambers change at identical marks',()=>{
  const rides=routes.flatMap(route=>[1,-1].map(dir=>ride(route,dir)))
  const [ref]=rides
  for(let u=490;u<=890;u+=.5){
    const y=ref.c.frame(ref.at(u)).y
    for(const {c,at} of rides)close(c.frame(at(u)).y,y,'river elevation at '+u,.001)
  }
  // The approach to the parallel rails is measured from 138 St. The
  // collars and partitions are fixed to 125 St on every service.
  for(const dir of [1,-1]){
    for(const id of ['416','621']){
      const pairs=rides.slice(0,4).filter(r=>r.c.dir===dir).map(({c})=>{
        const st=c.scenery.find(q=>q.nyc.id===id)
        return u=>trackOffsets(c,st.d+dir*(id==='416'?u:-u))
      })
      const limit=id==='416'?317.75:888
      for(let u=0;u<=limit;u+=.25)assert.deepEqual(pairs[0](u),pairs[1](u))
    }
  }
})

test('125 to 110 St · four independent paths agree through 116 St with or without a local stop',()=>{
  const traces=[]
  for(const route of routes)for(const dir of [1,-1]){
    const {c,p,at}=ride(route,dir),local=route.startsWith('6')
    const label=route+' / '+dir,zero=c.frame(p.d),trace=[]
    const own=local?dir>0?'P2':'P3':dir>0?'J1':'J4'
    assert.equal(p.own,own)
    assert.equal(c.stations.some(st=>st.nyc.id==='622'),local)
    assert.ok(!junctionPlan(c).arms.some(q=>['621/622','621/623','622/623'].includes(q.key)))
    const run=parallelRuns(c).find(q=>q.marks[0].id==='621'),back=plazaReturn(run)
    assert.equal(back.dir,-dir)
    assert.equal(back.marks[0].side,local?-1:1)
    for(let s=0;s<=1080;s+=.5){
      const d=at(-s),f=c.frame(d),o=counterPlace(c,d)
      const west=dir*((f.z-zero.z)*zero.dx-(f.x-zero.x)*zero.dz)
      trace.push(west+lexX(p,0,own)-lexX(p,-s,own))
      close(f.y,lexY(p,-s,own),label+' grade at '+s)
      close(o.y,lexY(p,-s,p.opposite),label+' opposite grade at '+s)
      close(oppositeOffset(c,d),lexOffset(p,-s,p.opposite),label+' return at '+s)
      assert.ok(counterVisible(c,d))
      if(d>=run.start&&d<=run.end)for(const q of [run,back]){
        const r=local?q.dir>0?'J1':'J4':q.dir>0?'P2':'P3'
        const other=parallelPosition(c,q,d)
        close(other.y,lexY(p,-s,r),label+' adjacent height at '+s)
        close((other.z-f.z)*f.dx-(other.x-f.x)*f.dz,lexOffset(p,-s,r),label+' adjacent offset at '+s)
      }
    }
    traces.push(trace)
    close(c.frame(at(-700)).y,local?-2:-7.7,label+' at 116 St')
    assert.equal(trackOffsets(c,at(-1080)).indexOf(0),local?0:1)
  }
  for(const [i] of traces[0].entries()){
    const row=traces.map(t=>t[i])
    assert.ok(Math.max(...row)-Math.min(...row)<.035,'cab paths disagree at '+i/2)
  }
})

test('125 St · leave room for a roof and track bed throughout the southern flyovers',()=>{
  const {p}=ride('4',1)
  const x=(s,r)=>lexX(p,-s,r),y=(s,r)=>lexY(p,-s,r)
  for(let s=0;s<eastHarlem.end;s+=.25){
    for(const [i,r] of lexRoads.entries())for(const t of lexRoads.slice(i+1)){
      if(Math.abs(x(s,r)-x(s,t))<3.8)
        assert.ok(Math.abs(y(s,r)-y(s,t))>5.12,r+' meets '+t+' at '+s)
    }
    if(s>eastHarlem.lower&&s<localJoin.z&&Math.abs(x(s,'L1S')-x(s,'J1'))<3.8)
      assert.ok(y(s,'L1S')-y(s,'J1')>5.12,'west leg over express at '+s)
  }
  close(x(483.42,'L1S'),x(483.42,'P2'),'southbound local merge')
  close(x(359.85,'L4B'),x(359.85,'P3'),'northbound spur')
})

for(const dir of [1,-1])for(const route of ['4','6']){
  test('125 St to 110 St · wheel and body clearance on both levels · '+route+' / '+dir,t=>{
    const {c,p,at}=ride(route,dir),kit=mockKit(t)
    const samples=process.env.ATLAS_RAYS?Array.from({length:978},(_,i)=>81.125+i):
      [81,112,124,131,134,145,153,166,178,184,186,235,345,359,385,423,446,467,482,484,
        536,613,665,717,797,811,845,878,951,1048,1053]
    for(const s of samples)inspect(c,kit,at(-s),(contact,b)=>{
      const path=(r,move=()=>0)=>(d,x,y)=>{
        const u=lexChain(p,d)
        return b.coord(d,lexOffset(p,u,r)+move(-u)+x,lexLevel(p,u,r)+y)
      }
      for(const r of lexRoads){
        // An express ride streams only the lower box below 116 St.
        if(route==='4'&&r[0]==='P'&&s>=eastHarlem.local&&s<eastHarlem.spread)continue
        contact(path(r),r)
      }
      if(s>southFork.a&&s<localJoin.z)contact(path('L1S'),'L1S')
      if(s>spur.a&&s<=spur.z)contact(path('L4B'),'L4B',s>spur.a+6)
      if(s>southLink.a&&s<southLink.z)contact(path('P2',v=>dir*
        (lexX(p,-southLink.z,'J1')-lexX(p,-v,'P2'))*pointProgress(southLink,v)),'L2')
      if(s>upperLink.a&&s<upperLink.z)contact(path('J4',v=>dir*
        (lexX(p,-v,'L4B')-lexX(p,-v,'J4'))*pointProgress(upperLink,v)),'421')
    },1.405,3.74)
  })
}

for(const dir of [1,-1])for(const route of routes){
  test('125 St · both railheads and car clearance through the fork, flyover, scissors and collars · '+route+' / '+dir,t=>{
    const {c,p,at}=ride(route,dir),kit=mockKit(t)
    const samples=process.env.ATLAS_RAYS?Array.from({length:423},(_,i)=>i+81.125):
      [81,90,103,126,144,151,195,250,291,307,316,324,335,345,353,366,379,387,404,468,489,491,502]
    for(const u of samples)inspect(c,kit,at(u),(contact,b)=>{
      const path=(r,move=()=>0)=>(d,x,y)=>{
        const s=lexChain(p,d)
        return b.coord(d,lexOffset(p,s,r)+move(s)+x,lexLevel(p,s,r)+y)
      }
      for(const r of lexRoads)contact(path(r),r)
      if(u>lexFork.a&&u<lexFly.z)contact(path('L3'),'L3')
      if(u>lexFork.a&&u<lexFork.z)
        contact(path('P3',s=>-dir*lexX(p,s,'P3')*pointProgress(lexFork,s)),'L4')
      if(u>lexScissors.a&&u<lexScissors.z)for(const [from,to] of [['J1','J4'],['J4','J1']]){
        contact(path(from,s=>dir*(lexX(p,s,to)-lexX(p,s,from))*pointProgress(lexScissors,s)),from+' to '+to)
      }
    },1.405,3.74) // IRT cars, with clearance beyond both sides and the roof
  })
}
