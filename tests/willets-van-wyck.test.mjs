import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {streetHeight} from '../src/nyc-land.ts'
import {trackOffsets} from '../src/union.ts'
import {Batch} from '../src/scene/geometry.ts'
import {surveyOrigin} from '../src/scene/nyc-survey.ts'
import {rooseveltDeck,bridgePiers} from '../src/scene/willets-bridge.ts'
import {inVanWyck,vanWyck} from '../src/scene/willets-van-wyck.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function expressway(c,kit){
  const d=c.stations.find(s=>s.nyc.id==='702').d
  const origin=surveyOrigin(c,d)
  const model=vanWyck(c,kit)
  model.group.position.copy(origin)
  model.update(0,0)
  model.group.updateMatrixWorld(true)
  const deck=model.group.children[0].children.find(m=>m.material?.name==='bed')
  return {model,origin,d,deck}
}

function deckHeight(deck,x,z){
  const road=new T.Raycaster(new T.Vector3(x,25,z),new T.Vector3(0,-1,0))
  const [hit]=road.intersectObject(deck,false)
  assert.ok(hit,'missing roadway at '+[x,z])
  return hit.point.y
}

test('Van Wyck roadway follows both surveyed grades and forks north of Roosevelt Avenue',t=>{
  const kit=mockKit(t)
  const {model,origin,deck}=expressway(course('7',1),kit)
  for(const [x,z,y] of [
    [12857,-2085,15.69],[12806,-2250,10.9],[12783,-2370,6.18],
    [12762,-2430,3.92],[12776,-2430,3.99],[12753,-2490,3.19],
    [12766,-2490,3.18],[12739,-2610,4.04],[12752,-2610,3.63],
    [12703,-3000,8.69],[12829,-3000,2.54]
  ]){
    assert.ok(inVanWyck(x,z))
    const h=deckHeight(deck,origin.x+x,origin.z+z)
    assert.ok(Math.abs(y-h)<.061,[x,z,h,y].join(' '))
  }
  for(const [x,z] of [[12797,-2430],[12752,-3000],[12652,-3190],[12996,-1770]])
    assert.ok(!inVanWyck(x,z))
  model.dispose()
  assert.equal(kit.has('Van Wyck • lighting'),false)
  assert.equal(kit.has('Van Wyck • pools'),false)
})

test('moving traffic follows its lanes at the crossing and stays on the pavement around both curves',t=>{
  const {model,origin,deck}=expressway(course('7X',-1),mockKit(t))
  const pose=new T.Matrix4(),lanes=new Set()
  let truck=false
  for(const seconds of [0,1.21,4.2,11.5,24,49,89]){
    model.update(seconds,seconds>20?1:0)
    let n=0,detailed=0
    model.group.traverse(mesh=>{
      if(!mesh.isInstancedMesh||!mesh.name.endsWith(' traffic'))return
      assert.ok(mesh.count<=mesh.instanceMatrix.count)
      n+=mesh.count
      if(!mesh.name.includes('distant'))detailed+=mesh.count
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,pose)
        const {x,y,z}=new T.Vector3().setFromMatrixPosition(pose)
        if(seconds===0||Math.abs(z+2455)<45){
          const h=deckHeight(deck,x+origin.x,z+origin.z)
          assert.ok(Math.abs(y-h)<.06,[x,y,z,h].join(' '))
        }
        if(Math.abs(z+2455)>45)continue
        const offset=(x-12765.1-.1555*(z+2455))/Math.hypot(1,.1555)
        const index=Math.round((Math.abs(offset)-2.84)/3.68)
        assert.ok(index>=0&&index<=2&&Math.abs(Math.abs(offset)-2.84-index*3.68)<.3)
        assert.equal(Math.sign(pose.elements[10]),Math.sign(offset))
        lanes.add(Math.sign(offset)*(index+1))
        truck||=mesh.name.startsWith('truck')
      }
    })
    assert.ok(n>180&&n<250&&detailed<30)
  }
  assert.equal(lanes.size,6)
  assert.ok(truck)
  model.dispose()
})

test('both Van Wyck decks fit beneath the actual Roosevelt Avenue span on all four 7 paths',t=>{
  const kit=mockKit(t)
  assert.ok(bridgePiers.every(u=>u<610||u>683))
  for(const route of ['7','7X'])for(const dir of [1,-1]){
    const c=course(route,dir),{model,origin,d,deck}=expressway(c,kit)
    const b=new Batch(c,kit)
    const axis=u=>{
      const tracks=trackOffsets(c,u,c.nearestScenery(u))
      return (tracks[0]+tracks.at(-1))*.5
    }
    const at=u=>d-u*dir
    const [a,z]=[at(558),at(734)].sort((a,b)=>a-b)
    b.grade(u=>streetHeight(c,u),()=>rooseveltDeck(b,a,z,axis))
    b.finish().group.updateMatrixWorld(true)
    for(const u of bridgePiers.filter(u=>u>=558&&u<=734)){
      for(const x of [-14.4,0,14.4])for(const v of [-4.64,4.64]){
        const p=b.coord(at(u+v),axis(at(u+v))+x,0)
        assert.ok(!inVanWyck(p.x-origin.x,p.z-origin.z))
      }
    }
    let samples=0
    for(let u=610;u<=683;u+=2)for(const x of [-13.88,-10.07,-5.24,0,5.24,10.07,13.88]){
      const p=b.coord(at(u),axis(at(u))+x,0)
      const lateral=p.x-origin.x-12765.1-.1555*(p.z-origin.z+2455)
      if(Math.abs(lateral)<.7||Math.abs(lateral)>13.5)continue
      const h=deckHeight(deck,p.x,p.z)
      const ray=new T.Raycaster(new T.Vector3(p.x,h,p.z),new T.Vector3(0,1,0))
      const [hit]=ray.intersectObject(b.group,true)
      assert.ok(hit&&hit.distance>4.05,[route,dir,u,x,hit?.distance].join(' '))
      assert.ok(p.y>16.4)
      samples++
    }
    assert.ok(samples>85)
    model.dispose()
    b.dispose()
  }
})
