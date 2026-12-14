import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {trackSection} from '../src/scene/way.ts'
import {openDeck} from '../src/scene/viaduct.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {trackOffsets,unionTracks} from '../src/union.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const network=nycNetwork()
function section(t,key,mid,length=60){
  const c=new Course(network[key],1,unionTracks(network[key]))
  const kit=mockKit(t)
  const b=trackSection(c,kit,mid-length/2,mid+length/2)
  t.after(()=>b.dispose())
  const meshes=b.group.children
  const down=(d,x,y,limit)=>new T.Raycaster(b.coord(d,x,y),new T.Vector3(0,-1,0),0,limit).intersectObjects(meshes)
  return {c,b,meshes,down}
}
const street=/^(bed|paving-slabs|street-)/

test('elevated bents leave the track bed open above a continuous street',t=>{
  // The three-track Flushing el between Main St and Mets–Willets Point.
  const d=1000
  const {c,b,meshes,down}=section(t,'NYC7',d)
  const tracks=trackOffsets(c,d)
  assert.equal(tracks.length,3)
  assert.ok(openDeck(c,d))
  // Sample midway between two ties. The rail pair is supported directly
  // by plate girders, with a real air gap down to the roadway.
  const p=d+.3
  for(const x of tracks){
    for(const s of [-1,1])assert.ok(Math.abs(down(p,x+s*.75,-.17,1)[0].distance-.17)<.01)
    const below=down(p,x,0,15)[0]
    assert.ok(street.test(below.object.material.name),below.object.material.name)
    assert.ok(Math.abs(below.point.y-c.frame(p).y-streetHeight(c,p))<.12)
  }
  // Bent legs pass down towards the street outside both outer tracks.
  const legs=new Set(),columns=meshes.filter(m=>m.material.name==='column')
  for(let at=d-30;at<d+30;at+=.5)for(let x=tracks.at(-1)-1.5;x<tracks[0]+1.5;x+=.25){
    const ray=new T.Raycaster(b.coord(at,x,-3),new T.Vector3(0,-1,0),0,.1)
    if(ray.intersectObjects(columns).length)legs.add(Math.sign(x-(tracks[0]+tracks.at(-1))/2))
  }
  assert.deepEqual([...legs].sort(),[-1,1])
  // Three tracks measure 27 meshes and 85k triangles.
  const triangles=meshes.reduce((total,m)=>total+(m.count||1)*(m.geometry.index??m.geometry.attributes.position).count/3,0)
  assert.ok(meshes.length<32&&triangles<90000)
})

for(const [key,d,name] of [['NYCJ',17073,'Williamsburg Bridge'],['NYCG',12291,'Gowanus Canal']]){
  test(name+' keeps its own supports and has no street across the water',t=>{
    const {c,b,meshes}=section(t,key,d,30)
    assert.ok(openDeck(c,d))
    assert.ok(!meshes.some(m=>street.test(m.material.name)))
    const bounds=new T.Box3().setFromObject(b.group,true)
    assert.ok(bounds.min.y>c.frame(d).y-2.15)
  })
}

test('street bridge across a deep cut clears the roofs on all tracks',t=>{
  // A street crossing over the four-track Brighton line open cut.
  const d=18416
  const {b,c,meshes}=section(t,'NYCQ',d)
  assert.ok(!openDeck(c,d))
  const tracks=trackOffsets(c,d)
  assert.equal(tracks.length,4)
  for(const x of tracks){
    const origin=b.coord(d,x,1)
    const hit=new T.Raycaster(origin,new T.Vector3(0,1,0),0,10).intersectObjects(meshes)[0]
    assert.ok(hit&&hit.distance+1>c.line.train.height+.5)
  }
})
