import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Scene,Vector3,Raycaster,Matrix4} from 'three'
import {counterMark,counterPlace} from '../src/nyc-counter.ts'
import {truckChord} from '../src/course.ts'
import {section,trackOffsets} from '../src/union.ts'
import {doorCentres} from '../src/train/fleet.ts'
import {Station} from '../src/scene/station.ts'
import {terminalPlan,terminalRail} from '../src/scene/nyc-terminal-plan.ts'
import {landingConnection} from '../src/scene/union-gallery-layout.ts'
import {bryantEnd,landingHeight,madison,sixth,sixthFloor,vanderbilt,westPortal} from '../src/scene/shuttle-plan.ts'
import {local,position,upper,threshold} from '../src/scene/times-plan.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const eps=(a,b,detail='')=>assert.ok(Math.abs(a-b)<.001,detail+' '+a+' vs '+b)
function fixture(kit,id,dir){
  const c=course('S',dir),st=c.stations.find(s=>s.nyc.id===id)
  const scene=new Scene(),station=new Station(c,kit,st,{[c.line.code]:c.line},scene)
  scene.updateMatrixWorld(true)
  const {nyc,batch}=station
  const plan=section(st),deck=nyc.decks[0]
  const d=u=>(plan.a+plan.z)/2+dir*u,x=v=>(deck.left+deck.right)/2+dir*v
  const pose=(u,v)=>({d:d(u),x:x(v),height:0})
  function move(p,u,v,rise=0){
    const end=d(u),lateral=x(v)
    const count=Math.max(1,Math.ceil(Math.hypot(end-p.d,lateral-p.x)/.71))
    const delta=(end-p.d)/count,cross=(lateral-p.x)/count
    for(let i=0;i<count;i++)p=nyc.walk(p.d,p.x,delta,cross,p.height)
    eps(p.d,end,id+' dir '+dir+' blocked d '+u)
    eps(p.x,lateral,id+' dir '+dir+' blocked x '+v)
    eps(p.height,rise,id+' height '+u)
    return p
  }
  const transfer=p=>nyc.transfer(p.d,p.x,p.height)
  const objects=batch.group.children
  return {c,st,station,nyc,batch,plan,deck,d,x,pose,move,transfer,objects}
}

test('Grand Central has staggered six-car berths and Times Square accounts for the shorter inside rail',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1])for(const id of ['901','902']){
    const {c,st,station,deck,plan}=fixture(kit,id,dir)
    const grand=id==='901'
    assert.equal(c.line.train.count,6)
    eps(deck.z-deck.a,grand?116.34:97)
    eps(deck.right-deck.left,grand?16.86:8.54)
    const other=counterMark(c,st)
    eps(st.d-other,grand?19.34:dir>0?-.974:0)
    for(const at of [st.d,other]){
      assert.ok(at-c.halfTrain>deck.a&&at+c.halfTrain<deck.z)
      for(let i=0;i<6;i++){
        const body=at+c.halfTrain-(i+.5)*c.lengthOfCar
        for(const off of doorCentres(c.line.train,i,st.side,dir)){
          const u=body-off
          const rails=trackOffsets(c,u,st)
          eps(rails[0],0)
          eps(rails[1],plan.rails[1])
          assert.ok(u>deck.a+.63&&u<deck.z-.63)
        }
      }
    }
    const {buffers,k}=terminalPlan(c).ends.find(q=>q.id===id)
    assert.equal(buffers.length,1)
    const [{index,d}]=buffers
    assert.equal(index,Number(k>0))
    assert.equal(terminalRail(c,d+k*2,index),false)
    assert.equal(terminalRail(c,d+k*2,1-index),true)
    if(!grand){
      const lobby=st.d+westPortal.u*dir
      // The render limit is in the shadow of the through lead. Keep
      // the rail running past the buffer but out of the 7 Avenue lobby.
      assert.equal(terminalRail(c,lobby+dir*.28,1-index),true)
      assert.equal(terminalRail(c,lobby-dir*.28,1-index),false)
    }
    if(!grand)for(let u=55;u<bryantEnd;u+=2)eps(trackOffsets(c,st.d+dir*u)[1],plan.rails[1])
    station.dispose()
  }
})

