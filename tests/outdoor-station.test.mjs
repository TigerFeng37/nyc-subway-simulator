import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {physicalNorth} from '../src/nyc-decks.ts'
import {atlasStops,outdoorLevelRise} from '../src/nyc-atlas.ts'
import {junctionRise} from '../src/nyc-broadway-junction.ts'
import {inside,position} from '../src/scene/hub-plan.ts'
import {Station} from '../src/scene/station.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {canopyLimits,finish,roofSections,sheltered,slope} from '../src/scene/outdoor-profile.ts'
import {spans} from '../src/scene/outdoor-members.ts'

test('each outdoor GTFS record has physical shelter limits, consistent both ways',()=>{
  const outdoor=Object.keys(atlasStops).filter(id=>atlasStops[id].structure!=='Subway')
  assert.deepEqual(Object.keys(canopyLimits).sort(),outdoor.sort())
  for(const id of outdoor){
    const deck={left:1.45,right:6.29,a:42,z:210,d:126,island:false,inward:1,uptown:true}
    const north={id,deck,north:1},south={id,deck,north:-1}
    for(const q of roofSections(north)){
      assert.ok(q.a>=deck.a-.0001&&q.z<=deck.z+.0001&&q.z>q.a+5,id)
      assert.ok(sheltered(north,(q.a+q.z)/2))
    }
    for(let d=deck.a+.47;d<deck.z;d+=1.526)
      assert.equal(sheltered(north,d),sheltered(south,deck.d*2-d),id)
    for(const x of [deck.left,deck.right,(deck.left+deck.right)/2])
      assert.ok(slope({y:4.73,deck},finish(north),x)>4.51,id)
  }
  const a=canopyLimits.D43
  assert.ok(a[0]>=30&&a[0]<=35&&a[1]===100)
  assert.equal(roofSections({id:'H02',deck:{d:50,a:0,z:100},north:1}).length,2)
})

test('canopy and deck clipping retain stair and escalator wells',()=>{
  const q=[{a:2,z:7,l:3,r:6},{a:5,z:9,l:5,r:8},{a:3,z:10,l:-2,r:1}]
  const output=[]
  spans(0,10,0,10,q,(a,z,l,r)=>output.push({a,z,l,r}))
  let area=0
  for(const t of output){
    assert.ok(!q.some(v=>t.l<v.r&&v.l<t.r&&t.a<v.z&&v.a<t.z))
    area+=(t.z-t.a)*(t.r-t.l)
  }
  assert.equal(area,100-15-12+2-7)
})

function build(t,route,id,dir){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  const {line}=unionJourney(route,dir,true,true)
  const course=new Course(line,dir,unionTracks(line))
  const st=course.stations.find(q=>q.nyc.id===id)
  assert.equal(st.outside,true)
  const scene=new T.Scene(),station=new Station(course,kit,st,{[line.code]:line},scene)
  scene.updateMatrixWorld(true)
  const {batch,nyc}=station
  const objects=batch.group.children.filter(q=>q.material)
  const keys=new Set(objects.map(q=>q.material.name))
  t.after(()=>{
    station.dispose()
    for(const key of keys)if(key.startsWith('outdoor-window-')||key.startsWith('outdoor-entrance-'))
      assert.equal(kit.has(key),false,key)
    kit.dispose()
    delete globalThis.document;delete globalThis.Path2D
  })
  return {st,batch,nyc,keys,objects,other:station.steps?.group.children.filter(q=>q.material)??[]}
}

