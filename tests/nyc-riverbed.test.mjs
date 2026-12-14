import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {citySpans,waterLevel} from '../src/nyc-land.ts'
import {Riverbed,riverbed} from '../src/scene/riverbed.ts'
import {Batch,coord} from '../src/scene/geometry.ts'
import {streetScene} from '../src/scene/nyc-open.ts'

test('the ground under the river preserves dry islands, slopes and lower excavations',()=>{
  const ring=(a,b)=>[a,a,a,b,b,b,b,a].map(x=>10*x)
  const ox=-33.2,oz=71.8,bed=new Riverbed([[ring(-400,400),ring(-200,200)]],ox,oz,-10.5,32.8)
  const height=(x,z,y=7)=>bed.floor(ox+x,oz+z,y)
  assert.equal(height(0,0),7)
  assert.equal(height(0,320,-18),-18)
  for(const side of [-1,1]){
    assert.equal(height(side*300,0),height(0,side*300))
    assert.ok(height(0,side*300)<-10.5)
    assert.ok(height(side*445,25)<-10.5)
    assert.ok(height(-170,side*376)<-10.5)
    const ramp=height(side*470,32)
    assert.ok(ramp> -10.5&&ramp<7)
    assert.equal(height(0,side*600),7)
    assert.equal(height(side*600,12),7)
  }
})

test('the surveyed river openings stay clear under both directions of every bridge',()=>{
  for(const code of ['1','Q','J','F'])for(const dir of [-1,1]){
    const c=course(code,dir),bed=riverbed(c,32.8)
    const [s]=citySpans(c),h=waterLevel(s.kind)
    const p=c.frame((s.shore+s.farShore)/2)
    for(const x of [-6,0,6])for(const z of [-6,0,6]){
      assert.ok(bed.floor(p.x+x,p.z+z,17)<h,code+' '+dir)
    }
  }
  assert.equal(riverbed(course('A',1),32.8),undefined,'Jamaica Bay uses a dedicated marsh grid')
})

test('the street strip under Smith–9 Sts stops short of both diagonal canal banks',t=>{
  const kit=mockKit(t)
  kit.set('cityGround',new MeshStandardMaterial())
  for(const route of ['F','G'])for(const dir of [1,-1]){
    const c=course(route,dir),[span]=citySpans(c),b=new Batch(c,kit)
    const mid=(span.shore+span.farShore)/2
    try{
      streetScene(b,mid-60,span.shore,false)
      streetScene(b,span.farShore,mid+60,false)
      b.finish(true)
      const street=b.group.children.find(m=>m.material.name==='cityGround')
      const overStreet=(d,x)=>new Raycaster(coord(c.frame(mid+d),x,2),new Vector3(0,-1,0))
        .intersectObject(street,false).length>0
      for(const side of [-1,1]){
        // At the edge of the strip the channel is shifted about 12 m.
        const label=route+' '+dir+' side '+side
        assert.equal(overStreet(19*side,56*side),false,label+' over water')
        assert.equal(overStreet(49*side,56*side),true,label+' on land')
      }
    }finally{b.dispose()}
  }
})