test('shuttle furniture and structural members leave no unregistered obstacles on either island',t=>{
  const kit=mockKit(t)
  for(const id of ['901','902'])for(const dir of [-1,1]){
    const {station,objects,batch,nyc,plan,deck:{a,z,left,right}}=fixture(kit,id,dir)
    const exclude=[...nyc.openings,...nyc.blocks]
    let checked=0
    for(const obj of objects){
      const name=obj.material.name
      if(!obj.isInstancedMesh||!/^(steel|chrome|column|base|cement|paint|rubber|nyc-|shuttle-|90[12]_)/.test(name))continue
      for(let i=0;i<obj.count;i++){
        const m=new Matrix4()
        obj.getMatrixAt(i,m)
        const p=new Vector3().setFromMatrixPosition(m)
        // Solve for the closest local tangent along the bend, then use
        // the actual vertical span of the rotated post, plate or pipe.
        let d=(a+z)*.5
        for(let j=0;j<7;j++){
          const f=batch.frame(d)
          d+=(p.x-f.x)*f.dx+(p.z-f.z)*f.dz
        }
        if(d<a||d>z)continue
        const frame=batch.frame(d),x=(p.z-frame.z)*frame.dx-(p.x-frame.x)*frame.dz
        if(x<left||x>right)continue
        const y=p.y-frame.y-plan.site.floor,e=m.elements
        const up=(Math.abs(e[1])+Math.abs(e[5])+(obj.geometry.type==='PlaneGeometry'?0:Math.abs(e[9])))/2
        if(y+up<.195||y-up>1.95)continue
        assert.ok(exclude.some(q=>d>q.a-.081&&d<q.z+.081&&x>q.l-.081&&x<q.r+.081),
          id+' '+dir+' missing '+name+' at '+d+', '+x)
        checked++
      }
    }
    assert.ok(checked>200)
    station.dispose()
  }
})

test('the modeled Times Square bend clears the moving car envelope and contains the stopped counter train',()=>{
  for(const dir of [1,-1]){
    const c=course('S',dir),st=c.stations.find(s=>s.nyc.id==='902')
    const {thresholdWidth,truckSpacing,length}=c.line.train
    const points=u=>counterPlace(c,st.d+u)
    const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
    // The counter train measures its truck spacing on its own arc. Solve
    // for the two axle locations to within a millimetre of that distance.
    function along(u,metres){
      let du=metres
      for(let i=0;i<5&&metres;i++)du*=Math.abs(metres)/delta(points(u),points(u+du))
      return u+du
    }
    for(const k of [1,-1]){
      const mark=counterMark(c,st)-st.d
      let v=mark,span=0
      while(k*v<st.half){
        const next=k*Math.min(st.half,k*v+.25)
        span+=delta(points(v),points(next))
        v=next
      }
      assert.ok(span>c.halfTrain+.48,'counter train overlaps western railings')
    }
    let near=Infinity,far=Infinity
    for(let i=-230;i<=230;i++){
      const u=i*.25,d=st.d+u
      const player=c.coach(d)
      const other=truckChord(points(along(u,-truckSpacing/2)),points(along(u,truckSpacing/2)))
      for(let j=-20;j<=20;j++){
        const dz=length*j/40
        if(Math.abs(u-dz)<=st.half)near=Math.min(near,st.edge-c.bodyEdge(d,dz,st.side,player))
        const at=along(u,-dz)
        if(Math.abs(at)>st.half)continue
        const p=points(at)
        const x=other.x-other.dx*dz-other.dz*thresholdWidth*.5
        const z=other.z-other.dz*dz+other.dx*thresholdWidth*.5
        far=Math.min(far,st.edge-((p.x-x)*p.dz+(z-p.z)*p.dx))
      }
    }
    assert.ok(near>.02&&far>.015,'driver '+near+' counter '+far)
    const yaw=u=>c.frame(st.d+dir*u).yaw
    assert.ok(Math.abs(yaw(-48)-yaw(0))>.13)
    assert.ok(Math.abs(yaw(0)-yaw(bryantEnd))<.002)
  }
})