for(const [route,id,dir,expected] of [
  ['1','116',1,'gull'],['1','116',-1,'gull'],['N','N06',-1,'concrete'],['7','718',1,'deck'],
  ['7','718',-1,'pitched'],['N','R09',1,'deck'],['N','R09',-1,'pitched'],
  ['W','R09',1,'deck'],['W','R09',-1,'pitched'],['4','414',1,'hip'],['4','414',-1,'hip'],
  ['7','705',-1,'gull'],['N','R04',1,'glass'],['F','F23',1,'concrete'],
  ['F','F22',1,'gull'],['G','F22',-1,'gull'],['J','J27',1,'pitched'],['J','J27',-1,'pitched'],
  ...['D','F','FX','Q','N'].flatMap(route=>[-1,1].map(dir=>[route,'D43',dir,'shed'])),
  ['A','H03',1,'glass'],['A','H03',-1,'glass'],
  ['SIR','S31',-1,'tunnel'],['SIR','S11',1,'glass'],['J','J22',1,'barrel'],
  ['Q','D40',1,'pitched'],['B','D40',-1,'pitched'],
  ['SR','H15',1,'deck'],['SR','H15',-1,'deck'],
  ['L','L29',1,'pitched']
])test(route+' '+id+' exterior construction and passenger clearance, direction '+dir,t=>{
  const {st,batch,nyc,keys,objects,other}=build(t,route,id,dir)
  const {decks,plan,openings}=nyc
  const ctx={id,deck:decks[0],north:physicalNorth(batch.course,id)}
  assert.equal(finish(ctx).roof,expected)
  assert.ok([...keys].some(k=>k.startsWith('outdoor-')))
  const p=nyc.spawn()
  assert.ok(Math.abs(nyc.walk(p.d,p.x,.15,0,p.height).d-p.d-.15)<.02)
  for(const q of objects){
    assert.ok(q.geometry.attributes.position.array.every(Number.isFinite),q.material.name)
    if(q.instanceMatrix)assert.ok(q.instanceMatrix.array.every(Number.isFinite),q.material.name)
  }
  if(id==='D43'){
    assert.equal(plan.rails.length,8)
    assert.equal(decks.length,4)
    assert.equal(ctx.north,['F','FX','Q'].includes(route)?dir:-dir)
    const panels=objects.filter(q=>q.material.name==='outdoor-solar')
    const upward=new T.Vector3(0,1,0)
    const canopyAt=(d,x)=>new T.Raycaster(batch.coord(d,x,3),upward,0,13).intersectObjects(panels)
    for(const x of plan.rails){
      assert.ok(canopyAt(st.d-ctx.north*38,x).length>0,'under PV train shed above track '+x)
      assert.equal(canopyAt(st.d+ctx.north*61,x).length,0,'daylight on the northern approach')
    }
    // The level crossover uses EL702's 16 ft 3 in rise. Each island
    // needs its own stair, including the two with an elevator.
    const bridge=openings.filter(s=>s.opening==='up'&&s.rise)
    assert.equal(bridge.length,4)
    for(const {left,right} of decks){
      const stair=bridge.filter(s=>s.l>=left&&s.r<=right)
      assert.equal(stair.length,1,'one crossover stair on each island')
      assert.ok(Math.abs(stair[0].rise-16.25*.3048)<.001,'rise to the northern bridge')
    }
  }else if(id==='H03'){
    assert.equal(Math.abs(decks[0].d-decks[1].d),64.5)
    const common=(decks[0].d+decks[1].d)/2
    const names=objects.filter(q=>q.material.name==='outdoor-jfk')
    assert.equal(names.length,1)
    assert.equal(names[0].count,2,'one bridge with two monumental signs')
    assert.ok(keys.has('outdoor-airtrain-terminal'))
    assert.ok(keys.has('outdoor-airtrain-car'))
    for(let n=490;n<=495;n++)assert.ok([...keys].some(k=>k.includes('EL'+n+'X')))
    for(let n=496;n<=499;n++)assert.ok(keys.has('union-ES'+n+'X-tread'))
    const flights=openings.filter(q=>q.rise),up=new T.Vector3(0,1,0)
    assert.equal(flights.length,4)
    assert.equal(flights.filter(q=>q.motor).length,2)
    for(const o of flights){
      const s=o.ascent,x=(o.l+o.r)/2,foot=s>0?o.a:o.z,head=s>0?o.z:o.a,length=o.z-o.a
      const start=foot-s*.653
      const approach=decks.find(deck=>Math.abs((deck.left+deck.right)/2-x)<4.3)
      const startX=approach.inward>0?approach.left+1.016:approach.right-1.016
      let q=nyc.walk(start,startX,0,x-startX,0)
      assert.ok(Math.abs(q.x-x)<.02,'reachable from the boarding lane')
      const step=s*(length+2.723)/42
      for(let i=0;i<42;i++){
        const p=q
        q=nyc.walk(p.d,p.x,step,0,p.height)
        assert.ok(Math.abs(q.d-p.d-step)<.01,'clear path on the flight')
        const eye=batch.coord(q.d,q.x,nyc.f+q.height+.329)
        const above=new T.Raycaster(eye,up,0,1.573).intersectObjects(objects)[0]
        assert.ok(!above,'head hit '+above?.object.material.name+' step '+i+' at '+(q.d-common))
        const from=batch.coord(p.d,p.x,nyc.f+p.height+1.616)
        const tip=batch.coord(q.d,q.x,nyc.f+q.height+1.616).sub(from)
        const through=new T.Raycaster(from,tip.clone().normalize(),0,tip.length()).intersectObjects(objects)[0]
        assert.ok(!through,'walked through '+through?.object.material.name+' step '+i)
      }
      assert.equal(q.height,o.rise)
      assert.ok(Math.abs(q.d-head-s*2.07)<.01)
      const other=flights.find(p=>p!==o&&!!p.motor===!!o.motor)
      const to=(other.l+other.r)/2
      const cross=nyc.walk(q.d,q.x,0,to-q.x,q.height)
      assert.ok(Math.abs(cross.x-to)<.015,'paid path between platforms')
      assert.equal(cross.height,o.rise)
      const base=nyc.walk(cross.d,cross.x,-s*(length+3.09),0,cross.height)
      assert.equal(base.height,0)
      if(o.motor){
        const mid=nyc.walk(start,x,s*(length/2+.653),0,0)
        assert.equal(mid.height,o.rise/2)
        const next=nyc.walk(mid.d,mid.x,s*.51,0,mid.height)
        assert.equal(next.height,mid.height,'flat intermediate landing')
        const belt=nyc.walk(foot+3*s,x,0,0,.1,.2)
        assert.ok((belt.d-foot-3*s)*o.motor*s>.065,'motor direction')
      }
    }
  }else if(id==='F22'||id==='J27'){
    const level=id==='F22'?-5.46:junctionRise
    const vertical=new T.Vector3(0,1,0)
    assert.equal(openings.length,id==='F22'?2:6)
    for(const o of openings){
      const s=o.ascent*Math.sign(level),foot=s>0?o.a:o.z,head=s>0?o.z:o.a
      const x=(o.l+o.r)/2,length=o.z-o.a
      let q={d:foot-s*.62,x,height:0}
      for(let i=0;i<36;i++){
        q=nyc.walk(q.d,q.x,s*(length+2.72)/36,0,q.height)
        const eye=batch.coord(q.d,q.x,nyc.f+q.height+.29)
        const ray=new T.Raycaster(eye,vertical,0,1.61)
        const hit=ray.intersectObjects(objects)[0]
        assert.ok(!hit,'obstructed by '+hit?.object.material.name+' step '+i)
      }
      assert.ok(Math.abs(q.d-head-2.1*s)<.014)
      assert.ok(Math.abs(q.height-level)<.0001)
      if(id==='J27'){
        const {main,rooms}=nyc.times.state
        const point=position(main.axis,q.d,q.x,q.height)
        assert.ok(rooms.some(room=>inside(room,point)),'actual Jamaica gallery landing')
        assert.equal(nyc.transfer(q.d,q.x,q.height),undefined)
        continue
      }
      const t=openings.find(p=>p!==o),other=(t.l+t.r)/2
      const r=nyc.walk(q.d,q.x,0,other-q.x,q.height)
      assert.equal(r.height,level)
      assert.ok(Math.abs(r.x-other)<.01)
      const ceiling=new T.Raycaster(batch.coord(r.d,(x+other)/2,nyc.f+level),vertical,.19,2.28)
      assert.equal(ceiling.intersectObjects(objects).length,0)
      const top=nyc.walk(r.d,r.x,-s*(length+3.072),0,r.height)
      assert.equal(top.height,0)
      assert.ok(Math.abs(top.d-foot+s*.972)<.019)
    }
    if(id==='F22'){
      assert.ok(keys.has('outdoor-smith-tablet'))
      assert.ok(keys.has('outdoor-entrance-F22'))
      assert.ok(keys.has('bridge-laced-steel'))
      const seats=[-.94,.94]
      for(const rail of plan.rails)for(const dx of seats){
        const from=batch.coord(st.d+ctx.north*36,rail+dx,3.722)
        const to=batch.coord(st.d+ctx.north*99,rail+dx,3.722)
        const distance=to.distanceTo(from)
        const ray=new T.Raycaster(from,to.sub(from).normalize(),0,distance)
        const hit=ray.intersectObjects(objects)[0]
        assert.ok(!hit,'truss blocks track '+rail+' at '+dx+' m with '+hit?.object.material.name)
      }
    }
  }else if(id==='414'){
    assert.equal(decks.length,2)
    assert.equal(Math.abs(decks[0].d-decks[1].d),9)
    const mid=(decks[0].d+decks[1].d)/2,middle=(plan.rails[0]+plan.rails.at(-1))/2
    for(const key of ['outdoor-414-gallery','outdoor-yankee-stadium','outdoor-yankee-6',
      'union-ES113-tread','union-ES114-tread'])assert.ok(keys.has(key),key)
    assert.equal(objects.find(q=>q.material.name==='outdoor-yankee-stadium').count,4)
    const flights=openings.filter(q=>q.rise===4.662)
    assert.equal(flights.length,6)
    const drop=-4.662,sign=ctx.north
    for(const o of flights){
      const x=(o.l+o.r)/2,s=-o.ascent
      const head=s>0?o.z:o.a,foot=s>0?o.a:o.z,length=o.z-o.a
      const start=foot-s*.986,main=(head-mid)*sign> -40
      const p=nyc.walk(start,x,s*(length+2.317),0,0)
      assert.ok(Math.abs(p.d-head-s*1.331)<.004&&Math.abs(p.height-drop)<.003,'hall entry')
      assert.equal(nyc.transfer(p.d,x,0),undefined)
      assert.equal(nyc.transfer(p.d,x,p.height),main?'to-D11':undefined)
      const back=nyc.walk(p.d,x,start-p.d,0,p.height)
      assert.ok(Math.abs(back.d-start)<.002&&Math.abs(back.height)<.002,'return to platform')
    }
    assert.equal(nyc.transfer(mid-6.74*sign,middle+11.2*sign,drop),'to-D11')
  }else if(id==='D40'){
    assert.equal(decks.length,2)
    assert.equal(openings.filter(q=>q.rise===4.8878).length,6)
    assert.ok(keys.has('union-ES346-tread'))
    assert.ok(keys.has('outdoor-brighton-serif'))
    for(const o of openings){
      const x=(o.l+o.r)/2,s=-o.ascent
      const head=s>0?o.z:o.a,foot=s>0?o.a:o.z
      const start=foot-.736*s,length=o.z-o.a
      const p=nyc.walk(start,x,s*(length+2.34),0,0)
      const end=head+s*1.604
      assert.ok(Math.abs(p.d-end)<.002&&Math.abs(p.height+4.8878)<.002)
      const lateral=decks.find(v=>v.left>x||v.right<x)
      const target=(lateral.left+lateral.right)/2
      const q=nyc.walk(p.d,x,0,target-x,p.height)
      assert.ok(Math.abs(q.x-target)<.002&&q.height===p.height,'pass through the common waiting room')
      const back=nyc.walk(q.d,q.x,start-q.d,0,q.height)
      assert.ok(Math.abs(back.d-start)<.002&&Math.abs(back.height)<.002,'emerge onto opposite island')
    }
  }else if(id==='718'||id==='R09'){
    const all=[...objects,...other],level=decks[0].level
    const names=all.map(o=>o.material.name)
    assert.ok(names.includes('outdoor-plaza-window'))
    assert.ok(names.includes('outdoor-qbp-agent'))
    for(const code of ['EL478','EL479','EL791X'])assert.ok(names.some(k=>k.includes(code)),code)
    assert.equal(level,dir===1?1:0)
    assert.ok(Math.abs(decks[0].right-decks[0].left-5.32)<.002)
    assert.ok(Math.abs(Math.abs(plan.rails[0]-plan.rails[1])-8.421)<.002)
    for(const s of [-1,1]){
      const d=st.d-78,x=(decks[0].left+decks[0].right)/2+s*1.798
      const passage=nyc.walk(d,x,156,0,0)
      assert.ok(Math.abs(passage.d-st.d-78)<.001,'clear of lift, posts and stairs at .86 m from the edge')
    }
    const rising=openings.filter(q=>q.rise===outdoorLevelRise(id)&&q.opening===(level?'up':'down'))
    assert.equal(rising.length,4)
    if(level){
      const descending=openings.filter(q=>q.rise===4.624&&q.opening==='down')
      assert.equal(descending.length,4)
      const shared=descending.filter(d=>rising.some(u=>u.exposed&&d.a<u.z&&d.z>u.a))
      assert.equal(shared.length,2,'the two end shafts each carry a pair of stairs')
      // PL4 has a walkable slab above the second run. Its rail blocks a
      // lateral entry to the exposed stair, next to the covered return.
      const q=descending[2],v=plan.decks[0],x=(v.left+v.right)/2
      const head=q.ascent>0?q.z:q.a
      assert.ok(q.exposed>4&&q.exposed<5)
      const side=nyc.walk(head-q.ascent*2.14,x+1.714,0,-3.428)
      assert.ok(side.x>x+1.161&&side.height===0)
      const cover=nyc.walk(head-q.ascent*5.147,x+1.714,0,-3.428)
      assert.ok(Math.abs(cover.x-x+1.714)<.001&&cover.height===0)
      // Walk the narrow lane north of the agent booth and through the
      // full 15 m extension to the elevator landing.
      const lane=x-ctx.north*1.908
      const west=st.d+ctx.north*8.16
      const paid=nyc.walk(west,lane,ctx.north*54.1,0,-4.624)
      assert.ok(Math.abs(paid.d-west-ctx.north*54.1)<.002)
      const up=new T.Vector3(0,1,0)
      for(let i=0;i<59;i++){
        const origin=batch.coord(west+i*.93*ctx.north,lane,nyc.f-4.624+.201)
        const hit=new T.Raycaster(origin,up,0,1.773).intersectObjects(all)[0]
        assert.ok(!hit,'gate lane clearance at '+i+' from '+hit?.object.material.name)
      }
    }
    const up=new T.Vector3(0,1,0)
    const mid=(decks[0].left+decks[0].right)/2
    for(const q of openings){
      if(!q.rise)continue
      const s=(q.opening==='down'?-1:1)*q.ascent
      const foot=s>0?q.a:q.z,run=q.z-q.a
      const start=foot-.611*s,step=s*(run+1.562)/31
      let rider={d:start,x:mid,height:0}
      for(let j=0;j<31;j++){
        const p=rider
        rider=nyc.walk(p.d,p.x,step,0,p.height)
        assert.ok(Math.abs(rider.d-p.d-step)<.002,'through stair clear '+q.a+' at '+j)
        const eye=batch.coord(rider.d,mid,nyc.f+rider.height+.273)
        const hits=new T.Raycaster(eye,up,0,1.676).intersectObjects(all)
        assert.equal(hits[0]?.object.material.name,undefined,'stair headroom '+q.a+' at '+j)
      }
      const altitude=q.rise*(q.opening==='down'?-1:1)
      assert.ok(Math.abs(rider.height-altitude)<.002)
      if(q.rise===4.624){
        const lane=mid-ctx.north*1.908
        const open=nyc.walk(rider.d,mid,0,lane-mid,rider.height)
        assert.ok(Math.abs(open.x-lane)<.01)
        const cross=nyc.walk(open.d,lane,st.d+ctx.north*28-open.d,0,rider.height)
        assert.ok(Math.abs(cross.d-st.d-ctx.north*28)<.012,'open paid connection')
      }
      const back=nyc.walk(rider.d,mid,start-rider.d,0,rider.height)
      assert.ok(Math.abs(back.d-start)<.002&&Math.abs(back.height)<.002,'cross back')
    }
  }else if(id==='116'){
    assert.ok(keys.has('outdoor-window-116-0'))
    assert.equal(openings.filter(q=>q.rise===5.46&&q.opening==='down').length,4)
    for(const code of ['ES101','ES102','ES103'])assert.ok(keys.has('union-'+code+'-tread'))
    for(const o of openings){
      const x=(o.l+o.r)/2,s=-o.ascent
      const foot=s>0?o.a:o.z
      const start=foot-.637*s,length=o.z-o.a
      const p=nyc.walk(start,x,s*(length+2.283),0,0)
      assert.ok(Math.abs(p.height+5.46)<.002)
      const other=openings.find(v=>v.ascent===o.ascent&&Math.abs((v.l+v.r)/2-x)>6)
      const target=(other.l+other.r)/2
      const across=nyc.walk(p.d,x,0,target-x,p.height)
      assert.ok(Math.abs(across.x-target)<.002&&across.height===p.height,'shared 125 St mezzanine')
      const back=nyc.walk(across.d,target,start-across.d,0,across.height)
      assert.ok(Math.abs(back.d-start)<.002&&back.height===0,'emerge on opposite platform')
    }
  }else if(id==='S31'){
    assert.equal(plan.rails.length,12)
    assert.equal(decks.length,6)
  }else if(id==='H15'){
    const deck=decks[0],s=-ctx.north,x=(deck.left+deck.right)/2
    const d=s>0?deck.z:deck.a
    const up=new T.Vector3(0,1,0)
    assert.equal(objects.find(v=>v.material.name==='outdoor-rockaway-title').count,4)
    assert.ok(keys.has('outdoor-district23'))
    assert.ok(keys.has('outdoor-rockaway-window'))
    let q={d:d-s*2.067,x,height:0}
    for(let i=0;i<54;i++){
      const p=q
      q=nyc.walk(p.d,p.x,s*.582,0,p.height)
      assert.ok(Math.abs(q.d-p.d-s*.582)<.001,'paid route through the yard transom')
      const eye=batch.coord(q.d,q.x,nyc.f+q.height+.224)
      const above=new T.Raycaster(eye,up,0,1.66).intersectObjects(objects)
      assert.equal(above[0]?.object.material.name,undefined,'clear above ramp')
    }
    assert.ok(Math.abs(q.height+.82)<.002)
    const gate=nyc.walk(q.d,q.x,s*12.5,0,q.height)
    assert.ok((gate.d-d)*s>30.87&&(gate.d-d)*s<31.384,'stop on paid side of turnstiles')
    const back=nyc.walk(q.d,q.x,d-s*2.067-q.d,0,q.height)
    assert.ok(Math.abs(back.d-d+s*2.067)<.001&&back.height===0,'return to island platform')
  }else if(id==='L29'){
    assert.ok(keys.has('nyc-no-entry'))
    assert.ok(openings.some(q=>q.entry===false))
    const deck=decks[0],x=(deck.left+deck.right)/2
    const ramp=nyc.walk(deck.z-1.3,x,11.91,0,0)
    assert.ok(Math.abs(ramp.height+.82)<.032)
  }
})
