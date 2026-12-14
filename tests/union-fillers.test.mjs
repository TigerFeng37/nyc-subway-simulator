import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {UnionFillers} from '../src/scene/union-fillers.ts'
import {doorCentres,getTrainSpec} from '../src/train/fleet.ts'
import {section,unionJourney,unionTracks} from '../src/union.ts'

const fleets=['Mb','Y','N'].map(code=>({...getTrainSpec(code),count:10}))

// Exercise both faces of the actual downtown island, even when the player
// approaches from the uptown tracks. Only canvas is mocked.
function setup(t,route,travel){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const kit=new Surfaces()
  const {line}=unionJourney(route,travel,true)
  const course=new Course(line,travel,unionTracks(line))
  const {site,decks,rails}=section(course.stations[1])
  const {d,left,right}=decks[travel>0?0:1]
  const bank=new UnionFillers(course,kit,d,left,right,site.floor,travel<0,travel>0?undefined:site.edge)
  const scene=new T.Scene()
  scene.add(bank.group)
  scene.updateMatrixWorld(true)
  t.after(()=>{bank.dispose();kit.dispose();delete globalThis.document})
  return {bank,course,kit,scene,d,offsets:travel>0?rails:rails.toReversed()}
}

// Locate the trucks independently. Walk the offset rail in 10 cm steps,
// then cast from both jambs and the centre of every real opening.
function samples(c,d,offset,travel,side){
  function truck(s){
    if(!offset)return c.frame(d+s)
    const step=.1*Math.sign(s)
    let t=d,p=c.place(t,offset),remaining=Math.abs(s)
    for(;;){
      const q=c.place(t+step,offset),length=Math.hypot(q.x-p.x,q.z-p.z)
      if(remaining<length)return c.place(t+step*remaining/length,offset)
      t+=step;p=q;remaining-=length
    }
  }
  const rays=[]
  for(const f of fleets)for(let i=0;i<f.count;i++){
    const center=(f.count/2-i-.5)*f.length
    const a=truck(travel*(center-f.truckSpacing/2)),b=truck(travel*(center+f.truckSpacing/2))
    const body=new T.Object3D()
    body.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
    body.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)
    for(const door of doorCentres(f,i,side,travel))for(const jamb of [-.5,0,.5]){
      const z=door+f.doorWidth*jamb
      const cast=distance=>new T.Raycaster(
        body.localToWorld(new T.Vector3(side*(f.thresholdWidth/2+distance),f.floor,z)),
        new T.Vector3(0,-1,0),0,.08)
      rays.push({label:f.series+' car '+(i+1)+' at '+z,clear:cast(.01),step:cast(.04)})
    }
  }
  return rays
}

for(const route of ['6','4'])for(const travel of [-1,1])test('635 independent downtown edges, '+route+' travel '+travel,t=>{
  const {bank,course,d,offsets}=setup(t,route,travel)
  const banks=[samples(course,d,offsets[0],travel,-1),samples(course,d,offsets[1],travel,1)]
  const check=(local,express)=>{
    bank.update(local,express)
    for(const [i,rows] of banks.entries())for(const {label,clear,step} of rows){
      assert.equal(clear.intersectObject(bank.group).length,0,label+' hits the sill')
      assert.equal(step.intersectObject(bank.group).length>0,!![local,express][i],label+' boarding')
    }
  }
  check(0,0)
  check(1,0)
  check(1,1)
  check(0,1)
  check(0,0)
})

test('635 end overhang and centre throw clear the retracted pockets on both approaches',()=>{
  for(const route of ['6','4'])for(const train of fleets){
    const {line}=unionJourney(route,1,true)
    const c=new Course({...line,train},1,unionTracks(line))
    const st=c.stations[1],zs=new Set([-train.length/2,0,train.length/2])
    for(let i=0;i<train.count;i++)for(const z of doorCentres(train,i,st.side)){
      for(const jamb of [-.5,0,.5])zs.add(z+train.doorWidth*jamb)
    }
    let gap=Infinity
    for(let center=st.d-90;center<=st.d+90;center+=.25){
      const body=c.coach(center)
      for(const z of zs)if(Math.abs(center-z-st.d)<=st.half+2)
        gap=Math.min(gap,st.edge-c.bodyEdge(center,z,st.side,body))
    }
    // The outermost guide projects 26.5 mm. Leave room for tessellation.
    assert.ok(gap>.04,route+' '+train.series+' gap '+gap)
  }
})

test('635 fixed hatches and repeatable, gap-dependent throws',t=>{
  const {bank,scene,kit}=setup(t,'6',1)
  const hatch=bank.group.getObjectByName('Warning hatches')
  const panel=hatch.children.find(mesh=>mesh.material.map)
  assert.equal(panel.count,60)
  const matrix=new T.Matrix4()
  for(let i=0;i<panel.count;i++){
    panel.getMatrixAt(i,matrix)
    assert.ok(new T.Vector3(0,0,1).transformDirection(matrix).y>.999,'warning must face upward')
  }
  const name=panel.material.name,cover=panel.instanceMatrix.array.slice()
  const local=bank.group.getObjectByName('Downtown local').children[0]
  const positions=()=>local.instanceMatrix.array.slice()
  const closed=positions()
  bank.update(.125,0)
  const half=positions()
  bank.update(.25,0)
  const open=positions(),strokes=[]
  for(let i=12;i<open.length;i+=16){
    const distance=m=>Math.hypot(m[i]-closed[i],m[i+2]-closed[i+2])
    strokes.push(distance(open))
    assert.ok(Math.abs(distance(half)*2-distance(open))<.0001)
  }
  assert.ok(Math.max(...strokes)-Math.min(...strokes)>.04)
  bank.update(1,1)
  assert.deepEqual(positions(),open)
  for(let i=0;i<50;i++){bank.update(.1,.05);bank.update(1,1);bank.update(0,0)}
  assert.deepEqual(positions(),closed)
  assert.deepEqual(panel.instanceMatrix.array,cover)
  bank.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(kit.has(name),false)
})