test('Times Square has a level western concourse and a continuous eastern walk to both IND stairs',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const {station,nyc,pose,move,transfer}=fixture(kit,'902',dir)
    assert.equal(nyc.openings.length,2)
    for(const [v,link] of [[-2.68,'to-R16'],[1.07,'to-127'],[4.82,'to-725'],[8.57,'to-A27']]){
      const p=move(pose(-1,1.3),-84.34,1.3)
      assert.equal(transfer(p),undefined)
      const q=move(move(p,-84.34,v),-89,v)
      assert.equal(transfer(q),link)
      assert.equal(transfer({...q,height:1}),undefined)
    }
    const at=move(pose(1,1.3),47.263,1.3)
    const split=move(move(at,47.263,0),163.883,0)
    const aisle=move(split,163.883,1.58)
    for(const {foot,head,v} of sixth){
      const s=Math.sign(head-foot)
      const end=move(aisle,head+s,v,sixthFloor)
      assert.equal(transfer(end),'to-D16')
      assert.equal(transfer({...end,height:0}),undefined)
      const back=move(end,foot-s*.68,v)
      assert.equal(transfer(back),undefined)
    }
    station.dispose()
  }
})

test('the new Bryant Park stair is signed from both IND islands and joins the shuttle',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('D',dir),st=c.stations.find(s=>s.nyc.id==='D16')
    const station=new Station(c,kit,st,{[c.line.code]:c.line},new Scene())
    for(const deck of station.nyc.decks){
      const stairs=station.nyc.openings.filter(q=>q.l>=deck.left&&q.r<=deck.right)
      for(const link of ['to-724','to-902']){
        const q=stairs.find(q=>landingConnection(station.batch,q)===link)
        assert.ok(q,link)
        const from=q.ascent>0?q.a:q.z
        const p=station.nyc.walk(from-.51*q.ascent,(q.l+q.r)/2,(q.z-q.a+1.36)*q.ascent,0)
        assert.equal(station.nyc.transfer(p.d,p.x,p.height),link)
      }
    }
    station.dispose()
  }
})

test('the Seventh Avenue hall connects to both the shuttle and Bryant Park from the 7 and S',t=>{
  const kit=mockKit(t)
  // The 7 route changes the coordinate origin by almost fifteen metres
  // vertically. A tiny discrepancy here used to lock walkers at the door.
  for(const dir of [1,-1])for(const route of ['7','S']){
    const c=course(route,dir),id=route==='7'?'725':'902'
    const st=c.stations.find(s=>s.nyc.id===id)
    const station=new Station(c,kit,st,{[c.line.code]:c.line},new Scene())
    const {nyc}=station,{main,lines}=nyc.times.state
    const s=lines.get('902').axis
    const start=local(main.axis,{u:threshold-1.727,v:78.155,h:upper})
    let p=start
    function walkTo(q){
      const count=Math.max(1,Math.ceil(Math.hypot(p.d-q.d,p.x-q.x)/.493))
      const a=(q.d-p.d)/count,b=(q.x-p.x)/count
      for(let i=0;i<count;i++)p=nyc.walk(p.d,p.x,a,b,p.height)
      eps(p.d,q.d,id+' d')
      eps(p.x,q.x,id+' x')
      eps(p.height,q.height,id+' y')
      return nyc.transfer(p.d,p.x,p.height)
    }
    const walkS=(u,v,h=0)=>walkTo(local(main.axis,position(s,s.d+s.s*u,s.x+s.s*v,h)))
    assert.equal(walkTo(start),'to-902')
    // No transfer selector is needed to continue all the way through.
    walkS(-94.429,7.705)
    walkS(-94.429,1.3)
    assert.equal(walkS(-89,1.3),'to-127')
    assert.equal(walkS(46.86,1.3),undefined)
    walkS(46.86,0)
    walkS(163.883,0)
    walkS(163.883,1.58)
    assert.equal(walkS(153.26,1.58,sixthFloor),'to-D16')
    walkS(163.883,1.58)
    walkS(163.883,0)
    walkS(46.86,0)
    walkS(46.86,1.3)
    walkS(-94.429,1.3)
    walkS(-94.429,7.705)
    assert.equal(walkTo(start),'to-902')
    station.dispose()
  }
})

test('Grand Central has separate Madison and Vanderbilt mezzanines above a level Lexington transfer',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const {station,nyc,pose,move,transfer}=fixture(kit,'901',dir)
    assert.equal(nyc.openings.length,3)
    // The Madison staircase has paired interior handrails. Ascend each
    // lane and verify the walker cannot cut sideways through a rail.
    assert.equal(madison.lanes,3)
    for(const lane of [-1,0,1]){
      const x=madison.width*lane/3
      const a=madison.foot+.7,z=madison.head-.7
      const p=move(pose(a,x),(a+z)/2,x,landingHeight/2)
      const side=nyc.walk(p.d,p.x,0,(lane? -lane:1)*dir*1.36,p.height)
      assert.ok(Math.abs(side.x-p.x)<madison.width/6)
      const top=move(p,z,x,landingHeight)
      move(top,a,x)
    }
    for(const {foot,head,v} of [madison,...vanderbilt]){
      const k=Math.sign(head-foot),walk=v+.586
      const p=move(pose(foot-k*1.1,walk),head+k*1.1,walk,landingHeight)
      assert.equal(transfer(p),undefined)
      if(v){
        // Clear the pier inside the bank of turnstiles. The upper concourse
        // connects the two flights and both signed exits, never the local
        // or express transfer on the floor below.
        const aisle=move(p,head+1.1,0,landingHeight)
        const junction=move(aisle,65.946,0,landingHeight)
        const doors=move(junction,65.946,-7.337,landingHeight)
        const gate=move(doors,65.946,7.337,landingHeight)
        assert.equal(transfer(doors),undefined)
        assert.equal(transfer(gate),undefined)
      }else{
        const cabinet=move(p,-45.38,walk,landingHeight)
        assert.equal(transfer(move(cabinet,-45.38,-3.22,landingHeight)),undefined)
      }
      const q=move(p,foot-k*1.1,walk)
      assert.equal(transfer(q),undefined)
    }
    move(pose(-55,-4.547),-25,-4.547)
    for(const [v,link] of [[-2.43,'to-631'],[2.43,'to-723']]){
      const p=move(pose(0,.713),72.567,.713)
      const q=move(move(p,72.567,v),89,v)
      assert.equal(transfer(q),link)
      assert.equal(transfer({...q,height:landingHeight}),undefined)
    }
    station.dispose()
  }
})

test('shuttle clocks, track numbers, exit boards and safety placards clear their physical mounts',t=>{
  const kit=mockKit(t)
  for(const id of ['901','902'])for(const dir of [1,-1]){
    const {station,objects}=fixture(kit,id,dir)
    const keys=objects.map(o=>o.material.name)
    for(const key of ['shuttle-track1','shuttle-track4','shuttle-boarding-zone','nyc-no-entry',
      ...(id==='901'?['shuttle-gct-fascia','shuttle-madison','shuttle-transfer']:
        ['shuttle-sixth','shuttle-times','shuttle-knickerbocker','shuttle-42-mosaic','shuttle-rescue'])]){
      assert.ok(keys.includes(key),id+' '+key)
    }
    for(const obj of objects){
      const key=obj.material.name
      if(!obj.isInstancedMesh||!/(clock|^shuttle-(times|east|sixth|track[14]|madison|transfer|vanderbilt|rescue|bryant|connection)|^602-to-|^nyc-no-entry)/.test(key))continue
      for(let i=0;i<obj.count;i++){
        const m=new Matrix4()
        obj.getMatrixAt(i,m)
        const n=new Vector3(0,0,1).transformDirection(m)
        const pt=new Vector3().applyMatrix4(m).addScaledVector(n,.175)
        const hit=new Raycaster(pt,n.negate(),0,.191).intersectObjects(objects)[0]
        assert.ok(hit?.object===obj,id+' '+key+' blocked by '+hit?.object.material.name)
      }
    }
    station.dispose()
  }
})
